"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Image from "next/image";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

const BUCKET = "pajara-news-covers";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Article = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  cover_image: string | null;
  category_id: string | null;
  status: "draft" | "published" | "archived";
  published_at: string | null;
  created_at: string;
  updated_at: string;
  category?: Category | null;
};

const EMPTY_FORM = {
  title: "",
  slug: "",
  summary: "",
  content: "",
  cover_image: "",
  category_id: "",
};

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatDate(value: string | null) {
  if (!value) return "Belum diterbitkan";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function statusLabel(status: Article["status"]) {
  if (status === "published") return "Terbit";
  if (status === "archived") return "Diarsipkan";
  return "Draf";
}

type StatCardProps = {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: "green" | "amber" | "brown" | "red";
  active?: boolean;
  onClick?: () => void;
};

function StatCard({
  label,
  value,
  icon,
  tone,
  active,
  onClick,
}: StatCardProps) {
  const tones = {
    green: {
      color: "text-[#214D32]",
      bg: "bg-[#E7F0E7]",
      glow: "bg-[#2F6B45]",
    },
    amber: {
      color: "text-[#9A6B2F]",
      bg: "bg-[#F8EEDC]",
      glow: "bg-[#C18A3C]",
    },
    brown: {
      color: "text-[#8A6A4A]",
      bg: "bg-[#F2E8DD]",
      glow: "bg-[#8A6A4A]",
    },
    red: {
      color: "text-[#B93838]",
      bg: "bg-[#FCE8E8]",
      glow: "bg-[#B93838]",
    },
  };

  const selected = tones[tone];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative w-full overflow-hidden rounded-[22px] border bg-white p-4 text-left shadow-[0_5px_20px_rgba(40,50,35,0.035)] transition hover:-translate-y-0.5 hover:shadow-md ${
        active ? "border-[#2F6B45]" : "border-[#E7DFD5]"
      }`}
    >
      <div
        className={`absolute -right-5 -top-5 h-20 w-20 rounded-full opacity-[0.07] blur-2xl ${selected.glow}`}
      />

      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wide text-[#777D75]">
            {label}
          </p>
          <p className={`mt-2 font-serif text-[30px] leading-none ${selected.color}`}>
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${selected.bg} ${selected.color}`}
        >
          {icon}
        </div>
      </div>
    </button>
  );
}

function ArticleSkeleton() {
  return (
    <div className="grid gap-4">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-[24px] border border-[#E7DFD5] bg-white p-5"
        >
          <div className="flex gap-4">
            <div className="h-20 w-20 shrink-0 rounded-xl bg-[#EAE6DF]" />
            <div className="flex-1 space-y-3">
              <div className="h-3 w-24 rounded bg-[#F0ECE6]" />
              <div className="h-4 w-3/4 rounded bg-[#EAE6DF]" />
              <div className="h-3 w-1/2 rounded bg-[#F0ECE6]" />
            </div>
          </div>
          <div className="mt-5 h-9 w-40 rounded-xl bg-[#F0ECE6]" />
        </div>
      ))}
    </div>
  );
}

