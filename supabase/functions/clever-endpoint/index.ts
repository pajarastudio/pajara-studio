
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
    console.error("[SECURITY] PUSH_WEBHOOK_SECRET belum dikonfigurasi.");

    return Response.json(
      { success: false, error: "Server configuration error" },
      { status: 500 }
    );
  }

  const providedSecret = req.headers.get("x-pajara-webhook-secret");

  if (!providedSecret || providedSecret !== PUSH_WEBHOOK_SECRET) {
    console.warn("[SECURITY] Unauthorized webhook request.");

    return Response.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    console.log("[PUSH] Request diterima dan terautentikasi.");

    const body = await req.json();

    const title = String(body.title || "Pajara Studio");
    const message = String(body.message || "Ada aktivitas baru.");
    const url = String(body.url || "/dashboard");

    // =====================================
    // 1. VERIFIKASI ADMIN
    // =====================================

    const { data: admins, error: adminError } = await supabase
      .from("profiles_v2")
      .select("id")
      .eq("role", "admin");

    if (adminError) {
      throw new Error(
        "Gagal memverifikasi admin: " + adminError.message
      );
    }

    const adminIds = [
      ...new Set((admins ?? []).map((admin) => admin.id)),
    ];

    console.log(`[SECURITY] Jumlah akun admin: ${adminIds.length}`);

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

    // =====================================
    // 2. AMBIL FCM TOKENS
    // =====================================

    const { data: tokens, error: tokenError } = await supabase
      .from("fcm_tokens")
      .select("id, user_id, token")
      .in("user_id", adminIds);

    if (tokenError) {
      throw new Error(
        "Gagal mengambil FCM tokens: " + tokenError.message
      );
    }

    const adminTokens = tokens ?? [];

    console.log(`[FCM] Jumlah token admin: ${adminTokens.length}`);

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

    // =====================================
    // 3. FIREBASE AUTHENTICATION
    // =====================================

    if (!FIREBASE_SERVICE_ACCOUNT) {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT belum tersedia."
      );
    }

    let serviceAccount;

    try {
      serviceAccount = JSON.parse(FIREBASE_SERVICE_ACCOUNT);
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

    // =====================================
    // 4. KIRIM NOTIFIKASI FCM
    // =====================================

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
                    channel_id: "default",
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
          console.log(`[FCM] ${item.id}: SUCCESS`);
          continue;
        }

        // Hapus token yang sudah tidak terdaftar di Firebase.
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
      } catch (error) {
        const errorMessage = getErrorMessage(error);

        results.push({
          id: item.id,
          success: false,
          error: errorMessage,
        });

        console.error(
          `[FCM] ${item.id}: ${errorMessage}`
        );
      }
    }

    // =====================================
    // 5. RINGKASAN HASIL
    // =====================================

    const fcmSuccess = results.filter(
      (item) => item.success
    ).length;

    const fcmFailed = results.filter(
      (item) => !item.success
    ).length;

    const totalDelivered = fcmSuccess;

    const success = totalDelivered > 0;

    const summary = {
      admin_count: adminIds.length,
      fcm_tokens: adminTokens.length,
      fcm_success: fcmSuccess,
      fcm_failed: fcmFailed,
      total_delivered: totalDelivered,
    };

    console.log(
      "[PUSH FINAL RESULTS]",
      JSON.stringify({ summary, results })
    );

    return Response.json(
      {
        success,
        message: success
          ? "Notifikasi FCM berhasil diproses."
          : "Tidak ada notifikasi yang berhasil dikirim.",
        summary,
        results,
      },
      {
        status: success ? 200 : 502,
      }
    );
  } catch (error) {
    const errorMessage = getErrorMessage(error);

    console.error("[PUSH FATAL ERROR]", errorMessage);

    return Response.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
});
