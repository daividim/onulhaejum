// ═══════════════════════════════════════════════════════════════
// 오늘해줌 - Edge Function: handle-db-webhook
// DB 이벤트(INSERT/UPDATE) → FCM 푸시 자동 발송
//
// Supabase Dashboard > Database > Webhooks에서 설정:
//   - Table: notifications_log
//   - Event: INSERT
//   - URL: [이 Edge Function URL]
//
// 배포: supabase functions deploy handle-db-webhook
// ═══════════════════════════════════════════════════════════════

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const payload = await req.json();
    const { type, table, record } = payload;

    // notifications_log INSERT 이벤트 처리
    if (table === "notifications_log" && type === "INSERT" && record) {
      const { user_id, type: notifType, title, body, data: notifData } = record;

      // 사용자의 FCM 토큰 조회
      const { data: tokens } = await supabase
        .from("device_tokens")
        .select("fcm_token")
        .eq("user_id", user_id)
        .eq("is_active", true);

      if (!tokens || tokens.length === 0) {
        return new Response(
          JSON.stringify({ success: true, message: "No tokens for user" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const FCM_SERVER_KEY = Deno.env.get("FCM_SERVER_KEY");
      if (!FCM_SERVER_KEY) {
        throw new Error("FCM_SERVER_KEY not configured");
      }

      const fcmTokens = tokens.map((t: any) => t.fcm_token);

      // FCM 발송
      const fcmResponse = await fetch("https://fcm.googleapis.com/fcm/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `key=${FCM_SERVER_KEY}`,
        },
        body: JSON.stringify({
          registration_ids: fcmTokens,
          notification: {
            title: title || "오늘해줌",
            body: body || "",
            sound: "default",
            badge: "1",
            // 알림 타입별 채널 (Android)
            android_channel_id: notifType === "new_message" ? "chat" : "default",
          },
          data: {
            type: notifType,
            ...(typeof notifData === "object" ? notifData : {}),
            click_action: "FLUTTER_NOTIFICATION_CLICK",
          },
          priority: "high",
          // iOS 백그라운드 푸시
          content_available: true,
        }),
      });

      const fcmResult = await fcmResponse.json();

      // 실패 토큰 비활성화
      if (fcmResult.results) {
        const invalidTokens: string[] = [];
        fcmResult.results.forEach((result: any, idx: number) => {
          if (result.error === "NotRegistered" || result.error === "InvalidRegistration") {
            invalidTokens.push(fcmTokens[idx]);
          }
        });
        if (invalidTokens.length > 0) {
          await supabase
            .from("device_tokens")
            .update({ is_active: false })
            .in("fcm_token", invalidTokens);
        }
      }

      return new Response(
        JSON.stringify({
          success: true,
          sent: fcmResult.success ?? 0,
          failed: fcmResult.failure ?? 0,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, message: "No action needed" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Webhook handler error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
