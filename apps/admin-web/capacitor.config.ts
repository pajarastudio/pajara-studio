
"use client";

import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import {
  PushNotifications,
  Token,
  PushNotificationSchema,
  ActionPerformed,
} from "@capacitor/push-notifications";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export default function PushNotification() {
  const [status, setStatus] = useState("Memeriksa FCM...");
  
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      setStatus("FCM native hanya aktif di aplikasi Android.");
      return;
    }

    let mounted = true;

    const setup = async () => {
      try {
        setStatus("Memeriksa login admin...");

        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error || !user) {
          setStatus("Admin belum login.");
          return;
        }

        const permission =
          await PushNotifications.checkPermissions();

        let receivePermission = permission.receive;

        if (receivePermission !== "granted") {
          const requested =
            await PushNotifications.requestPermissions();

          receivePermission = requested.receive;
        }

        if (receivePermission !== "granted") {
          setStatus("Izin notifikasi belum diberikan.");
          return;
        }

        await PushNotifications.addListener(
          "registration",
          async (token: Token) => {
            if (!mounted) return;

            setStatus("Menyimpan token FCM...");

            const { error: saveError } = await supabase
              .from("fcm_tokens")
              .upsert(
                {
                  user_id: user.id,
                  token: token.value,
                  platform: "android",
                  updated_at: new Date().toISOString(),
                },
                { onConflict: "token" }
              );

            if (saveError) {
              setStatus(`Gagal menyimpan token: ${saveError.message}`);
              return;
            }

            setStatus("FCM aktif. Token berhasil disimpan.");
          }
        );

        await PushNotifications.addListener(
          "registrationError",
          (error) => {
            if (mounted) {
              setStatus(`Registrasi FCM gagal: ${JSON.stringify(error)}`);
            }
          }
        );

        await PushNotifications.addListener(
          "pushNotificationReceived",
          (notification: PushNotificationSchema) => {
            if (mounted) {
              setStatus(`Notifikasi diterima: ${notification.title || "Pajara Admin"}`);
            }
          }
        );

        await PushNotifications.addListener(
          "pushNotificationActionPerformed",
          (action: ActionPerformed) => {
            const data = action.notification.data;

            if (data?.url && typeof data.url === "string") {
              window.location.href = data.url;
            }
          }
        );

        await PushNotifications.register();

        setStatus("Meminta registrasi FCM...");
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);

        if (mounted) {
          setStatus(`FCM error: ${message}`);
        }
      }
    };

    setup();

    return () => {
      mounted = false;
      PushNotifications.removeAllListeners();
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
      <strong>Status Push Notification:</strong>
      <div>{status}</div>
    </div>
  );
}
