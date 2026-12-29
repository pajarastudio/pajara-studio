"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Image from "next/image";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type Testimonial = {
  id: string;
  customer_id: string | null;
  order_id: string | null;
  customer_name: string;
  content: string;
  rating: number | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

const EMPTY_FORM = {
  customer_name: "",
  content: "",
  rating: "5",
  is_published: false,
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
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
          <p
            className={`mt-2 font-serif text-[30px] leading-none ${selected.color}`}
          >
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

function TestimonialSkeleton() {
  return (
    <div className="grid gap-4">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-[24px] border border-[#E7DFD5] bg-white p-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-4 w-32 rounded bg-[#EAE6DF]" />
              <div className="h-3 w-24 rounded bg-[#F0ECE6]" />
            </div>
            <div className="h-7 w-24 rounded-full bg-[#F0ECE6]" />
          </div>
          <div className="mt-6 h-3 w-full rounded bg-[#F0ECE6]" />
          <div className="mt-2 h-3 w-4/5 rounded bg-[#F0ECE6]" />
          <div className="mt-5 h-9 w-32 rounded-xl bg-[#F0ECE6]" />
        </div>
      ))}
    </div>
  );
}

export default function TestimonialsAdminPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState<Testimonial[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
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
      setError("Akses hanya tersedia untuk admin Pajara Studio.");
      setLoading(false);
      return;
    }

    setAuthorized(true);

    const { data, error: queryError } = await supabase
      .from("testimonials")
      .select("*")
      .order("created_at", { ascending: false });

    if (queryError) {
      setError("Gagal memuat testimoni: " + queryError.message);
    } else {
      setItems((data || []) as Testimonial[]);
    }

    setLoading(false);
  }, [router]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setMessage("");
    setError("");
    setEditorOpen(true);
  };

  const openEdit = (item: Testimonial) => {
    setEditingId(item.id);
    setForm({
      customer_name: item.customer_name || "",
      content: item.content || "",
      rating: String(item.rating ?? 5),
      is_published: item.is_published,
    });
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

  const saveTestimonial = async () => {
    setError("");
    setMessage("");

    if (!form.customer_name.trim()) {
      setError("Nama pelanggan wajib diisi.");
      return;
    }

    if (!form.content.trim()) {
      setError("Isi testimoni wajib diisi.");
      return;
    }

    const rating = Number(form.rating);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError("Rating harus berupa angka 1 sampai 5.");
      return;
    }

    setSaving(true);

    const payload = {
      customer_name: form.customer_name.trim(),
      content: form.content.trim(),
      rating,
      is_published: form.is_published,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase
          .from("testimonials")
          .update(payload)
          .eq("id", editingId)
      : await supabase.from("testimonials").insert(payload);

    if (result.error) {
      setError("Gagal menyimpan testimoni: " + result.error.message);
      setSaving(false);
      return;
    }

    setMessage(
      editingId
        ? "Testimoni berhasil diperbarui."
        : "Testimoni berhasil ditambahkan."
    );

    setEditorOpen(false);
    setSaving(false);
    await loadData();
  };

  const togglePublished = async (item: Testimonial) => {
    setError("");
    setMessage("");

    const { error: updateError } = await supabase
      .from("testimonials")
      .update({
        is_published: !item.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (updateError) {
      setError("Gagal mengubah status: " + updateError.message);
      return;
    }

    setMessage(
      item.is_published
        ? "Testimoni berhasil disembunyikan."
        : "Testimoni berhasil diterbitkan."
    );

    await loadData();
  };

  const deleteTestimonial = async (item: Testimonial) => {
    if (
      !window.confirm(
        `Hapus testimoni dari "${item.customer_name}" secara permanen?`
      )
    ) {
      return;
    }

    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("testimonials")
      .delete()
      .eq("id", item.id);

    if (deleteError) {
      setError("Gagal menghapus testimoni: " + deleteError.message);
      return;
    }

    setMessage("Testimoni berhasil dihapus.");
    await loadData();
  };

  const filtered = items.filter((item) => {
    const term = search.toLowerCase();

    const matchesSearch =
      item.customer_name.toLowerCase().includes(term) ||
      item.content.toLowerCase().includes(term);

    const matchesFilter =
      filter === "all" ||
      (filter === "published" && item.is_published) ||
      (filter === "hidden" && !item.is_published);

    return matchesSearch && matchesFilter;
  });

  const stats = {
    all: items.length,
    published: items.filter((item) => item.is_published).length,
    hidden: items.filter((item) => !item.is_published).length,
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F1ECE6] px-4 pb-24 pt-7">
        <div className="mx-auto max-w-6xl">
          <div className="mb-7 h-48 animate-pulse rounded-[30px] bg-[#E5DED4]" />
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-[22px] bg-white"
              />
            ))}
          </div>
          <TestimonialSkeleton />
        </div>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="min-h-screen bg-[#F1ECE6] px-4 pb-24 pt-7">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-[24px] border border-red-100 bg-white p-6 text-sm text-red-700 shadow-sm">
            {error || "Akses admin diperlukan."}
          </div>
        </div>
      </main>
    );
  }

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
                  CUSTOMER EXPERIENCE
                </p>

                <h1 className="font-serif text-3xl leading-tight sm:text-[39px]">
                  Testimoni
                </h1>

                <p className="mt-2 max-w-md text-xs leading-6 text-white/65 sm:text-sm">
                  Kelola cerita dan pengalaman pelanggan Pajara Studio.
                  Pastikan setiap testimoni tersusun dengan baik.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/15 bg-white/[0.09] px-3 py-1.5 text-[10px] text-white/80">
                    {stats.published} Testimoni Terbit
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/[0.09] px-3 py-1.5 text-[10px] text-white/80">
                    {stats.all} Total Testimoni
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={openNew}
                className="flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-white px-4 py-3 text-xs font-bold text-[#214D32] shadow-lg transition hover:bg-[#F7F4EE]"
              >
                <span className="text-lg leading-none">+</span>
                Tambah Testimoni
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
        <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-3">
          <StatCard
            label="Semua Testimoni"
            value={stats.all}
            tone="green"
            active={filter === "all"}
            onClick={() => setFilter("all")}
            icon={<span className="text-lg">▤</span>}
          />

          <StatCard
            label="Diterbitkan"
            value={stats.published}
            tone="green"
            active={filter === "published"}
            onClick={() => setFilter("published")}
            icon={<span className="text-lg">✓</span>}
          />

          <StatCard
            label="Disembunyikan"
            value={stats.hidden}
            tone="brown"
            active={filter === "hidden"}
            onClick={() => setFilter("hidden")}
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
                    TESTIMONIAL EDITOR
                  </p>
                  <h2 className="font-serif text-2xl text-[#214D32]">
                    {editingId ? "Edit Testimoni" : "Tambah Testimoni"}
                  </h2>
                  <p className="mt-1 text-xs text-[#777D75]">
                    Lengkapi informasi pengalaman pelanggan.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  disabled={saving}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E7DFD5] text-lg text-[#777D75] transition hover:bg-[#F7F4EE] disabled:opacity-50"
                  aria-label="Tutup editor"
                >
                  ×
                </button>
              </div>

              <div className="grid gap-5">
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#214D32]">
                    Nama Pelanggan *
                  </label>
                  <input
                    value={form.customer_name}
                    onChange={(e) =>
                      updateField("customer_name", e.target.value)
                    }
                    placeholder="Contoh: Teh Rina"
                    className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm text-[#26342A] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#214D32]">
                    Isi Testimoni *
                  </label>
                  <textarea
                    value={form.content}
                    onChange={(e) =>
                      updateField("content", e.target.value)
                    }
                    placeholder="Tuliskan pengalaman pelanggan..."
                    rows={5}
                    className="w-full resize-y rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm leading-7 text-[#26342A] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#214D32]">
                    Rating
                  </label>
                  <select
                    value={form.rating}
                    onChange={(e) =>
                      updateField("rating", e.target.value)
                    }
                    className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm text-[#26342A] outline-none transition focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10 sm:max-w-xs"
                  >
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={String(value)}>
                        {"★".repeat(value)}
                        {"☆".repeat(5 - value)} ({value}/5)
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E7DFD5] bg-[#FFFEFC] p-4">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) =>
                      updateField("is_published", e.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-[#214D32]"
                  />
                  <span>
                    <strong className="block text-xs text-[#214D32]">
                      Terbitkan testimoni
                    </strong>
                    <small className="mt-1 block text-[11px] leading-5 text-[#777D75]">
                      Testimoni yang diterbitkan dapat ditampilkan di website
                      setelah integrasi publik selesai.
                    </small>
                  </span>
                </label>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-[#F0ECE6] pt-5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setEditorOpen(false)}
                  className="rounded-xl border border-[#E7DFD5] bg-white px-5 py-3 text-xs font-bold text-[#214D32] transition hover:bg-[#F7F4EE] disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveTestimonial()}
                  className="rounded-xl bg-[#214D32] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#2F6B45] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Testimoni"}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* TESTIMONIAL LIST */}
        <section className="overflow-hidden rounded-[26px] border border-[#E7DFD5] bg-white shadow-[0_5px_25px_rgba(40,50,35,0.035)]">
          <div className="h-1 bg-gradient-to-r from-[#214D32] via-[#2F6B45] to-[#8A6A4A]" />

          <div className="p-5 sm:p-7">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-5 w-1 rounded-full bg-[#2F6B45]" />
                  <h2 className="font-serif text-xl text-[#214D32]">
                    Daftar Testimoni
                  </h2>
                </div>
                <p className="text-xs text-[#777D75]">
                  {filtered.length} testimoni ditemukan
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

            <div className="mb-4">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau isi testimoni..."
                className="w-full rounded-xl border border-[#E7DFD5] bg-[#FFFEFC] px-4 py-3 text-sm text-[#26342A] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-2 focus:ring-[#2F6B45]/10"
              />
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
              {[
                ["all", "Semua"],
                ["published", "Diterbitkan"],
                ["hidden", "Disembunyikan"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={`rounded-full border px-4 py-2 text-[11px] font-semibold transition ${
                    filter === value
                      ? "border-[#214D32] bg-[#E7F0E7] text-[#214D32]"
                      : "border-[#E7DFD5] bg-white text-[#777D75] hover:bg-[#F7F4EE]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DDD5CA] bg-[#FFFEFC] px-5 py-12 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F0E7] text-xl text-[#214D32]">
                  ✦
                </div>
                <h3 className="font-serif text-lg text-[#214D32]">
                  Belum Ada Testimoni
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#777D75]">
                  Belum ada testimoni yang sesuai. Tambahkan testimoni baru
                  menggunakan tombol di bagian atas.
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {filtered.map((item) => {
                  const rating = Math.max(
                    0,
                    Math.min(5, item.rating ?? 0)
                  );

                  return (
                    <article
                      key={item.id}
                      className="group relative overflow-hidden rounded-[23px] border border-[#E7DFD5] bg-[#FFFEFC] p-5 transition hover:border-[#D5C9B9] hover:shadow-[0_8px_24px_rgba(40,50,35,0.045)] sm:p-6"
                    >
                      <div className="absolute left-0 top-0 h-full w-[3px] bg-gradient-to-b from-[#2F6B45] to-[#8A6A4A] opacity-70" />

                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                          <h3 className="font-serif text-lg text-[#214D32]">
                            {item.customer_name}
                          </h3>

                          <div className="mt-1.5 flex items-center gap-2">
                            <span className="text-sm tracking-[2px] text-[#A17A4F]">
                              {"★".repeat(rating)}
                              {"☆".repeat(5 - rating)}
                            </span>
                            <span className="text-[10px] text-[#777D75]">
                              {rating}/5
                            </span>
                          </div>
                        </div>

                        <span
                          className={`w-fit rounded-full border px-3 py-1.5 text-[10px] font-bold ${
                            item.is_published
                              ? "border-[#D4E5D4] bg-[#E7F0E7] text-[#214D32]"
                              : "border-[#E7DFD5] bg-[#F2E8DD] text-[#8A6A4A]"
                          }`}
                        >
                          {item.is_published
                            ? "Diterbitkan"
                            : "Disembunyikan"}
                        </span>
                      </div>

                      <div className="my-5 rounded-xl bg-white/80 p-4">
                        <p className="whitespace-pre-wrap break-words text-[13px] leading-7 text-[#465047]">
                          {item.content}
                        </p>
                      </div>

                      <div className="flex flex-col justify-between gap-4 border-t border-[#EEE8E0] pt-4 sm:flex-row sm:items-center">
                        <p className="text-[10px] text-[#898D85]">
                          Ditambahkan {formatDate(item.created_at)}
                        </p>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="rounded-xl border border-[#E7DFD5] bg-white px-4 py-2.5 text-[11px] font-bold text-[#214D32] transition hover:bg-[#E7F0E7]"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => void togglePublished(item)}
                            className="rounded-xl border border-[#E7DFD5] bg-white px-4 py-2.5 text-[11px] font-bold text-[#8A6A4A] transition hover:bg-[#F2E8DD]"
                          >
                            {item.is_published
                              ? "Sembunyikan"
                              : "Terbitkan"}
                          </button>

                          <button
                            type="button"
                            onClick={() => void deleteTestimonial(item)}
                            className="rounded-xl border border-[#F0D7D7] bg-[#FFF7F7] px-4 py-2.5 text-[11px] font-bold text-[#B93838] transition hover:bg-[#FCE8E8]"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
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
