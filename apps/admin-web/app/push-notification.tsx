
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Capacitor } from "@capacitor/core";
import {
  PushNotifications,
  Token,
} from "@capacitor/push-notifications";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

const CHANNEL_ID = "pajara_admin_alerts";

export default function PushNotification() {
  const [status, setStatus] = useState("Memeriksa FCM...");

  useEffect(() => {
    if (Capacitor.getPlatform() !== "android") {
      setStatus("FCM hanya aktif di aplikasi Android.");
      return;
    }

    let registrationListener: any;
    let errorListener: any;

    async function setupFCM() {
      try {
        setStatus("Membuat notification channel...");

        await PushNotifications.createChannel({
          id: CHANNEL_ID,
          name: "Pajara Admin",
          description: "Notifikasi aktivitas Pajara Admin",
          importance: 5,
          sound: "pajara_notification",
          vibration: true,
          visibility: 1,
        });

        setStatus("Memeriksa login admin...");

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          setStatus("Admin belum login.");
          return;
        }

        setStatus("Memeriksa izin notifikasi...");

        let permission =
          await PushNotifications.checkPermissions();

        if (permission.receive !== "granted") {
          permission =
            await PushNotifications.requestPermissions();
        }

        if (permission.receive !== "granted") {
          setStatus("Izin notifikasi belum diberikan.");
          return;
        }

        registrationListener =
          await PushNotifications.addListener(
            "registration",
            async (token: Token) => {
              setStatus("Token FCM diterima. Menyimpan...");

              const { error } = await supabase
                .from("fcm_tokens")
                .upsert(
                  {
                    user_id: user.id,
                    token: token.value,
                    platform: "android",
                    updated_at: new Date().toISOString(),
                  },
                  {
                    onConflict: "token",
                  }
                );

              if (error) {
                setStatus(
                  "Gagal menyimpan FCM: " + error.message
                );
                return;
              }

              setStatus("FCM aktif. Token berhasil tersimpan.");
            }
          );

        errorListener =
          await PushNotifications.addListener(
            "registrationError",
            (error) => {
              setStatus(
                "Registrasi FCM gagal: " +
                JSON.stringify(error)
              );
            }
          );

        setStatus("Memulai registrasi Firebase...");

        await PushNotifications.register();

      } catch (error) {
        setStatus(
          "ERROR: " +
          (error instanceof Error
            ? error.message
            : String(error))
        );
      }
    }

    setupFCM();

    return () => {
      registrationListener?.remove();
      errorListener?.remove();
    };
  }, []);

  return (
    <div
      style={{
        margin: "12px 16px",
        padding: "12px 14px",
        borderRadius: "10px",
        background: "#f7f4ee",
        border: "1px solid #d8d0c5",
        color: "#214d32",
        fontSize: "13px",
        lineHeight: 1.5,
      }}
    >
      <strong>Status Push:</strong>
      <div>{status}</div>
    </div>
  );
}
