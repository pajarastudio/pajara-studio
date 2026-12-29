"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Image from "next/image";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

const BUCKET = "pajara-portfolio";
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

type Portfolio = {
  id: string;
  title: string;
  category: string | null;
  description: string | null;
  image_path: string;
  project_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

const EMPTY_FORM = {
  title: "",
  category: "",
  description: "",
  project_url: "",
  image_path: "",
  is_featured: false,
  is_active: true,
  sort_order: "0",
};

function getStoragePath(value: string): string | null {
  if (!value || /^https?:\/\//i.test(value)) return null;

  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = value.indexOf(marker);

  if (index >= 0) {
    return decodeURIComponent(value.slice(index + marker.length));
  }

  if (!value.startsWith("/") && !value.includes("://")) {
    return value;
  }

  return null;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function StatCard({
  label,
  value,
  icon,
  active,
  onClick,
  tone = "green",
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
  tone?: "green" | "amber" | "red" | "brown";
}) {
  const tones = {
    green: {
      icon: "bg-[#E7F0E7] text-[#2F6B45]",
      glow: "bg-[#2F6B45]/10",
    },
    amber: {
      icon: "bg-[#F8EEDC] text-[#A87529]",
      glow: "bg-[#C28A36]/10",
    },
    red: {
      icon: "bg-[#F9E7E5] text-[#B93838]",
      glow: "bg-[#B93838]/10",
    },
    brown: {
      icon: "bg-[#F2E8DD] text-[#8A6A4A]",
      glow: "bg-[#8A6A4A]/10",
    },
  };

  const current = tones[tone];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative overflow-hidden rounded-[22px] border bg-white p-4 text-left shadow-[0_5px_20px_rgba(40,50,40,0.035)] transition hover:-translate-y-0.5 hover:shadow-md ${
        active
          ? "border-[#2F6B45] ring-2 ring-[#2F6B45]/10"
          : "border-[#E7DFD5]"
      }`}
    >
      <div
        className={`absolute -right-5 -top-5 h-20 w-20 rounded-full blur-2xl ${current.glow}`}
      />

      <div className="relative flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#777D75] sm:text-xs">
          {label}
        </span>
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${current.icon}`}
        >
          {icon}
        </span>
      </div>

      <div className="relative mt-3 font-serif text-[29px] font-bold leading-none text-[#214D32]">
        {value}
      </div>
    </button>
  );
}

function PortfolioSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-[24px] border border-[#E7DFD5] bg-white"
        >
          <div className="aspect-[4/3] animate-pulse bg-[#EAE6DF]" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-1/3 animate-pulse rounded bg-[#EAE6DF]" />
            <div className="h-5 w-2/3 animate-pulse rounded bg-[#EAE6DF]" />
            <div className="h-3 w-full animate-pulse rounded bg-[#EAE6DF]" />
            <div className="h-8 w-full animate-pulse rounded-lg bg-[#EAE6DF]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PortfoliosAdminPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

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

    const { data, error: queryError } = await supabase
      .from("portfolios")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (queryError) {
      setError("Gagal memuat portofolio: " + queryError.message);
    } else {
      setPortfolios((data || []) as Portfolio[]);
    }

    setLoading(false);
  }, [router]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSelectedFile(null);
    setMessage("");
    setError("");
    setEditorOpen(true);
  };

  const openEdit = (item: Portfolio) => {
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      category: item.category || "",
      description: item.description || "",
      project_url: item.project_url || "",
      image_path: item.image_path || "",
      is_featured: item.is_featured,
      is_active: item.is_active,
      sort_order: String(item.sort_order ?? 0),
    });
    setSelectedFile(null);
    setMessage("");
    setError("");
    setEditorOpen(true);
  };

  const updateField = (
    field: keyof typeof EMPTY_FORM,
    value: string | boolean
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    if (!file.type.startsWith("image/")) {
      setError("Pilih file gambar yang valid.");
      return null;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Ukuran gambar maksimal 10 MB.");
      return null;
    }

    setUploading(true);

    const safeName = file.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9._-]/g, "-");

    const path = `${Date.now()}-${crypto.randomUUID()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      setError("Upload gambar gagal: " + uploadError.message);
      setUploading(false);
      return null;
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

    setUploading(false);
    return data.publicUrl;
  };

  const savePortfolio = async () => {
    setError("");
    setMessage("");

    if (!form.title.trim()) {
      setError("Judul karya wajib diisi.");
      return;
    }

    if (!form.image_path.trim() && !selectedFile) {
      setError("Gambar karya wajib diunggah atau URL gambar diisi.");
      return;
    }

    if (
      form.project_url.trim() &&
      !/^https?:\/\//i.test(form.project_url.trim())
    ) {
      setError("Tautan proyek harus diawali https:// atau http://.");
      return;
    }

    const order = Number(form.sort_order);

    if (!Number.isInteger(order)) {
      setError("Urutan harus berupa bilangan bulat.");
      return;
    }

    setSaving(true);

    let imagePath = form.image_path.trim();

    if (selectedFile) {
      const uploaded = await uploadImage(selectedFile);

      if (!uploaded) {
        setSaving(false);
        return;
      }

      imagePath = uploaded;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category.trim() || null,
      description: form.description.trim() || null,
      image_path: imagePath,
      project_url: form.project_url.trim() || null,
      is_featured: form.is_featured,
      is_active: form.is_active,
      sort_order: order,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase
          .from("portfolios")
          .update(payload)
          .eq("id", editingId)
      : await supabase.from("portfolios").insert(payload);

    if (result.error) {
      setError("Gagal menyimpan karya: " + result.error.message);
      setSaving(false);
      return;
    }

    setMessage(
      editingId
        ? "Portofolio berhasil diperbarui."
        : "Portofolio baru berhasil ditambahkan."
    );

    setEditorOpen(false);
    setSelectedFile(null);
    setSaving(false);
    await loadData();
  };

  const toggleActive = async (item: Portfolio) => {
    setError("");
    setMessage("");

    const { error: updateError } = await supabase
      .from("portfolios")
      .update({
        is_active: !item.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (updateError) {
      setError("Gagal mengubah status: " + updateError.message);
      return;
    }

    setMessage(
      item.is_active
        ? "Karya berhasil disembunyikan."
        : "Karya berhasil diaktifkan."
    );

    await loadData();
  };

  const toggleFeatured = async (item: Portfolio) => {
    setError("");
    setMessage("");

    const { error: updateError } = await supabase
      .from("portfolios")
      .update({
        is_featured: !item.is_featured,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (updateError) {
      setError("Gagal mengubah unggulan: " + updateError.message);
      return;
    }

    setMessage(
      item.is_featured
        ? "Status unggulan dihapus."
        : "Karya ditandai sebagai unggulan."
    );

    await loadData();
  };

  const deletePortfolio = async (item: Portfolio) => {
    if (
      !window.confirm(
        `Hapus karya "${item.title}" secara permanen? Tindakan ini tidak bisa dibatalkan.`
      )
    ) {
      return;
    }

    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("portfolios")
      .delete()
      .eq("id", item.id);

    if (deleteError) {
      setError("Gagal menghapus karya: " + deleteError.message);
      return;
    }

    const path = getStoragePath(item.image_path);

    if (path) {
      const { error: storageError } = await supabase.storage
        .from(BUCKET)
        .remove([path]);

      if (storageError) {
        setMessage(
          "Data karya terhapus, tetapi file gambar gagal dihapus: " +
            storageError.message
        );
      } else {
        setMessage("Karya berhasil dihapus.");
      }
    } else {
      setMessage("Karya berhasil dihapus.");
    }

    await loadData();
  };

  const filtered = portfolios.filter((item) => {
    const term = search.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(term) ||
      (item.category || "").toLowerCase().includes(term) ||
      (item.description || "").toLowerCase().includes(term);

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && item.is_active) ||
      (filter === "hidden" && !item.is_active) ||
      (filter === "featured" && item.is_featured);

    return matchesSearch && matchesFilter;
  });

  const stats = {
    all: portfolios.length,
    active: portfolios.filter((p) => p.is_active).length,
    hidden: portfolios.filter((p) => !p.is_active).length,
    featured: portfolios.filter((p) => p.is_featured).length,
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F1ECE6] px-4 pb-24 pt-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 h-48 animate-pulse rounded-[30px] bg-[#214D32]/15" />
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-[22px] bg-white"
              />
            ))}
          </div>
          <PortfolioSkeleton />
        </div>
      </main>
    );
  }

  if (!authorized) return null;

  return (
    <main className="min-h-screen bg-[#F1ECE6] px-4 pb-24 pt-6 text-[#26342A] sm:px-6 sm:pt-8">
      <div className="mx-auto max-w-6xl">
        {/* HEADER */}
        <header className="relative mb-6 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#193C29] via-[#214D32] to-[#326B48] p-5 text-white shadow-[0_14px_35px_rgba(25,60,41,0.16)] sm:p-7">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-12 h-44 w-44 rounded-full bg-white/[0.045]" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-[#8A6A4A]/15 blur-3xl" />

          <div className="relative">
            <div className="mb-8 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-1.5 shadow-inner">
                  <Image
                    src="/icon-512.png"
                    alt="Pajara Studio"
                    width={40}
                    height={40}
                    className="h-full w-full rounded-xl object-contain"
                  />
                </div>

                <div>
                  <p className="text-[11px] font-bold tracking-[2px] text-white">
                    PAJARA STUDIO
                  </p>
                  <p className="mt-0.5 text-[10px] text-white/60">
                    Admin Workspace
                  </p>
                </div>
              </div>

              <span className="hidden rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] font-bold tracking-[1.5px] text-white/80 sm:inline-flex">
                CONTENT MANAGEMENT
              </span>
            </div>

            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <div className="mb-2 text-[10px] font-bold tracking-[2px] text-[#D5B997]">
                  STUDIO CONTENT
                </div>

                <h1 className="font-serif text-[34px] font-bold leading-tight tracking-tight sm:text-[42px]">
                  Portofolio
                </h1>

                <p className="mt-2 max-w-xl text-xs leading-6 text-white/70 sm:text-sm">
                  Kelola karya, proyek desain, dan karya unggulan Pajara Studio.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-medium text-white/90">
                    {stats.active} Karya Aktif
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-medium text-white/90">
                    {stats.featured} Karya Unggulan
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={openNew}
                className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white px-5 py-3 text-xs font-bold text-[#214D32] shadow-lg transition hover:bg-[#F7F4EE] active:scale-[0.98]"
              >
                <span className="text-base leading-none">+</span>
                Tambah Karya
              </button>
            </div>
          </div>
        </header>

        {/* NOTIFICATIONS */}
        {message && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#C9DDCA] bg-[#E7F0E7] px-4 py-3.5 text-xs leading-5 text-[#214D32]">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2F6B45] text-[10px] text-white">
              ✓
            </span>
            <span className="flex-1">{message}</span>
            <button
              type="button"
              onClick={() => setMessage("")}
              className="text-[#214D32]/60"
            >
              ✕
            </button>
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#F0D7D7] bg-[#FFF0F0] px-4 py-3.5 text-xs leading-5 text-[#B93838]">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B93838] text-[10px] text-white">
              !
            </span>
            <span className="flex-1">{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="text-[#B93838]/60"
            >
              ✕
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Semua Karya"
            value={stats.all}
            active={filter === "all"}
            onClick={() => setFilter("all")}
            tone="green"
            icon={<span className="text-lg">▦</span>}
          />
          <StatCard
            label="Aktif"
            value={stats.active}
            active={filter === "active"}
            onClick={() => setFilter("active")}
            tone="green"
            icon={<span className="text-lg">✓</span>}
          />
          <StatCard
            label="Disembunyikan"
            value={stats.hidden}
            active={filter === "hidden"}
            onClick={() => setFilter("hidden")}
            tone="amber"
            icon={<span className="text-lg">◉</span>}
          />
          <StatCard
            label="Unggulan"
            value={stats.featured}
            active={filter === "featured"}
            onClick={() => setFilter("featured")}
            tone="brown"
            icon={<span className="text-lg">✦</span>}
          />
        </section>

        {/* EDITOR */}
        {editorOpen && (
          <section className="mb-7 overflow-hidden rounded-[26px] border border-[#E7DFD5] bg-white shadow-[0_8px_25px_rgba(40,50,40,0.04)]">
            <div className="border-b border-[#E7DFD5] bg-[#FFFEFC] px-5 py-5 sm:px-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="mb-1 text-[9px] font-bold tracking-[1.8px] text-[#8A6A4A]">
                    PORTFOLIO EDITOR
                  </div>
                  <h2 className="font-serif text-xl font-bold text-[#214D32]">
                    {editingId ? "Edit Karya" : "Tambah Karya Baru"}
                  </h2>
                  <p className="mt-1 text-[11px] text-[#777D75]">
                    Lengkapi informasi karya Pajara Studio.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-xl border border-[#E7DFD5] bg-white px-3 py-2 text-[11px] font-semibold text-[#777D75] transition hover:bg-[#F7F4EE]"
                >
                  Tutup
                </button>
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[11px] font-bold text-[#214D32]">
                    Judul Karya *
                  </label>
                  <input
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="Contoh: Ayam Goreng Kremes"
                    className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm outline-none transition placeholder:text-[#AAA69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-bold text-[#214D32]">
                    Kategori
                  </label>
                  <input
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                    placeholder="Contoh: Logo & Branding"
                    className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm outline-none transition placeholder:text-[#AAA69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-bold text-[#214D32]">
                  Deskripsi Karya
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Ceritakan singkat tentang proyek ini..."
                  rows={4}
                  className="w-full resize-y rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-[#AAA69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-bold text-[#214D32]">
                  Gambar Karya *
                </label>

                <div className="rounded-2xl border border-dashed border-[#CFC5B8] bg-[#FFFEFC] p-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      setSelectedFile(e.target.files?.[0] || null);
                      setError("");
                    }}
                    className="block w-full text-xs text-[#777D75] file:mr-3 file:rounded-lg file:border-0 file:bg-[#E7F0E7] file:px-3 file:py-2 file:text-[11px] file:font-bold file:text-[#214D32]"
                  />
                  <p className="mt-2 text-[10px] leading-5 text-[#777D75]">
                    Format gambar umum, maksimal 10 MB. Gambar baru akan
                    menggantikan gambar sebelumnya.
                  </p>
                </div>

                {selectedFile && previewUrl ? (
                  <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-[#E7DFD5] bg-[#F7F4EE] p-3">
                    <img
                      src={previewUrl}
                      alt="Pratinjau gambar baru"
                      className="h-20 w-20 rounded-xl border border-[#E7DFD5] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-[#214D32]">
                        Gambar baru
                      </p>
                      <p className="mt-1 break-all text-[10px] text-[#777D75]">
                        {selectedFile.name}
                      </p>
                    </div>
                  </div>
                ) : form.image_path ? (
                  <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E7DFD5] bg-[#F7F4EE] p-3">
                    <img
                      src={form.image_path}
                      alt="Gambar portofolio"
                      className="h-20 w-20 rounded-xl border border-[#E7DFD5] object-cover"
                    />
                    <span className="text-[11px] font-semibold text-[#214D32]">
                      Gambar saat ini
                    </span>
                  </div>
                ) : null}
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-bold text-[#214D32]">
                  URL Gambar (opsional)
                </label>
                <input
                  value={form.image_path}
                  onChange={(e) => {
                    updateField("image_path", e.target.value);
                    setSelectedFile(null);
                  }}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm outline-none transition placeholder:text-[#AAA69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                />
                <p className="mt-1.5 text-[10px] text-[#777D75]">
                  Gunakan URL gambar publik jika tidak mengunggah file.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[11px] font-bold text-[#214D32]">
                    Tautan Proyek (opsional)
                  </label>
                  <input
                    value={form.project_url}
                    onChange={(e) =>
                      updateField("project_url", e.target.value)
                    }
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm outline-none transition placeholder:text-[#AAA69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-bold text-[#214D32]">
                    Urutan Tampilan
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={form.sort_order}
                    onChange={(e) =>
                      updateField("sort_order", e.target.value)
                    }
                    className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm outline-none transition focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  />
                  <p className="mt-1.5 text-[10px] text-[#777D75]">
                    Angka lebih kecil ditampilkan lebih dahulu.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E7DFD5] bg-[#FFFEFC] p-4 transition hover:border-[#2F6B45]/40">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      updateField("is_featured", e.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-[#2F6B45]"
                  />
                  <span>
                    <strong className="block text-xs text-[#214D32]">
                      Karya unggulan
                    </strong>
                    <small className="mt-1 block text-[10px] leading-5 text-[#777D75]">
                      Tandai sebagai salah satu karya pilihan.
                    </small>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E7DFD5] bg-[#FFFEFC] p-4 transition hover:border-[#2F6B45]/40">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      updateField("is_active", e.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-[#2F6B45]"
                  />
                  <span>
                    <strong className="block text-xs text-[#214D32]">
                      Karya aktif
                    </strong>
                    <small className="mt-1 block text-[10px] leading-5 text-[#777D75]">
                      Karya aktif dapat ditampilkan website setelah integrasi.
                    </small>
                  </span>
                </label>
              </div>

              <div className="flex flex-col-reverse justify-end gap-2 border-t border-[#E7DFD5] pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  disabled={saving || uploading}
                  className="rounded-xl border border-[#E7DFD5] bg-white px-5 py-3 text-xs font-bold text-[#777D75] transition hover:bg-[#F7F4EE] disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={() => void savePortfolio()}
                  disabled={saving || uploading}
                  className="rounded-xl bg-[#214D32] px-6 py-3 text-xs font-bold text-white shadow-md shadow-[#214D32]/15 transition hover:bg-[#2F6B45] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {uploading
                    ? "Mengunggah gambar..."
                    : saving
                      ? "Menyimpan..."
                      : editingId
                        ? "Simpan Perubahan"
                        : "Simpan Karya"}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* PORTFOLIO LIST */}
        <section className="overflow-hidden rounded-[26px] border border-[#E7DFD5] bg-white p-4 shadow-[0_8px_25px_rgba(40,50,40,0.035)] sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-1 h-8 w-1 rounded-full bg-gradient-to-b from-[#2F6B45] to-[#8A6A4A]" />
              <div>
                <h2 className="font-serif text-xl font-bold text-[#214D32]">
                  Daftar Karya
                </h2>
                <p className="mt-1 text-[11px] text-[#777D75]">
                  {filtered.length} karya ditemukan
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void loadData()}
              className="flex items-center gap-2 rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-3 py-2.5 text-[10px] font-bold text-[#214D32] transition hover:bg-[#F7F4EE]"
            >
              <span className="text-sm">↻</span>
              <span className="hidden sm:inline">Muat Ulang</span>
            </button>
          </div>

          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8A6A4A]">
              ⌕
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, kategori, atau deskripsi..."
              className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] py-3 pl-10 pr-4 text-xs outline-none transition placeholder:text-[#AAA69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
            />
          </div>

          <div className="my-5 flex flex-wrap gap-2">
            {[
              ["all", "Semua"],
              ["active", "Aktif"],
              ["hidden", "Disembunyikan"],
              ["featured", "Unggulan"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`rounded-full border px-3.5 py-2 text-[10px] font-semibold transition ${
                  filter === value
                    ? "border-[#214D32] bg-[#214D32] text-white shadow-sm"
                    : "border-[#E7DFD5] bg-white text-[#777D75] hover:border-[#2F6B45] hover:text-[#214D32]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E7DFD5] bg-[#FFFEFC] px-4 py-14 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2E8DD] font-serif text-2xl text-[#8A6A4A]">
                ✳
              </div>

              <h3 className="font-serif text-lg font-bold text-[#214D32]">
                Belum Ada Karya Ditemukan
              </h3>

              <p className="mt-2 max-w-xs text-[11px] leading-5 text-[#777D75]">
                Tambahkan karya desain pertama atau ubah kata pencarian dan
                filter.
              </p>

              <button
                type="button"
                onClick={openNew}
                className="mt-5 rounded-xl bg-[#214D32] px-5 py-3 text-[11px] font-bold text-white transition hover:bg-[#2F6B45]"
              >
                + Tambah Karya
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="group min-w-0 overflow-hidden rounded-[22px] border border-[#E7DFD5] bg-[#FFFEFC] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(40,50,40,0.08)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#F1ECE6]">
                    <img
                      src={item.image_path}
                      alt={item.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />

                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[9px] font-bold shadow-sm ${
                          item.is_active
                            ? "bg-[#E7F0E7] text-[#214D32]"
                            : "bg-[#ECECEC] text-[#626262]"
                        }`}
                      >
                        {item.is_active ? "Aktif" : "Disembunyikan"}
                      </span>

                      {item.is_featured && (
                        <span className="rounded-full bg-[#F2E8DD] px-2.5 py-1 text-[9px] font-bold text-[#8A6A4A] shadow-sm">
                          ✦ Unggulan
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[1px] text-[#8A6A4A]">
                      {item.category || "Tanpa kategori"}
                    </div>

                    <h3 className="line-clamp-2 font-serif text-[17px] font-bold leading-snug text-[#214D32]">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="mt-2 line-clamp-3 text-[11px] leading-[1.7] text-[#777D75]">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E7DFD5] pt-3 text-[9px] text-[#898B83]">
                      <span>Urutan {item.sort_order}</span>
                      <span>{formatDate(item.created_at)}</span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="rounded-lg border border-[#D9E4D9] bg-[#E7F0E7] px-3 py-2.5 text-[10px] font-bold text-[#214D32] transition hover:bg-[#DCEBDD]"
                      >
                        Edit Karya
                      </button>

                      <button
                        type="button"
                        onClick={() => void toggleFeatured(item)}
                        className="rounded-lg border border-[#E7DFD5] bg-white px-2 py-2.5 text-[10px] font-semibold text-[#8A6A4A] transition hover:bg-[#F2E8DD]"
                      >
                        {item.is_featured
                          ? "Hapus Unggulan"
                          : "Jadikan Unggulan"}
                      </button>

                      <button
                        type="button"
                        onClick={() => void toggleActive(item)}
                        className="rounded-lg border border-[#E7DFD5] bg-white px-2 py-2.5 text-[10px] font-semibold text-[#526257] transition hover:bg-[#F1ECE6]"
                      >
                        {item.is_active ? "Sembunyikan" : "Aktifkan"}
                      </button>

                      <button
                        type="button"
                        onClick={() => void deletePortfolio(item)}
                        className="rounded-lg border border-[#F0D7D7] bg-[#FFF7F7] px-3 py-2.5 text-[10px] font-bold text-[#B93838] transition hover:bg-[#FCE8E8]"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="flex flex-col items-center justify-center gap-2 py-8 text-center">
          <div className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-xl border border-[#E7DFD5] bg-white p-1 shadow-sm">
            <Image
              src="/icon-192.png"
              alt="Pajara Studio"
              width={28}
              height={28}
              className="h-full w-full object-contain"
            />
          </div>

          <p className="text-[10px] font-bold tracking-[1.5px] text-[#214D32]">
            PAJARA STUDIO
          </p>
          <p className="text-[10px] text-[#898B83]">
            Berakar di Tanah Pasundan.
          </p>
        </footer>
      </div>
    </main>
  );
}
