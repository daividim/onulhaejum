// ═══════════════════════════════════════════════════════════════
// 오늘해줌 - Edge Function: send-push-notification
// FCM을 통한 푸시 알림 발송
//
// 배포: supabase functions deploy send-push-notification
// 환경변수: supabase secrets set FCM_SERVER_KEY=[your-key]
// ═══════════════════════════════════════════════════════════════

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PushPayload {
  user_id?: string;
  user_ids?: string[];
  role?: string; // 'admin' | 'expert' | 'customer' - role 전체에게 발송
  title: string;
  body: string;
  data?: Record<string, string>;
}

serve(async (req) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const payload: PushPayload = await req.json();
    const { title, body, data } = payload;

    if (!title || !body) {
      return new Response(
        JSON.stringify({ error: "title and body are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 대상 사용자 토큰 수집
    let tokens: string[] = [];

    if (payload.user_id) {
      // 특정 사용자
      const { data: tokenData } = await supabase
        .from("device_tokens")
        .select("fcm_token")
        .eq("user_id", payload.user_id)
        .eq("is_active", true);
      tokens = tokenData?.map((t: any) => t.fcm_token) ?? [];

    } else if (payload.user_ids && payload.user_ids.length > 0) {
      // 여러 사용자
      const { data: tokenData } = await supabase
        .from("device_tokens")
        .select("fcm_token")
        .in("user_id", payload.user_ids)
        .eq("is_active", true);
      tokens = tokenData?.map((t: any) => t.fcm_token) ?? [];

    } else if (payload.role) {
      // role 전체
      const { data: users } = await supabase
        .from("profiles")
        .select("id")
        .eq("role", payload.role)
        .eq("is_active", true);
      
      const userIds = users?.map((u: any) => u.id) ?? [];
      if (userIds.length > 0) {
        const { data: tokenData } = await supabase
          .from("device_tokens")
          .select("fcm_token")
          .in("user_id", userIds)
          .eq("is_active", true);
        tokens = tokenData?.map((t: any) => t.fcm_token) ?? [];
      }
    }

    if (tokens.length === 0) {
      return new Response(
        JSON.stringify({ success: true, sent: 0, message: "No tokens found" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // FCM 발송
    const FCM_SERVER_KEY = Deno.env.get("FCM_SERVER_KEY");
    if (!FCM_SERVER_KEY) {
      throw new Error("FCM_SERVER_KEY not configured");
    }

    // 토큰이 많으면 배치 처리 (FCM은 최대 500개)
    const batchSize = 500;
    let totalSent = 0;
    let totalFailed = 0;

    for (let i = 0; i < tokens.length; i += batchSize) {
      const batch = tokens.slice(i, i + batchSize);

      const fcmResponse = await fetch("https://fcm.googleapis.com/fcm/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `key=${FCM_SERVER_KEY}`,
        },
        body: JSON.stringify({
          registration_ids: batch,
          notification: {
            title,
            body,
            sound: "default",
            badge: "1",
          },
          data: {
            ...data,
            click_action: "FLUTTER_NOTIFICATION_CLICK",
          },
          priority: "high",
        }),
      });

      const fcmResult = await fcmResponse.json();
      totalSent += fcmResult.success ?? 0;
      totalFailed += fcmResult.failure ?? 0;

      // 실패한 토큰 비활성화
      if (fcmResult.results) {
        const invalidTokens: string[] = [];
        fcmResult.results.forEach((result: any, idx: number) => {
          if (
            result.error === "NotRegistered" ||
            result.error === "InvalidRegistration"
          ) {
            invalidTokens.push(batch[idx]);
          }
        });

        if (invalidTokens.length > 0) {
          await supabase
            .from("device_tokens")
            .update({ is_active: false })
            .in("fcm_token", invalidTokens);
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        sent: totalSent,
        failed: totalFailed,
        total_tokens: tokens.length,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Push notification error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
