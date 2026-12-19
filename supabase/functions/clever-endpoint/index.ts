import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import { GoogleAuth } from "npm:google-auth-library@9";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SERVICE_ROLE_KEY")!
);

const WEBHOOK_SECRET = Deno.env.get("PUSH_WEBHOOK_SECRET")!;

const VAPID_PUBLIC_KEY = Deno.env.get("VAPID_PUBLIC_KEY")!;
const VAPID_PRIVATE_KEY = Deno.env.get("VAPID_PRIVATE_KEY")!;

webpush.setVapidDetails(
  "mailto:pajarastudio@gmail.com",
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);

Deno.serve(async (req) => {
  if (
    !WEBHOOK_SECRET ||
    req.headers.get("x-pajara-webhook-secret") !== WEBHOOK_SECRET
  ) {
    return Response.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));

    const title = body.title || "Pajara Studio";
    const message = body.message || "Ada aktivitas baru.";
    const url = body.url || "/dashboard";

    const results = {
      webpush: [] as unknown[],
      fcm: [] as unknown[],
    };

    // WEB PUSH
    const { data: subscriptions, error: webError } = await supabase
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth");

    if (webError) throw new Error(webError.message);

    for (const subscription of subscriptions ?? []) {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth,
            },
          },
          JSON.stringify({ title, message, url })
        );

        results.webpush.push({
          id: subscription.id,
          success: true,
        });
      } catch (error) {
        results.webpush.push({
          id: subscription.id,
          success: false,
          error: String(error),
        });
      }
    }

    // FIREBASE CLOUD MESSAGING
    try {
      const serviceAccountRaw = Deno.env.get(
        "FIREBASE_SERVICE_ACCOUNT"
      );

      if (!serviceAccountRaw) {
        throw new Error("FIREBASE_SERVICE_ACCOUNT belum tersedia.");
      }

      const serviceAccount = JSON.parse(serviceAccountRaw);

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

      const { data: tokens, error: tokenError } = await supabase
        .from("fcm_tokens")
        .select("id, token");

      if (tokenError) throw new Error(tokenError.message);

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
                },
              }),
            }
          );

          const responseBody = await response.json();

          results.fcm.push({
            id: item.id,
            success: response.ok,
            error: response.ok ? undefined : responseBody,
          });
        } catch (error) {
          results.fcm.push({
            id: item.id,
            success: false,
            error: String(error),
          });
        }
      }
    } catch (error) {
      results.fcm.push({
        success: false,
        error: String(error),
      });
    }

    return Response.json({
      success: true,
      results,
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: String(error),
      },
      { status: 500 }
    );
  }
});
