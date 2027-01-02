"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import "./globals.css";

const customerWeb = "https://pajara-customer.pajarastd.workers.dev/";
const logo = "/icon-192.png";

const WorkspaceScene = dynamic(
  () => import("./components/workspace/WorkspaceScene"),
  {
    ssr: false,
    loading: () => (
      <div
        aria-label="Memuat ruang kreatif Pajara"
        style={{
          width: "100%",
          height: "100vh",
          minHeight: "600px",
          background: "#d8d0c3",
        }}
      />
    ),
  }
);

const graphicServices = [
  {
    number: "01",
    title: "Logo & Branding",
    description:
      "Identitas visual yang kuat, profesional, dan mudah dikenali untuk membangun karakter brand.",
  },
  {
    number: "02",
    title: "Desain Promosi",
    description:
      "Poster, brosur, dan materi promosi untuk menyampaikan informasi bisnis secara jelas dan menarik.",
  },
  {
    number: "03",
    title: "Desain Social Media",
    description:
      "Konten Instagram, feed, dan story dengan visual konsisten sesuai karakter brand.",
  },
  {
    number: "04",
    title: "Desain Banner",
    description:
      "Materi visual untuk promosi usaha, acara, dan publikasi dengan informasi yang terarah.",
  },
  {
    number: "05",
    title: "Desain Kemasan & Menu",
    description:
      "Desain kemasan produk dan menu untuk memperkuat tampilan serta karakter sebuah usaha.",
  },
];

const webServices = [
  {
    number: "01",
    title: "Landing Page",
    description:
      "Halaman website terarah untuk memperkenalkan bisnis, layanan, kampanye, atau produk.",
  },
  {
    number: "02",
    title: "Company Profile",
    description:
      "Website profesional untuk menampilkan profil, layanan, portofolio, dan informasi perusahaan.",
  },
  {
    number: "03",
    title: "Business Website",
    description:
      "Website bisnis dengan struktur halaman dan fitur yang disesuaikan dengan kebutuhan operasional.",
  },
  {
    number: "04",
    title: "E-commerce",
    description:
      "Pengembangan website katalog dan toko online sesuai kebutuhan penjualan bisnis.",
  },
  {
    number: "05",
    title: "Custom Web Application",
    description:
      "Aplikasi berbasis web dengan alur kerja dan fitur khusus sesuai kebutuhan proyek.",
  },
  {
    number: "06",
    title: "Dashboard & Management System",
    description:
      "Dashboard dan sistem pengelolaan data untuk mendukung aktivitas bisnis dan organisasi.",
  },
];

const packages = [
  {
    number: "01",
    name: "Essential",
    category: "BASIC",
    description:
      "Untuk UMKM dan bisnis yang mulai membangun kehadiran digital.",
    features: [
      "Website sederhana",
      "Landing page atau company profile dasar",
      "Desain responsif",
      "Informasi bisnis dan kontak",
      "Fitur standar",
    ],
    note: "Cakupan dan harga ditentukan berdasarkan spesifikasi paket.",
  },
  {
    number: "02",
    name: "Professional",
    category: "BUSINESS",
    description:
      "Untuk bisnis yang membutuhkan website lebih lengkap dan fleksibel.",
    features: [
      "Desain lebih custom",
      "Beberapa halaman website",
      "Fitur interaktif",
      "Formulir kontak",
      "Integrasi layanan pihak ketiga sesuai kebutuhan",
    ],
    note: "Cakupan dan harga ditentukan berdasarkan spesifikasi paket.",
    featured: true,
  },
  {
    number: "03",
    name: "Enterprise",
    category: "ADVANCED",
    description:
      "Untuk perusahaan dengan kebutuhan sistem dan pengembangan khusus.",
    features: [
      "Desain dan pengembangan custom",
      "Database dan autentikasi sesuai kebutuhan",
      "Dashboard dan manajemen data",
      "Integrasi API",
      "Fitur khusus sesuai ruang lingkup proyek",
    ],
    note: "Menggunakan konsultasi dan penawaran harga khusus.",
  },
];

const designSkills = [
  "Graphic Design",
  "Logo & Brand Identity",
  "Social Media Design",
  "Layout & Typography",
  "Visual Communication",
];

