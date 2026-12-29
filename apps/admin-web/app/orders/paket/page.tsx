"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import Image from "next/image";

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

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type StatCardProps = {
  label: string;
  value: number | string;
  description: string;
  tone: "green" | "amber" | "red" | "brown";
  icon: React.ReactNode;
};

function StatCard({
  label,
  value,
  description,
  tone,
  icon,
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

        <p className={`mt-4 text-3xl font-bold tracking-tight ${style.value}`}>
          {value}
        </p>

        <p className="mt-1 text-[11px] text-[#a09a90]">{description}</p>
      </div>
    </div>
  );
}

function OrderSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-[26px] border border-[#e7dfd5] bg-white"
        >
          <div className="h-1 bg-[#e8eee6]" />

          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-3">
                <div className="h-5 w-28 animate-pulse rounded-lg bg-[#eeeae3]" />
                <div className="h-5 w-48 animate-pulse rounded-lg bg-[#eeeae3]" />
                <div className="h-3 w-32 animate-pulse rounded-lg bg-[#f2efe9]" />
              </div>

              <div className="h-7 w-24 animate-pulse rounded-xl bg-[#f2efe9]" />
            </div>

            <div className="h-10 animate-pulse rounded-xl bg-[#f2efe9]" />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[1, 2, 3].map((field) => (
                <div
                  key={field}
                  className="h-20 animate-pulse rounded-2xl bg-[#f2f4ef]"
                />
              ))}
            </div>

            <div className="h-11 animate-pulse rounded-2xl bg-[#f2f4ef]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PackageOrdersPage() {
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
        (requests || [])
          .map((item) => item.order_id)
          .filter(Boolean)
      );

      if (packageIds.size === 0) {
        setOrders([]);
        return;
      }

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
        .in("id", Array.from(packageIds))
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      setOrders((data || []) as Order[]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat pesanan paket."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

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

  function getStatus(status: string | null) {
    const statuses: Record<string, { label: string; style: string }> = {
      pending: {
        label: "Pesanan Baru",
        style: "border-amber-200 bg-amber-50 text-amber-700",
      },
      waiting_dp: {
        label: "Menunggu DP",
        style: "border-orange-200 bg-orange-50 text-orange-700",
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

    return statuses[status || ""] || {
      label: status || "-",
      style: "border-gray-200 bg-gray-50 text-gray-600",
    };
  }

  const activeOrders = orders.filter(
    (order) => !["completed", "cancelled"].includes(order.status || "")
  ).length;

  const completedOrders = orders.filter(
    (order) => order.status === "completed"
  ).length;

  const waitingOrders = orders.filter((order) =>
    ["waiting_dp", "waiting_payment"].includes(order.status || "")
  ).length;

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
                ORDER MANAGEMENT
              </span>
            </div>

            <button
              type="button"
              onClick={() => router.push("/orders")}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.09] px-4 py-2 text-xs font-medium text-white/90 backdrop-blur-md transition hover:bg-white/[0.16]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
              >
                <path
                  d="m15 18-6-6 6-6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Kembali ke Kelola Pesanan
            </button>

            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
              Manajemen Pesanan
            </p>

            <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Pesanan Paket
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">
              Kelola seluruh pesanan pelanggan yang menggunakan layanan
              berlangganan atau paket Pajara Studio.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.09] px-3 py-1.5 text-[11px] text-white/85">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                {loading ? "Memuat..." : `${activeOrders} Pesanan Aktif`}
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.09] px-3 py-1.5 text-[11px] text-white/85">
                <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
                {loading ? "Memuat..." : `${orders.length} Total Pesanan`}
              </span>
            </div>
          </div>
        </header>

        {/* STATISTICS */}
        <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Total Pesanan"
            value={loading ? "—" : orders.length}
            description="Seluruh pesanan paket"
            tone="green"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path
                  d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
                  strokeLinecap="round"
                />
              </svg>
            }
          />

          <StatCard
            label="Pesanan Aktif"
            value={loading ? "—" : activeOrders}
            description="Belum diselesaikan"
            tone="amber"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <circle cx="12" cy="12" r="8.5" />
                <path
                  d="M12 7v5l3 2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            }
          />

          <StatCard
            label="Selesai"
            value={loading ? "—" : completedOrders}
            description="Pesanan telah selesai"
            tone="green"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <circle cx="12" cy="12" r="8.5" />
                <path
                  d="m8 12 2.5 2.5L16 9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            }
          />

          <StatCard
            label="Menunggu Pembayaran"
            value={loading ? "—" : waitingOrders}
            description="Menunggu DP atau pelunasan"
            tone="brown"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
                <path d="M3.5 10h17M7 15h4" strokeLinecap="round" />
              </svg>
            }
          />
        </section>

        {/* ERROR */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/90 p-4 text-sm text-red-700">
            <span className="mt-0.5 shrink-0 font-bold">!</span>
            <p className="leading-relaxed">{error}</p>
          </div>
        )}

        {/* LIST HEADER */}
        <section className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-5 w-1 rounded-full bg-[#2f6b45]" />
              <h2 className="text-lg font-bold text-[#214d32]">
                Daftar Pesanan Paket
              </h2>
            </div>

            <p className="mt-1.5 pl-3 text-xs text-[#938d83]">
              {loading
                ? "Sedang memuat data pesanan..."
                : `${orders.length} pesanan terdaftar`}
            </p>
          </div>

          <button
            type="button"
            onClick={loadOrders}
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

        {/* ORDER LIST */}
        {loading ? (
          <OrderSkeleton />
        ) : error ? null : orders.length === 0 ? (
          <div className="rounded-[26px] border border-dashed border-[#d9d3c9] bg-white/70 px-5 py-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf3eb] text-[#2f6b45]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-7 w-7"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
                <path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12v9M8 5.3l8 4.5" />
              </svg>
            </div>

            <h3 className="font-semibold text-[#214d32]">
              Belum Ada Pesanan Paket
            </h3>

            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-[#969087]">
              Pesanan pelanggan yang menggunakan layanan paket akan
              ditampilkan di halaman ini.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = getStatus(order.status);

              const financialItems = [
                {
                  label: "Total Pesanan",
                  value: formatRupiah(order.total_amount || 0),
                  style: "bg-[#f5f7f1]",
                  text: "text-[#214d32]",
                },
                {
                  label: "Pembayaran DP",
                  value: formatRupiah(order.dp_amount || 0),
                  style: "bg-[#faf8f2]",
                  text: "text-[#80623e]",
                },
                {
                  label: "Sisa Pembayaran",
                  value: formatRupiah(order.remaining_amount || 0),
                  style: "bg-[#f7f4ee]",
                  text: "text-[#214d32]",
                },
              ];

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-[26px] border border-[#e7dfd5] bg-white shadow-[0_5px_24px_rgba(33,77,50,0.045)] transition hover:border-[#cbd9ce] hover:shadow-md"
                >
                  <div className="h-1 bg-gradient-to-r from-[#214d32] via-[#2f6b45] to-[#91a88e]" />

                  <div className="p-4 sm:p-6">
                    {/* ORDER HEADER */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="inline-flex max-w-full rounded-lg bg-[#edf4ed] px-2.5 py-1 font-mono text-xs font-semibold text-[#2f6b45]">
                          {order.order_code}
                        </p>

                        <h3 className="mt-2 text-lg font-bold text-[#214d32] sm:text-xl">
                          {order.service_name || "Pesanan Paket"}
                        </h3>

                        <p className="mt-1 text-sm text-[#918b81]">
                          {order.design_type || "-"} · {order.quantity || 0} desain
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-xl border px-3 py-1.5 text-[11px] font-semibold ${status.style}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    {/* ORDER DATES */}
                    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 border-t border-[#f0eee8] pt-4">
                      <div>
                        <p className="text-[11px] font-medium text-[#a09a90]">
                          Tanggal Pesanan
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#514f49]">
                          {formatDate(order.created_at)}
                        </p>
                      </div>

                      {order.deadline && (
                        <div>
                          <p className="text-[11px] font-medium text-[#a09a90]">
                            Tenggat Pesanan
                          </p>
                          <p className="mt-1 text-xs font-semibold text-[#514f49]">
                            {formatDate(order.deadline)}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* FINANCIAL DETAILS */}
                    <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {financialItems.map((item) => (
                        <div
                          key={item.label}
                          className={`rounded-2xl border border-black/[0.03] p-3.5 ${item.style}`}
                        >
                          <p className="text-[11px] font-medium text-[#89877f]">
                            {item.label}
                          </p>

                          <p
                            className={`mt-1.5 break-words text-base font-bold ${item.text}`}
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
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2f6b45] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#214d32] active:scale-[0.99]"
                    >
                      Lihat Detail Pesanan

                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-4 w-4"
                      >
                        <path
                          d="M5 12h14m-6-6 6 6-6 6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </article>
              );
            })}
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
