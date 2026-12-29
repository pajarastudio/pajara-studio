"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type RevisionPayment = {
  id: string;
  order_id: string;
  payment_method: string | null;
  payment_type: string | null;
  amount: number | null;
  transaction_id: string | null;
  proof_file_id: string | null;
  status: string | null;
  created_at: string | null;
  order_code: string;
  customer_name: string;
  customer_email: string;
  design_number: number | null;
  extra_revisions: number | null;
};

function getErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error
  ) {
    return String(error.message);
  }

  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan yang tidak diketahui.";
}

function formatRupiah(amount: number | null) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function formatDate(date: string | null) {
  return date
    ? new Date(date).toLocaleString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";
}

function StatusBadge({ status }: { status: string | null }) {
  const styles: Record<string, string> = {
    pending: "border-amber-200/80 bg-amber-50 text-amber-700",
    verified: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    rejected: "border-red-200/80 bg-red-50 text-red-700",
  };

  const labels: Record<string, string> = {
    pending: "Menunggu",
    verified: "Terverifikasi",
    rejected: "Ditolak",
  };

  return (
    <span
      className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
        styles[status || ""] ||
        "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {labels[status || ""] || status || "Tidak diketahui"}
    </span>
  );
}

function StatCard({
  label,
  value,
  description,
  icon,
  tone,
}: {
  label: string;
  value: number | string;
  description: string;
  icon: React.ReactNode;
  tone: "amber" | "green" | "brown";
}) {
  const tones = {
    amber: {
      icon: "bg-[#fbf3e5] text-[#a87935]",
      value: "text-[#a87935]",
      glow: "bg-[#f5e9d4]",
    },
    green: {
      icon: "bg-[#edf4ed] text-[#2f6b45]",
      value: "text-[#214d32]",
      glow: "bg-[#e5eee4]",
    },
    brown: {
      icon: "bg-[#f4eee8] text-[#8a6a4a]",
      value: "text-[#214d32]",
      glow: "bg-[#eee5dc]",
    },
  };

  const style = tones[tone];

  return (
    <article className="group relative overflow-hidden rounded-[24px] border border-[#e7dfd5] bg-white p-5 shadow-[0_5px_24px_rgba(33,77,50,0.035)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(33,77,50,0.07)]">
      <div
        className={`pointer-events-none absolute -right-8 -top-9 h-28 w-28 rounded-full opacity-60 blur-2xl ${style.glow}`}
      />

      <div className="relative">
        <div
          className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${style.icon}`}
        >
          {icon}
        </div>

        <p className="text-[12px] font-medium text-[#85877f]">
          {label}
        </p>

        <p
          className={`mt-1.5 text-[30px] font-semibold tracking-tight ${style.value}`}
        >
          {value}
        </p>

        <p className="mt-1 text-[11px] text-[#a0a097]">
          {description}
        </p>
      </div>
    </article>
  );
}

function PaymentSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-[26px] border border-[#e7dfd5] bg-white p-5"
        >
          <div className="animate-pulse">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-3">
                <div className="h-3 w-20 rounded bg-[#eeeae3]" />
                <div className="h-5 w-40 rounded bg-[#eeeae3]" />
                <div className="h-3 w-28 rounded bg-[#f1eee8]" />
              </div>
              <div className="h-7 w-24 rounded-full bg-[#eeeae3]" />
            </div>

            <div className="mt-6 h-24 rounded-2xl bg-[#f5f3ee]" />

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="h-10 rounded-xl bg-[#f3f0ea]" />
              <div className="h-10 rounded-xl bg-[#f3f0ea]" />
            </div>

            <div className="mt-5 h-11 rounded-xl bg-[#f3f0ea]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function KonfirmasiPembayaranRevisiPage() {
  const router = useRouter();

  const [payments, setPayments] = useState<RevisionPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [filter, setFilter] = useState("pending");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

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

      const { data: revisions, error: revisionError } = await supabase
        .from("revision_quota_purchases")
        .select(
          "id, order_id, design_number, payment_id, extra_revisions, created_at"
        )
        .order("created_at", { ascending: false });

      if (revisionError) throw revisionError;

      if (!revisions?.length) {
        setPayments([]);
        return;
      }

      const paymentIds = revisions
        .map((item) => item.payment_id)
        .filter((id): id is string => Boolean(id));

      if (!paymentIds.length) {
        setPayments([]);
        return;
      }

      const { data: paymentData, error: paymentError } = await supabase
        .from("payments")
        .select(
          "id, order_id, payment_method, payment_type, amount, transaction_id, proof_file_id, status, created_at"
        )
        .in("id", paymentIds)
        .order("created_at", { ascending: false });

      if (paymentError) throw paymentError;

      if (!paymentData?.length) {
        setPayments([]);
        return;
      }

      const orderIds = [
        ...new Set(paymentData.map((item) => item.order_id).filter(Boolean)),
      ];

      const { data: orders, error: orderError } = await supabase
        .from("orders")
        .select("id, order_code, customer_id")
        .in("id", orderIds);

      if (orderError) throw orderError;

      const customerIds = [
        ...new Set(
          (orders || []).map((item) => item.customer_id).filter(Boolean)
        ),
      ];

      const { data: customers, error: customerError } = await supabase
        .from("profiles_v2")
        .select("id, full_name, email")
        .in("id", customerIds);

      if (customerError) throw customerError;

      const result: RevisionPayment[] = paymentData.map((payment) => {
        const revision = revisions.find(
          (item) => item.payment_id === payment.id
        );

        const order = orders?.find(
          (item) => item.id === payment.order_id
        );

        const customer = customers?.find(
          (item) => item.id === order?.customer_id
        );

        return {
          ...payment,
          order_code: order?.order_code || "-",
          customer_name: customer?.full_name || "Customer",
          customer_email: customer?.email || "-",
          design_number: revision?.design_number ?? null,
          extra_revisions: revision?.extra_revisions ?? null,
        };
      });

      setPayments(result);
    } catch (err) {
      console.error("Gagal memuat pembayaran revisi:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const openProof = async (payment: RevisionPayment) => {
    if (!payment.proof_file_id) {
      setError("Bukti pembayaran tidak tersedia.");
      return;
    }

    setOpeningId(payment.id);
    setError("");

    try {
      const { data: file, error: fileError } = await supabase
        .from("order_files")
        .select("file_path")
        .eq("id", payment.proof_file_id)
        .maybeSingle();

      if (fileError) throw fileError;

      if (!file?.file_path) {
        throw new Error("File bukti pembayaran tidak ditemukan.");
      }

      const { data, error: storageError } = await supabase.storage
        .from("pajara-files")
        .createSignedUrl(file.file_path, 3600);

      if (storageError) throw storageError;

      if (data?.signedUrl) {
        window.open(data.signedUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      console.error("Gagal membuka bukti pembayaran:", err);
      setError(getErrorMessage(err));
    } finally {
      setOpeningId(null);
    }
  };

  const updatePaymentStatus = async (
    payment: RevisionPayment,
    status: "verified" | "rejected"
  ) => {
    const confirmation =
      status === "verified"
        ? "Verifikasi pembayaran revisi ini?"
        : "Tolak pembayaran revisi ini?";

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
        router.replace("/login");
        return;
      }

      const updateData: {
        status: string;
        verified_by?: string;
        verified_at?: string;
      } = { status };

      if (status === "verified") {
        updateData.verified_by = user.id;
        updateData.verified_at = new Date().toISOString();
      }

      const { data, error: updateError } = await supabase
        .from("payments")
        .update(updateData)
        .eq("id", payment.id)
        .eq("status", "pending")
        .select("id");

      if (updateError) throw updateError;

      if (!data?.length) {
        setMessage("Pembayaran sudah diproses atau statusnya telah berubah.");
        await loadPayments();
        return;
      }

      setMessage(
        status === "verified"
          ? "Pembayaran revisi berhasil diverifikasi."
          : "Pembayaran revisi berhasil ditolak."
      );

      await loadPayments();
    } catch (err) {
      console.error("Gagal memperbarui pembayaran:", err);
      setError(getErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  };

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

  const statusLabel = (status: string | null) => {
    switch (status) {
      case "pending":
        return "Menunggu Konfirmasi";
      case "verified":
        return "Terverifikasi";
      case "rejected":
        return "Ditolak";
      default:
        return status || "Tidak diketahui";
    }
  };

  return (
    <main className="min-h-screen bg-[#F1ECE6] px-4 pb-32 pt-5 sm:px-6 sm:pt-7 md:px-8">
      <div className="mx-auto max-w-6xl">
        {/* HEADER */}
        <header className="relative mb-7 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#193c29] via-[#214d32] to-[#326b48] p-5 text-white shadow-[0_16px_42px_rgba(33,77,50,0.16)] sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/[0.09]" />
          <div className="pointer-events-none absolute -bottom-32 right-24 h-64 w-64 rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute right-16 top-10 h-32 w-32 rounded-full bg-white/[0.045] blur-2xl" />

          <div className="relative">
            <div className="mb-7 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-1.5 shadow-inner shadow-white/10 backdrop-blur-xl">
                  <Image
                    src="/icon-512.png"
                    alt="Pajara Studio"
                    width={40}
                    height={40}
                    className="h-full w-full rounded-xl object-contain"
                    priority
                  />
                </div>

                <div>
                  <p className="text-[11px] font-bold tracking-[0.18em] text-white">
                    PAJARA STUDIO
                  </p>
                  <p className="mt-0.5 text-[10px] text-white/55">
                    Admin Workspace
                  </p>
                </div>
              </div>

              <span className="hidden rounded-full border border-white/15 bg-white/[0.09] px-3 py-1.5 text-[10px] font-medium tracking-wide text-white/75 backdrop-blur-xl sm:inline-flex">
                PAYMENT MANAGEMENT
              </span>
            </div>

            <button
              type="button"
              onClick={() => router.push("/orders")}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.10] px-4 py-2.5 text-xs font-medium text-white shadow-sm backdrop-blur-xl transition hover:border-white/35 hover:bg-white/[0.18] active:scale-[0.98]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
              Kembali ke Kelola Pesanan
            </button>

            <div className="max-w-2xl">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d2dfd0]">
                Verifikasi Pembayaran
              </p>

              <h1 className="font-serif text-[32px] font-semibold leading-tight tracking-[-0.035em] sm:text-[42px]">
                Konfirmasi Revisi
              </h1>

              <p className="mt-3 max-w-lg text-[13px] leading-6 text-white/70 sm:text-sm">
                Periksa bukti pembayaran dan konfirmasi pembayaran tambahan
                revisi desain pelanggan Pajara Studio.
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.10] px-3 py-2 text-[10px] text-white/75 backdrop-blur-xl">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d9c18d]" />
                {pendingCount} pembayaran menunggu
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.10] px-3 py-2 text-[10px] text-white/75 backdrop-blur-xl">
                <span className="h-1.5 w-1.5 rounded-full bg-[#a8d0a9]" />
                {verifiedCount} terverifikasi
              </div>
            </div>
          </div>
        </header>

        {/* STATISTICS */}
        <section className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Pembayaran"
            value={loading ? "—" : payments.length}
            description="Seluruh pembayaran revisi"
            tone="brown"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-5 w-5"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M3 9h18M7 14h4" />
              </svg>
            }
          />

          <StatCard
            label="Menunggu Konfirmasi"
            value={loading ? "—" : pendingCount}
            description="Pembayaran perlu diperiksa"
            tone="amber"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-5 w-5"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            }
          />

          <StatCard
            label="Terverifikasi"
            value={loading ? "—" : verifiedCount}
            description="Pembayaran telah dikonfirmasi"
            tone="green"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-5 w-5"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 2.5 2.5L16 9" />
              </svg>
            }
          />

          <StatCard
            label="Ditolak"
            value={loading ? "—" : rejectedCount}
            description="Pembayaran yang ditolak"
            tone="brown"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-5 w-5"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="m9 9 6 6m0-6-6 6" />
              </svg>
            }
          />
        </section>

        {/* NOTIFICATIONS */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200/80 bg-red-50/90 p-4 text-sm text-red-700 shadow-sm backdrop-blur-xl">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="mt-0.5 h-5 w-5 shrink-0"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5m0 3h.01" />
            </svg>
            <p className="leading-relaxed">{error}</p>
          </div>
        )}

        {message && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 p-4 text-sm text-emerald-700 shadow-sm backdrop-blur-xl">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="mt-0.5 h-5 w-5 shrink-0"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
            <p className="leading-relaxed">{message}</p>
          </div>
        )}

        {/* LIST HEADER */}
        <section className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-5 w-1 rounded-full bg-[#2f6b45]" />
              <h2 className="text-[18px] font-semibold tracking-tight text-[#214d32]">
                Daftar Pembayaran Revisi
              </h2>
            </div>

            <p className="mt-1.5 pl-3 text-xs text-[#85877f]">
              {filteredPayments.length} pembayaran ditampilkan
            </p>
          </div>

          <button
            type="button"
            onClick={loadPayments}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#d9e3d8] bg-white/80 px-4 py-2.5 text-xs font-semibold text-[#2f6b45] shadow-sm backdrop-blur-xl transition hover:border-[#b9cdbb] hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            >
              <path d="M20 7v5h-5M4 17v-5h5" />
              <path d="M5.6 9a7 7 0 0 1 12-2L20 12M4 12l2.4 5a7 7 0 0 0 12-2" />
            </svg>
            Muat Ulang
          </button>
        </section>

        {/* FILTER */}
        <div className="mb-5 flex gap-2 overflow-x-auto rounded-2xl border border-white/70 bg-white/45 p-1.5 shadow-sm backdrop-blur-xl">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-[11px] font-semibold transition duration-200 sm:px-4 ${
                filter === item.value
                  ? "bg-[#214d32] text-white shadow-[0_3px_10px_rgba(33,77,50,0.18)]"
                  : "text-[#777d75] hover:bg-white/80 hover:text-[#214d32]"
              }`}
            >
              {item.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                  filter === item.value
                    ? "bg-white/15 text-white"
                    : "bg-[#eeeae3] text-[#85877f]"
                }`}
              >
                {item.count}
              </span>
            </button>
          ))}
        </div>

        {/* PAYMENT CONTENT */}
        {loading ? (
          <PaymentSkeleton />
        ) : filteredPayments.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-[#d9d8cd] bg-white/65 px-5 py-16 text-center shadow-sm backdrop-blur-xl">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] border border-[#dce7da] bg-[#edf4ed] text-[#2f6b45]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="h-7 w-7"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 10h18M7 15h4" />
              </svg>
            </div>

            <h3 className="font-semibold text-[#214d32]">
              Tidak Ada Pembayaran
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#85877f]">
              Belum ada pembayaran revisi pada kategori yang dipilih.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPayments.map((payment) => (
              <article
                key={payment.id}
                className="group overflow-hidden rounded-[26px] border border-[#e7dfd5] bg-white shadow-[0_5px_24px_rgba(33,77,50,0.035)] transition duration-300 hover:border-[#cbd9ce] hover:shadow-[0_12px_32px_rgba(33,77,50,0.075)]"
              >
                <div className="h-[3px] bg-gradient-to-r from-[#214d32] via-[#4e805a] to-[#b4c8ae]" />

                <div className="p-4 sm:p-6">
                  {/* CUSTOMER */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#edf3eb] text-[#2f6b45]">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          className="h-5 w-5"
                        >
                          <circle cx="12" cy="8" r="3.5" />
                          <path d="M5 20c.5-3.4 3.2-5.5 7-5.5s6.5 2.1 7 5.5" />
                        </svg>
                      </div>

                      <div className="min-w-0">
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9a9b92]">
                          Pelanggan
                        </p>

                        <h3 className="break-words text-[17px] font-semibold leading-snug text-[#214d32]">
                          {payment.customer_name}
                        </h3>

                        <p className="mt-1 break-all text-xs text-[#85877f]">
                          {payment.customer_email}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={payment.status} />
                  </div>

                  {/* ORDER CODE */}
                  <div className="mt-5 rounded-[20px] border border-[#e4e9df] bg-[#f4f6f0] p-4 sm:p-5">
                    <p className="text-[11px] font-medium text-[#7b8677]">
                      Kode Pesanan
                    </p>
                    <p className="mt-1.5 break-all text-[18px] font-semibold tracking-tight text-[#214d32]">
                      {payment.order_code}
                    </p>
                  </div>

                  {/* AMOUNT */}
                  <div className="relative mt-3 overflow-hidden rounded-[20px] border border-[#e4e9df] bg-[#f4f6f0] p-4 sm:p-5">
                    <div className="pointer-events-none absolute -right-8 -top-12 h-32 w-32 rounded-full bg-[#e4ecdf] opacity-80 blur-2xl" />

                    <div className="relative">
                      <div className="flex items-center gap-2">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          className="h-4 w-4 text-[#66836a]"
                        >
                          <rect x="2.5" y="5" width="19" height="14" rx="2" />
                          <path d="M2.5 10h19M7 15h3" />
                        </svg>

                        <p className="text-[11px] font-medium text-[#7b8677]">
                          Jumlah Pembayaran
                        </p>
                      </div>

                      <p className="mt-2 break-words text-[25px] font-semibold tracking-tight text-[#214d32] sm:text-[29px]">
                        {formatRupiah(payment.amount)}
                      </p>
                    </div>
                  </div>

                  {/* REVISION DETAILS */}
                  <div className="mt-5 grid grid-cols-1 gap-4 border-b border-[#f0eee8] pb-5 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="text-[10px] font-medium text-[#a0a097]">
                        Nomor Desain
                      </p>
                      <p className="mt-1.5 text-[13px] font-semibold text-[#50584f]">
                        {payment.design_number ?? "-"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-medium text-[#a0a097]">
                        Tambahan Revisi
                      </p>
                      <p className="mt-1.5 text-[13px] font-semibold text-[#50584f]">
                        {payment.extra_revisions ?? "-"} revisi
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-medium text-[#a0a097]">
                        Metode Pembayaran
                      </p>
                      <p className="mt-1.5 break-words text-[13px] font-semibold text-[#50584f]">
                        {payment.payment_method || "-"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-medium text-[#a0a097]">
                        Jenis Pembayaran
                      </p>
                      <p className="mt-1.5 break-words text-[13px] font-semibold text-[#50584f]">
                        {payment.payment_type || "-"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-medium text-[#a0a097]">
                        Tanggal Pembayaran
                      </p>
                      <p className="mt-1.5 text-[13px] font-semibold text-[#50584f]">
                        {formatDate(payment.created_at)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-medium text-[#a0a097]">
                        ID Transaksi
                      </p>
                      <p className="mt-1.5 break-all text-[13px] font-semibold text-[#50584f]">
                        {payment.transaction_id || "-"}
                      </p>
                    </div>
                  </div>

                  {/* PAYMENT PROOF */}
                  <button
                    type="button"
                    onClick={() => openProof(payment)}
                    disabled={openingId === payment.id}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#dce5da] bg-[#f4f7f1] px-4 py-3.5 text-xs font-semibold text-[#2f6b45] transition hover:border-[#b9cdbb] hover:bg-[#eaf1e8] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-4 w-4"
                    >
                      <path d="M14 3h7v7M10 14 21 3" />
                      <path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6" />
                    </svg>
                    {openingId === payment.id
                      ? "Membuka Bukti Pembayaran..."
                      : "Lihat Bukti Pembayaran"}
                  </button>

                  {/* ACTIONS */}
                  {payment.status === "pending" && (
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() =>
                          updatePaymentStatus(payment, "rejected")
                        }
                        disabled={processingId === payment.id}
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {processingId === payment.id
                          ? "Memproses..."
                          : "Tolak Pembayaran"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updatePaymentStatus(payment, "verified")
                        }
                        disabled={processingId === payment.id}
                        className="rounded-xl bg-[#2f6b45] px-4 py-3.5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(47,107,69,0.18)] transition hover:bg-[#214d32] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {processingId === payment.id
                          ? "Memproses..."
                          : "Verifikasi Pembayaran"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* FOOTER */}
        <footer className="mt-10 border-t border-[#ded8ce] pb-4 pt-6 text-center">
          <div className="mb-2 flex items-center justify-center gap-2">
            <Image
              src="/icon-192.png"
              alt="Pajara Studio"
              width={22}
              height={22}
              className="h-[22px] w-[22px] rounded-md object-contain opacity-70"
            />
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#687667]">
              PAJARA STUDIO
            </p>
          </div>

          <p className="text-[11px] text-[#99968e]">
            Desain yang punya arah.
          </p>
        </footer>
      </div>
    </main>
  );
}
