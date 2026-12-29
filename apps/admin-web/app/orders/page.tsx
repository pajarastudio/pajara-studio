
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const menus = [
  {
    number: "01",
    title: "Pesanan Satuan",
    description:
      "Kelola pesanan desain dengan sistem pembayaran per pesanan.",
    href: "/orders/satuan",
    icon: "M",
    color: "green",
  },
  {
    number: "02",
    title: "Pesanan Paket",
    description:
      "Kelola pesanan yang menggunakan kuota paket mingguan atau bulanan.",
    href: "/orders/paket",
    icon: "P",
    color: "green",
  },
  {
    number: "03",
    title: "Konfirmasi Pembayaran Paket",
    description:
      "Periksa bukti pembayaran pembelian dan perpanjangan paket.",
    href: "/orders/konfirmasi-paket",
    icon: "K",
    color: "brown",
  },
  {
    number: "04",
    title: "Konfirmasi Pembayaran Satuan",
    description:
      "Kelola konfirmasi pembayaran DP dan pelunasan pesanan satuan.",
    href: "/orders/konfirmasi-satuan",
    icon: "S",
    color: "green",
  },
  {
    number: "05",
    title: "Konfirmasi Pembayaran Revisi",
    description:
      "Periksa pembayaran pembelian kuota revisi tambahan.",
    href: "/orders/konfirmasi-revisi",
    icon: "R",
    color: "brown",
  },
];

