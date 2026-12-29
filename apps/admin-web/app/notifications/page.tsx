"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Image from "next/image";
import PushNotification from "../push-notification";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type NotificationItem = {
  id: string;
  order_id: string | null;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Waktu tidak tersedia";
  }

  return parsedDate.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function NotificationIcon({ read = false }: { read?: boolean }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {read ? (
        <path d="m5 12 4 4L19 6" />
      ) : (
        <>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </>
      )}
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </svg>
  );
}

function NotificationSkeleton() {
  return (
    <main className="min-h-screen bg-[#F1ECE6] px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-64 rounded-[30px] bg-[#214D32]/15" />
        <div className="mt-6 h-28 rounded-[24px] bg-white" />
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 rounded-[24px] bg-white"
            />
          ))}
        </div>
      </div>
    </main>
  );
}

export default function NotificationsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState("");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  const readCount = notifications.length - unreadCount;

  const loadNotifications = useCallback(async (adminId: string) => {
    const { data, error } = await supabase
      .from("notifications")
      .select("id, order_id, type, title, message, is_read, created_at")
      .eq("user_id", adminId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      setErrorMessage(
        "Notifikasi gagal dimuat. Coba muat ulang halaman."
      );
      return false;
    }

    setNotifications((data ?? []) as NotificationItem[]);
    setErrorMessage("");
    return true;
  }, []);

  useEffect(() => {
    let active = true;

    async function checkAdmin() {
      try {
        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();

        if (sessionError || !sessionData.session?.user) {
          router.replace("/");
          return;
        }

        const user = sessionData.session.user;

        const { data: profile, error: profileError } = await supabase
          .from("profiles_v2")
          .select("role")
          .eq("id", user.id)
          .single();

        if (
          profileError ||
          !profile ||
          profile.role !== "admin"
        ) {
          await supabase.auth.signOut();
          router.replace("/");
          return;
        }

        if (!active) return;

        setUserId(user.id);
        await loadNotifications(user.id);

        if (active) {
          setLoading(false);
        }
      } catch {
        if (active) {
          setErrorMessage(
            "Terjadi kendala saat memeriksa akun. Coba muat ulang halaman."
          );
          setLoading(false);
        }
      }
    }

    checkAdmin();

    return () => {
      active = false;
    };
  }, [router, loadNotifications]);

  async function handleRefresh() {
    if (!userId || refreshing) return;

    setRefreshing(true);

    try {
      await loadNotifications(userId);
    } finally {
      setRefreshing(false);
    }
  }

  async function markAsRead(notification: NotificationItem) {
    if (notification.is_read || !userId) return;

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notification.id)
      .eq("user_id", userId);

    if (error) {
      setErrorMessage(
        "Notifikasi belum berhasil ditandai dibaca."
      );
      return;
    }

    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id
          ? { ...item, is_read: true }
          : item
      )
    );

    setErrorMessage("");
  }

  async function markAllAsRead() {
    if (!userId || unreadCount === 0 || saving) return;

    setSaving(true);
    setErrorMessage("");

    try {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("is_read", false);

      if (error) {
        setErrorMessage(
          "Gagal menandai semua notifikasi sebagai dibaca."
        );
        return;
      }

      setNotifications((current) =>
        current.map((item) => ({ ...item, is_read: true }))
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleNotificationClick(
    notification: NotificationItem
  ) {
    if (notification.order_id) {
      await markAsRead(notification);

      router.push(
        `/orders/detail?id=${encodeURIComponent(notification.order_id)}`
      );

      return;
    }

    await markAsRead(notification);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/");
  }

  if (loading) {
    return <NotificationSkeleton />;
  }

  return (
    <>
      <PushNotification />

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
                  NOTIFICATION CENTER
                </span>
              </div>

              {/* TITLE */}
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <div className="max-w-xl">
                  <p className="mb-2 text-[10px] font-extrabold tracking-[2.5px] text-[#D8C5AD]">
                    ADMINISTRATION
                  </p>

                  <h1 className="font-serif text-[32px] font-bold leading-tight tracking-[-1px] sm:text-[40px]">
                    Notifikasi
                  </h1>

                  <p className="mt-3 max-w-md text-[12px] leading-7 text-[#D9E4DA] sm:text-[13px]">
                    Semua informasi penting dan pembaruan aktivitas
                    Pajara dalam satu tempat.
                  </p>

                  <div className="mt-5 inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2.5 backdrop-blur-md">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        unreadCount > 0
                          ? "bg-[#E6C49A]"
                          : "bg-[#B8D5B7]"
                      }`}
                    />
                    <span className="text-[11px] font-bold text-white">
                      {unreadCount > 0
                        ? `${unreadCount} belum dibaca`
                        : "Semua sudah dibaca"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/20 bg-white/[0.09] px-4 py-3 text-[11px] font-bold text-white shadow-sm backdrop-blur-md transition hover:bg-white/[0.16] disabled:cursor-wait disabled:opacity-60"
                >
                  <svg
                    className={refreshing ? "animate-spin" : ""}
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
                  {refreshing ? "Memuat..." : "Muat Ulang"}
                </button>
              </div>
            </div>
          </header>

          {/* STATISTICS */}
          <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
            <div className="relative overflow-hidden rounded-[24px] border border-[#E7E0D6] bg-white p-4 shadow-[0_5px_20px_rgba(33,77,50,0.035)] sm:p-5">
              <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#EDF4EB] blur-2xl" />

              <div className="relative flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[1.2px] text-[#8A6A4A]">
                    Total Notifikasi
                  </p>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#214D32]">
                    {notifications.length}
                  </p>
                  <p className="mt-1 text-[10px] text-[#92958F]">
                    Maksimal 50 terbaru
                  </p>
                </div>

                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#EDF4EB] text-[#214D32]">
                  <BellIcon />
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[24px] border border-[#E7E0D6] bg-white p-4 shadow-[0_5px_20px_rgba(33,77,50,0.035)] sm:p-5">
              <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#F5EBDD] blur-2xl" />

              <div className="relative flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[1.2px] text-[#8A6A4A]">
                    Belum Dibaca
                  </p>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#214D32]">
                    {unreadCount}
                  </p>
                  <p className="mt-1 text-[10px] text-[#92958F]">
                    Perlu diperiksa
                  </p>
                </div>

                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#F4EEE6] text-[#8A6A4A]">
                  <NotificationIcon />
                </div>
              </div>
            </div>

            <div className="relative col-span-2 overflow-hidden rounded-[24px] border border-[#E7E0D6] bg-white p-4 shadow-[0_5px_20px_rgba(33,77,50,0.035)] sm:p-5 lg:col-span-1">
              <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#EDF4EB] blur-2xl" />

              <div className="relative flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[1.2px] text-[#8A6A4A]">
                    Sudah Dibaca
                  </p>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#214D32]">
                    {readCount}
                  </p>
                  <p className="mt-1 text-[10px] text-[#92958F]">
                    Telah diperiksa
                  </p>
                </div>

                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#EDF4EB] text-[#2F6B45]">
                  <NotificationIcon read />
                </div>
              </div>
            </div>
          </section>

          {/* NOTIFICATION LIST */}
          <section className="mt-8">

            <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <div className="mt-1 h-9 w-1 rounded-full bg-gradient-to-b from-[#2F6B45] to-[#8A6A4A]" />

                <div>
                  <h2 className="font-serif text-[21px] font-bold tracking-tight text-[#214D32]">
                    Semua Notifikasi
                  </h2>
                  <p className="mt-1 text-[11px] text-[#858A82]">
                    Riwayat pembaruan aktivitas Pajara Studio
                  </p>
                </div>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={markAllAsRead}
                  className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-[#DCE6DC] bg-[#EDF4EB] px-4 py-2.5 text-[11px] font-extrabold text-[#214D32] transition hover:bg-[#E2EDE0] disabled:cursor-wait disabled:opacity-60"
                >
                  <svg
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
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                  {saving ? "Memproses..." : "Baca Semua"}
                </button>
              )}
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mb-4 rounded-2xl border border-[#E5C8BC] bg-[#FFF3ED] px-4 py-3 text-[12px] leading-6 text-[#914B37]"
              >
                {errorMessage}
              </div>
            )}

            {notifications.length === 0 ? (
              <div className="rounded-[26px] border border-[#E7E0D6] bg-white px-6 py-14 text-center shadow-[0_5px_20px_rgba(33,77,50,0.035)]">
                <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-[22px] bg-[#EDF4EB] text-[#214D32]">
                  <BellIcon />
                </div>

                <h3 className="font-serif text-lg font-bold text-[#214D32]">
                  Belum Ada Notifikasi
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-[12px] leading-7 text-[#858A82]">
                  Jika ada informasi pesanan atau pembaruan sistem,
                  notifikasi akan muncul di halaman ini.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() =>
                      handleNotificationClick(notification)
                    }
                    aria-label={`Notifikasi: ${notification.title}`}
                    className={`group relative flex w-full items-start gap-3 overflow-hidden rounded-[24px] border p-4 text-left shadow-[0_4px_16px_rgba(33,77,50,0.025)] transition duration-200 hover:-translate-y-[1px] hover:shadow-[0_8px_24px_rgba(33,77,50,0.07)] sm:gap-4 sm:p-5 ${
                      notification.is_read
                        ? "border-[#E7E0D6] bg-white"
                        : "border-[#D1E1CF] bg-[#F8FBF6]"
                    }`}
                  >
                    {!notification.is_read && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-4 left-0 top-4 w-[3px] rounded-r-full bg-[#2F6B45]"
                      />
                    )}

                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl transition ${
                        notification.is_read
                          ? "bg-[#F4EEE6] text-[#8A6A4A]"
                          : "bg-[#DDEADC] text-[#214D32]"
                      }`}
                    >
                      <NotificationIcon read={notification.is_read} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-3">
                        <span
                          className={`break-words text-[13px] leading-6 ${
                            notification.is_read
                              ? "font-bold text-[#344D3B]"
                              : "font-extrabold text-[#214D32]"
                          }`}
                        >
                          {notification.title}
                        </span>

                        {!notification.is_read && (
                          <span
                            className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#2F6B45]"
                            aria-label="Belum dibaca"
                          />
                        )}
                      </span>

                      <span className="mt-1 block whitespace-pre-wrap break-words text-[12px] leading-[1.8] text-[#646B64]">
                        {notification.message}
                      </span>

                      <span className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-[#92958F]">
                        <ClockIcon />
                        {formatDate(notification.created_at)}
                      </span>

                      {notification.order_id && (
                        <span className="mt-3 inline-flex items-center gap-2 text-[11px] font-extrabold text-[#2F6B45]">
                          Lihat detail pesanan
                          <span
                            aria-hidden="true"
                            className="transition-transform group-hover:translate-x-1"
                          >
                            →
                          </span>
                        </span>
                      )}
                    </span>
                  </button>
                ))}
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
    </>
  );
}
