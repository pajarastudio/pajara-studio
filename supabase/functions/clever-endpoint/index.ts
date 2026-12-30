
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import { GoogleAuth } from "npm:google-auth-library@9";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SERVICE_ROLE_KEY = Deno.env.get("SERVICE_ROLE_KEY");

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

  try {
    console.log("[PUSH] Request diterima.");

    const body = await req.json();

    const title = body.title || "Pajara Studio";
    const message = body.message || "Ada aktivitas baru.";
    const url = body.url || "/dashboard";

    const results = {
      fcm: [] as unknown[],
      webpush: [] as unknown[],
    };

    // USER YANG BERHASIL MENERIMA FCM
    const fcmSuccessUsers = new Set<string>();

    // =====================================
    // 1. FIREBASE CLOUD MESSAGING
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
          .select("id, user_id, token");

      if (tokenError) {
        throw new Error(
          "Gagal mengambil FCM tokens: " +
            tokenError.message
        );
      }

      console.log(
        `[FCM] Jumlah token: ${(tokens ?? []).length}`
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
            console.log(
              `[FCM] ${item.id}: SUCCESS`
            );

            if (item.user_id) {
              fcmSuccessUsers.add(item.user_id);
            }
          } else {
            const errorMessage = String(
              responseBody?.error?.message || ""
            );

            const isInvalidToken =
              response.status === 404 ||
              responseBody?.error?.details?.some(
                (detail: { errorCode?: string }) =>
                  detail.errorCode === "UNREGISTERED"
              );

            if (
              isInvalidToken &&
              (
                errorMessage.includes("NotRegistered") ||
                response.status === 404 ||
                responseBody?.error?.details?.some(
                  (detail: { errorCode?: string }) =>
                    detail.errorCode === "UNREGISTERED"
                )
              )
            ) {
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
              `[FCM] ${item.id}: FAILED - ${errorMessage}`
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
    // 2. WEB PUSH
    // =====================================

    const { data: subscriptions, error: webError } =
      await supabase
        .from("push_subscriptions")
        .select("id, user_id, endpoint, p256dh, auth");

    if (webError) {
      throw new Error(
        "Gagal mengambil Web Push subscriptions: " +
          webError.message
      );
    }

    console.log(
      `[WEB PUSH] Jumlah subscription: ${(subscriptions ?? []).length}`
    );

    for (const subscription of subscriptions ?? []) {
      // Lewati Web Push jika user sudah berhasil menerima FCM.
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
    // FINAL RESULTS
    // =====================================

    console.log(
      "[PUSH FINAL RESULTS]",
      JSON.stringify(results)
    );

    return Response.json({
      success: true,
      message: "Proses pengiriman notifikasi selesai.",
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
