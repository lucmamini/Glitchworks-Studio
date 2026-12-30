// NAL – Push-Benachrichtigungen
// Wird von der Datenbank aufgerufen (neue Chat-Nachricht / Aufgabe neu zugeteilt) und schickt
// Web-Push an die Geräte der Empfänger. Die VAPID-Schlüssel werden beim ersten Aufruf hier
// erzeugt und nur in der Datenbank (Schema "private") gespeichert – sie verlassen den Server nie.
import { createClient } from "npm:@supabase/supabase-js@2";
import * as webpush from "jsr:@negrel/webpush@0.5.0";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = {
  "Access-Control-Allow-Origin": "https://glitchworks.de",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Vary": "Origin",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

let server: webpush.ApplicationServer | null = null, publicKey = "", hookSecret = "";
async function setup() {
  if (server) return server;
  let { data: cfg, error } = await sb.rpc("push_admin_config");
  if (error) throw new Error("config: " + error.message);
  if (!cfg?.vapid) {
    const keys = await webpush.generateVapidKeys({ extractable: true });
    await sb.rpc("push_admin_set_vapid", { v: await webpush.exportVapidKeys(keys) });
    ({ data: cfg } = await sb.rpc("push_admin_config"));      // falls zwei Aufrufe gleichzeitig: gespeicherte Schlüssel nehmen
  }
  const vapidKeys = await webpush.importVapidKeys(cfg.vapid, { extractable: true });
  server = await webpush.ApplicationServer.new({ contactInformation: "mailto:studio@glitchworks.de", vapidKeys });
  publicKey = await webpush.exportApplicationServerKey(vapidKeys);
  hookSecret = cfg.hook_secret;
  return server;
}
const safeEq = (a: string, b: string) => { if (!a || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };

type Note = { title: string; body: string; url: string; tag: string };
async function sendTo(emails: string[], note: (email: string) => Note | null) {
  if (!emails.length) return { sent: 0 };
  const srv = await setup();
  const { data: subs } = await sb.from("push_subs").select("endpoint, email, sub").in("email", emails);
  let sent = 0, gone = 0; const errors: string[] = [];
  await Promise.all((subs || []).map(async (s: { endpoint: string; email: string; sub: webpush.PushSubscription }) => {
    const n = note(s.email); if (!n) return;
    try {
      await srv.subscribe(s.sub).pushTextMessage(JSON.stringify({ ...n, icon: "/dashboard/icon-192.png" }), { ttl: 86400, urgency: "high", topic: n.tag.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) } as webpush.PushMessageOptions);
      sent++;
    } catch (e) {
      if (e instanceof webpush.PushMessageError && e.isGone()) { gone++; await sb.from("push_subs").delete().eq("endpoint", s.endpoint); }
      else { errors.push(String(e).slice(0, 200)); console.error("push failed", s.endpoint.slice(0, 40), String(e)); }
    }
  }));
  return { sent, gone, errors };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const url = new URL(req.url);
    // Öffentlicher Schlüssel für die App (zum Abonnieren)
    if (req.method === "GET" && url.searchParams.has("key")) { await setup(); return json({ publicKey }); }
    if (req.method !== "POST") return json({ error: "method" }, 405);
    await setup();
    const body = await req.json().catch(() => ({}));

    // Test-Benachrichtigung an die eigenen Geräte (mit Login)
    if (body.test) {
      const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: u } = await sb.auth.getUser(token);
      const email = u?.user?.email?.toLowerCase();
      if (!email) return json({ error: "login" }, 401);
      return json(await sendTo([email], () => ({ title: "NAL – Test", body: "Push-Benachrichtigungen funktionieren auf diesem Gerät 🎉", url: "/dashboard/", tag: "test" })));
    }

    // Aufruf aus der Datenbank
    if (!safeEq(req.headers.get("x-hook-secret") || "", hookSecret)) return json({ error: "forbidden" }, 403);
    const { kind, id, data } = body as { kind: string; id: string; data: Record<string, any> };
    const { data: rows } = await sb.from("items").select("kind, id, data").in("kind", ["team", "project"]).eq("deleted", false);
    const team = (rows || []).filter((r: any) => r.kind === "team").map((r: any) => r.data).filter((m: any) => m?.name && m?.email);
    const projName = (pid: string) => pid === "general" ? "Ganzes Team" : ((rows || []).find((r: any) => r.kind === "project" && r.id === pid)?.data?.name || "NAL");
    const emailOf = (name: string) => team.find((m: any) => m.name === name)?.email?.toLowerCase();
    const nameOf = (email: string) => team.find((m: any) => (m.email || "").toLowerCase() === email)?.name || "";

    // Selbsttest (nur mit Server-Geheimnis): verschlüsselt und signiert an eine Test-Adresse
    if (kind === "selftest") return json(await sendTo(["selftest@nal.invalid"], () => ({ title: "Selbsttest", body: "ok", url: "/dashboard/", tag: "selftest" })));
    if (kind === "msg") {
      const author = String(data.author || "");
      const files = Array.isArray(data.files) ? data.files : [];
      const text = String(data.text || "").replace(/\s+/g, " ").trim();
      const what = text ? text.slice(0, 160) : files.length ? (files.every((f: any) => /^image\//.test(f.type || "")) ? (files.length > 1 ? `${files.length} Bilder` : "📷 Bild") : files.some((f: any) => /^video\//.test(f.type || "")) ? "🎬 Video" : "📎 Datei")
        : (data.taskIds?.length ? "📌 hat eine Aufgabe angehängt" : "");
      const where = projName(String(data.channel || ""));
      const recipients = team.filter((m: any) => m.name !== author).map((m: any) => m.email.toLowerCase());
      return json(await sendTo(recipients, (email) => {
        const me = nameOf(email), mentioned = me && new RegExp(`@${me.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\wäöüß])`, "i").test(text);
        return { title: mentioned ? `${author} hat dich erwähnt · ${where}` : `${author} · ${where}`, body: what, url: `/dashboard/#open=msg:${id}`, tag: `chat-${data.channel}` };
      }));
    }
    if (kind === "idea") {
      const title = String(data.title || "Idee").slice(0, 120);
      if (data.status === "review" && data.holder && data.revise) {   // jemand war nicht einverstanden und überarbeitet
        const others = team.filter((m: any) => m.name !== data.holder).map((m: any) => m.email.toLowerCase());
        return json(await sendTo(others, () => ({ title: `PPP: ${data.holder} ist nicht einverstanden`, body: `${title} – wird überarbeitet, danach neue Abstimmung`, url: `/dashboard/#open=idea:${id}`, tag: `idea-${id}` })));
      }
      if (data.status === "review" && data.holder) {
        const e = emailOf(String(data.holder));
        return json(await sendTo(e ? [e] : [], () => ({ title: "PPP: Eine Idee ist jetzt bei dir", body: `${title} – Idee von ${data.author}`, url: `/dashboard/#open=idea:${id}`, tag: `idea-${id}` })));
      }
      if (data.status === "done") return json(await sendTo(team.map((m: any) => m.email.toLowerCase()), () => ({ title: (data.voteRound || 1) > 1 ? `PPP: neue Abstimmungsrunde ${data.voteRound}` : "PPP fertig – bitte abstimmen", body: title, url: `/dashboard/#open=idea:${id}`, tag: `idea-${id}` })));
      if (data.status === "project") return json(await sendTo(team.map((m: any) => m.email.toLowerCase()), () => ({ title: "Neues Projekt aus PPP 🎉", body: title, url: `/dashboard/#open=idea:${id}`, tag: `idea-${id}` })));
      return json({ sent: 0 });
    }
    if (kind === "task") {
      if (data.status === "done") return json({ sent: 0 });
      const by = String(data.assignedBy || data.createdBy || data.updatedBy || "");
      const names = data.assignee === "Alle" ? team.map((m: any) => m.name).filter((n: string) => n !== by) : (data.assignee && data.assignee !== by ? [data.assignee] : []);
      const emails = names.map(emailOf).filter(Boolean) as string[];
      return json(await sendTo(emails, () => ({ title: `Neue Aufgabe von ${by}`, body: `${String(data.title || "").slice(0, 140)} · ${projName(String(data.projectId || ""))}`, url: `/dashboard/#open=task:${id}`, tag: `task-${id}` })));
    }
    return json({ sent: 0 });
  } catch (e) {
    console.error(e);
    return json({ error: String(e) }, 500);
  }
});
