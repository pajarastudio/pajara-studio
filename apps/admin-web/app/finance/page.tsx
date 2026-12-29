"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Image from "next/image";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type Transaction = {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string | null;
  transaction_date: string;
  created_at: string;
};

const C = {
  background: "#F1ECE6",
  green: "#214D32",
  greenLight: "#2F6B45",
  brown: "#8A6A4A",
  white: "#FFFFFF",
  muted: "#777D75",
  border: "#E7E0D6",
  softGreen: "#EDF4EB",
  softBrown: "#F4EEE6",
  danger: "#A34D3E",
  softDanger: "#FFF1ED",
};

function todayLocal() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function WalletIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="15" rx="2.5" />
      <path d="M3 9h18" />
      <path d="M16 14h2" />
      <path d="M6 5V4a2 2 0 0 1 2-2h10" />
    </svg>
  );
}

function TrendIcon({ down = false }: { down?: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {down ? (
        <>
          <path d="M7 7l10 10" />
          <path d="M17 8v9h-9" />
        </>
      ) : (
        <>
          <path d="M7 17 17 7" />
          <path d="M8 7h9v9" />
        </>
      )}
    </svg>
  );
}

function RefreshIcon({ spinning = false }: { spinning?: boolean }) {
  return (
    <svg
      className={spinning ? "animate-spin" : ""}
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 7v5h-5" />
      <path d="M4 17v-5h5" />
      <path d="M5.6 9A7 7 0 0 1 18.5 6L20 12" />
      <path d="M18.4 15A7 7 0 0 1 5.5 18L4 12" />
    </svg>
  );
}

function FinanceSkeleton() {
  return (
    <main className="min-h-screen bg-[#F1ECE6] px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-64 rounded-[30px] bg-[#214D32]/15" />

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 rounded-[24px] bg-white"
            />
          ))}
        </div>

        <div className="mt-6 h-80 rounded-[26px] bg-white" />
        <div className="mt-6 h-64 rounded-[26px] bg-white" />
      </div>
    </main>
  );
}

