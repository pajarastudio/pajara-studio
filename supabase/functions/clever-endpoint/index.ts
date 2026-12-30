
import { createClient } from "npm:@supabase/supabase-js@2";
import { GoogleAuth } from "npm:google-auth-library@9";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SERVICE_ROLE_KEY = Deno.env.get("SERVICE_ROLE_KEY");
const PUSH_WEBHOOK_SECRET = Deno.env.get("PUSH_WEBHOOK_SECRET");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  throw new Error("Supabase environment variables belum lengkap.");
}

const supabase = createClient(
  SUPABASE_URL,
  SERVICE_ROLE_KEY
);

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
    console.log(
      "[PUSH] Request diterima dan terautentikasi."
    );

    const body = await req.json();

    const title = String(body.title || "Pajara Studio");
    const message = String(body.message || "Ada aktivitas baru.");
    const url = String(body.url || "/dashboard");

    const results: {
      id?: string;
      success: boolean;
      status?: number;
      error?: string;
    }[] = [];

    // =====================================
    // 2. VERIFIKASI ADMIN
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
      ...new Set(
        (admins ?? []).map((admin) => admin.id)
      ),
    ];

    console.log(
      `[SECURITY] Jumlah akun admin: ${adminIds.length}`
    );

    if (adminIds.length === 0) {
      return Response.json(
        {
          success: false,
          message: "Tidak ada akun admin.",
          admin_count: 0,
          results,
        },
        { status: 503 }
      );
    }

    // =====================================
    // 3. FIREBASE CONFIGURATION
    // =====================================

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

    // =====================================
    // 4. AMBIL TOKEN FCM ADMIN
    // =====================================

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

    // =====================================
    // 5. KIRIM NOTIFIKASI FCM
    // =====================================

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

        const responseText = await response.text();

        let responseBody: Record<string, unknown> = {};

        try {
          responseBody = responseText
            ? JSON.parse(responseText)
            : {};
        } catch {
          responseBody = {
            error: {
              message: responseText || "Respons Firebase tidak valid.",
            },
          };
        }

        if (response.ok) {
          results.push({
            id: item.id,
            success: true,
            status: response.status,
          });

          console.log(
            `[FCM] ${item.id}: SUCCESS`
          );

          continue;
        }

        const firebaseError = responseBody.error as
          | {
              message?: string;
              details?: {
                errorCode?: string;
              }[];
            }
          | undefined;

        const isUnregistered =
          firebaseError?.details?.some(
            (detail) =>
              detail.errorCode === "UNREGISTERED"
          ) ?? false;

        if (isUnregistered) {
          const { error: deleteError } =
            await supabase
              .from("fcm_tokens")
              .delete()
              .eq("id", item.id);

          if (deleteError) {
            console.error(
              `[FCM] Gagal menghapus token ${item.id}:`,
              deleteError.message
            );
          } else {
            console.log(
              `[FCM] Token tidak valid dihapus: ${item.id}`
            );
          }
        }

        const errorMessage =
          firebaseError?.message ||
          responseText ||
          "Pengiriman FCM gagal.";

        results.push({
          id: item.id,
          success: false,
          status: response.status,
          error: errorMessage,
        });

        console.error(
          `[FCM] ${item.id}: FAILED - ${errorMessage}`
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
    // 6. FINAL RESULTS
    // =====================================

    const fcmSuccess = results.filter(
      (item) => item.success
    ).length;

    const fcmFailed = results.filter(
      (item) => !item.success
    ).length;

    const totalTokens = tokens?.length ?? 0;

    const summary = {
      admin_count: adminIds.length,
      fcm_tokens: totalTokens,
      fcm_success: fcmSuccess,
      fcm_failed: fcmFailed,
      total_delivered: fcmSuccess,
    };

    const success = fcmSuccess > 0;

    console.log(
      "[PUSH FINAL RESULTS]",
      JSON.stringify({ summary, results })
    );

    return Response.json(
      {
        success,
        message: success
          ? "Pengiriman notifikasi FCM selesai."
          : "Tidak ada notifikasi FCM yang berhasil dikirim.",
        summary,
        results,
      },
      {
        status: success ? 200 : 502,
      }
    );
  } catch (error) {
    const errorMessage = getErrorMessage(error);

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
