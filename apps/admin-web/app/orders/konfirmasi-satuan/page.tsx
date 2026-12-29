"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import Image from "next/image";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type Payment = {
  id: string;
  order_id: string;
  payment_method: string | null;
  payment_type: string | null;
  amount: number;
  transaction_id: string | null;
  proof_file_id: string | null;
  status: string;
  verified_by: string | null;
  verified_at: string | null;
  notes: string | null;
  created_at: string;
  order_code?: string;
  service_name?: string;
  order_status?: string;
  proof_url?: string;
  proof_name?: string;
};

type StatCardProps = {
  label: string;
  value: number | string;
  description: string;
  icon: ReactNode;
  tone: "green" | "amber" | "red" | "brown";
};

function normalizePaymentType(type: string | null) {
  return (type || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
}

function isDpPayment(type: string | null) {
  const value = normalizePaymentType(type);
  return value === "dp" || value === "down_payment";
}

function isSettlementPayment(type: string | null) {
  const value = normalizePaymentType(type);

  return [
    "pelunasan",
    "settlement",
    "remaining_payment",
    "sisa_pembayaran",
  ].includes(value);
}

function isSingleOrderPayment(type: string | null) {
  return isDpPayment(type) || isSettlementPayment(type);
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getPaymentType(type: string | null) {
  if (isDpPayment(type)) return "Pembayaran DP";
  if (isSettlementPayment(type)) return "Pelunasan";
  return "Jenis Pembayaran Tidak Dikenal";
}

function getStatusLabel(status: string) {
  if (status === "pending") return "Menunggu";
  if (status === "verified") return "Terverifikasi";
  if (status === "rejected") return "Ditolak";
  return status;
}

function getStatusStyle(status: string) {
  if (status === "pending") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  if (status === "verified") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (status === "rejected") {
    return "border-red-200 bg-red-50 text-red-700";
  }

  return "border-gray-200 bg-gray-50 text-gray-600";
}

function StatCard({
  label,
  value,
  description,
  icon,
  tone,
}: StatCardProps) {
  const tones = {
    green: {
      icon: "bg-[#edf4ed] text-[#2f6b45]",
      glow: "bg-[#2f6b45]/[0.06]",
      value: "text-[#214d32]",
    },
    amber: {
      icon: "bg-amber-50 text-amber-700",
      glow: "bg-amber-400/[0.07]",
      value: "text-amber-700",
    },
    red: {
      icon: "bg-red-50 text-red-600",
      glow: "bg-red-400/[0.06]",
      value: "text-red-600",
    },
    brown: {
      icon: "bg-[#f5eee7] text-[#8a6a4a]",
      glow: "bg-[#8a6a4a]/[0.06]",
      value: "text-[#8a6a4a]",
    },
  };

  const style = tones[tone];

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-[#e7dfd5] bg-white p-4 shadow-[0_4px_20px_rgba(33,77,50,0.035)] sm:p-5">
      <div
        className={`pointer-events-none absolute -right-7 -top-7 h-24 w-24 rounded-full blur-2xl ${style.glow}`}
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#817c73]">{label}</p>
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.icon}`}
          >
            {icon}
          </div>
        </div>

        <p
          className={`mt-4 text-3xl font-bold tracking-tight ${style.value}`}
        >
          {value}
        </p>

        <p className="mt-1 text-[11px] text-[#a09a90]">{description}</p>
      </div>
    </div>
  );
}

function PaymentSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-[26px] border border-[#e7dfd5] bg-white"
        >
          <div className="h-1 bg-[#e8eee6]" />
          <div className="space-y-4 p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-3">
                <div className="h-5 w-28 animate-pulse rounded-lg bg-[#eeeae3]" />
                <div className="h-5 w-48 animate-pulse rounded-lg bg-[#eeeae3]" />
                <div className="h-3 w-32 animate-pulse rounded-lg bg-[#f2efe9]" />
              </div>
              <div className="h-7 w-24 animate-pulse rounded-xl bg-[#f2efe9]" />
            </div>

            <div className="h-20 animate-pulse rounded-2xl bg-[#f4f6f1]" />

            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((field) => (
                <div key={field} className="space-y-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-[#eeeae3]" />
                  <div className="h-4 w-32 animate-pulse rounded bg-[#f2efe9]" />
                </div>
              ))}
            </div>

            <div className="h-11 animate-pulse rounded-2xl bg-[#f2f4ef]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function SinglePaymentConfirmationPage() {
  const router = useRouter();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("pending");

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.replace("/login");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles_v2")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (profile?.role !== "admin") {
        router.replace("/dashboard");
        return;
      }

      const { data: paymentData, error: paymentError } = await supabase
        .from("payments")
        .select(`
          id,
          order_id,
          payment_method,
          payment_type,
          amount,
          transaction_id,
          proof_file_id,
          status,
          verified_by,
          verified_at,
          notes,
          created_at
        `)
        .order("created_at", { ascending: false });

      if (paymentError) throw paymentError;

      const rows = (paymentData || []).filter((payment) =>
        isSingleOrderPayment(payment.payment_type)
      );

      const orderIds = [
        ...new Set(rows.map((payment) => payment.order_id).filter(Boolean)),
      ];

      const proofIds = [
        ...new Set(
          rows.map((payment) => payment.proof_file_id).filter(Boolean)
        ),
      ];

      const { data: orders, error: ordersError } =
        orderIds.length > 0
          ? await supabase
              .from("orders")
              .select("id, order_code, service_name, status")
              .in("id", orderIds)
          : { data: [], error: null };

      if (ordersError) throw ordersError;

      const { data: files, error: filesError } =
        proofIds.length > 0
          ? await supabase
              .from("order_files")
              .select("id, file_name, file_path")
              .in("id", proofIds)
          : { data: [], error: null };

      if (filesError) throw filesError;

      const enriched: Payment[] = await Promise.all(
        rows.map(async (payment) => {
          const order = (orders || []).find(
            (item) => item.id === payment.order_id
          );

          const file = (files || []).find(
            (item) => item.id === payment.proof_file_id
          );

          let proofUrl = "";

          if (file?.file_path) {
            const { data, error: signedUrlError } = await supabase.storage
              .from("pajara-files")
              .createSignedUrl(file.file_path, 3600);

            if (!signedUrlError) {
              proofUrl = data?.signedUrl || "";
            }
          }

          return {
            ...payment,
            order_code: order?.order_code || "Pesanan",
            service_name: order?.service_name || "Pesanan Desain",
            order_status: order?.status || "",
            proof_url: proofUrl,
            proof_name: file?.file_name || "",
          };
        })
      );

      setPayments(enriched);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat pembayaran satuan."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  async function updatePayment(
    payment: Payment,
    status: "verified" | "rejected"
  ) {
    const confirmation =
      status === "verified"
        ? "Verifikasi pembayaran ini?"
        : "Tolak pembayaran ini?";

    if (!window.confirm(confirmation)) return;

    setProcessingId(payment.id);
    setError("");
    setMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Sesi admin tidak ditemukan.");
      }

      const isDp = isDpPayment(payment.payment_type);
      const isSettlement = isSettlementPayment(payment.payment_type);

      if (!isDp && !isSettlement) {
        throw new Error(
          "Jenis pembayaran tidak valid untuk konfirmasi satuan."
        );
      }

      if (status === "verified" && isSettlement) {
        const { data: dpPayments, error: dpError } = await supabase
          .from("payments")
          .select("id, status, payment_type")
          .eq("order_id", payment.order_id);

        if (dpError) throw dpError;

        const hasVerifiedDp = (dpPayments || []).some(
          (item) =>
            isDpPayment(item.payment_type) && item.status === "verified"
        );

        if (!hasVerifiedDp) {
          throw new Error(
            "DP harus diverifikasi terlebih dahulu sebelum pelunasan."
          );
        }
      }

      const { data: updatedPayment, error: paymentError } = await supabase
        .from("payments")
        .update({
          status,
          verified_by: status === "verified" ? user.id : null,
          verified_at:
            status === "verified" ? new Date().toISOString() : null,
        })
        .eq("id", payment.id)
        .eq("status", "pending")
        .select("id")
        .maybeSingle();

      if (paymentError) throw paymentError;

      if (!updatedPayment) {
        throw new Error(
          "Pembayaran sudah diproses atau tidak lagi berstatus menunggu."
        );
      }

      if (status === "verified") {
        if (isSettlement) {
          const { error: orderError } = await supabase
            .from("orders")
            .update({ status: "completed" })
            .eq("id", payment.order_id)
            .eq("status", "waiting_payment");

          if (orderError) throw orderError;
        } else if (payment.order_status === "waiting_dp") {
          const { error: orderError } = await supabase
            .from("orders")
            .update({ status: "processing" })
            .eq("id", payment.order_id)
            .eq("status", "waiting_dp");

          if (orderError) throw orderError;
        }
      }

      setMessage(
        status === "verified"
          ? "Pembayaran berhasil diverifikasi."
          : "Pembayaran berhasil ditolak."
      );

      await loadPayments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui pembayaran."
      );
    } finally {
      setProcessingId(null);
    }
  }

  const filteredPayments = payments.filter((payment) =>
    filter === "all" ? true : payment.status === filter
  );

  const pendingCount = payments.filter(
    (payment) => payment.status === "pending"
  ).length;

  const verifiedCount = payments.filter(
    (payment) => payment.status === "verified"
  ).length;

  const rejectedCount = payments.filter(
    (payment) => payment.status === "rejected"
  ).length;

  const filters = [
    { value: "pending", label: "Menunggu", count: pendingCount },
    { value: "verified", label: "Terverifikasi", count: verifiedCount },
    { value: "rejected", label: "Ditolak", count: rejectedCount },
    { value: "all", label: "Semua", count: payments.length },
  ];

  return (
    <main className="min-h-screen bg-[#F1ECE6] px-4 pb-32 pt-5 sm:px-6 sm:pt-7 md:px-8">
      <div className="mx-auto max-w-6xl">
        {/* HEADER */}
        <header className="relative mb-7 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#193c29] via-[#214d32] to-[#326b48] p-5 text-white shadow-[0_14px_36px_rgba(33,77,50,0.16)] sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full border border-white/[0.10]" />
          <div className="pointer-events-none absolute -bottom-28 right-24 h-48 w-48 rounded-full border border-white/[0.10]" />
          <div className="pointer-events-none absolute right-10 top-20 h-24 w-24 rounded-full bg-white/[0.035] blur-2xl" />

          <div className="relative">
            <div className="mb-7 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-1.5 shadow-inner">
                  <Image
                    src="/icon-512.png"
                    alt="Pajara Studio"
                    width={44}
                    height={44}
                    priority
                    className="h-full w-full rounded-xl object-contain"
                  />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold tracking-[0.12em] text-white">
                    PAJARA STUDIO
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/60">
                    Admin Workspace
                  </p>
                </div>
              </div>

              <span className="hidden shrink-0 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[9px] font-semibold tracking-[0.16em] text-white/75 sm:inline-flex">
                PAYMENT MANAGEMENT
              </span>
            </div>

            <button
              type="button"
              onClick={() => router.push("/orders")}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.09] px-4 py-2 text-xs font-medium text-white/90 backdrop-blur-md transition hover:bg-white/[0.16]"
            >
              <span aria-hidden="true">←</span>
              Kembali ke Kelola Pesanan
            </button>

            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
              Verifikasi Pembayaran
            </p>

            <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Konfirmasi Satuan
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">
              Periksa dan kelola pembayaran DP serta pelunasan pesanan satuan
              dengan memastikan setiap transaksi sudah sesuai.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.09] px-3 py-1.5 text-[11px] text-white/85">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                {loading ? "Memuat..." : `${pendingCount} Menunggu`}
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.09] px-3 py-1.5 text-[11px] text-white/85">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                {loading ? "Memuat..." : `${verifiedCount} Terverifikasi`}
              </span>
            </div>
          </div>
        </header>

        {/* STATISTICS */}
        <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Total Pembayaran"
            value={loading ? "—" : payments.length}
            description="Seluruh transaksi satuan"
            tone="green"
            icon={
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7">
                <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
                <path d="M3.5 10h17M7 15h4" strokeLinecap="round" />
              </svg>
            }
          />

          <StatCard
            label="Menunggu"
            value={loading ? "—" : pendingCount}
            description="Perlu diperiksa"
            tone="amber"
            icon={
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7">
                <circle cx="12" cy="12" r="8.5" />
                <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          />

          <StatCard
            label="Terverifikasi"
            value={loading ? "—" : verifiedCount}
            description="Pembayaran berhasil"
            tone="green"
            icon={
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7">
                <path d="m5 12 4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="12" cy="12" r="9" />
              </svg>
            }
          />

          <StatCard
            label="Ditolak"
            value={loading ? "—" : rejectedCount}
            description="Transaksi ditolak"
            tone="red"
            icon={
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7">
                <circle cx="12" cy="12" r="8.5" />
                <path d="m9 9 6 6m0-6-6 6" strokeLinecap="round" />
              </svg>
            }
          />
        </section>

        {/* NOTIFICATIONS */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/90 p-4 text-sm text-red-700">
            <span className="mt-0.5 shrink-0 font-bold">!</span>
            <p className="leading-relaxed">{error}</p>
          </div>
        )}

        {message && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-sm text-emerald-700">
            <span className="mt-0.5 shrink-0 font-bold">✓</span>
            <p className="leading-relaxed">{message}</p>
          </div>
        )}

        {/* LIST HEADER */}
        <section className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-5 w-1 rounded-full bg-[#2f6b45]" />
              <h2 className="text-lg font-bold text-[#214d32]">
                Daftar Pembayaran
              </h2>
            </div>

            <p className="mt-1.5 pl-3 text-xs text-[#938d83]">
              {loading
                ? "Sedang memuat data pembayaran..."
                : `${filteredPayments.length} pembayaran ditampilkan`}
            </p>
          </div>

          <button
            type="button"
            onClick={loadPayments}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#e3ddd3] bg-white px-4 py-2.5 text-xs font-semibold text-[#2f6b45] shadow-sm transition hover:border-[#c8d6c8] hover:bg-[#f8faf6] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                d="M20 11a8 8 0 0 0-14.8-4L3 10m0-6v6h6m-5 3a8 8 0 0 0 14.8 4L21 14m0 6v-6h-6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Muat Ulang
          </button>
        </section>

        {/* FILTERS */}
        <div className="mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-white/80 bg-white/65 p-2 shadow-[0_3px_16px_rgba(33,77,50,0.025)] backdrop-blur-sm">
          {filters.map((item) => {
            const active = filter === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#214d32] text-white shadow-[0_3px_10px_rgba(33,77,50,0.15)]"
                    : "text-[#817c73] hover:bg-[#f2f4ef] hover:text-[#214d32]"
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-[#eeeae3] text-[#817c73]"
                  }`}
                >
                  {loading ? "—" : item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* PAYMENT LIST */}
        {loading ? (
          <PaymentSkeleton />
        ) : filteredPayments.length === 0 ? (
          <div className="rounded-[26px] border border-dashed border-[#d9d3c9] bg-white/70 px-5 py-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf3eb] text-[#2f6b45]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-7 w-7"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                <path d="M3 10h18m-13 5h4" strokeLinecap="round" />
              </svg>
            </div>

            <h3 className="font-semibold text-[#214d32]">
              Tidak ada pembayaran
            </h3>

            <p className="mt-1.5 text-sm text-[#969087]">
              Belum ada pembayaran pada kategori ini.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPayments.map((payment) => (
              <article
                key={payment.id}
                className="overflow-hidden rounded-[26px] border border-[#e7dfd5] bg-white shadow-[0_5px_24px_rgba(33,77,50,0.045)]"
              >
                <div className="h-1 bg-gradient-to-r from-[#214d32] via-[#2f6b45] to-[#91a88e]" />

                <div className="p-4 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="inline-flex max-w-full rounded-lg bg-[#edf4ed] px-2.5 py-1 font-mono text-xs font-semibold text-[#2f6b45]">
                        {payment.order_code}
                      </p>

                      <h3 className="mt-2 text-lg font-bold text-[#214d32]">
                        {payment.service_name}
                      </h3>

                      <p className="mt-1 text-sm text-[#918b81]">
                        {getPaymentType(payment.payment_type)}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-xl border px-3 py-1.5 text-[11px] font-semibold ${getStatusStyle(
                        payment.status
                      )}`}
                    >
                      {getStatusLabel(payment.status)}
                    </span>
                  </div>

                  {/* AMOUNT */}
                  <div className="relative mt-5 overflow-hidden rounded-2xl border border-[#e7eee3] bg-gradient-to-br from-[#f5f8f2] to-[#eef3e9] p-4">
                    <div className="pointer-events-none absolute -right-5 -top-8 h-24 w-24 rounded-full bg-[#2f6b45]/[0.05] blur-xl" />

                    <div className="relative">
                      <p className="text-[11px] font-medium text-[#898d7e]">
                        Jumlah Pembayaran
                      </p>

                      <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#214d32] sm:text-3xl">
                        {formatRupiah(payment.amount || 0)}
                      </p>
                    </div>
                  </div>

                  {/* PAYMENT DETAILS */}
                  <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#a09a90]">
                        Jenis Pembayaran
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#514f49]">
                        {getPaymentType(payment.payment_type)}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#a09a90]">
                        Metode Pembayaran
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#514f49]">
                        {payment.payment_method || "-"}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#a09a90]">
                        ID Transaksi
                      </p>
                      <p className="mt-1 break-all text-sm font-semibold text-[#514f49]">
                        {payment.transaction_id || "-"}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#a09a90]">
                        Tanggal Pembayaran
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#514f49]">
                        {formatDate(payment.created_at)}
                      </p>
                    </div>

                    {payment.notes && (
                      <div className="sm:col-span-2">
                        <p className="text-[11px] font-medium text-[#a09a90]">
                          Catatan
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#514f49]">
                          {payment.notes}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* PAYMENT PROOF */}
                  {payment.proof_url ? (
                    <a
                      href={payment.proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-[#dce5da] bg-[#f5f7f1] px-4 py-3 text-sm font-semibold text-[#2f6b45] transition hover:border-[#c5d7c4] hover:bg-[#eaf1e8]"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-4 w-4"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path
                          d="M14 4h6v6m-11 3 11-9M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Lihat Bukti Pembayaran
                    </a>
                  ) : (
                    <div className="mt-5 rounded-2xl border border-[#eeeae3] bg-[#f8f7f4] px-4 py-3 text-center text-xs text-[#a09a90]">
                      Bukti pembayaran tidak ditemukan.
                    </div>
                  )}

                  {/* ACTIONS */}
                  {payment.status === "pending" && (
                    <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => updatePayment(payment, "rejected")}
                        disabled={processingId === payment.id}
                        className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {processingId === payment.id
                          ? "Memproses..."
                          : "Tolak Pembayaran"}
                      </button>

                      <button
                        type="button"
                        onClick={() => updatePayment(payment, "verified")}
                        disabled={processingId === payment.id}
                        className="rounded-2xl bg-[#2f6b45] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#214d32] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {processingId === payment.id
                          ? "Memproses..."
                          : "Verifikasi Pembayaran"}
                      </button>
                    </div>
                  )}

                  {/* VERIFICATION INFO */}
                  {payment.status === "verified" && payment.verified_at && (
                    <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-3">
                      <p className="text-xs font-medium text-emerald-700">
                        Pembayaran diverifikasi
                      </p>
                      <p className="mt-1 text-xs text-emerald-600">
                        {formatDate(payment.verified_at)}
                      </p>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* FOOTER */}
        <footer className="mt-10 border-t border-[#e2dbd1] pt-6 text-center">
          <div className="mx-auto mb-3 flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-[#e7dfd5] bg-white p-1.5">
            <Image
              src="/icon-192.png"
              alt="Pajara Studio"
              width={36}
              height={36}
              className="h-full w-full rounded-lg object-contain"
            />
          </div>

          <p className="text-[10px] font-bold tracking-[0.18em] text-[#817c73]">
            PAJARA STUDIO
          </p>

          <p className="mt-1 text-xs text-[#a09a90]">
            Desain yang punya arah.
          </p>
        </footer>
      </div>
    </main>
  );
}
