/* ================= NAL Web – Login & Online-Daten (Supabase) =================
   Stellt dieselbe Schnittstelle bereit wie die Desktop-App (window.nl), nur online:
   - Anmeldung mit E-Mail + Passwort (keine freie Registrierung)
   - Alle Einträge (Team, Projekte, Aufgaben, Termine, Chat, Tresor) liegen in der Tabelle "items",
     Datei-Anhänge im privaten Speicher "nal-files"
   - Änderungen der anderen kommen per Echtzeit-Kanal sofort an
   - Pro Eintrag gewinnt die neuere Änderung (das prüft auch die Datenbank)
   Der Passwort-Tresor wird weiterhin im Browser verschlüsselt – online liegt nur Chiffretext.
*/
'use strict';
(() => {
  const cfg = window.NAL_CONFIG || {};
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: 'nal-auth' },
  });
  const desktop = window.nl || null; // in der Desktop-App: nur Fensterknöpfe nutzen
  const rows = new Map();            // "kind:id" -> { kind, id, data, updated_at, deleted }
  const sent = new Map();            // "kind:id" -> zuletzt gesendetes updated_at
  const dataCbs = [], vaultCbs = [];
  let user = null, channel = null, onlineState = 'verbinde …';
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };

  // ---------- Hilfsfunktionen ----------
  // Eintragsart in der Datenbank -> Liste im App-Datenstand
  const LISTS = { team: 'team', project: 'projects', task: 'tasks', event: 'events', msg: 'messages', note: 'notes', file: 'files', seen: 'seen', config: 'config', idea: 'ideas', vote: 'votes' };
  const key = (kind, id) => `${kind}:${id}`;
  function put(r) {
    const k = key(r.kind, r.id), cur = rows.get(k);
    if (!cur || Number(r.updated_at) >= Number(cur.updated_at)) { rows.set(k, r); return true; }
    return false;
  }
  function buildData() {
    const d = { version: 1, team: [], projects: [], tasks: [], events: [], messages: [], notes: [], files: [], seen: [], config: [], ideas: [], votes: [], deleted: {} };
    for (const r of rows.values()) {
      const list = LISTS[r.kind] ? d[LISTS[r.kind]] : null;
      if (!list) continue;
      if (r.deleted) { d.deleted[r.id] = Number(r.updated_at); continue; }
      list.push(r.data);
    }
    return d;
  }
  function buildVaultFile() {
    const h = rows.get(key('vault-header', 'header'));
    if (!h || h.deleted) return [];
    const entries = [];
    for (const r of rows.values()) if (r.kind === 'vault') entries.push(r.data);
    return [{ name: 'online', own: true, data: { kind: 'nal-tresor', v: 1, ...h.data, entries } }];
  }
  async function upsert(list) {
    if (!list.length) return;
    for (let i = 0; i < list.length; i += 200) {
      const chunk = list.slice(i, i + 200).map((r) => ({ ...r, updated_by: r.updated_by || null }));
      const { error } = await sb.from('items').upsert(chunk, { onConflict: 'kind,id' });
      if (error) throw new Error(error.message);
    }
    for (const r of list) { sent.set(key(r.kind, r.id), Number(r.updated_at)); put(r); }
  }
  function setOnline(s) { onlineState = s; window.__nalOnline = s; const t = document.getElementById('syncText'); if (t) t.textContent = s; const p = document.getElementById('syncPill'); if (p) p.classList.toggle('shared', s === 'Online verbunden'); }

  // ---------- Laden & Echtzeit ----------
  async function loadAll() {
    let from = 0; const page = 1000;
    for (;;) {
      const { data, error } = await sb.from('items').select('kind,id,data,updated_at,updated_by,deleted').range(from, from + page - 1);
      if (error) throw new Error(error.message);
      for (const r of data) { put(r); sent.set(key(r.kind, r.id), Number(r.updated_at)); }
      if (data.length < page) break; from += page;
    }
  }
  let emitTimer = null;
  function emit(kinds) {
    clearTimeout(emitTimer);
    emitTimer = setTimeout(() => {
      if (kinds.has('data')) dataCbs.forEach((cb) => cb(buildData()));
      if (kinds.has('vault')) vaultCbs.forEach((cb) => cb());
      kinds.clear();
    }, 120);
  }
  const pending = new Set();
  function subscribe() {
    if (channel) sb.removeChannel(channel);
    channel = sb.channel('items-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, (p) => {
        const r = p.new && p.new.kind ? p.new : null;
        if (!r) return;
        if (put(r)) { pending.add(r.kind.startsWith('vault') ? 'vault' : 'data'); emit(pending); }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setOnline('Online verbunden');
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') setOnline('Verbindung wird wiederhergestellt …');
      });
  }
  // Nach Funkloch / Standby: alles nachladen, damit nichts verpasst wird
  async function resync() {
    try { await loadAll(); pending.add('data'); pending.add('vault'); emit(pending); setOnline('Online verbunden'); } catch { setOnline('Offline – Änderungen werden nachgeholt'); }
  }
  window.addEventListener('online', () => { resync(); flushQueue(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && user) resync(); });

  // ---------- Speichern (mit Warteschlange, falls offline) ----------
  let queue = LS('nal-queue') || [];
  async function flushQueue() {
    if (!queue.length || !user) return;
    const q = queue; queue = []; LS('nal-queue', queue);
    try { await upsert(q); } catch (e) { queue = q.concat(queue); LS('nal-queue', queue); throw e; }
  }
  async function send(list) {
    if (!list.length) return;
    queue = queue.concat(list); LS('nal-queue', queue);
    await flushQueue();
  }
  function diffData(d) {
    const out = [], me = LS('nal-me');
    const add = (kind, items) => {
      for (const it of items || []) {
        const ts = Number(it.updatedAt || 0);
        if ((sent.get(key(kind, it.id)) || 0) < ts) out.push({ kind, id: it.id, data: it, updated_at: ts, deleted: false, updated_by: it.updatedBy || me });
      }
    };
    for (const [kind, list] of Object.entries(LISTS)) add(kind, d[list]);
    // Löschungen: zu welcher Art gehört die ID?
    for (const [id, ts] of Object.entries(d.deleted || {})) {
      for (const kind of Object.keys(LISTS)) {
        const k = key(kind, id), r = rows.get(k);
        if (r && !(r.deleted && Number(r.updated_at) >= ts) && (sent.get(k) || 0) < ts) out.push({ kind, id, data: r.data, updated_at: ts, deleted: true, updated_by: me });
      }
    }
    return out;
  }

  // ---------- Öffentliche Schnittstelle (wie window.nl) ----------
  window.NAL_WEB_API = {
    isWeb: true,
    isDesktop: false,
    get user() { return user; },
    getSettings: async () => ({ ...(LS('nal-settings') || {}), me: LS('nal-me') || null, dataDir: 'Online (Supabase)', defaultDir: '', online: onlineState, email: user?.email }),
    setSettings: async (p) => { if ('me' in p) LS('nal-me', p.me); const s = { ...(LS('nal-settings') || {}), ...p }; delete s.me; LS('nal-settings', s); return s; },
    load: async () => buildData(),
    save: async (d) => { await send(diffData(d)); return null; },
    onDataChanged: (cb) => dataCbs.push(cb),
    vaultLoad: async () => buildVaultFile(),
    vaultSave: async (obj) => {
      const me = LS('nal-me'), list = [];
      const hk = key('vault-header', 'header');
      if (!rows.get(hk)) {
        // Tresor-Kopf nur anlegen, wenn es noch keinen gibt (nie überschreiben -> sonst falsches Salt)
        const { error } = await sb.from('items').upsert([{ kind: 'vault-header', id: 'header', data: { kdf: obj.kdf, check: obj.check, createdAt: obj.createdAt },
          updated_at: obj.createdAt, deleted: false, updated_by: me }], { onConflict: 'kind,id', ignoreDuplicates: true });
        if (error) throw new Error(error.message);
        const { data } = await sb.from('items').select('kind,id,data,updated_at,deleted').eq('kind', 'vault-header').eq('id', 'header');
        if (data && data[0]) put(data[0]);
        if (rows.get(hk).data.kdf.salt !== obj.kdf.salt) throw new Error('Jemand hat gleichzeitig einen Tresor angelegt – bitte Seite neu laden.');
      }
      for (const rec of obj.entries || []) {
        const ts = Number(rec.updatedAt || 0);
        if ((sent.get(key('vault', rec.id)) || 0) < ts) list.push({ kind: 'vault', id: rec.id, data: rec, updated_at: ts, deleted: !!rec.deleted, updated_by: rec.updatedBy || me });
      }
      await send(list);
      return true;
    },
    onVaultChanged: (cb) => vaultCbs.push(cb),
    chooseImage: () => new Promise((resolve) => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp,image/svg+xml,image/gif';
      inp.onchange = () => {
        const f = inp.files[0]; if (!f) return resolve(null);
        if (f.size > 1024 * 1024) return resolve({ error: 'Bild ist größer als 1 MB.' });
        const fr = new FileReader(); fr.onload = () => resolve({ dataUrl: fr.result }); fr.readAsDataURL(f);
      };
      inp.click();
    }),
    chooseFolder: async () => null, resetFolder: async () => null, openFolder: async () => {},
    minimize: () => desktop?.minimize(), maximize: () => desktop?.maximize(), close: () => desktop?.close(),
    inDesktopApp: !!desktop,
    // ---------- Datei-Anhänge (privater Speicher, nur für Teammitglieder) ----------
    uploadFile: async (file, folder) => {
      if (file.size > 25 * 1024 * 1024) throw new Error(`„${file.name}“ ist größer als 25 MB.`);
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      const safe = file.name.normalize('NFKD').replace(/[^\w.\-]+/g, '_').replace(/_+/g, '_').slice(-80) || 'datei';
      const path = `${String(folder).replace(/[^\w\-]/g, '')}/${id}-${safe}`;
      const { error } = await sb.storage.from('nal-files').upload(path, file, { contentType: file.type || 'application/octet-stream', upsert: false });
      if (error) throw new Error(/exceeded|too large|size/i.test(error.message) ? `„${file.name}“ ist zu groß (max. 25 MB).` : error.message);
      return { id, path };
    },
    fileUrl: async (path, download, seconds = 300) => {
      const { data, error } = await sb.storage.from('nal-files').createSignedUrl(path, seconds, download ? { download } : undefined);
      if (error) throw new Error(error.message);
      return data.signedUrl;
    },
    // ---------- Push-Benachrichtigungen ----------
    pushKey: async () => {
      const r = await fetch(`${cfg.supabaseUrl}/functions/v1/nal-push?key`);
      if (!r.ok) throw new Error('Push-Dienst nicht erreichbar');
      return (await r.json()).publicKey;
    },
    pushSave: async (sub) => {
      const j = sub.toJSON();
      const { error } = await sb.from('push_subs').upsert({ endpoint: j.endpoint, sub: j, ua: navigator.userAgent.slice(0, 200) }, { onConflict: 'endpoint' });
      if (error) throw new Error(error.message);
    },
    pushRemove: async (endpoint) => { await sb.from('push_subs').delete().eq('endpoint', endpoint); },
    pushTest: async () => {
      const { data, error } = await sb.functions.invoke('nal-push', { body: { test: true } });
      if (error) throw new Error(error.message);
      return data;
    },
    removeFiles: async (paths) => { if (paths.length) await sb.storage.from('nal-files').remove(paths); },
    logout: async () => { await sb.auth.signOut(); localStorage.removeItem('nal-me'); location.reload(); },
    changePassword: async (pw) => { const { error } = await sb.auth.updateUser({ password: pw }); if (error) throw new Error(error.message); },
    ready: () => readyPromise,
  };

  // ---------- Login-Bildschirm ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function showLogin(msg = '') {
    document.body.classList.add('login-mode');
    document.getElementById('app').innerHTML = `<div class="center-screen"><form class="glass onboard login-card" id="loginForm" autocomplete="on">
      <img class="big-word" src="logo-nal-wordmark.svg" alt="NAL">
      <h1>Anmelden</h1>
      <p>Das Team-Portal von Glitchworks Studio.</p>
      <div class="field"><label>E-Mail</label><input class="input" type="email" id="lEmail" autocomplete="username" required></div>
      <div class="field"><label>Passwort</label><input class="input" type="password" id="lPw" autocomplete="current-password" required></div>
      <div class="field" id="lPw2Wrap" hidden><label>Passwort wiederholen</label><input class="input" type="password" id="lPw2" autocomplete="new-password"></div>
      <button class="btn primary" type="submit" id="lGo">Anmelden</button>
      <button class="btn ghost" type="button" id="lMode">Erstes Mal hier? Konto aktivieren</button>
      <button class="btn ghost" type="button" id="lForgot">Passwort vergessen?</button>
      <p class="hint" id="lMsg">${esc(msg)}</p>
      <img class="gw-onboard" src="logo-glitchworks.svg" alt="Glitchworks Studio">
    </form></div>`;
    const f = document.getElementById('loginForm'), m = document.getElementById('lMsg');
    setTimeout(() => document.getElementById('lEmail').focus(), 60);
    let signup = false;
    document.getElementById('lMode').onclick = () => {
      signup = !signup; m.textContent = '';
      document.getElementById('lPw2Wrap').hidden = !signup;
      document.querySelector('.login-card h1').textContent = signup ? 'Konto aktivieren' : 'Anmelden';
      document.getElementById('lGo').textContent = signup ? 'Konto aktivieren' : 'Anmelden';
      document.getElementById('lMode').textContent = signup ? 'Ich habe schon ein Konto' : 'Erstes Mal hier? Konto aktivieren';
      document.getElementById('lPw').autocomplete = signup ? 'new-password' : 'current-password';
      m.classList.toggle('info', signup); if (signup) m.textContent = 'Nur für freigeschaltete Team-E-Mails. Wähle ein eigenes Passwort (mind. 10 Zeichen).';
    };
    f.onsubmit = async (e) => {
      e.preventDefault(); m.textContent = ''; m.classList.remove('info'); const b = document.getElementById('lGo');
      const email = document.getElementById('lEmail').value.trim(), pw = document.getElementById('lPw').value;
      if (signup) {
        if (pw.length < 10) { m.textContent = 'Bitte mindestens 10 Zeichen.'; return; }
        if (pw !== document.getElementById('lPw2').value) { m.textContent = 'Die Passwörter stimmen nicht überein.'; return; }
        b.textContent = 'Einen Moment …'; b.disabled = true;
        const { data, error } = await sb.auth.signUp({ email, password: pw, options: { emailRedirectTo: location.origin + location.pathname } });
        b.disabled = false; b.textContent = 'Konto aktivieren';
        if (error) { m.textContent = /database error|nicht für das Team/i.test(error.message) ? 'Diese E-Mail ist nicht für das Team-Portal freigeschaltet.' : /already|registered/i.test(error.message) ? 'Dieses Konto gibt es schon – bitte anmelden.' : error.message; return; }
        if (data.session) return location.reload();
        m.classList.add('info'); m.textContent = 'Fast fertig: Wir haben dir eine Bestätigungs-Mail geschickt. Klick auf den Link darin, dann kannst du dich hier anmelden.';
        return;
      }
      b.textContent = 'Einen Moment …'; b.disabled = true;
      const { error } = await sb.auth.signInWithPassword({ email, password: pw });
      if (error) { m.textContent = /invalid/i.test(error.message) ? 'E-Mail oder Passwort stimmt nicht.' : /not confirmed/i.test(error.message) ? 'Bitte zuerst den Link in der Bestätigungs-Mail anklicken.' : error.message; b.textContent = 'Anmelden'; b.disabled = false; return; }
      location.reload();
    };
    document.getElementById('lForgot').onclick = async () => {
      const email = document.getElementById('lEmail').value.trim();
      if (!email) { m.textContent = 'Bitte zuerst deine E-Mail eintragen.'; return; }
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      m.textContent = error ? error.message : 'Falls die Adresse bekannt ist, kommt gleich eine E-Mail zum Zurücksetzen.';
    };
  }
  function showNewPassword() {
    document.getElementById('app').innerHTML = `<div class="center-screen"><form class="glass onboard login-card" id="npForm">
      <img class="big-word" src="logo-nal-wordmark.svg" alt="NAL"><h1>Neues Passwort</h1>
      <div class="field"><label>Neues Passwort</label><input class="input" type="password" id="np1" autocomplete="new-password" minlength="10" required></div>
      <button class="btn primary" type="submit">Speichern</button><p class="hint" id="npMsg"></p></form></div>`;
    document.getElementById('npForm').onsubmit = async (e) => {
      e.preventDefault(); const { error } = await sb.auth.updateUser({ password: document.getElementById('np1').value });
      if (error) document.getElementById('npMsg').textContent = error.message; else location.replace(location.pathname);
    };
  }

  // ---------- Start ----------
  let resolveReady; const readyPromise = new Promise((r) => (resolveReady = r));
  (async () => {
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) { document.getElementById('app').innerHTML = '<div class="center-screen"><div class="glass onboard"><h1>Noch nicht eingerichtet</h1><p>config.js fehlt die Supabase-Verbindung.</p></div></div>'; return; }
    if (/type=recovery/.test(location.hash)) { await sb.auth.getSession(); return showNewPassword(); }
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return showLogin();
    user = session.user;
    try { await loadAll(); }
    catch (e) {
      if (/permission|policy|JWT/i.test(e.message)) { await sb.auth.signOut(); return showLogin('Dieser Account hat keinen Zugriff auf das Team-Portal.'); }
      setOnline('Offline');
    }
    subscribe();
    flushQueue().catch(() => {});
    sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') location.reload(); });
    document.body.classList.remove('login-mode');
    resolveReady();
  })();
})();
