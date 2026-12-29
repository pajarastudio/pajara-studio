"use client";

import { type ReactNode, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type Order = {
  id: string;
  order_code: string;
  service_name: string | null;
  design_type: string | null;
  quantity: number | null;
  total_amount: number | null;
  dp_amount: number | null;
  remaining_amount: number | null;
  status: string | null;
  deadline: string | null;
  created_at: string;
};

const STATUS: Record<string, { label: string; style: string }> = {
  pending: {
    label: "Pesanan Baru",
    style: "border-amber-200 bg-amber-50 text-amber-700",
  },
  waiting_dp: {
    label: "Menunggu DP",
    style: "border-amber-200 bg-amber-50 text-amber-700",
  },
  processing: {
    label: "Diproses",
    style: "border-blue-200 bg-blue-50 text-blue-700",
  },
  revision: {
    label: "Revisi",
    style: "border-purple-200 bg-purple-50 text-purple-700",
  },
  waiting_payment: {
    label: "Menunggu Pelunasan",
    style: "border-orange-200 bg-orange-50 text-orange-700",
  },
  completed: {
    label: "Selesai",
    style: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  cancelled: {
    label: "Dibatalkan",
    style: "border-red-200 bg-red-50 text-red-700",
  },
};

function StatCard({
  label,
  value,
  description,
  icon,
  accent = "green",
}: {
  label: string;
  value: number | string;
  description: string;
  icon: ReactNode;
  accent?: "green" | "amber" | "blue" | "emerald";
}) {
  const accents = {
    green: {
      icon: "bg-[#edf4ed] text-[#2f6b45]",
      value: "text-[#214d32]",
    },
    amber: {
      icon: "bg-[#faf3e8] text-[#a87935]",
      value: "text-[#a87935]",
    },
    blue: {
      icon: "bg-blue-50 text-blue-600",
      value: "text-blue-700",
    },
    emerald: {
      icon: "bg-emerald-50 text-emerald-600",
      value: "text-emerald-700",
    },
  };

  return (
    <div className="rounded-[24px] border border-[#e7dfd5] bg-white p-5 shadow-[0_4px_20px_rgba(49,65,47,0.035)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-[#817d73]">{label}</p>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-2xl ${accents[accent].icon}`}
        >
          {icon}
        </div>
      </div>

      <p className={`mt-4 text-3xl font-bold tracking-tight ${accents[accent].value}`}>
        {value}
      </p>

      <p className="mt-1.5 text-xs text-[#a19b90]">{description}</p>
    </div>
  );
}

export default function SingleOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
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

      const { data: requests, error: requestsError } = await supabase
        .from("subscription_requests")
        .select("order_id")
        .not("order_id", "is", null);

      if (requestsError) throw requestsError;

      const packageIds = new Set(
        (requests || []).map((item) => item.order_id).filter(Boolean)
      );

      const { data, error: ordersError } = await supabase
        .from("orders")
        .select(`
          id,
          order_code,
          service_name,
          design_type,
          quantity,
          total_amount,
          dp_amount,
          remaining_amount,
          status,
          deadline,
          created_at
        `)
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      setOrders(
        ((data || []) as Order[]).filter(
          (order) => !packageIds.has(order.id)
        )
      );
    } catch (err) {
      console.error("Gagal memuat pesanan satuan:", err);
      setError(
        err instanceof Error ? err.message : "Gagal memuat pesanan."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  function formatRupiah(value: number | null) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value || 0);
  }

  function formatDate(value: string | null) {
    if (!value) return "-";

    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  }

  function getStatus(status: string | null) {
    return STATUS[status || ""] || {
      label: status || "-",
      style: "border-gray-200 bg-gray-50 text-gray-600",
    };
  }

  const activeOrders = orders.filter(
    (order) => !["completed", "cancelled"].includes(order.status || "")
  );

  const completedOrders = orders.filter(
    (order) => order.status === "completed"
  );

  const waitingPaymentOrders = orders.filter((order) =>
    ["waiting_dp", "waiting_payment"].includes(order.status || "")
  );

  return (
    <main className="min-h-screen bg-[#F1ECE6] px-4 pb-32 pt-5 text-[#27382d] sm:px-6 sm:pt-7 md:px-8">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <header className="relative mb-7 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#193c29] via-[#214d32] to-[#326b48] p-5 text-white shadow-[0_14px_36px_rgba(33,77,50,0.15)] sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-white/[0.09]" />
          <div className="pointer-events-none absolute -bottom-28 right-28 h-48 w-48 rounded-full border border-white/[0.09]" />
          <div className="pointer-events-none absolute right-10 top-20 h-24 w-24 rounded-full bg-white/[0.035] blur-2xl" />

          <div className="relative">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-1.5">
                  <img
                    src="/icon-512.png"
                    alt="Pajara Studio"
                    className="h-full w-full rounded-xl object-contain"
                  />
                </div>

                <div>
                  <p className="text-[11px] font-bold tracking-[0.16em] text-white">
                    PAJARA STUDIO
                  </p>
                  <p className="mt-0.5 text-[10px] text-white/55">
                    Admin Workspace
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] font-bold tracking-[0.16em] text-white/75">
                ORDER MANAGEMENT
              </span>
            </div>

            <button
              type="button"
              onClick={() => router.push("/orders")}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-3.5 w-3.5"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
              Kembali ke Kelola Pesanan
            </button>

            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">
                  Manajemen Pesanan
                </p>

                <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                  Pesanan Satuan
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
                  Kelola pesanan desain dengan sistem pembayaran per pesanan.
                </p>
              </div>

              <button
                type="button"
                onClick={loadOrders}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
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
            </div>

            <div className="mt-7 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-medium text-white/75">
                Pembayaran Per Pesanan
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-medium text-white/75">
                Single Order
              </span>
            </div>
          </div>
        </header>

        {/* STATISTICS */}
        <section className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Pesanan"
            value={loading ? "—" : orders.length}
            description="Seluruh pesanan satuan"
            accent="green"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                <path d="M7 3h10l4 4v14H3V3h4Z" />
                <path d="M7 3v5h10V3M7 13h10M7 17h6" />
              </svg>
            }
          />

          <StatCard
            label="Pesanan Aktif"
            value={loading ? "—" : activeOrders.length}
            description="Belum selesai atau dibatalkan"
            accent="amber"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            }
          />

          <StatCard
            label="Menunggu Pembayaran"
            value={loading ? "—" : waitingPaymentOrders.length}
            description="Menunggu DP atau pelunasan"
            accent="blue"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 10h18M7 15h4" />
              </svg>
            }
          />

          <StatCard
            label="Pesanan Selesai"
            value={loading ? "—" : completedOrders.length}
            description="Pesanan yang telah diselesaikan"
            accent="emerald"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 2.5 2.5L16 9" />
              </svg>
            }
          />
        </section>

        {/* ERROR */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <div className="flex items-start gap-3">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="mt-0.5 h-5 w-5 shrink-0"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v5M12 16h.01" />
              </svg>
              <div>
                <p className="font-bold">Gagal memuat pesanan</p>
                <p className="mt-1 text-xs leading-relaxed">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* ORDER SECTION */}
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="h-5 w-1 rounded-full bg-[#2f6b45]" />
                <h2 className="text-lg font-bold text-[#214d32]">
                  Daftar Pesanan Satuan
                </h2>
              </div>
              <p className="mt-1.5 pl-3 text-xs text-[#8d887e]">
                {loading
                  ? "Sedang mengambil data pesanan..."
                  : `${orders.length} pesanan ditampilkan`}
              </p>
            </div>

            {!loading && !error && (
              <span className="rounded-full border border-[#e5ded3] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#77766d]">
                DATA PESANAN
              </span>
            )}
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-[26px] border border-[#e7dfd5] bg-white"
                >
                  <div className="h-1 bg-[#e8eee6]" />
                  <div className="animate-pulse p-5 sm:p-6">
                    <div className="h-4 w-28 rounded-lg bg-[#eeeae3]" />
                    <div className="mt-4 h-6 w-48 rounded-lg bg-[#eeeae3]" />
                    <div className="mt-3 h-3 w-36 rounded-lg bg-[#f3f0eb]" />
                    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {[1, 2, 3].map((box) => (
                        <div
                          key={box}
                          className="h-20 rounded-2xl bg-[#f5f3ee]"
                        />
                      ))}
                    </div>
                    <div className="mt-5 h-11 rounded-xl bg-[#eeeae3]" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? null : orders.length === 0 ? (
            /* EMPTY STATE */
            <div className="rounded-[26px] border border-dashed border-[#d9d5ca] bg-white px-5 py-16 text-center shadow-[0_4px_20px_rgba(49,65,47,0.025)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#edf4ed] text-[#2f6b45]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="h-8 w-8"
                >
                  <path d="M7 3h10l4 4v14H3V3h4Z" />
                  <path d="M7 3v5h10V3M8 14h8" />
                </svg>
              </div>

              <h3 className="mt-5 font-bold text-[#214d32]">
                Belum Ada Pesanan Satuan
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#969084]">
                Pesanan satuan customer akan tampil di sini ketika tersedia.
              </p>
            </div>
          ) : (
            /* ORDER LIST */
            <div className="space-y-4">
              {orders.map((order) => {
                const status = getStatus(order.status);

                const financialItems = [
                  {
                    label: "Total Pesanan",
                    value: formatRupiah(order.total_amount),
                    style: "bg-[#f2f6f0]",
                    text: "text-[#214d32]",
                  },
                  {
                    label: "Pembayaran DP",
                    value: formatRupiah(order.dp_amount),
                    style: "bg-[#faf6ed]",
                    text: "text-[#80623e]",
                  },
                  {
                    label: "Sisa Pembayaran",
                    value: formatRupiah(order.remaining_amount),
                    style: "bg-[#f5f2ed]",
                    text: "text-[#214d32]",
                  },
                ];

                return (
                  <article
                    key={order.id}
                    className="overflow-hidden rounded-[26px] border border-[#e7dfd5] bg-white shadow-[0_4px_24px_rgba(33,77,50,0.035)] transition duration-200 hover:border-[#cbd9ce] hover:shadow-[0_8px_28px_rgba(33,77,50,0.07)]"
                  >
                    <div className="h-[3px] bg-gradient-to-r from-[#214d32] via-[#2f6b45] to-[#91a88e]" />

                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <span className="rounded-lg bg-[#edf4ed] px-3 py-1.5 font-mono text-[11px] font-bold tracking-wide text-[#2f6b45]">
                              {order.order_code}
                            </span>
                            <span className="rounded-lg border border-[#eae5dc] bg-[#faf9f6] px-2.5 py-1.5 text-[9px] font-bold tracking-wider text-[#928b7e]">
                              SATUAN
                            </span>
                          </div>

                          <h3 className="text-lg font-bold tracking-tight text-[#214d32] sm:text-xl">
                            {order.service_name || "Pesanan Desain"}
                          </h3>

                          <p className="mt-1.5 text-sm text-[#89867d]">
                            {order.design_type || "-"}
                            <span className="mx-2 text-[#d1cabe]">·</span>
                            {order.quantity || 0} desain
                          </p>
                        </div>

                        <span
                          className={`w-fit shrink-0 rounded-xl border px-3.5 py-2 text-[11px] font-bold ${status.style}`}
                        >
                          {status.label}
                        </span>
                      </div>

                      {/* ORDER INFORMATION */}
                      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-[#f0ece5] pt-4">
                        <div className="flex items-center gap-2 text-xs text-[#8b877d]">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            className="h-4 w-4 text-[#a39d91]"
                          >
                            <rect x="3" y="5" width="18" height="16" rx="2" />
                            <path d="M16 3v4M8 3v4M3 10h18" />
                          </svg>
                          <span>Dibuat: {formatDate(order.created_at)}</span>
                        </div>

                        {order.deadline && (
                          <div className="flex items-center gap-2 text-xs text-[#8b877d]">
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              className="h-4 w-4 text-[#a39d91]"
                            >
                              <circle cx="12" cy="12" r="9" />
                              <path d="M12 7v5l3 2" />
                            </svg>
                            <span>Tenggat: {formatDate(order.deadline)}</span>
                          </div>
                        )}
                      </div>

                      {/* FINANCIAL INFORMATION */}
                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {financialItems.map((item) => (
                          <div
                            key={item.label}
                            className={`rounded-2xl border border-black/[0.025] p-4 ${item.style}`}
                          >
                            <p className="text-[10px] font-semibold tracking-wide text-[#918b80]">
                              {item.label}
                            </p>
                            <p
                              className={`mt-2 break-words text-base font-bold tracking-tight ${item.text}`}
                            >
                              {item.value}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* DETAIL BUTTON */}
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/orders/detail?id=${encodeURIComponent(order.id)}`
                          )
                        }
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2f6b45] px-4 py-3.5 text-xs font-bold text-white shadow-[0_4px_12px_rgba(47,107,69,0.13)] transition hover:bg-[#214d32] active:scale-[0.99]"
                      >
                        Lihat Detail Pesanan
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="h-4 w-4"
                        >
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-10 border-t border-[#ded8ce] pt-6 text-center">
          <div className="mb-3 flex items-center justify-center gap-2.5">
            <img
              src="/icon-192.png"
              alt="Pajara Studio"
              className="h-7 w-7 rounded-lg object-contain"
            />
            <span className="text-[11px] font-bold tracking-[0.17em] text-[#6d7568]">
              PAJARA STUDIO
            </span>
          </div>

          <p className="text-xs text-[#a19b90]">
            Desain yang punya arah.
          </p>
        </footer>
      </div>
    </main>
  );
}
