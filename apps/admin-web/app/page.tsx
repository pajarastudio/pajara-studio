
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkExistingSession() {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) throw error;
        if (!session?.user || !active) return;

        const { data: profile, error: profileError } =
          await supabase
            .from("profiles_v2")
            .select("role")
            .eq("id", session.user.id)
            .single();

        if (!active) return;

        if (
          profileError ||
          !profile ||
          profile.role !== "admin"
        ) {
          await supabase.auth.signOut();
          return;
        }

        router.replace("/dashboard");
      } catch (error) {
        console.error("Gagal memeriksa sesi admin:", error);
      }
    }

    void checkExistingSession();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogin() {
    if (!email.trim() || !password) {
      setMessage("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (error) {
        setMessage("Login gagal: " + error.message);
        setLoading(false);
        return;
      }

      if (!data.user) {
        setMessage("Login gagal. Akun tidak ditemukan.");
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles_v2")
          .select("role")
          .eq("id", data.user.id)
          .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setLoading(false);
        setMessage("Profil admin tidak ditemukan.");
        return;
      }

      if (profile.role !== "admin") {
        await supabase.auth.signOut();
        setLoading(false);
        setMessage("Akun ini bukan akun admin.");
        return;
      }

      router.replace("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      setMessage("Terjadi kesalahan. Silakan coba lagi.");
      setLoading(false);
    }
  }

  async function handleResetPassword() {
    if (!email.trim()) {
      setMessage("Masukkan email admin terlebih dahulu.");
      return;
    }

    setResetLoading(true);
    setMessage("");

    try {
      const { error } =
        await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo:
              "https://pajara-admin.pajarastd.workers.dev/reset-password",
          }
        );

      if (error) {
        setMessage(
          "Gagal mengirim reset password: " + error.message
        );
        return;
      }

      setMessage(
        "Email reset password sudah dikirim. Silakan cek Gmail Anda."
      );
    } catch (error) {
      console.error("Reset password error:", error);
      setMessage("Terjadi kesalahan saat mengirim email.");
    } finally {
      setResetLoading(false);
    }
  }

  return (
    <main className="admin-login">
      <div className="login-background">
        <div className="login-orb login-orb-one" />
        <div className="login-orb login-orb-two" />
        <div className="login-orb login-orb-three" />
        <div className="login-light" />
      </div>

      <div className="login-content">
        <div className="login-brand">
          <div className="login-logo">
            <img
              src="/pajara-app-icon-final-1024.png"
              alt="Pajara Studio"
            />
          </div>

          <span className="brand-caption">
            CREATIVE STUDIO
          </span>

          <h1>PAJARA STUDIO</h1>

          <p>Berakar di Tanah Pasundan.</p>
        </div>

        <section className="login-glass-card">
          <div className="card-glow" />

          <div className="login-heading">
            <span className="login-eyebrow">
              PRIVATE ACCESS
            </span>

            <h2>Welcome Back</h2>

            <p>
              Masuk ke ruang administrasi Pajara Studio.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleLogin();
            }}
          >
            <div className="login-field">
              <label htmlFor="admin-email">
                Email Admin
              </label>

              <div className="input-glass">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 6.5h16v11H4z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m5 7.5 7 5 7-5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>

                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Masukkan email admin"
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="admin-password">
                Password
              </label>

              <div className="input-glass">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect
                    x="5"
                    y="10"
                    width="14"
                    height="10"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M8 10V7a4 4 0 0 1 8 0v3"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>

                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading || resetLoading}
            >
              <span>
                {loading
                  ? "Memverifikasi..."
                  : "Masuk sebagai Admin"}
              </span>

              {!loading && (
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          </form>

          <button
            type="button"
            className="login-reset"
            onClick={() => void handleResetPassword()}
            disabled={loading || resetLoading}
          >
            {resetLoading
              ? "Mengirim email..."
              : "Lupa Password?"}
          </button>

          {message && (
            <div className="login-message" role="status">
              {message}
            </div>
          )}

          <div className="login-card-footer">
            <span className="status-dot" />
            SECURE ADMIN PORTAL
          </div>
        </section>

        <footer className="login-footer">
          <span>PAJARA STUDIO</span>
          <span>DESIGN WITH DIRECTION</span>
        </footer>
      </div>
    </main>
  );
}