export default function NewsAdminPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      router.replace("/");
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles_v2")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || profile?.role !== "admin") {
      await supabase.auth.signOut();
      router.replace("/");
      return;
    }

    setAuthorized(true);

    const [articleResult, categoryResult] = await Promise.all([
      supabase
        .from("news_articles")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("news_categories")
        .select("id, name, slug")
        .order("name", { ascending: true }),
    ]);

    if (articleResult.error) {
      setError("Artikel gagal dimuat: " + articleResult.error.message);
    } else {
      setArticles((articleResult.data || []) as Article[]);
    }

    if (categoryResult.error) {
      setError("Kategori gagal dimuat: " + categoryResult.error.message);
    } else {
      setCategories((categoryResult.data || []) as Category[]);
    }

    setLoading(false);
  }, [router]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openNewArticle = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setMessage("");
    setError("");
    setEditorOpen(true);
  };

  const openEditArticle = (article: Article) => {
    setEditingId(article.id);
    setForm({
      title: article.title || "",
      slug: article.slug || "",
      summary: article.summary || "",
      content: article.content || "",
      cover_image: article.cover_image || "",
      category_id: article.category_id || "",
    });
    setMessage("");
    setError("");
    setEditorOpen(true);
  };

  const updateField = (
    field: keyof typeof EMPTY_FORM,
    value: string
  ) => {
    setForm((current) => {
      const next = { ...current, [field]: value };

      if (field === "title" && !editingId) {
        next.slug = makeSlug(value);
      }

      return next;
    });
  };

  const handleCoverUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Format gambar harus JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran gambar maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    const extensionMap: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };

    const extension = extensionMap[file.type];

    setUploading(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
      }

      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${extension}`;

      const filePath = `covers/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: publicData } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(filePath);

      if (!publicData.publicUrl) {
        throw new Error("URL gambar gagal dibuat.");
      }

      updateField("cover_image", publicData.publicUrl);
      setMessage("Gambar sampul berhasil diunggah.");
    } catch (uploadError) {
      const errorMessage =
        uploadError instanceof Error
          ? uploadError.message
          : "Terjadi kesalahan saat mengunggah gambar.";

      setError("Upload gambar gagal: " + errorMessage);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const saveArticle = async (
    targetStatus: "draft" | "published"
  ) => {
    setError("");
    setMessage("");

    if (!form.title.trim()) {
      setError("Judul artikel wajib diisi.");
      return;
    }

    if (!form.content.trim()) {
      setError("Isi artikel wajib diisi.");
      return;
    }

    if (uploading) {
      setError("Tunggu sampai upload gambar selesai.");
      return;
    }

    const slug = makeSlug(form.slug || form.title);

    if (!slug) {
      setError("Slug artikel tidak valid.");
      return;
    }

    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setSaving(false);
      router.replace("/");
      return;
    }

    const { data: existing } = await supabase
      .from("news_articles")
      .select("published_at")
      .eq(
        "id",
        editingId || "00000000-0000-0000-0000-000000000000"
      )
      .maybeSingle();

    const payload = {
      title: form.title.trim(),
      slug,
      summary: form.summary.trim(),
      content: form.content.trim(),
      cover_image: form.cover_image.trim() || null,
      category_id: form.category_id || null,
      status: targetStatus,
      author_id: user.id,
      published_at:
        targetStatus === "published"
          ? existing?.published_at || new Date().toISOString()
          : null,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase
          .from("news_articles")
          .update(payload)
          .eq("id", editingId)
      : await supabase
          .from("news_articles")
          .insert(payload);

    if (result.error) {
      setError("Gagal menyimpan artikel: " + result.error.message);
      setSaving(false);
      return;
    }

    setMessage(
      targetStatus === "published"
        ? "Artikel berhasil diterbitkan."
        : "Draf artikel berhasil disimpan."
    );

    setEditorOpen(false);
    setSaving(false);
    await loadData();
  };

  const changeStatus = async (
    article: Article,
    status: Article["status"]
  ) => {
    const question =
      status === "published"
        ? "Terbitkan artikel ini?"
        : status === "archived"
          ? "Arsipkan artikel ini?"
          : "Kembalikan artikel ini menjadi draf?";

    if (!window.confirm(question)) return;

    setError("");
    setMessage("");

    const { error: updateError } = await supabase
      .from("news_articles")
      .update({
        status,
        published_at:
          status === "published"
            ? article.published_at || new Date().toISOString()
            : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", article.id);

    if (updateError) {
      setError("Gagal mengubah status: " + updateError.message);
      return;
    }

    setMessage("Status artikel berhasil diperbarui.");
    await loadData();
  };

  const deleteArticle = async (article: Article) => {
    if (
      !window.confirm(
        `Hapus artikel "${article.title}" secara permanen?`
      )
    ) {
      return;
    }

    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("news_articles")
      .delete()
      .eq("id", article.id);

    if (deleteError) {
      setError("Gagal menghapus artikel: " + deleteError.message);
      return;
    }

    setMessage("Artikel berhasil dihapus.");
    await loadData();
  };

  const filteredArticles = articles.filter((article) => {
    const term = search.toLowerCase();

    const matchesSearch =
      article.title.toLowerCase().includes(term) ||
      article.slug.toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === "all" || article.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = {
    all: articles.length,
    draft: articles.filter((a) => a.status === "draft").length,
    published: articles.filter((a) => a.status === "published").length,
    archived: articles.filter((a) => a.status === "archived").length,
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F1ECE6] px-4 pb-24 pt-7">
        <div className="mx-auto max-w-6xl">
          <div className="mb-7 h-48 animate-pulse rounded-[30px] bg-[#E5DED4]" />
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-[22px] bg-white"
              />
            ))}
          </div>
          <ArticleSkeleton />
        </div>
      </main>
    );
  }

  if (!authorized) return null;

  return (
    <main className="min-h-screen bg-[#F1ECE6] px-4 pb-28 pt-6 text-[#26342A]">
      <div className="mx-auto max-w-6xl">
        {/* HEADER */}
        <header className="relative mb-7 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#193C29] via-[#214D32] to-[#326B48] p-5 text-white shadow-[0_14px_35px_rgba(25,60,41,0.15)] sm:p-7">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -right-2 -top-12 h-44 w-44 rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-white/[0.04] blur-3xl" />

          <div className="relative">
            <div className="mb-8 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-1.5">
                  <Image
                    src="/icon-512.png"
                    alt="Pajara Studio"
                    width={44}
                    height={44}
                    className="h-full w-full rounded-xl object-contain"
                    priority
                  />
                </div>
                <div>
                  <p className="text-[11px] font-extrabold tracking-[0.18em]">
                    PAJARA STUDIO
                  </p>
                  <p className="mt-0.5 text-[10px] text-white/55">
                    Admin Workspace
                  </p>
                </div>
              </div>

              <span className="hidden rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[9px] font-bold tracking-[0.15em] text-white/75 sm:inline-flex">
                CONTENT MANAGEMENT
              </span>
            </div>

            <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <p className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[#D8C3A7]">
                  EDITORIAL WORKSPACE
                </p>

                <h1 className="font-serif text-3xl leading-tight sm:text-[39px]">
                  Pajara News
                </h1>

                <p className="mt-2 max-w-md text-xs leading-6 text-white/65 sm:text-sm">
                  Kelola artikel, edukasi, dan berita Pajara Studio dalam
                  satu ruang editorial.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/15 bg-white/[0.09] px-3 py-1.5 text-[10px] text-white/80">
                    {stats.published} Artikel Terbit
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/[0.09] px-3 py-1.5 text-[10px] text-white/80">
                    {stats.all} Total Artikel
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={openNewArticle}
                className="flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-white px-4 py-3 text-xs font-bold text-[#214D32] shadow-lg transition hover:bg-[#F7F4EE]"
              >
                <span className="text-lg leading-none">+</span>
                Tulis Artikel
              </button>
            </div>
          </div>
        </header>

        {/* NOTIFICATIONS */}
        {message && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#CFE3D0] bg-[#E7F0E7] px-4 py-3 text-xs font-medium text-[#214D32]">
            <span className="text-base">✓</span>
            <span className="pt-0.5">{message}</span>
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-100 bg-[#FCE8E8] px-4 py-3 text-xs font-medium text-[#B93838]">
            <span className="text-base">!</span>
            <span className="pt-0.5">{error}</span>
          </div>
        )}

        {/* STATISTICS */}
        <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Semua Artikel"
            value={stats.all}
            tone="green"
            active={statusFilter === "all"}
            onClick={() => setStatusFilter("all")}
            icon={<span className="text-lg">▤</span>}
          />

          <StatCard
            label="Draf"
            value={stats.draft}
            tone="amber"
            active={statusFilter === "draft"}
            onClick={() => setStatusFilter("draft")}
            icon={<span className="text-lg">✎</span>}
          />

          <StatCard
            label="Sudah Terbit"
            value={stats.published}
            tone="green"
            active={statusFilter === "published"}
            onClick={() => setStatusFilter("published")}
            icon={<span className="text-lg">✓</span>}
          />

          <StatCard
            label="Diarsipkan"
            value={stats.archived}
            tone="brown"
            active={statusFilter === "archived"}
            onClick={() => setStatusFilter("archived")}
            icon={<span className="text-lg">◷</span>}
          />
        </section>

        {/* EDITOR */}
        {editorOpen && (
          <section className="mb-7 overflow-hidden rounded-[26px] border border-[#E7DFD5] bg-white shadow-[0_5px_25px_rgba(40,50,35,0.035)]">
            <div className="h-1 bg-gradient-to-r from-[#214D32] via-[#2F6B45] to-[#8A6A4A]" />

            <div className="p-5 sm:p-7">
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="mb-1 text-[10px] font-bold tracking-[0.16em] text-[#8A6A4A]">
                    EDITORIAL WORKSPACE
                  </p>
                  <h2 className="font-serif text-2xl text-[#214D32]">
                    {editingId ? "Edit Artikel" : "Artikel Baru"}
                  </h2>
                  <p className="mt-1 text-xs text-[#777D75]">
                    Lengkapi informasi artikel sebelum menyimpan.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  disabled={saving || uploading}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E7DFD5] text-lg text-[#777D75] transition hover:bg-[#F7F4EE] disabled:opacity-50"
                  aria-label="Tutup editor"
                >
                  ×
                </button>
              </div>

              <div className="grid gap-5">
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#214D32]">
                    Judul Artikel *
                  </label>
                  <input
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="Contoh: Mengenal Identitas Visual Brand"
                    className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm text-[#26342A] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#214D32]">
                    Slug URL
                  </label>
                  <input
                    value={form.slug}
                    onChange={(e) => updateField("slug", e.target.value)}
                    placeholder="mengenal-identitas-visual-brand"
                    className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm text-[#26342A] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  />
                  <p className="mt-1.5 text-[11px] text-[#777D75]">
                    Alamat artikel nantinya menggunakan slug ini.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#214D32]">
                    Kategori
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) =>
                      updateField("category_id", e.target.value)
                    }
                    className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm text-[#26342A] outline-none transition focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  >
                    <option value="">Pilih kategori</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#214D32]">
                    Gambar Sampul Artikel
                  </label>

                  <div className="rounded-2xl border border-dashed border-[#DDD5CA] bg-[#FFFEFC] p-4">
                    {form.cover_image ? (
                      <img
                        src={form.cover_image}
                        alt="Preview sampul artikel"
                        className="mb-4 aspect-video w-full max-w-lg rounded-xl border border-[#E7DFD5] object-cover"
                      />
                    ) : (
                      <div className="mb-4 flex aspect-video w-full max-w-lg flex-col items-center justify-center rounded-xl bg-[#F1ECE6] text-[#777D75]">
                        <span className="text-3xl text-[#8A6A4A]">＋</span>
                        <span className="mt-2 text-xs">
                          Belum ada gambar sampul
                        </span>
                      </div>
                    )}

                    <label className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#214D32] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#2F6B45]">
                      {uploading ? "Mengunggah gambar..." : "Upload Gambar"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void handleCoverUpload(e)}
                        disabled={uploading || saving}
                        className="hidden"
                      />
                    </label>

                    <p className="mt-2 text-[11px] leading-5 text-[#777D75]">
                      JPG, PNG, atau WebP. Ukuran maksimal 5 MB.
                    </p>

                    {form.cover_image && (
                      <button
                        type="button"
                        onClick={() => updateField("cover_image", "")}
                        disabled={uploading || saving}
                        className="mt-3 block text-[11px] font-semibold text-[#B93838] hover:underline disabled:opacity-50"
                      >
                        Hapus pilihan sampul
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#214D32]">
                    URL Gambar Sampul (Opsional)
                  </label>
                  <input
                    value={form.cover_image}
                    onChange={(e) =>
                      updateField("cover_image", e.target.value)
                    }
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm text-[#26342A] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  />
                  <p className="mt-1.5 text-[11px] text-[#777D75]">
                    Bisa upload langsung atau memasukkan URL gambar manual.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#214D32]">
                    Ringkasan Artikel
                  </label>
                  <textarea
                    value={form.summary}
                    onChange={(e) =>
                      updateField("summary", e.target.value)
                    }
                    placeholder="Ringkasan singkat untuk kartu artikel..."
                    rows={3}
                    className="w-full resize-y rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm leading-7 text-[#26342A] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#214D32]">
                    Isi Artikel *
                  </label>
                  <textarea
                    value={form.content}
                    onChange={(e) =>
                      updateField("content", e.target.value)
                    }
                    placeholder="Tulis isi artikel di sini..."
                    rows={12}
                    className="w-full resize-y rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm leading-7 text-[#26342A] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-[#F0ECE6] pt-5">
                <button
                  type="button"
                  disabled={saving || uploading}
                  onClick={() => void saveArticle("draft")}
                  className="rounded-xl border border-[#E7DFD5] bg-white px-5 py-3 text-xs font-bold text-[#214D32] transition hover:bg-[#F7F4EE] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan Draf"}
                </button>

                <button
                  type="button"
                  disabled={saving || uploading}
                  onClick={() => void saveArticle("published")}
                  className="rounded-xl bg-[#214D32] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#2F6B45] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Terbitkan"}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ARTICLE LIST */}
        <section className="overflow-hidden rounded-[26px] border border-[#E7DFD5] bg-white shadow-[0_5px_25px_rgba(40,50,35,0.035)]">
          <div className="h-1 bg-gradient-to-r from-[#214D32] via-[#2F6B45] to-[#8A6A4A]" />

          <div className="p-5 sm:p-7">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-5 w-1 rounded-full bg-[#2F6B45]" />
                  <h2 className="font-serif text-xl text-[#214D32]">
                    Daftar Artikel
                  </h2>
                </div>
                <p className="text-xs text-[#777D75]">
                  {filteredArticles.length} artikel ditemukan
                </p>
              </div>

              <button
                type="button"
                onClick={() => void loadData()}
                className="flex items-center justify-center gap-2 self-start rounded-xl border border-[#E7DFD5] bg-white px-4 py-2.5 text-xs font-bold text-[#214D32] transition hover:bg-[#F7F4EE] sm:self-auto"
              >
                <span>↻</span>
                Muat Ulang
              </button>
            </div>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau slug artikel..."
              className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm text-[#26342A] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
            />

            <div className="mb-5 mt-4 flex flex-wrap gap-2">
              {[
                ["all", "Semua"],
                ["draft", "Draf"],
                ["published", "Terbit"],
                ["archived", "Arsip"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatusFilter(value)}
                  className={`rounded-full border px-4 py-2 text-[11px] font-semibold transition ${
                    statusFilter === value
                      ? "border-[#214D32] bg-[#E7F0E7] text-[#214D32]"
                      : "border-[#E7DFD5] bg-white text-[#777D75] hover:bg-[#F7F4EE]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {filteredArticles.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DDD5CA] bg-[#FFFEFC] px-5 py-12 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2E8DD] text-xl text-[#8A6A4A]">
                  ✎
                </div>
                <h3 className="font-serif text-lg text-[#214D32]">
                  Belum Ada Artikel
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#777D75]">
                  Belum ada artikel yang sesuai. Buat artikel pertama untuk
                  mulai mengisi Pajara News.
                </p>
                <button
                  type="button"
                  onClick={openNewArticle}
                  className="mt-5 rounded-xl bg-[#214D32] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#2F6B45]"
                >
                  Tulis Artikel Pertama
                </button>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredArticles.map((article) => (
                  <article
                    key={article.id}
                    className="overflow-hidden rounded-[23px] border border-[#E7DFD5] bg-[#FFFEFC] p-4 transition hover:border-[#D5C9B9] hover:shadow-[0_8px_24px_rgba(40,50,35,0.045)] sm:p-5"
                  >
                    <div className="flex min-w-0 flex-col gap-4 sm:flex-row">
                      {article.cover_image ? (
                        <img
                          src={article.cover_image}
                          alt={`Sampul ${article.title}`}
                          className="aspect-video w-full shrink-0 rounded-xl border border-[#E7DFD5] bg-[#F1ECE6] object-cover sm:aspect-square sm:w-28"
                        />
                      ) : (
                        <div className="flex aspect-video w-full shrink-0 items-center justify-center rounded-xl bg-[#E7F0E7] font-serif text-2xl font-bold text-[#214D32] sm:aspect-square sm:w-28">
                          PN
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-3 py-1.5 text-[10px] font-bold ${
                              article.status === "published"
                                ? "border-[#D4E5D4] bg-[#E7F0E7] text-[#214D32]"
                                : article.status === "archived"
                                  ? "border-[#E7DFD5] bg-[#ECECEC] text-[#626262]"
                                  : "border-[#E7DFD5] bg-[#F2E8DD] text-[#8A6A4A]"
                            }`}
                          >
                            {statusLabel(article.status)}
                          </span>

                          <span className="text-[10px] text-[#898D85]">
                            {formatDate(
                              article.status === "published"
                                ? article.published_at
                                : article.created_at
                            )}
                          </span>
                        </div>

                        <h3 className="break-words font-serif text-lg leading-snug text-[#214D32]">
                          {article.title}
                        </h3>

                        <p className="mt-1 break-all text-[11px] text-[#8A6A4A]">
                          /{article.slug}
                        </p>

                        {article.summary && (
                          <p className="mt-3 line-clamp-3 break-words text-xs leading-6 text-[#777D75]">
                            {article.summary}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#EEE8E0] pt-4">
                      <button
                        type="button"
                        onClick={() => openEditArticle(article)}
                        className="rounded-xl border border-[#E7DFD5] bg-white px-4 py-2.5 text-[11px] font-bold text-[#214D32] transition hover:bg-[#E7F0E7]"
                      >
                        Edit
                      </button>

                      {article.status !== "published" && (
                        <button
                          type="button"
                          onClick={() =>
                            void changeStatus(article, "published")
                          }
                          className="rounded-xl border border-[#D4E5D4] bg-[#E7F0E7] px-4 py-2.5 text-[11px] font-bold text-[#214D32] transition hover:bg-[#D9E9D9]"
                        >
                          Terbitkan
                        </button>
                      )}

                      {article.status === "published" && (
                        <button
                          type="button"
                          onClick={() =>
                            void changeStatus(article, "draft")
                          }
                          className="rounded-xl border border-[#E7DFD5] bg-white px-4 py-2.5 text-[11px] font-bold text-[#8A6A4A] transition hover:bg-[#F2E8DD]"
                        >
                          Jadikan Draf
                        </button>
                      )}

                      {article.status !== "archived" && (
                        <button
                          type="button"
                          onClick={() =>
                            void changeStatus(article, "archived")
                          }
                          className="rounded-xl border border-[#E7DFD5] bg-white px-4 py-2.5 text-[11px] font-bold text-[#777D75] transition hover:bg-[#F1ECE6]"
                        >
                          Arsip
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => void deleteArticle(article)}
                        className="rounded-xl border border-[#F0D7D7] bg-[#FFF7F7] px-4 py-2.5 text-[11px] font-bold text-[#B93838] transition hover:bg-[#FCE8E8]"
                      >
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="flex flex-col items-center justify-center gap-2 py-8 text-center">
          <Image
            src="/icon-192.png"
            alt="Pajara Studio"
            width={30}
            height={30}
            className="rounded-lg object-contain opacity-80"
          />
          <p className="text-[10px] tracking-wide text-[#898D85]">
            PAJARA STUDIO · Berakar di Tanah Pasundan.
          </p>
        </footer>
      </div>
    </main>
  );
}