const developmentSkills = [
  "Frontend Development",
  "HTML",
  "CSS",
  "JavaScript",
  "React",
  "Next.js",
  "Responsive Web Design",
  "UI Implementation",
  "Website Deployment",
];

function Logo({
  className = "",
  alt = "Logo Pajara Studio",
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <img
      src={logo}
      alt={alt}
      className={`pajara-logo ${className}`}
      style={{ display: "block", objectFit: "contain", maxWidth: "100%" }}
    />
  );
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M5 12h14M12 5l7 7-7 7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none">
      {open ? (
        <path
          d="m6 6 12 12M18 6 6 18"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ) : (
        <>
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

function ThemeIcon({ dark }: { dark: boolean }) {
  return dark ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8 8.5 8.5 0 1 0 20.2 15.2Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [themeReady, setThemeReady] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("pajara-theme");

    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    }

    setThemeReady(true);
  }, []);

  useEffect(() => {
    if (themeReady) {
      window.localStorage.setItem("pajara-theme", theme);
    }
  }, [theme, themeReady]);

  function closeMenu() {
    setMenuOpen(false);
  }

  function toggleTheme() {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }

  return (
    <main className="pajara-site pajara-home-v3" data-theme={theme}>
      <WorkspaceScene />

      <nav className="pajara-nav" aria-label="Navigasi utama">
        <div className="pajara-container pajara-navbar-inner">
          <a href="#home" className="pajara-brand" onClick={closeMenu}>
            <Logo className="pajara-navbar-logo-mark" />
            <span className="pajara-brand-name">Pajara Studio</span>
          </a>

          <button
            type="button"
            className="pajara-menu-toggle"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={menuOpen}
            aria-controls="pajara-main-menu"
            onClick={() => setMenuOpen((current) => !current)}
          >
            <MenuIcon open={menuOpen} />
          </button>

          <div
            id="pajara-main-menu"
            className={`pajara-nav pajara-nav-menu${menuOpen ? " is-open" : ""}`}
          >
            <a href="#layanan" onClick={closeMenu}>Layanan</a>
            <a href="#paket" onClick={closeMenu}>Paket Website</a>
            <a href="#portfolio" onClick={closeMenu}>Portfolio</a>
            <a href="#tentang" onClick={closeMenu}>Tentang</a>
            <a href="#testimoni" onClick={closeMenu}>Testimoni</a>
            <a href="#kontak" onClick={closeMenu}>Kontak</a>
            <a href={customerWeb} className="pajara-nav-button" onClick={closeMenu}>
              Pajara Customer
            </a>
            <button
              type="button"
              className="pajara-theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === "light" ? "Aktifkan dark mode" : "Aktifkan light mode"}
              aria-pressed={theme === "dark"}
            >
              <ThemeIcon dark={theme === "dark"} />
              <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
            </button>
          </div>
        </div>
      </nav>

      <section id="home" className="pajara-hero pajara-home-hero">
        <div className="pajara-container pajara-hero-inner">
          <div className="pajara-hero-copy">
            <span className="pajara-eyebrow">CREATIVE DESIGN & DIGITAL DEVELOPMENT</span>
            <h1>
              Desain yang
              <br />
              <span>punya arah.</span>
            </h1>
            <p className="pajara-hero-description">
              Pajara Studio membantu bisnis membangun identitas visual dan
              menghadirkan solusi digital melalui desain grafis serta
              pengembangan website.
            </p>
            <div className="pajara-hero-actions">
              <a href="#layanan" className="pajara-button pajara-button-primary">
                Jelajahi Layanan
              </a>
              <a href="#portfolio" className="pajara-button pajara-button-secondary">
                Lihat Portfolio
              </a>
            </div>
            <p className="pajara-hero-note">Berakar di Tanah Pasundan.</p>
          </div>

          <div className="pajara-hero-visual">
            <div className="pajara-hero-card">
              <div className="pajara-hero-card-top">
                <span>01</span>
                <span>CREATIVE STUDIO</span>
              </div>
              <Logo className="pajara-hero-logo" />
              <div className="pajara-hero-card-bottom">
                <span>PAJARA STUDIO</span>
                <span>EST. 2026</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pajara-trust">
        <div className="pajara-container pajara-trust-inner">
          <span className="pajara-trust-item">CREATIVE DESIGN</span>
          <span className="pajara-trust-item">DIGITAL DEVELOPMENT</span>
          <span className="pajara-trust-item">STRATEGY</span>
          <span className="pajara-trust-item">CONSISTENCY</span>
        </div>
      </section>

      <section id="layanan" className="pajara-section pajara-services-overview">
        <div className="pajara-container">
          <div className="pajara-section-heading">
            <span className="pajara-eyebrow">OUR SERVICES</span>
            <h2>
              Dua bidang layanan.
              <br />
              Satu arah yang jelas.
            </h2>
            <p>
              Dari membangun identitas visual hingga mengembangkan kebutuhan
              digital, Pajara Studio menghadirkan layanan yang berangkat dari
              fungsi, karakter, dan tujuan bisnis.
            </p>
          </div>

          <div className="pajara-service-pillars">
            <article className="pajara-pillar-card pajara-pillar-design">
              <span className="pajara-pillar-number">01 / CREATIVE</span>
              <div className="pajara-pillar-content">
                <span className="pajara-pillar-kicker">VISUAL IDENTITY & COMMUNICATION</span>
                <h3>Graphic Design</h3>
                <p>
                  Membangun komunikasi visual melalui desain yang konsisten,
                  fungsional, dan sesuai karakter brand.
                </p>
                <a href="#graphic-design" className="pajara-text-link">
                  Jelajahi Graphic Design <ArrowIcon />
                </a>
              </div>
            </article>

            <article className="pajara-pillar-card pajara-pillar-web">
              <span className="pajara-pillar-number">02 / DIGITAL</span>
              <div className="pajara-pillar-content">
                <span className="pajara-pillar-kicker">WEBSITE & DIGITAL SOLUTIONS</span>
                <h3>Web Development</h3>
                <p>
                  Mengembangkan website dan aplikasi web yang dirancang
                  berdasarkan kebutuhan serta tujuan bisnis.
                </p>
                <a href="#web-development" className="pajara-text-link">
                  Jelajahi Web Development <ArrowIcon />
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="graphic-design" className="pajara-section pajara-detail-section">
        <div className="pajara-container">
          <div className="pajara-section-heading">
            <span className="pajara-eyebrow">01 — GRAPHIC DESIGN</span>
            <h2>
              Identitas visual
              <br />
              untuk brand dan usaha.
            </h2>
            <p>
              Layanan desain grafis untuk membantu bisnis menyampaikan pesan,
              membangun karakter, dan menjaga konsistensi visual.
            </p>
          </div>

          <div className="pajara-services-grid">
            {graphicServices.map((service) => (
              <article key={service.number} className="pajara-service-card">
                <span className="pajara-service-number">{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <span className="pajara-service-arrow" aria-hidden="true">→</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="web-development" className="pajara-section pajara-web-section">
        <div className="pajara-container">
          <div className="pajara-section-heading">
            <span className="pajara-eyebrow">02 — WEB DEVELOPMENT</span>
            <h2>
              Solusi digital
              <br />
              yang dibangun dengan tujuan.
            </h2>
            <p>
              Pengembangan website dan aplikasi web untuk UMKM, bisnis,
              hingga perusahaan. Setiap proyek disesuaikan dengan kebutuhan,
              skala, dan tujuan penggunaannya.
            </p>
          </div>

          <div className="pajara-services-grid pajara-web-services-grid">
            {webServices.map((service) => (
              <article key={service.number} className="pajara-service-card">
                <span className="pajara-service-number">{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <span className="pajara-service-arrow" aria-hidden="true">→</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="paket" className="pajara-section pajara-packages-section">
        <div className="pajara-container">
          <div className="pajara-section-heading">
            <span className="pajara-eyebrow">WEBSITE DEVELOPMENT PACKAGES</span>
            <h2>
              Pilih titik awal
              <br />
              pengembangan bisnismu.
            </h2>
            <p>
              Tersedia tiga kategori paket berdasarkan tingkat kebutuhan.
              Ruang lingkup akhir akan disesuaikan dengan spesifikasi proyek.
            </p>
          </div>

          <div className="pajara-package-grid">
            {packages.map((item) => (
              <article
                key={item.number}
                className={`pajara-package-card${item.featured ? " is-featured" : ""}`}
              >
                <div className="pajara-package-top">
                  <span>{item.number}</span>
                  <span>{item.category}</span>
                </div>
                <h3>{item.name}</h3>
                <p className="pajara-package-description">{item.description}</p>
                <div className="pajara-package-divider" />
                <span className="pajara-package-includes">GAMBARAN CAKUPAN</span>
                <ul>
                  {item.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <p className="pajara-package-note">{item.note}</p>
                <a href={customerWeb} className="pajara-package-button">
                  Diskusikan Paket <ArrowIcon />
                </a>
              </article>
            ))}
          </div>

          <div className="pajara-custom-project">
            <div>
              <span className="pajara-eyebrow">BEYOND STANDARD PACKAGES</span>
              <h3>Punya kebutuhan yang lebih spesifik?</h3>
              <p>
                Untuk sistem, fitur, atau ruang lingkup khusus, ceritakan
                kebutuhan proyek melalui Pajara Customer. Tim Pajara akan
                meninjau brief dan menyiapkan pembahasan serta penawaran.
              </p>
            </div>
            <a href={customerWeb} className="pajara-button pajara-button-primary">
              Konsultasikan Proyek <ArrowIcon />
            </a>
          </div>
        </div>
      </section>

      <section id="portfolio" className="pajara-section">
        <div className="pajara-container">
          <div className="pajara-section-heading">
            <span className="pajara-eyebrow">PORTFOLIO</span>
            <h2>
              Karya visual
              <br />
              dan eksplorasi digital.
            </h2>
            <p>
              Jelajahi karya Pajara Studio dalam desain grafis dan
              pengembangan digital.
            </p>
          </div>

          <Link href="/portfolio" className="pajara-discovery-card">
            <span className="pajara-discovery-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="1.5" />
                <path d="M7.5 15.5 11 12l2.5 2.5 3-4 2 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="9" cy="8.5" r="1.3" fill="currentColor" />
              </svg>
            </span>
            <span className="pajara-discovery-copy">
              <span className="pajara-discovery-kicker">JELAJAHI KARYA</span>
              <strong>Lihat portfolio Pajara Studio</strong>
              <span className="pajara-discovery-description">
                Temukan karya dan eksplorasi visual dari Pajara Studio.
              </span>
            </span>
            <span className="pajara-discovery-arrow" aria-hidden="true"><ArrowIcon /></span>
          </Link>
        </div>
      </section>

      <section id="testimoni" className="pajara-section">
        <div className="pajara-container">
          <div className="pajara-section-heading">
            <span className="pajara-eyebrow">TESTIMONI PELANGGAN</span>
            <h2>
              Cerita dari
              <br />
              perjalanan bersama.
            </h2>
            <p>
              Kepercayaan dan pengalaman pelanggan menjadi bagian dari
              perjalanan Pajara Studio.
            </p>
          </div>

          <Link href="/testimonials" className="pajara-discovery-card pajara-discovery-card-testimonial">
            <span className="pajara-discovery-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-3.5 2v-5.2A7.5 7.5 0 1 1 20 11.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8 10h8M8 13.5h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </span>
            <span className="pajara-discovery-copy">
              <span className="pajara-discovery-kicker">CERITA PELANGGAN</span>
              <strong>Lihat lebih banyak testimoni</strong>
              <span className="pajara-discovery-description">
                Simak pengalaman pelanggan yang menjadi bagian dari perjalanan kami.
              </span>
            </span>
            <span className="pajara-discovery-arrow" aria-hidden="true"><ArrowIcon /></span>
          </Link>
        </div>
      </section>

      <section id="tentang" className="pajara-section">
        <div className="pajara-container">
          <div className="pajara-about-grid">
            <div className="pajara-about-mark">
              <Logo alt="Logo Pajara Studio" />
            </div>
            <div className="pajara-about-content">
              <span className="pajara-about-label">TENTANG PAJARA</span>
              <h2>Berakar di Tanah Pasundan.</h2>
              <div className="pajara-about-text">
                <p>
                  Pajara Studio adalah creative design dan digital development
                  studio yang berangkat dari prinsip bahwa setiap karya harus
                  memiliki arah dan tujuan.
                </p>
                <p>
                  Kami menggabungkan pendekatan visual, fungsi, dan teknologi
                  untuk membantu brand serta bisnis membangun identitas dan
                  solusi digital yang relevan dengan kebutuhannya.
                </p>
              </div>
              <div className="pajara-about-signature">Pajara Studio</div>
            </div>
          </div>
        </div>
      </section>

      <section id="founder" className="pajara-section">
        <div className="pajara-container">
          <div className="pajara-founder-card">
            <div className="pajara-founder-heading">
              <span className="pajara-founder-label">THE FOUNDER</span>
              <h3>Muhamad Rijik Rifa&apos;i</h3>
              <p className="pajara-founder-role">
                Founder Pajara Studio · Graphic Designer · Web Developer
              </p>
            </div>

            <div className="pajara-founder-info">
              <div>
                <span>Pendidikan</span>
                <strong>SMK Pertiwi Cibungbulang</strong>
              </div>
              <div>
                <span>Bidang</span>
                <strong>Graphic Design &amp; Web Development</strong>
              </div>
              <div>
                <span>Fokus</span>
                <strong>
                  Desain, teknologi, dan pengembangan solusi digital.
                </strong>
              </div>
              <div>
                <span>Pendekatan</span>
                <strong>
                  Menggabungkan karakter visual, fungsi, dan tujuan.
                </strong>
              </div>
            </div>

            <div className="pajara-founder-skills">
              <div className="pajara-founder-skill-group">
                <span className="pajara-founder-label">GRAPHIC DESIGN</span>
                <div className="pajara-founder-skill-list">
                  {designSkills.map((skill) => (
                    <span key={skill} className="pajara-founder-skill">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pajara-founder-skill-group">
                <span className="pajara-founder-label">WEB DEVELOPMENT</span>
                <div className="pajara-founder-skill-list">
                  {developmentSkills.map((skill) => (
                    <span key={skill} className="pajara-founder-skill">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pajara-founder-signature">
              “Desain yang punya arah.”
            </div>
          </div>
        </div>
      </section>

      <section id="kontak" className="pajara-cta">
        <div className="pajara-container pajara-cta-inner">
          <div className="pajara-cta-copy">
            <span className="pajara-cta-label">LET&apos;S BUILD SOMETHING</span>
            <h2>
              Punya ide
              <br />
              untuk dikembangkan?
            </h2>
            <p>
              Mulai dari kebutuhan desain grafis hingga pengembangan website,
              ceritakan rencanamu kepada Pajara Studio.
            </p>
          </div>
          <a href={customerWeb} className="pajara-cta-button">Mulai Bersama Pajara</a>
        </div>
      </section>

      <footer className="pajara-footer">
        <div className="pajara-container">
          <div className="pajara-footer-top">
            <div className="pajara-footer-brand">
              <Logo className="pajara-footer-logo" alt="Logo Pajara Studio" />
              <p>Creative Design &amp; Digital Development.</p>
              <p>Berakar di Tanah Pasundan.</p>
            </div>

            <div className="pajara-footer-links">
              <a href="https://pajara-links.pajarastd.workers.dev/" target="_blank" rel="noreferrer">Pajara Links</a>
              <a href="#layanan">Layanan</a>
              <a href="#graphic-design">Graphic Design</a>
              <a href="#web-development">Web Development</a>
              <a href="#paket">Paket Website</a>
              <a href="#portfolio">Portfolio</a>
              <a href="#tentang">Tentang</a>
              <a href="#testimoni">Testimoni</a>
              <a href="#founder">The Founder</a>
              <a href="#kontak">Kontak</a>
              <a href="https://instagram.com/" target="_blank" rel="noreferrer">Instagram</a>
              <a href="https://tiktok.com/" target="_blank" rel="noreferrer">TikTok</a>
              <a href={customerWeb}>Pajara Customer</a>
              <Link href="/portfolio">Semua Portfolio</Link>
              <Link href="/testimonials">Semua Testimoni</Link>
              <Link href="/privacy-policy">Kebijakan Privasi</Link>
              <Link href="/terms">Ketentuan Layanan</Link>
            </div>
          </div>

          <div className="pajara-footer-bottom">
            <span>© 2027 Pajara Studio. All rights reserved.</span>
            <span>Berakar di Tanah Pasundan.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
