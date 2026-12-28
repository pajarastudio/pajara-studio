"use client";

import { useCallback, useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import Image from "next/image";
import PushNotification from "../push-notification";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type StatItem = {
  label: string;
  value: number;
  detail: string;
  number: string;
  tone: "green" | "brown" | "cream";
};

const COLORS = {
  background: "#F1ECE6",
  green: "#214D32",
  greenLight: "#2F6B45",
  brown: "#8A6A4A",
  white: "#FFFFFF",
  muted: "#777D75",
  border: "#E7DFD5",
  cream: "#F7F4EE",
};

function DashboardSkeleton() {
  return (
    <main className="pajara-page">
      <div className="dashboard-shell">
        <div className="skeleton-header">
          <div className="skeleton-brand">
            <div className="skeleton-logo shimmer" />
            <div>
              <div className="skeleton-line shimmer" style={{ width: 125 }} />
              <div
                className="skeleton-line shimmer"
                style={{ width: 100, height: 7, marginTop: 8 }}
              />
            </div>
          </div>
          <div className="skeleton-notification shimmer" />
        </div>

        <div className="skeleton-heading">
          <div className="skeleton-line shimmer" style={{ width: 130 }} />
          <div
            className="skeleton-line shimmer"
            style={{ width: "75%", height: 35, marginTop: 16 }}
          />
          <div
            className="skeleton-line shimmer"
            style={{ width: "90%", marginTop: 12 }}
          />
        </div>

        <div className="skeleton-welcome">
          <div className="skeleton-logo shimmer" />
          <div style={{ flex: 1 }}>
            <div className="skeleton-line shimmer" style={{ width: 145 }} />
            <div
              className="skeleton-line shimmer"
              style={{ width: 180, height: 20, marginTop: 10 }}
            />
            <div
              className="skeleton-line shimmer"
              style={{ width: 150, marginTop: 9 }}
            />
          </div>
        </div>

        <div className="skeleton-section-title shimmer" />
        <div className="skeleton-stats">
          {[1, 2, 3, 4].map((item) => (
            <div className="skeleton-stat" key={item}>
              <div className="skeleton-line shimmer" style={{ width: 85 }} />
              <div
                className="skeleton-line shimmer"
                style={{ width: 55, height: 32, marginTop: 20 }}
              />
              <div
                className="skeleton-line shimmer"
                style={{ width: 100, marginTop: 12 }}
              />
            </div>
          ))}
        </div>

        <div className="skeleton-workspace">
          <div className="skeleton-line shimmer" style={{ width: 140 }} />
          <div
            className="skeleton-line shimmer"
            style={{ width: "75%", height: 28, marginTop: 17 }}
          />
          <div
            className="skeleton-line shimmer"
            style={{ width: "90%", marginTop: 12 }}
          />
          <div className="skeleton-button shimmer" />
        </div>

        <div className="skeleton-activity">
          <div className="skeleton-line shimmer" style={{ width: 145 }} />
          <div
            className="skeleton-line shimmer"
            style={{ width: "75%", height: 22, marginTop: 15 }}
          />
          <div
            className="skeleton-line shimmer"
            style={{ width: "90%", marginTop: 12 }}
          />
        </div>

        <div className="skeleton-account">
          <div className="skeleton-line shimmer" style={{ width: 130 }} />
          <div
            className="skeleton-line shimmer"
            style={{ width: 180, marginTop: 12 }}
          />
        </div>
      </div>

      <style jsx>{`
        .pajara-page {
          min-height: 100vh;
          background: ${COLORS.background};
          padding: 20px 18px 110px;
        }

        .dashboard-shell {
          max-width: 1120px;
          margin: 0 auto;
        }

        .shimmer {
          background: linear-gradient(
            100deg,
            rgba(255, 255, 255, 0.12) 20%,
            rgba(255, 255, 255, 0.48) 40%,
            rgba(255, 255, 255, 0.12) 60%
          );
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }

        .skeleton-header {
          height: 78px;
          border-radius: 22px;
          background: ${COLORS.green};
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 15px 18px;
        }

        .skeleton-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .skeleton-logo {
          width: 43px;
          height: 43px;
          border-radius: 14px;
          background-color: rgba(255, 255, 255, 0.2);
          flex-shrink: 0;
        }

        .skeleton-notification {
          width: 42px;
          height: 42px;
          border-radius: 15px;
          background-color: rgba(255, 255, 255, 0.2);
        }

        .skeleton-line {
          height: 10px;
          border-radius: 20px;
          background-color: rgba(120, 120, 120, 0.16);
        }

        .skeleton-heading {
          padding: 40px 4px 25px;
        }

        .skeleton-welcome {
          display: flex;
          gap: 17px;
          align-items: center;
          padding: 22px;
          border-radius: 24px;
          background: rgba(255, 255, 255, 0.52);
          border: 1px solid rgba(255, 255, 255, 0.8);
        }

        .skeleton-section-title {
          height: 13px;
          width: 120px;
          border-radius: 20px;
          margin: 34px 0 16px;
          background-color: rgba(120, 120, 120, 0.16);
        }

        .skeleton-stats {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .skeleton-stat {
          padding: 20px;
          min-height: 145px;
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.7);
          border: 1px solid ${COLORS.border};
        }

        .skeleton-workspace {
          margin-top: 24px;
          padding: 27px;
          border-radius: 24px;
          background: ${COLORS.green};
        }

        .skeleton-button {
          width: 130px;
          height: 42px;
          border-radius: 30px;
          margin-top: 23px;
          background-color: rgba(255, 255, 255, 0.2);
        }

        .skeleton-activity,
        .skeleton-account {
          margin-top: 18px;
          padding: 24px;
          border-radius: 22px;
          background: ${COLORS.cream};
          border: 1px solid ${COLORS.border};
        }

        @keyframes shimmer {
          to {
            background-position: -200% 0;
          }
        }

        @media (min-width: 700px) {
          .pajara-page {
            padding: 30px 30px 110px;
          }

          .skeleton-stats {
            grid-template-columns: repeat(4, 1fr);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .shimmer {
            animation: none;
          }
        }
      `}</style>
    </main>
  );
}

export default function DashboardPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [totalOrders, setTotalOrders] = useState(0);
  const [newOrders, setNewOrders] = useState(0);
  const [processingOrders, setProcessingOrders] = useState(0);
  const [completedOrders, setCompletedOrders] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadOrders = useCallback(async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("status");

    if (error) {
      console.error("Gagal mengambil data pesanan:", error);
      return;
    }

    const orders = data ?? [];

    setTotalOrders(orders.length);
    setNewOrders(
      orders.filter((order) => order.status === "pending").length
    );
    setProcessingOrders(
      orders.filter((order) => order.status === "processing").length
    );
    setCompletedOrders(
      orders.filter((order) => order.status === "completed").length
    );
  }, []);

  const loadUnreadCount = useCallback(async (userId: string) => {
    const { count, error } = await supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) {
      console.error("Gagal mengambil notifikasi:", error);
      return;
    }

    setUnreadCount(count ?? 0);
  }, []);

  useEffect(() => {
    let active = true;

    const initializeDashboard = async () => {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session?.user) {
          router.replace("/");
          return;
        }

        const user = session.user;

        const { data: profile, error: profileError } = await supabase
          .from("profiles_v2")
          .select("role")
          .eq("id", user.id)
          .single();

        if (profileError || profile?.role !== "admin") {
          await supabase.auth.signOut();
          router.replace("/");
          return;
        }

        if (!active) return;

        setAdminEmail(user.email ?? "");

        await Promise.all([
          loadOrders(),
          loadUnreadCount(user.id),
        ]);

        if (active) {
          setLoading(false);
        }
      } catch (error) {
        console.error("Dashboard initialization error:", error);
        router.replace("/");
      }
    };

    initializeDashboard();

    return () => {
      active = false;
    };
  }, [router, loadOrders, loadUnreadCount]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Gagal logout:", error);
      return;
    }

    router.replace("/");
  };

  const stats: StatItem[] = [
    {
      label: "Total Pesanan",
      value: totalOrders,
      detail: "Seluruh pesanan masuk",
      number: "01",
      tone: "green",
    },
    {
      label: "Pesanan Baru",
      value: newOrders,
      detail: "Menunggu diproses",
      number: "02",
      tone: "brown",
    },
    {
      label: "Sedang Diproses",
      value: processingOrders,
      detail: "Dalam pengerjaan",
      number: "03",
      tone: "cream",
    },
    {
      label: "Pesanan Selesai",
      value: completedOrders,
      detail: "Berhasil diselesaikan",
      number: "04",
      tone: "green",
    },
  ];

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <main className="pajara-page">
      <PushNotification />

      <div className="dashboard-shell">
        {/* HEADER */}
        <header className="dashboard-header">
          <div className="header-brand">
            <div className="brand-logo">
              <Image
                src="/icon-512.png"
                alt="Pajara Studio"
                width={44}
                height={44}
                priority
              />
            </div>

            <div className="brand-text">
              <span className="brand-name">PAJARA STUDIO</span>
              <span className="brand-caption">
                BERAKAR DI TANAH PASUNDAN
              </span>
            </div>
          </div>

          <button
            className="notification-button glass-effect"
            onClick={() => router.push("/notifications")}
            aria-label="Notifikasi"
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M10 21h4" />
            </svg>

            {unreadCount > 0 && <span className="notification-dot" />}
          </button>
        </header>

        {/* INTRO */}
        <section className="intro-section">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            RUANG KENDALI PAJARA
          </div>

          <h1>
            Selamat datang
            <br />
            di ruang kerja.
          </h1>

          <p className="intro-description">
            Pantau aktivitas, kelola pesanan, dan pastikan setiap
            proses berjalan sesuai arah.
          </p>
        </section>

        {/* WELCOME CARD */}
        <section className="welcome-card glass-light">
          <div className="welcome-logo">
            <Image
              src="/icon-512.png"
              alt="Pajara Studio"
              width={54}
              height={54}
            />
          </div>

          <div className="welcome-content">
            <span className="welcome-eyebrow">
              SENANG MELIHATMU KEMBALI
            </span>

            <h2>Halo, Admin Pajara.</h2>

            <p>{adminEmail}</p>
          </div>

          <div className="welcome-decoration">P.</div>
        </section>

        {/* STATISTICS */}
        <section className="statistics-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">RINGKASAN</span>
              <h2>Statistik pesanan</h2>
            </div>

            <span className="section-index">01 / OVERVIEW</span>
          </div>

          <div className="stats-grid">
            {stats.map((stat) => (
              <div
                className={`stat-card stat-${stat.tone}`}
                key={stat.number}
              >
                <div className="stat-top">
                  <span className="stat-label">{stat.label}</span>
                  <span className="stat-number">{stat.number}</span>
                </div>

                <div className="stat-value">{stat.value}</div>

                <div className="stat-bottom">
                  <span className="stat-indicator" />
                  <span>{stat.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* WORKSPACE */}
        <section className="workspace-card">
          <div className="workspace-glass-decoration" />

          <div className="workspace-content">
            <span className="workspace-eyebrow">
              DARI BRIEF MENJADI KARYA
            </span>

            <h2>
              Setiap karya
              <br />
              punya cerita.
            </h2>

            <p>
              Kelola pesanan dan pantau setiap proses pengerjaan
              dalam satu ruang kerja.
            </p>

            <button
              className="workspace-button"
              onClick={() => router.push("/orders")}
            >
              Kelola pesanan
              <span className="button-arrow">↗</span>
            </button>
          </div>

          <div className="workspace-mark">P.</div>
        </section>

        {/* ACTIVITY */}
        <section className="activity-card">
          <div className="activity-top">
            <div className="activity-icon">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3v18h18" />
                <path d="m19 9-5 5-4-4-5 5" />
              </svg>
            </div>

            <span className="activity-label">AKTIVITAS STUDIO</span>
          </div>

          <h2>Perjalanan Pajara berlanjut.</h2>

          <p>
            Setiap pesanan adalah bagian dari proses. Pantau
            perkembangan pekerjaan dan pastikan semuanya tetap
            terarah.
          </p>

          <button
            className="activity-link"
            onClick={() => router.push("/orders")}
          >
            Lihat aktivitas pesanan
            <span>↗</span>
          </button>
        </section>

        {/* ACCOUNT */}
        <section className="account-card">
          <div className="account-information">
            <span className="account-eyebrow">PAJARA STUDIO</span>
            <h3>Desain yang punya arah.</h3>
            <p>{adminEmail}</p>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 17l5-5-5-5" />
              <path d="M15 12H3" />
              <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
            </svg>
            Keluar
          </button>
        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <span>PAJARA STUDIO © 2026</span>
          <span>BERAKAR DI TANAH PASUNDAN.</span>
        </footer>
      </div>

      <style jsx>{`
        .pajara-page {
          min-height: 100vh;
          background: ${COLORS.background};
          padding: 20px 18px calc(110px + env(safe-area-inset-bottom));
          color: ${COLORS.green};
          overflow-x: hidden;
        }

        .dashboard-shell {
          width: 100%;
          max-width: 1120px;
          margin: 0 auto;
        }

        /* HEADER */

        .dashboard-header {
          min-height: 78px;
          padding: 14px 17px;
          border-radius: 23px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background:
            radial-gradient(
              circle at 85% 0%,
              rgba(111, 157, 115, 0.3),
              transparent 35%
            ),
            linear-gradient(125deg, #214d32, #183b27);
          color: white;
          box-shadow: 0 10px 30px rgba(33, 77, 50, 0.12);
        }

        .header-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .brand-logo {
          width: 45px;
          height: 45px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.16);
        }

        .brand-logo img {
          object-fit: contain;
        }

        .brand-text {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .brand-name {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .brand-caption {
          font-size: 8px;
          letter-spacing: 1.15px;
          color: rgba(255, 255, 255, 0.66);
        }

        .notification-button {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          position: relative;
          color: white;
          border-radius: 15px;
          cursor: pointer;
        }

        .glass-effect {
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.15),
            0 5px 15px rgba(0, 0, 0, 0.08);
        }

        .notification-dot {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #d99b68;
          border: 1.5px solid ${COLORS.green};
        }

        /* INTRO */

        .intro-section {
          padding: 43px 4px 27px;
          animation: fadeUp 0.55s ease both;
        }

        .eyebrow {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          color: ${COLORS.brown};
        }

        .eyebrow-line {
          width: 24px;
          height: 1px;
          background: ${COLORS.brown};
        }

        .intro-section h1 {
          margin: 16px 0 12px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(35px, 7vw, 57px);
          line-height: 1.09;
          font-weight: 400;
          letter-spacing: -1.7px;
          color: ${COLORS.green};
        }

        .intro-description {
          max-width: 480px;
          margin: 0;
          color: ${COLORS.muted};
          font-size: 13px;
          line-height: 1.8;
        }

        /* WELCOME */

        .welcome-card {
          min-height: 115px;
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 21px;
          position: relative;
          overflow: hidden;
          border-radius: 24px;
          animation: fadeUp 0.65s ease both;
        }

        .glass-light {
          background: rgba(255, 255, 255, 0.58);
          border: 1px solid rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          box-shadow:
            0 12px 35px rgba(68, 57, 40, 0.045),
            inset 0 1px 0 rgba(255, 255, 255, 0.85);
        }

        .welcome-logo {
          width: 58px;
          height: 58px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 18px;
          background: rgba(33, 77, 50, 0.07);
          border: 1px solid rgba(33, 77, 50, 0.07);
        }

        .welcome-logo img {
          object-fit: contain;
        }

        .welcome-content {
          position: relative;
          z-index: 1;
          min-width: 0;
        }

        .welcome-eyebrow {
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.35px;
          color: ${COLORS.brown};
        }

        .welcome-content h2 {
          margin: 7px 0 5px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 21px;
          font-weight: 400;
          color: ${COLORS.green};
        }

        .welcome-content p {
          margin: 0;
          font-size: 10px;
          color: ${COLORS.muted};
          overflow-wrap: anywhere;
        }

        .welcome-decoration {
          position: absolute;
          right: 12px;
          bottom: -35px;
          font-family: Georgia, serif;
          font-size: 110px;
          line-height: 1;
          color: rgba(33, 77, 50, 0.035);
          pointer-events: none;
        }

        /* SECTION HEADING */

        .statistics-section {
          margin-top: 36px;
          animation: fadeUp 0.75s ease both;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 17px;
        }

        .section-eyebrow {
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.7px;
          color: ${COLORS.brown};
        }

        .section-heading h2 {
          margin: 7px 0 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 24px;
          font-weight: 400;
          color: ${COLORS.green};
        }

        .section-index {
          font-size: 8px;
          letter-spacing: 1px;
          color: #9b9388;
          padding-bottom: 4px;
        }

        /* STATISTICS */

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .stat-card {
          min-height: 145px;
          padding: 17px;
          border-radius: 20px;
          border: 1px solid ${COLORS.border};
          background: rgba(255, 255, 255, 0.78);
          box-shadow: 0 6px 18px rgba(57, 47, 33, 0.025);
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .stat-card:active {
          transform: scale(0.985);
        }

        .stat-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 5px;
        }

        .stat-label {
          font-size: 10px;
          line-height: 1.4;
          font-weight: 700;
          color: #535d53;
        }

        .stat-number {
          font-size: 8px;
          letter-spacing: 1px;
          color: #a49a8d;
        }

        .stat-value {
          margin-top: 16px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 35px;
          line-height: 1;
          color: ${COLORS.green};
        }

        .stat-bottom {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 13px;
          font-size: 9px;
          color: ${COLORS.muted};
        }

        .stat-indicator {
          width: 6px;
          height: 6px;
          flex-shrink: 0;
          border-radius: 50%;
          background: ${COLORS.greenLight};
        }

        .stat-brown .stat-indicator {
          background: ${COLORS.brown};
        }

        .stat-cream .stat-indicator {
          background: #b39b75;
        }

        .stat-green {
          border-top: 2px solid ${COLORS.greenLight};
        }

        .stat-brown {
          border-top: 2px solid ${COLORS.brown};
        }

        .stat-cream {
          border-top: 2px solid #b39b75;
        }

        /* WORKSPACE */

        .workspace-card {
          min-height: 270px;
          margin-top: 25px;
          padding: 28px;
          position: relative;
          overflow: hidden;
          border-radius: 25px;
          color: white;
          background:
            radial-gradient(
              circle at 85% 10%,
              rgba(111, 157, 115, 0.24),
              transparent 35%
            ),
            linear-gradient(130deg, #214d32 0%, #173b27 100%);
          box-shadow: 0 15px 35px rgba(33, 77, 50, 0.12);
          animation: fadeUp 0.85s ease both;
        }

        .workspace-content {
          max-width: 430px;
          position: relative;
          z-index: 2;
        }

        .workspace-eyebrow {
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.8px;
          color: rgba(255, 255, 255, 0.66);
        }

        .workspace-card h2 {
          margin: 15px 0 10px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 34px;
          line-height: 1.12;
          font-weight: 400;
          letter-spacing: -0.7px;
        }

        .workspace-card p {
          max-width: 340px;
          margin: 0;
          font-size: 11px;
          line-height: 1.8;
          color: rgba(255, 255, 255, 0.7);
        }

        .workspace-button {
          height: 43px;
          margin-top: 23px;
          padding: 0 17px;
          display: inline-flex;
          align-items: center;
          gap: 22px;
          border-radius: 30px;
          color: ${COLORS.green};
          background: rgba(255, 255, 255, 0.92);
          border: 1px solid rgba(255, 255, 255, 0.75);
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .workspace-button:hover {
          background: white;
          transform: translateY(-2px);
        }

        .button-arrow {
          font-size: 15px;
        }

        .workspace-mark {
          position: absolute;
          right: 18px;
          bottom: -50px;
          font-family: Georgia, serif;
          font-size: 210px;
          line-height: 1;
          color: rgba(255, 255, 255, 0.045);
          pointer-events: none;
        }

        .workspace-glass-decoration {
          position: absolute;
          width: 180px;
          height: 180px;
          right: -65px;
          top: -80px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.035);
          backdrop-filter: blur(10px);
        }

        /* ACTIVITY */

        .activity-card {
          margin-top: 17px;
          padding: 24px;
          border-radius: 23px;
          background: ${COLORS.cream};
          border: 1px solid ${COLORS.border};
          animation: fadeUp 0.95s ease both;
        }

        .activity-top {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .activity-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          color: ${COLORS.green};
          background: rgba(33, 77, 50, 0.08);
        }

        .activity-label {
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.5px;
          color: ${COLORS.brown};
        }

        .activity-card h2 {
          margin: 17px 0 8px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 24px;
          font-weight: 400;
          color: ${COLORS.green};
        }

        .activity-card p {
          max-width: 550px;
          margin: 0;
          font-size: 11px;
          line-height: 1.8;
          color: ${COLORS.muted};
        }

        .activity-link {
          margin-top: 19px;
          padding: 0;
          display: inline-flex;
          align-items: center;
          gap: 12px;
          border: 0;
          background: transparent;
          color: ${COLORS.green};
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;
        }

        .activity-link span {
          font-size: 15px;
        }

        /* ACCOUNT */

        .account-card {
          margin-top: 17px;
          padding: 21px 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          border-radius: 21px;
          background: rgba(255, 255, 255, 0.47);
          border: 1px solid rgba(255, 255, 255, 0.7);
        }

        .account-eyebrow {
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.5px;
          color: ${COLORS.brown};
        }

        .account-information h3 {
          margin: 7px 0 5px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 19px;
          font-weight: 400;
          color: ${COLORS.green};
        }

        .account-information p {
          margin: 0;
          font-size: 9px;
          color: ${COLORS.muted};
          overflow-wrap: anywhere;
        }

        .logout-button {
          min-height: 39px;
          padding: 0 13px;
          display: flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
          border-radius: 13px;
          border: 1px solid rgba(138, 106, 74, 0.2);
          background: rgba(138, 106, 74, 0.07);
          color: ${COLORS.brown};
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .logout-button:hover {
          background: rgba(138, 106, 74, 0.14);
        }

        /* FOOTER */

        .dashboard-footer {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-top: 27px;
          padding: 0 3px;
          color: #9b9388;
          font-size: 7px;
          letter-spacing: 1px;
          font-weight: 700;
        }

        /* ANIMATION */

        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* RESPONSIVE */

        @media (min-width: 700px) {
          .pajara-page {
            padding: 30px 30px calc(110px + env(safe-area-inset-bottom));
          }

          .intro-section {
            padding-top: 55px;
            padding-bottom: 32px;
          }

          .welcome-card {
            padding: 25px 28px;
          }

          .stats-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 15px;
          }

          .stat-card {
            min-height: 160px;
            padding: 20px;
          }

          .workspace-card {
            min-height: 300px;
            padding: 36px;
          }

          .workspace-card h2 {
            font-size: 42px;
          }

          .activity-card {
            padding: 28px;
          }

          .account-card {
            padding: 23px 26px;
          }
        }

        @media (max-width: 380px) {
          .pajara-page {
            padding-left: 13px;
            padding-right: 13px;
          }

          .welcome-card {
            padding: 17px;
            gap: 12px;
          }

          .welcome-logo {
            width: 49px;
            height: 49px;
          }

          .welcome-content h2 {
            font-size: 18px;
          }

          .stat-card {
            padding: 14px;
          }

          .stat-label {
            font-size: 9px;
          }

          .stat-value {
            font-size: 31px;
          }

          .workspace-card {
            padding: 23px;
          }

          .account-card {
            padding: 17px;
          }

          .logout-button {
            padding: 0 10px;
          }

          .dashboard-footer {
            font-size: 6px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
