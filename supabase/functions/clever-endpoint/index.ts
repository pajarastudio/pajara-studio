
import { createClient } from "npm:@supabase/supabase-js@2";
import { GoogleAuth } from "npm:google-auth-library@9";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SERVICE_ROLE_KEY = Deno.env.get("SERVICE_ROLE_KEY");
const PUSH_WEBHOOK_SECRET = Deno.env.get("PUSH_WEBHOOK_SECRET");
const FIREBASE_SERVICE_ACCOUNT = Deno.env.get("FIREBASE_SERVICE_ACCOUNT");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  throw new Error("Supabase environment variables belum lengkap.");
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

const CHANNEL_ID = "pajara_admin_alerts";

type FCMResult = {
  id?: string;
  success: boolean;
  status?: number;
  error?: string;
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { success: false, error: "Method not allowed" },
      { status: 405 }
    );
  }

  if (!PUSH_WEBHOOK_SECRET) {
    return Response.json(
      { success: false, error: "Server configuration error" },
      { status: 500 }
    );
  }

  const providedSecret = req.headers.get("x-pajara-webhook-secret");

  if (!providedSecret || providedSecret !== PUSH_WEBHOOK_SECRET) {
    return Response.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();

    const title = String(body.title || "Pajara Studio");
    const message = String(body.message || "Ada aktivitas baru.");
    const url = String(body.url || "/dashboard");

    const { data: admins, error: adminError } = await supabase
      .from("profiles_v2")
      .select("id")
      .eq("role", "admin");

    if (adminError) {
      throw new Error(adminError.message);
    }

    const adminIds = [
      ...new Set((admins ?? []).map((admin) => admin.id)),
    ];

    if (adminIds.length === 0) {
      return Response.json({
        success: true,
        message: "Tidak ada akun admin.",
        summary: {
          admin_count: 0,
          fcm_tokens: 0,
          fcm_success: 0,
          fcm_failed: 0,
          total_delivered: 0,
        },
        results: [],
      });
    }

    const { data: tokens, error: tokenError } = await supabase
      .from("fcm_tokens")
      .select("id, user_id, token")
      .in("user_id", adminIds);

    if (tokenError) {
      throw new Error(tokenError.message);
    }

    const adminTokens = tokens ?? [];

    if (adminTokens.length === 0) {
      return Response.json({
        success: true,
        message: "Tidak ada FCM token untuk akun admin.",
        summary: {
          admin_count: adminIds.length,
          fcm_tokens: 0,
          fcm_success: 0,
          fcm_failed: 0,
          total_delivered: 0,
        },
        results: [],
      });
    }

    if (!FIREBASE_SERVICE_ACCOUNT) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT belum tersedia.");
    }

    let serviceAccount;

    try {
      serviceAccount = JSON.parse(FIREBASE_SERVICE_ACCOUNT);
    } catch {
      throw new Error("FIREBASE_SERVICE_ACCOUNT bukan JSON valid.");
    }

    if (
      serviceAccount.type !== "service_account" ||
      !serviceAccount.project_id ||
      !serviceAccount.client_email ||
      !serviceAccount.private_key
    ) {
      throw new Error("Format Firebase Service Account tidak lengkap.");
    }

    const googleAuth = new GoogleAuth({
      credentials: serviceAccount,
      scopes: [
        "https://www.googleapis.com/auth/firebase.messaging",
      ],
    });

    const accessToken = await googleAuth.getAccessToken();

    if (!accessToken) {
      throw new Error("Gagal mendapatkan Firebase access token.");
    }

    const results: FCMResult[] = [];

    for (const item of adminTokens) {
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
                  url,
                },
                android: {
                  priority: "high",
                  notification: {
                    channel_id: CHANNEL_ID,
                    sound: "pajara_notification",
                  },
                },
              },
            }),
          }
        );

        const responseBody = await response.json();

        results.push({
          id: item.id,
          success: response.ok,
          status: response.status,
          error: response.ok
            ? undefined
            : responseBody?.error?.message ||
              JSON.stringify(responseBody),
        });

        if (response.ok) {
          continue;
        }

        const details = responseBody?.error?.details ?? [];

        const isUnregistered = details.some(
          (detail: { errorCode?: string }) =>
            detail.errorCode === "UNREGISTERED"
        );

        if (isUnregistered) {
          const { error: deleteError } = await supabase
            .from("fcm_tokens")
            .delete()
            .eq("id", item.id);

          if (deleteError) {
            console.error("[FCM] Gagal menghapus token:", deleteError.message);
          }
        }
      } catch (error) {
        results.push({
          id: item.id,
          success: false,
          error: getErrorMessage(error),
        });
      }
    }

    const fcmSuccess = results.filter((item) => item.success).length;
    const fcmFailed = results.filter((item) => !item.success).length;

    const summary = {
      admin_count: adminIds.length,
      fcm_tokens: adminTokens.length,
      fcm_success: fcmSuccess,
      fcm_failed: fcmFailed,
      total_delivered: fcmSuccess,
    };

    const success = fcmSuccess > 0;

    console.log("[PUSH FINAL RESULTS]", JSON.stringify({ summary, results }));

    return Response.json(
      {
        success,
        message: success
          ? "Notifikasi FCM berhasil diproses."
          : "Tidak ada notifikasi yang berhasil dikirim.",
        summary,
        results,
      },
      { status: success ? 200 : 502 }
    );
  } catch (error) {
    const errorMessage = getErrorMessage(error);
    console.error("[PUSH FATAL ERROR]", errorMessage);

    return Response.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
});