function OrdersSkeleton() {
  return (
    <main className="orders-page">
      <div className="orders-shell">
        <div className="skeleton-header">
          <div className="skeleton-brand">
            <div className="skeleton-logo shimmer" />
            <div>
              <div className="skeleton-line shimmer brand-line" />
              <div className="skeleton-line shimmer caption-line" />
            </div>
          </div>
          <div className="skeleton-circle shimmer" />
        </div>

        <div className="skeleton-intro">
          <div className="skeleton-line shimmer eyebrow-line" />
          <div className="skeleton-line shimmer title-line" />
          <div className="skeleton-line shimmer description-line" />
          <div className="skeleton-line shimmer description-line short" />
        </div>

        <div className="skeleton-section">
          <div className="skeleton-line shimmer section-eyebrow" />
          <div className="skeleton-line shimmer section-title" />
          <div className="skeleton-line shimmer section-description" />
        </div>

        <div className="skeleton-grid">
          {menus.map((menu) => (
            <div className="skeleton-card" key={menu.href}>
              <div className="skeleton-card-top">
                <div className="skeleton-icon shimmer" />
                <div className="skeleton-line shimmer number-line" />
              </div>
              <div className="skeleton-line shimmer card-title" />
              <div className="skeleton-line shimmer card-description" />
              <div className="skeleton-line shimmer card-description second" />
              <div className="skeleton-card-bottom">
                <div className="skeleton-line shimmer action-line" />
                <div className="skeleton-line shimmer arrow-line" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .orders-page {
          min-height: 100vh;
          padding: 20px 18px 110px;
          background: #f1ece6;
        }

        .orders-shell {
          max-width: 1120px;
          margin: auto;
        }

        .shimmer {
          background: linear-gradient(
            100deg,
            rgba(120, 120, 120, 0.09) 20%,
            rgba(255, 255, 255, 0.85) 45%,
            rgba(120, 120, 120, 0.09) 70%
          );
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }

        .skeleton-header {
          height: 78px;
          padding: 14px 17px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-radius: 23px;
          background: #214d32;
        }

        .skeleton-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .skeleton-logo {
          width: 45px;
          height: 45px;
          border-radius: 14px;
          background-color: rgba(255, 255, 255, 0.2);
        }

        .skeleton-circle {
          width: 43px;
          height: 43px;
          border-radius: 15px;
          background-color: rgba(255, 255, 255, 0.2);
        }

        .skeleton-line {
          height: 10px;
          border-radius: 20px;
        }

        .brand-line {
          width: 125px;
          background-color: rgba(255, 255, 255, 0.25);
        }

        .caption-line {
          width: 95px;
          height: 7px;
          margin-top: 8px;
          background-color: rgba(255, 255, 255, 0.16);
        }

        .skeleton-intro {
          padding: 43px 4px 30px;
        }

        .eyebrow-line {
          width: 135px;
          background-color: rgba(138, 106, 74, 0.2);
        }

        .title-line {
          width: 65%;
          height: 39px;
          margin-top: 17px;
          background-color: rgba(33, 77, 50, 0.12);
        }

        .description-line {
          width: 85%;
          margin-top: 15px;
          background-color: rgba(120, 120, 120, 0.14);
        }

        .description-line.short {
          width: 55%;
          margin-top: 9px;
        }

        .skeleton-section {
          margin-bottom: 17px;
        }

        .section-eyebrow {
          width: 115px;
          background-color: rgba(138, 106, 74, 0.2);
        }

        .section-title {
          width: 190px;
          height: 25px;
          margin-top: 9px;
          background-color: rgba(33, 77, 50, 0.12);
        }

        .section-description {
          width: 75%;
          margin-top: 10px;
          background-color: rgba(120, 120, 120, 0.14);
        }

        .skeleton-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
        }

        .skeleton-card {
          min-height: 220px;
          padding: 20px;
          border: 1px solid #e7dfd5;
          border-radius: 23px;
          background: rgba(255, 255, 255, 0.78);
        }

        .skeleton-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .skeleton-icon {
          width: 48px;
          height: 48px;
          border-radius: 16px;
          background-color: rgba(33, 77, 50, 0.13);
        }

        .number-line {
          width: 23px;
          background-color: rgba(138, 106, 74, 0.18);
        }

        .card-title {
          width: 70%;
          height: 19px;
          margin-top: 24px;
          background-color: rgba(33, 77, 50, 0.13);
        }

        .card-description {
          width: 95%;
          margin-top: 12px;
          background-color: rgba(120, 120, 120, 0.13);
        }

        .card-description.second {
          width: 65%;
          margin-top: 8px;
        }

        .skeleton-card-bottom {
          margin-top: 23px;
          padding-top: 15px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid #f0eee8;
        }

        .action-line {
          width: 100px;
          background-color: rgba(33, 77, 50, 0.15);
        }

        .arrow-line {
          width: 19px;
          background-color: rgba(33, 77, 50, 0.15);
        }

        @keyframes shimmer {
          to {
            background-position: -200% 0;
          }
        }

        @media (min-width: 640px) {
          .orders-page {
            padding: 30px 30px 110px;
          }

          .skeleton-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (min-width: 900px) {
          .skeleton-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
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

export default function OrdersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(false);
    }, 450);

    return () => window.clearTimeout(timer);
  }, []);

  if (loading) {
    return <OrdersSkeleton />;
  }

  return (
    <main className="orders-page">
      <div className="orders-shell">
        {/* HEADER */}
        <header className="orders-header">
          <div className="header-brand">
            <div className="brand-logo">
              <span>P.</span>
            </div>

            <div className="brand-text">
              <span className="brand-name">PAJARA STUDIO</span>
              <span className="brand-caption">
                BERAKAR DI TANAH PASUNDAN
              </span>
            </div>
          </div>

          <div className="header-glass">
            <span className="status-dot" />
            ADMIN WORKSPACE
          </div>

          <div className="header-decoration">P.</div>
        </header>

        {/* INTRO */}
        <section className="intro-section">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            RUANG KENDALI PAJARA
          </div>

          <h1>
            Kelola
            <br />
            pesanan.
          </h1>

          <p className="intro-description">
            Pilih kategori untuk mengelola pesanan desain dan
            konfirmasi pembayaran customer dalam satu ruang kerja.
          </p>
        </section>

        {/* MENU SECTION */}
        <section className="menu-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                MANAJEMEN PESANAN
              </span>
              <h2>Pilih kategori</h2>
              <p>
                Semua pengelolaan pesanan dipisahkan berdasarkan
                kebutuhan operasional.
              </p>
            </div>

            <span className="section-index">01 / WORKSPACE</span>
          </div>

          <div className="menu-grid">
            {menus.map((menu) => (
              <button
                key={menu.href}
                type="button"
                onClick={() => router.push(menu.href)}
                className={`menu-card menu-${menu.color}`}
              >
                <div className="menu-card-top">
                  <div className="menu-icon">
                    {menu.icon}
                  </div>

                  <span className="menu-number">
                    {menu.number}
                  </span>
                </div>

                <div className="menu-content">
                  <h3>{menu.title}</h3>
                  <p>{menu.description}</p>
                </div>

                <div className="menu-card-bottom">
                  <span>Buka halaman</span>

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="orders-footer">
          <span>PAJARA STUDIO © 2026</span>
          <span>DESAIN YANG PUNYA ARAH.</span>
        </footer>
      </div>

      <style jsx>{`
        .orders-page {
          min-height: 100vh;
          padding: 20px 18px calc(110px + env(safe-area-inset-bottom));
          background: #f1ece6;
          color: #214d32;
          overflow-x: hidden;
        }

        .orders-shell {
          width: 100%;
          max-width: 1120px;
          margin: 0 auto;
        }

        /* HEADER */

        .orders-header {
          min-height: 82px;
          padding: 15px 18px;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-radius: 23px;
          color: white;
          background:
            radial-gradient(
              circle at 85% 0%,
              rgba(111, 157, 115, 0.3),
              transparent 35%
            ),
            linear-gradient(125deg, #214d32, #183b27);
          box-shadow: 0 10px 30px rgba(33, 77, 50, 0.12);
        }

        .header-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          position: relative;
          z-index: 2;
        }

        .brand-logo {
          width: 45px;
          height: 45px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.13);
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(15px);
          -webkit-backdrop-filter: blur(15px);
        }

        .brand-logo span {
          font-family: Georgia, serif;
          font-size: 23px;
          color: white;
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
          letter-spacing: 1.1px;
          color: rgba(255, 255, 255, 0.65);
        }

        .header-glass {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 10px 12px;
          border-radius: 30px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 0.8px;
          color: rgba(255, 255, 255, 0.85);
        }

        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #c7dfbd;
          box-shadow: 0 0 9px rgba(199, 223, 189, 0.6);
        }

        .header-decoration {
          position: absolute;
          right: 130px;
          bottom: -62px;
          font-family: Georgia, serif;
          font-size: 150px;
          color: rgba(255, 255, 255, 0.035);
          pointer-events: none;
        }

        /* INTRO */

        .intro-section {
          padding: 43px 4px 33px;
          animation: fadeUp 0.5s ease both;
        }

        .eyebrow {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          color: #8a6a4a;
        }

        .eyebrow-line {
          width: 24px;
          height: 1px;
          background: #8a6a4a;
        }

        .intro-section h1 {
          margin: 16px 0 12px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(39px, 7vw, 58px);
          line-height: 1.08;
          font-weight: 400;
          letter-spacing: -1.7px;
          color: #214d32;
        }

        .intro-description {
          max-width: 480px;
          margin: 0;
          color: #777d75;
          font-size: 13px;
          line-height: 1.8;
        }

        /* SECTION */

        .menu-section {
          animation: fadeUp 0.7s ease both;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 12px;
          margin-bottom: 19px;
        }

        .section-eyebrow {
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.7px;
          color: #8a6a4a;
        }

        .section-heading h2 {
          margin: 7px 0 5px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 25px;
          font-weight: 400;
          color: #214d32;
        }

        .section-heading p {
          margin: 0;
          color: #777d75;
          font-size: 11px;
          line-height: 1.7;
        }

        .section-index {
          flex-shrink: 0;
          padding-bottom: 4px;
          font-size: 8px;
          letter-spacing: 1px;
          color: #9b9388;
        }

        /* MENU GRID */

        .menu-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 14px;
        }

        .menu-card {
          width: 100%;
          min-height: 220px;
          padding: 21px;
          display: flex;
          flex-direction: column;
          text-align: left;
          border-radius: 23px;
          border: 1px solid #e7dfd5;
          background: rgba(255, 255, 255, 0.78);
          box-shadow: 0 6px 18px rgba(57, 47, 33, 0.025);
          cursor: pointer;
          transition:
            transform 0.22s ease,
            border-color 0.22s ease,
            box-shadow 0.22s ease,
            background 0.22s ease;
          animation: fadeUp 0.65s ease both;
        }

        .menu-card:hover {
          transform: translateY(-3px);
          background: rgba(255, 255, 255, 0.94);
          border-color: rgba(47, 107, 69, 0.3);
          box-shadow: 0 13px 30px rgba(33, 77, 50, 0.07);
        }

        .menu-card:active {
          transform: scale(0.985);
        }

        .menu-card:focus-visible {
          outline: 2px solid #2f6b45;
          outline-offset: 4px;
        }

        .menu-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
        }

        .menu-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border-radius: 16px;
          font-family: Georgia, serif;
          font-size: 23px;
          color: #2f6b45;
          background: rgba(47, 107, 69, 0.09);
          border: 1px solid rgba(47, 107, 69, 0.07);
        }

        .menu-brown .menu-icon {
          color: #8a6a4a;
          background: rgba(138, 106, 74, 0.09);
          border-color: rgba(138, 106, 74, 0.07);
        }

        .menu-number {
          font-family: Georgia, serif;
          font-size: 12px;
          color: #2f6b45;
          opacity: 0.75;
        }

        .menu-brown .menu-number {
          color: #8a6a4a;
        }

        .menu-content {
          flex: 1;
        }

        .menu-content h3 {
          margin: 23px 0 8px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 20px;
          line-height: 1.3;
          font-weight: 400;
          color: #214d32;
        }

        .menu-content p {
          max-width: 430px;
          min-height: 39px;
          margin: 0;
          font-size: 11px;
          line-height: 1.8;
          color: #777d75;
        }

        .menu-card-bottom {
          margin-top: 20px;
          padding-top: 15px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid #f0eee8;
          color: #2f6b45;
          font-size: 10px;
          font-weight: 800;
        }

        .menu-brown .menu-card-bottom {
          color: #8a6a4a;
        }

        .menu-card-bottom svg {
          width: 19px;
          height: 19px;
          transition: transform 0.2s ease;
        }

        .menu-card:hover .menu-card-bottom svg {
          transform: translateX(4px);
        }

        /* FOOTER */

        .orders-footer {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-top: 32px;
          padding: 19px 3px 0;
          border-top: 1px solid #e7dfd5;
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

        @media (min-width: 640px) {
          .orders-page {
            padding: 30px 30px calc(110px + env(safe-area-inset-bottom));
          }

          .menu-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px;
          }

          .menu-card {
            min-height: 230px;
            padding: 23px;
          }
        }

        @media (min-width: 900px) {
          .intro-section {
            padding-top: 55px;
            padding-bottom: 40px;
          }

          .menu-grid {
            gap: 18px;
          }

          .menu-card {
            min-height: 240px;
            padding: 25px;
          }
        }

        @media (max-width: 380px) {
          .orders-page {
            padding-left: 13px;
            padding-right: 13px;
          }

          .header-glass {
            padding: 9px;
            font-size: 7px;
          }

          .brand-caption {
            font-size: 7px;
          }

          .menu-card {
            padding: 18px;
          }

          .section-index {
            font-size: 7px;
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