function SummaryCard({
  label,
  value,
  description,
  icon,
  tone,
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  tone: "green" | "brown";
}) {
  const isGreen = tone === "green";

  return (
    <div className="relative min-w-0 overflow-hidden rounded-[24px] border border-[#E7E0D6] bg-white p-4 shadow-[0_5px_20px_rgba(33,77,50,0.035)] sm:p-5">
      <div
        aria-hidden="true"
        className={`absolute -right-9 -top-9 h-28 w-28 rounded-full blur-2xl ${
          isGreen ? "bg-[#EDF4EB]" : "bg-[#F4EEE6]"
        }`}
      />

      <div className="relative flex items-center gap-3 sm:block">
        <div
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${
            isGreen
              ? "bg-[#EDF4EB] text-[#2F6B45]"
              : "bg-[#F4EEE6] text-[#8A6A4A]"
          } sm:mb-4`}
        >
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-extrabold uppercase tracking-[1.2px] text-[#8A6A4A]">
            {label}
          </p>

          <p className="mt-2 break-words text-[17px] font-black leading-snug tracking-[-0.5px] text-[#214D32] sm:text-xl">
            {value}
          </p>

          <p className="mt-1 text-[10px] text-[#92958F]">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function FinancePage() {
  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [type, setType] = useState<"income" | "expense">("income");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [transactionDate, setTransactionDate] = useState(todayLocal());

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  const loadTransactions = useCallback(async () => {
    const { data, error } = await supabase
      .from("finance_transactions")
      .select("*")
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal memuat transaksi:", error);
      setMessageType("error");
      setMessage("Gagal memuat data keuangan. Coba muat ulang halaman.");
      return false;
    }

    setTransactions((data ?? []) as Transaction[]);
    return true;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function verifyAdmin() {
      try {
        setLoading(true);

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (cancelled) return;

        if (authError || !user) {
          router.replace("/");
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles_v2")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        if (cancelled) return;

        if (profileError || profile?.role !== "admin") {
          await supabase.auth.signOut();

          if (!cancelled) router.replace("/");
          return;
        }

        setAuthorized(true);

        await loadTransactions();

        if (!cancelled) setLoading(false);
      } catch (error) {
        console.error("Gagal memeriksa akses admin:", error);

        if (!cancelled) {
          setMessageType("error");
          setMessage("Terjadi kendala saat memeriksa akun Admin.");
          setLoading(false);
        }
      }
    }

    verifyAdmin();

    return () => {
      cancelled = true;
    };
  }, [router, loadTransactions]);

  const totalIncome = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "income")
        .reduce((total, item) => total + Number(item.amount), 0),
    [transactions]
  );

  const totalExpense = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount), 0),
    [transactions]
  );

  const balance = totalIncome - totalExpense;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!authorized || saving) {
      setMessageType("error");
      setMessage("Akses Admin belum terverifikasi.");
      return;
    }

    const numericAmount = Number(amount);

    if (!Number.isSafeInteger(numericAmount) || numericAmount <= 0) {
      setMessageType("error");
      setMessage("Masukkan nominal rupiah berupa angka bulat yang valid.");
      return;
    }

    if (!category.trim()) {
      setMessageType("error");
      setMessage("Kategori wajib diisi.");
      return;
    }

    if (!transactionDate) {
      setMessageType("error");
      setMessage("Tanggal transaksi wajib diisi.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setMessageType("error");
        setMessage("Sesi Admin tidak ditemukan. Silakan masuk kembali.");
        router.replace("/");
        return;
      }

      const { error } = await supabase
        .from("finance_transactions")
        .insert({
          type,
          amount: numericAmount,
          category: category.trim(),
          description: description.trim() || null,
          transaction_date: transactionDate,
          created_by: user.id,
        });

      if (error) {
        console.error("Gagal menyimpan transaksi:", error);
        setMessageType("error");
        setMessage(
          "Gagal menyimpan transaksi. Periksa izin tabel Supabase."
        );
        return;
      }

      setAmount("");
      setCategory("");
      setDescription("");
      setType("income");
      setTransactionDate(todayLocal());

      const refreshed = await loadTransactions();

      setMessageType(refreshed ? "success" : "error");
      setMessage(
        refreshed
          ? "Transaksi berhasil ditambahkan."
          : "Transaksi tersimpan, tetapi riwayat gagal diperbarui. Muat ulang halaman."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!authorized || deletingId) return;

    const confirmed = window.confirm(
      "Yakin ingin menghapus transaksi ini? Tindakan ini tidak dapat dibatalkan."
    );

    if (!confirmed) return;

    setMessage("");
    setDeletingId(id);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setMessageType("error");
        setMessage("Sesi Admin tidak ditemukan. Silakan masuk kembali.");
        router.replace("/");
        return;
      }

      const { error } = await supabase
        .from("finance_transactions")
        .delete()
        .eq("id", id);

      if (error) {
        console.error("Gagal menghapus transaksi:", error);
        setMessageType("error");
        setMessage(
          "Gagal menghapus transaksi. Periksa izin tabel Supabase."
        );
        return;
      }

      setTransactions((current) =>
        current.filter((transaction) => transaction.id !== id)
      );

      setMessageType("success");
      setMessage("Transaksi berhasil dihapus.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleRefresh() {
    if (loading) return;

    setLoading(true);
    setMessage("");

    try {
      await loadTransactions();
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/");
  }

  if (loading && !authorized) {
    return <FinanceSkeleton />;
  }

  if (!authorized) return null;

  return (
    <main className="min-h-screen bg-[#F1ECE6] pb-16 text-[#214D32]">
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-5 sm:px-6 lg:px-8">

        {/* HEADER */}
        <header className="relative isolate overflow-hidden rounded-[30px] bg-gradient-to-br from-[#193c29] via-[#214d32] to-[#326b48] px-5 py-6 text-white shadow-[0_16px_40px_rgba(33,77,50,0.16)] sm:px-8 sm:py-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-white/[0.12]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full border border-white/[0.09]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-[35%] h-64 w-64 rounded-full bg-white/[0.035] blur-2xl"
          />

          <div className="relative z-10">
            {/* BRAND */}
            <div className="mb-9 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-1.5 shadow-inner">
                  <Image
                    src="/icon-512.png"
                    alt="Pajara Studio"
                    width={48}
                    height={48}
                    priority
                    className="h-full w-full rounded-xl object-contain"
                  />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[11px] font-extrabold tracking-[2px] text-white">
                    PAJARA STUDIO
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-[#D9E4DA]">
                    Admin Workspace
                  </p>
                </div>
              </div>

              <span className="hidden shrink-0 rounded-full border border-white/15 bg-white/[0.08] px-3 py-2 text-[9px] font-bold tracking-[1.5px] text-[#E5D5C2] sm:inline-flex">
                FINANCE MANAGEMENT
              </span>
            </div>

            {/* TITLE */}
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <p className="mb-2 text-[10px] font-extrabold tracking-[2.5px] text-[#D8C5AD]">
                  BUSINESS MANAGEMENT
                </p>

                <h1 className="font-serif text-[32px] font-bold leading-tight tracking-[-1px] sm:text-[40px]">
                  Keuangan
                </h1>

                <p className="mt-3 max-w-md text-[12px] leading-7 text-[#D9E4DA] sm:text-[13px]">
                  Pantau pemasukan, pengeluaran, dan saldo Pajara Studio
                  dalam satu tempat.
                </p>

                <div className="mt-5 inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2.5 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-[#B8D5B7]" />
                  <span className="text-[11px] font-bold text-white">
                    Ringkasan keuangan
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/20 bg-white/[0.09] px-4 py-3 text-[11px] font-bold text-white shadow-sm backdrop-blur-md transition hover:bg-white/[0.16] disabled:cursor-wait disabled:opacity-60"
              >
                <RefreshIcon spinning={loading} />
                {loading ? "Memuat..." : "Muat Ulang"}
              </button>
            </div>
          </div>
        </header>

        {/* FINANCIAL SUMMARY */}
        <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SummaryCard
            label="Total Pemasukan"
            value={formatRupiah(totalIncome)}
            description="Akumulasi seluruh pemasukan"
            icon={<TrendIcon />}
            tone="green"
          />

          <SummaryCard
            label="Total Pengeluaran"
            value={formatRupiah(totalExpense)}
            description="Akumulasi seluruh pengeluaran"
            icon={<TrendIcon down />}
            tone="brown"
          />

          <SummaryCard
            label="Saldo Bersih"
            value={formatRupiah(balance)}
            description="Pemasukan dikurangi pengeluaran"
            icon={<WalletIcon />}
            tone="green"
          />
        </section>

        {/* ADD TRANSACTION */}
        <section className="mt-8 rounded-[26px] border border-[#E7E0D6] bg-white p-5 shadow-[0_5px_20px_rgba(33,77,50,0.035)] sm:p-7">
          <div className="mb-6 flex items-start gap-3">
            <div className="mt-1 h-9 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#2F6B45] to-[#8A6A4A]" />

            <div>
              <p className="mb-1 text-[9px] font-extrabold tracking-[1.8px] text-[#8A6A4A]">
                CATAT TRANSAKSI
              </p>

              <h2 className="font-serif text-[21px] font-bold tracking-tight text-[#214D32]">
                Tambah Transaksi
              </h2>

              <p className="mt-1 text-[11px] leading-6 text-[#858A82]">
                Simpan setiap pemasukan dan pengeluaran agar catatan
                keuangan tetap teratur.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex min-w-0 flex-col gap-2 text-[11px] font-extrabold text-[#214D32]">
                Jenis Transaksi
                <select
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as "income" | "expense")
                  }
                  disabled={saving}
                  className="h-12 w-full rounded-xl border border-[#DDD9D1] bg-white px-3 text-[13px] font-medium text-[#214D32] outline-none transition focus:border-[#2F6B45] focus:ring-4 focus:ring-[#2F6B45]/10 disabled:opacity-60"
                >
                  <option value="income">Pemasukan</option>
                  <option value="expense">Pengeluaran</option>
                </select>
              </label>

              <label className="flex min-w-0 flex-col gap-2 text-[11px] font-extrabold text-[#214D32]">
                Nominal (Rp)
                <input
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  placeholder="Contoh: 150000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  disabled={saving}
                  className="h-12 w-full rounded-xl border border-[#DDD9D1] bg-white px-3 text-[13px] font-medium text-[#214D32] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-4 focus:ring-[#2F6B45]/10 disabled:opacity-60"
                />
              </label>

              <label className="flex min-w-0 flex-col gap-2 text-[11px] font-extrabold text-[#214D32]">
                Kategori
                <input
                  type="text"
                  placeholder="Contoh: Desain Logo"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  maxLength={100}
                  disabled={saving}
                  className="h-12 w-full rounded-xl border border-[#DDD9D1] bg-white px-3 text-[13px] font-medium text-[#214D32] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-4 focus:ring-[#2F6B45]/10 disabled:opacity-60"
                />
              </label>

              <label className="flex min-w-0 flex-col gap-2 text-[11px] font-extrabold text-[#214D32]">
                Tanggal Transaksi
                <input
                  type="date"
                  value={transactionDate}
                  onChange={(e) => setTransactionDate(e.target.value)}
                  required
                  disabled={saving}
                  className="h-12 w-full rounded-xl border border-[#DDD9D1] bg-white px-3 text-[13px] font-medium text-[#214D32] outline-none transition focus:border-[#2F6B45] focus:ring-4 focus:ring-[#2F6B45]/10 disabled:opacity-60"
                />
              </label>
            </div>

            <label className="mt-4 flex flex-col gap-2 text-[11px] font-extrabold text-[#214D32]">
              Keterangan
              <textarea
                placeholder="Contoh: Pembayaran desain dari pelanggan"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                maxLength={1000}
                disabled={saving}
                className="w-full resize-y rounded-xl border border-[#DDD9D1] bg-white px-3 py-3 text-[13px] font-medium leading-6 text-[#214D32] outline-none transition placeholder:text-[#A6A69F] focus:border-[#2F6B45] focus:ring-4 focus:ring-[#2F6B45]/10 disabled:opacity-60"
              />
            </label>

            {message && (
              <div
                role="status"
                className={`mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[11px] font-bold leading-6 ${
                  messageType === "success"
                    ? "border-[#D5E5D2] bg-[#EDF4EB] text-[#214D32]"
                    : "border-[#EACBC2] bg-[#FFF1ED] text-[#A34D3E]"
                }`}
              >
                <span className="mt-0.5">
                  {messageType === "success" ? "✓" : "!"}
                </span>
                <span className="break-words">{message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#214D32] px-5 text-[12px] font-extrabold text-white shadow-[0_6px_16px_rgba(33,77,50,0.14)] transition hover:bg-[#2F6B45] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <RefreshIcon spinning />
                  Menyimpan transaksi...
                </>
              ) : (
                "+ Tambah Transaksi"
              )}
            </button>
          </form>
        </section>

        {/* TRANSACTION HISTORY */}
        <section className="mt-7 rounded-[26px] border border-[#E7E0D6] bg-white p-5 shadow-[0_5px_20px_rgba(33,77,50,0.035)] sm:p-7">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="mt-1 h-9 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#2F6B45] to-[#8A6A4A]" />

              <div>
                <p className="mb-1 text-[9px] font-extrabold tracking-[1.8px] text-[#8A6A4A]">
                  CATATAN KEUANGAN
                </p>

                <h2 className="font-serif text-[21px] font-bold tracking-tight text-[#214D32]">
                  Riwayat Transaksi
                </h2>

                <p className="mt-1 text-[11px] text-[#858A82]">
                  {transactions.length} transaksi tercatat
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-[#E7E0D6] bg-white px-3.5 py-2.5 text-[11px] font-extrabold text-[#214D32] transition hover:bg-[#F7F4EE] disabled:cursor-wait disabled:opacity-60"
            >
              <RefreshIcon spinning={loading} />
              {loading ? "Memuat..." : "Muat Ulang"}
            </button>
          </div>

          {message && messageType === "error" && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-[#EACBC2] bg-[#FFF1ED] px-4 py-3 text-[11px] font-bold leading-6 text-[#A34D3E]"
            >
              {message}
            </div>
          )}

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-2xl bg-[#F1ECE6]"
                />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E7E0D6] bg-[#F7F4EE] px-5 py-12 text-center">
              <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-[19px] bg-[#EDF4EB] text-[#214D32]">
                <WalletIcon />
              </div>

              <h3 className="font-serif text-lg font-bold text-[#214D32]">
                Belum Ada Transaksi
              </h3>

              <p className="mx-auto mt-2 max-w-xs text-[11px] leading-7 text-[#858A82]">
                Transaksi yang kamu tambahkan akan muncul di bagian ini.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((transaction) => {
                const isIncome = transaction.type === "income";

                return (
                  <article
                    key={transaction.id}
                    className="flex flex-col gap-4 rounded-[22px] border border-[#EAE5DC] bg-white p-4 transition hover:border-[#D6E2D3] hover:shadow-[0_5px_18px_rgba(33,77,50,0.04)] sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-5"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
                          isIncome
                            ? "bg-[#EDF4EB] text-[#2F6B45]"
                            : "bg-[#F4EEE6] text-[#8A6A4A]"
                        }`}
                      >
                        <TrendIcon down={!isIncome} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-[13px] font-extrabold leading-6 text-[#214D32]">
                          {transaction.category}
                        </h3>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-lg px-2 py-1 text-[9px] font-extrabold tracking-wide ${
                              isIncome
                                ? "bg-[#EDF4EB] text-[#2F6B45]"
                                : "bg-[#F4EEE6] text-[#8A6A4A]"
                            }`}
                          >
                            {isIncome ? "PEMASUKAN" : "PENGELUARAN"}
                          </span>

                          <span className="text-[10px] text-[#92958F]">
                            {formatDate(transaction.transaction_date)}
                          </span>
                        </div>

                        {transaction.description && (
                          <p className="mt-2 whitespace-pre-wrap break-words text-[11px] leading-6 text-[#737A73]">
                            {transaction.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0ECE6] pt-3 sm:justify-end sm:border-0 sm:pt-0">
                      <strong
                        className={`break-words text-[13px] font-black ${
                          isIncome ? "text-[#2F6B45]" : "text-[#8A6A4A]"
                        }`}
                      >
                        {isIncome ? "+" : "−"}
                        {formatRupiah(Number(transaction.amount))}
                      </strong>

                      <button
                        type="button"
                        onClick={() => handleDelete(transaction.id)}
                        disabled={deletingId !== null}
                        className="rounded-xl border border-[#EADFD8] bg-[#FFF1ED] px-3 py-2 text-[10px] font-extrabold text-[#A34D3E] transition hover:bg-[#FCE5DE] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === transaction.id
                          ? "Menghapus..."
                          : "Hapus"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* LOGOUT */}
        <button
          type="button"
          onClick={handleLogout}
          className="mt-7 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#E7E0D6] bg-white/70 px-4 text-[12px] font-bold text-[#8A6A4A] transition hover:border-[#D8C5AD] hover:bg-white"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
          </svg>
          Keluar dari Admin
        </button>

        {/* FOOTER */}
        <footer className="mt-9 flex flex-col items-center justify-center gap-3 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 overflow-hidden rounded-xl border border-[#E7E0D6] bg-white p-1">
              <Image
                src="/icon-192.png"
                alt="Pajara Studio"
                width={32}
                height={32}
                className="h-full w-full rounded-lg object-contain"
              />
            </div>

            <div>
              <p className="text-[10px] font-extrabold tracking-[1.8px] text-[#214D32]">
                PAJARA STUDIO
              </p>
              <p className="mt-0.5 text-[9px] text-[#92958F]">
                Admin Workspace
              </p>
            </div>
          </div>

          <p className="text-[10px] text-[#92958F]">
            Berakar di Tanah Pasundan.
          </p>
        </footer>
      </div>
    </main>
  );
}
