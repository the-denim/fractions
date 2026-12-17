// Supabase Edge Function: save-result
// The service-role key stays in Supabase secrets and is never sent to the browser.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    const str = (v: unknown, max: number) => typeof v === "string" && v.trim().length > 0 && v.trim().length <= max;
    if (!str(body.run_id, 100) || !str(body.first_name, 60) || !str(body.last_name, 80) || !str(body.school_name, 120))
      return json({ error: "مشخصات دانش‌آموز کامل یا معتبر نیست." }, 400);
    if (!Array.isArray(body.stages) || body.stages.length !== 3 || !Number.isInteger(body.score_total) || body.score_total < 0 || body.score_total > 35)
      return json({ error: "ساختار نتیجه بازی معتبر نیست." }, 400);
    const started = Date.parse(body.started_at), finished = Date.parse(body.finished_at);
    if (!Number.isFinite(started) || !Number.isFinite(finished) || finished < started) return json({ error: "زمان بازی معتبر نیست." }, 400);
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
    const { error } = await admin.from("game_results").insert({
      run_id: body.run_id,
      first_name: body.first_name.trim(), last_name: body.last_name.trim(), school_name: body.school_name.trim(),
      started_at: new Date(started).toISOString(), finished_at: new Date(finished).toISOString(),
      duration_ms: Math.max(0, Math.trunc(Number(body.duration_ms) || 0)),
      score_total: body.score_total,
      score_construction: Number(body.score_construction) || 0,
      score_decisions: Number(body.score_decisions) || 0,
      score_penalties: Number(body.score_penalties) || 0,
      score_speed_bonus: Number(body.score_speed_bonus) || 0,
      stages: body.stages,
    });
    if (error) {
      if (error.code === "23505") return json({ ok: true, duplicate: true });
      console.error(error); return json({ error: "ثبت نتیجه در پایگاه داده ناموفق بود." }, 500);
    }
    return json({ ok: true });
  } catch (e) {
    console.error(e); return json({ error: "درخواست قابل پردازش نیست." }, 400);
  }
});
