import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });
  try {
    const body = await req.json();
    const name = String(body.name ?? "").slice(0, 120);
    const phone = String(body.phone ?? "").slice(0, 40);
    const attending = Boolean(body.attending);
    const guests = Number(body.guests ?? 0);
    const note = String(body.note ?? "").slice(0, 1000);
    if (!name.trim() || !phone.trim() || !Number.isInteger(guests) || guests < 0 || guests > 10) throw new Error("Invalid RSVP data");
    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) throw new Error("Email provider is not configured");
    const destination = Deno.env.get("WEDDING_NOTIFICATION_EMAIL") ?? "michaelmagdy524@gmail.com";
    const status = attending ? "Attending" : "Not attending";
    const html = `<div style="font-family:Arial,sans-serif;color:#354238;line-height:1.6"><h2>New wedding reservation 💍</h2><p><b>Name:</b> ${escapeHtml(name)}</p><p><b>Phone:</b> ${escapeHtml(phone)}</p><p><b>Attendance:</b> ${status}</p><p><b>Number of guests:</b> ${guests}</p><p><b>Message:</b> ${escapeHtml(note || "—")}</p><hr><p>Michael &amp; Marian · 7 February 2027</p></div>`;
    const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: Deno.env.get("WEDDING_FROM_EMAIL") ?? "Wedding RSVP <onboarding@resend.dev>", to: [destination], subject: `New wedding RSVP: ${name} (${guests} guest${guests === 1 ? "" : "s"})`, html }) });
    if (!response.ok) { const detail = await response.text(); throw new Error(`Email provider error: ${detail}`); }
    return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Notification failed" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c)); }
