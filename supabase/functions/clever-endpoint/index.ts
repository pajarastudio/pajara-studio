
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import { GoogleAuth } from "npm:google-auth-library@9";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SERVICE_ROLE_KEY = Deno.env.get("SERVICE_ROLE_KEY");
const PUSH_WEBHOOK_SECRET = Deno.env.get("PUSH_WEBHOOK_SECRET");

const VAPID_PUBLIC_KEY = Deno.env.get("VAPID_PUBLIC_KEY");
const VAPID_PRIVATE_KEY = Deno.env.get("VAPID_PRIVATE_KEY");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  throw new Error("Supabase environment variables belum lengkap.");
}

const supabase = createClient(
  SUPABASE_URL,
  SERVICE_ROLE_KEY
);

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    "mailto:pajarastudio@gmail.com",
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  );
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { success: false, error: "Method not allowed" },
      { status: 405 }
    );
  }

  // =====================================
  // 1. WEBHOOK AUTHENTICATION
  // =====================================

  if (!PUSH_WEBHOOK_SECRET) {
    console.error(
      "[SECURITY] PUSH_WEBHOOK_SECRET belum dikonfigurasi."
    );

    return Response.json(
      { success: false, error: "Server configuration error" },
      { status: 500 }
    );
  }

  const providedSecret = req.headers.get(
    "x-pajara-webhook-secret"
  );

  if (
    !providedSecret ||
    providedSecret !== PUSH_WEBHOOK_SECRET
  ) {
    console.warn(
      "[SECURITY] Unauthorized webhook request."
    );

    return Response.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    console.log("[PUSH] Request diterima dan terautentikasi.");

    const body = await req.json();

    const title = body.title || "Pajara Studio";
    const message = body.message || "Ada aktivitas baru.";
    const url = body.url || "/dashboard";

    const results = {
      fcm: [] as unknown[],
      webpush: [] as unknown[],
    };

    // =====================================
    // 2. VERIFIKASI PENERIMA ADMIN
    // =====================================

    const { data: admins, error: adminError } =
      await supabase
        .from("profiles_v2")
        .select("id")
        .eq("role", "admin");

    if (adminError) {
      throw new Error(
        "Gagal memverifikasi admin: " +
        adminError.message
      );
    }

    const adminIds = [
      ...new Set((admins ?? []).map((admin) => admin.id)),
    ];

    console.log(
      `[SECURITY] Jumlah akun admin: ${adminIds.length}`
    );

    if (adminIds.length === 0) {
      return Response.json({
        success: true,
        message: "Tidak ada akun admin.",
        results,
      });
    }

    const fcmSuccessUsers = new Set<string>();

    // =====================================
    // 3. FIREBASE CLOUD MESSAGING
    // =====================================

    try {
      const serviceAccountRaw = Deno.env.get(
        "FIREBASE_SERVICE_ACCOUNT"
      );

      if (!serviceAccountRaw) {
        throw new Error(
          "FIREBASE_SERVICE_ACCOUNT belum tersedia."
        );
      }

      let serviceAccount;

      try {
        serviceAccount = JSON.parse(serviceAccountRaw);
      } catch {
        throw new Error(
          "FIREBASE_SERVICE_ACCOUNT bukan JSON valid."
        );
      }

      if (
        serviceAccount.type !== "service_account" ||
        !serviceAccount.project_id ||
        !serviceAccount.client_email ||
        !serviceAccount.private_key
      ) {
        throw new Error(
          "Format Firebase Service Account tidak lengkap."
        );
      }

      const googleAuth = new GoogleAuth({
        credentials: serviceAccount,
        scopes: [
          "https://www.googleapis.com/auth/firebase.messaging",
        ],
      });

      const accessToken = await googleAuth.getAccessToken();

      if (!accessToken) {
        throw new Error(
          "Gagal mendapatkan Firebase access token."
        );
      }

      const { data: tokens, error: tokenError } =
        await supabase
          .from("fcm_tokens")
          .select("id, user_id, token")
          .in("user_id", adminIds);

      if (tokenError) {
        throw new Error(
          "Gagal mengambil FCM tokens: " +
          tokenError.message
        );
      }

      console.log(
        `[FCM] Jumlah token admin: ${(tokens ?? []).length}`
      );

      for (const item of tokens ?? []) {
        try {
          const response = await fetch(
            `https://fcm.googleapis.com/v1/projects/${serviceAccount.project_id}/messages:send`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                message: {
                  token: item.token,
                  notification: {
                    title,
                    body: message,
                  },
                  data: {
                    url: String(url),
                  },
                  android: {
                    priority: "high",
                    notification: {
                      channel_id: "default",
                    },
                  },
                },
              }),
            }
          );

          const responseBody = await response.json();

          results.fcm.push({
            id: item.id,
            success: response.ok,
            status: response.status,
            error: response.ok
              ? undefined
              : responseBody?.error?.message ||
                responseBody,
          });

          if (response.ok) {
            fcmSuccessUsers.add(item.user_id);

            console.log(
              `[FCM] ${item.id}: SUCCESS`
            );
          } else {
            const details =
              responseBody?.error?.details ?? [];

            const isUnregistered = details.some(
              (detail: { errorCode?: string }) =>
                detail.errorCode === "UNREGISTERED"
            );

            if (isUnregistered) {
              const { error: deleteError } =
                await supabase
                  .from("fcm_tokens")
                  .delete()
                  .eq("id", item.id);

              if (deleteError) {
                console.error(
                  "[FCM] Gagal menghapus token:",
                  deleteError.message
                );
              } else {
                console.log(
                  `[FCM] Token tidak valid dihapus: ${item.id}`
                );
              }
            }

            console.error(
              `[FCM] ${item.id}: FAILED -`,
              responseBody?.error?.message
            );
          }
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : String(error);

          results.fcm.push({
            id: item.id,
            success: false,
            error: errorMessage,
          });

          console.error(
            `[FCM] ${item.id}: ${errorMessage}`
          );
        }
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : String(error);

      results.fcm.push({
        success: false,
        error: errorMessage,
      });

      console.error(
        "[FCM FATAL ERROR]",
        errorMessage
      );
    }

    console.log(
      `[FCM] User berhasil: ${fcmSuccessUsers.size}`
    );

    // =====================================
    // 4. WEB PUSH FALLBACK
    // =====================================

    const { data: subscriptions, error: webError } =
      await supabase
        .from("push_subscriptions")
        .select("id, user_id, endpoint, p256dh, auth")
        .in("user_id", adminIds);

    if (webError) {
      throw new Error(
        "Gagal mengambil Web Push subscriptions: " +
        webError.message
      );
    }

    console.log(
      `[WEB PUSH] Jumlah subscription admin: ${(subscriptions ?? []).length}`
    );

    for (const subscription of subscriptions ?? []) {
      if (
        subscription.user_id &&
        fcmSuccessUsers.has(subscription.user_id)
      ) {
        results.webpush.push({
          id: subscription.id,
          success: true,
          skipped: true,
          reason: "User sudah menerima FCM.",
        });

        console.log(
          `[WEB PUSH] ${subscription.id}: SKIPPED - FCM berhasil`
        );

        continue;
      }

      try {
        if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
          throw new Error(
            "VAPID keys belum dikonfigurasi."
          );
        }

        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth,
            },
          },
          JSON.stringify({
            title,
            message,
            url,
          })
        );

        results.webpush.push({
          id: subscription.id,
          success: true,
        });

        console.log(
          `[WEB PUSH] ${subscription.id}: SUCCESS`
        );
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : String(error);

        results.webpush.push({
          id: subscription.id,
          success: false,
          error: errorMessage,
        });

        console.error(
          `[WEB PUSH] ${subscription.id}: FAILED - ${errorMessage}`
        );
      }
    }

    // =====================================
    // 5. FINAL RESULTS
    // =====================================

    console.log(
      "[PUSH FINAL RESULTS]",
      JSON.stringify(results)
    );

    return Response.json({
      success: true,
      message: "Proses pengiriman notifikasi selesai.",
      admin_count: adminIds.length,
      fcm_success_users: fcmSuccessUsers.size,
      results,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : String(error);

    console.error(
      "[PUSH FATAL ERROR]",
      errorMessage
    );

    return Response.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
});
