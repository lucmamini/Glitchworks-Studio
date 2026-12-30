/* ================= NAL – App-Logik ================= */
'use strict';

// ---------- Bridge (Desktop) oder Browser-Fallback ----------
const api = window.NAL_WEB_API || window.nl || (() => {
  const K = 'nl-portal-data', S = 'nl-portal-settings';
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  return {
    getSettings: async () => ({ ...(get(S) || {}), dataDir: 'Browser (localStorage)', defaultDir: 'Browser (localStorage)' }),
    setSettings: async (p) => { const s = { ...(get(S) || {}), ...p }; localStorage.setItem(S, JSON.stringify(s)); return s; },
    load: async () => get(K),
    save: async (d) => { localStorage.setItem(K, JSON.stringify(d)); return d; },
    chooseFolder: async () => null, resetFolder: async () => null, openFolder: async () => {},
    chooseImage: async () => null, onDataChanged: (cb) => { window.__dataCb = cb; },
    vaultLoad: async () => (get('nl-portal-vault-files') || []), vaultSave: async (o) => { const f = (get('nl-portal-vault-files') || []).filter((x) => !x.own); f.push({ name: 'nal-tresor.browser.json', own: true, data: o }); localStorage.setItem('nl-portal-vault-files', JSON.stringify(f)); return true; },
    onVaultChanged: (cb) => { window.__vaultCb = cb; },
    minimize() {}, maximize() {}, close() {}, isDesktop: false,
  };
})();

const DEFAULT_TEAM = [
  { id: 'm-luca', name: 'Luca', c1: '#4fd1ff', c2: '#3a7bff' },
  { id: 'm-niklas', name: 'Niklas', c1: '#ff8a5c', c2: '#ff4f9a' },
  { id: 'm-alex', name: 'Alex', c1: '#3ee6a8', c2: '#12a37a' },
];
const MEMBER_COLORS = [['#4fd1ff', '#3a7bff'], ['#ff8a5c', '#ff4f9a'], ['#3ee6a8', '#12a37a'], ['#ffc94d', '#ff8a1f'], ['#c78bff', '#7a4fff'], ['#ff6b8b', '#d6336c'], ['#9be15d', '#3cae4a'], ['#7ee0ff', '#2a8bd6']];
const ALL = 'Alle';
const team = () => (state.data?.team || DEFAULT_TEAM);
const PEOPLE_FN = () => team().map((m) => m.name);
const member = (n) => team().find((m) => m.name === n);
const STATUS = { todo: 'Offen', doing: 'In Arbeit', done: 'Erledigt' };
const STATUS_COLOR = { todo: '#8e9bff', doing: '#ffc94d', done: '#3ee6a8' };
const PRIO = { high: 'Hoch', mid: 'Mittel', low: 'Niedrig' };
const CATS = ['Programmierung', 'Level-Design', 'Grafik / 3D', 'Sound', 'UI / UX', 'Story', 'Testing', 'Marketing', 'Steam', 'Sonstiges'];
const COLORS = ['#2fd6e0', '#4f8bff', '#8e6bff', '#d16bff', '#ff5c9a', '#ff8a5c', '#ffc94d', '#3ee6a8'];

// ---------- Icons ----------
const I = {
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2"/><circle cx="15.5" cy="15.5" r="1.2"/><circle cx="12" cy="12" r="1.2"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  board: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  fire: '<path d="M12 3s5 4.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 1.5-4S9 12 11 12c0-3 1-6 1-9z"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z"/>',
  done: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  ppp: '<g transform="rotate(0 12 12)"><path d="M14.847 4.953A7.6 7.6 0 0 1 19.595 12.265"/><path d="M22.194 12.356L18.095 16.540L16.997 12.174Z" style="fill:currentColor;stroke:none"/></g><g transform="rotate(120 12 12)"><path d="M14.847 4.953A7.6 7.6 0 0 1 19.595 12.265"/><path d="M22.194 12.356L18.095 16.540L16.997 12.174Z" style="fill:currentColor;stroke:none"/></g><g transform="rotate(240 12 12)"><path d="M14.847 4.953A7.6 7.6 0 0 1 19.595 12.265"/><path d="M22.194 12.356L18.095 16.540L16.997 12.174Z" style="fill:currentColor;stroke:none"/></g>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  swap: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  left: '<path d="M15 18l-6-6 6-6"/>', right: '<path d="M9 18l6-6-6-6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z"/>',
  clip: '<path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/>',
  send: '<path d="M4 12 20 4l-6 16-3-7-7-1Z"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
  pulse: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
};
// Ereignisse im Kalender (Release, Meeting …)
const EVT = { release: ['Release', '#3ee6a8', 'flag'], deadline: ['Deadline', '#ff5c7a', 'alert'], meeting: ['Meeting', '#8e9bff', 'user'], event: ['Ereignis', '#ffc94d', 'cal'] };
const evType = (e) => EVT[e.type] || EVT.event;
const eventsOf = (pid) => (state.data.events || []).filter((e) => e.projectId === pid || e.projectId === '*');
const sortEvents = (l) => [...l].sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
const nextEvents = (pid, n = 5) => sortEvents(eventsOf(pid).filter((e) => e.date >= todayStr())).slice(0, n);
const relDay = (ds) => { const n = dayDiff(ds); return n === 0 ? 'heute' : n === 1 ? 'morgen' : n < 0 ? `vor ${-n} Tagen` : `in ${n} Tagen`; };
const APP_VERSION = '2.11.0';
const ic = (n, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24">${I[n] || ''}</svg>`;

// ---------- Helfer ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => Date.now();
const todayStr = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const dayDiff = (ds) => { if (!ds) return null; const a = new Date(ds + 'T00:00:00'), b = new Date(todayStr() + 'T00:00:00'); return Math.round((a - b) / 864e5); };
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const MON_SHORT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const DOW = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const fmtDate = (ds) => { if (!ds) return ''; const d = new Date(ds + 'T00:00:00'); return `${d.getDate()}. ${MON_SHORT[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}`; };
const relDue = (ds) => {
  const n = dayDiff(ds); if (n === null) return '';
  if (n === 0) return 'Heute'; if (n === 1) return 'Morgen'; if (n === -1) return 'Gestern';
  if (n < 0) return `${-n} Tage überfällig`; if (n < 7) return `in ${n} Tagen`; return fmtDate(ds);
};
const ago = (ts) => {
  const s = Math.floor((now() - ts) / 1000);
  if (s < 60) return 'gerade eben'; if (s < 3600) return `vor ${Math.floor(s / 60)} Min.`;
  if (s < 86400) return `vor ${Math.floor(s / 3600)} Std.`; const d = Math.floor(s / 86400); return d === 1 ? 'gestern' : `vor ${d} Tagen`;
};
const initials = (p) => (p === ALL ? '∗' : esc(String(p || '?').trim().slice(0, 1).toUpperCase()));
const grad = (p) => { if (p === ALL) return 'linear-gradient(135deg,#3a7bff,#a98bff,#ff4f9a)'; const m = member(p); return m ? `linear-gradient(135deg,${m.c1},${m.c2})` : 'linear-gradient(135deg,#6b7a90,#3f4a5c)'; };
const pcolor = (p) => (p === ALL ? '#a98bff' : member(p)?.c1 || '#8b97a8');
// Profilbild nur anzeigen, wenn es wirklich ein Bild ist (einmal prüfen, dann merken)
const okAvatars = new Set();
const avatarOf = (p) => { const a = p !== ALL && member(p)?.avatar; if (typeof a !== 'string' || !a) return '';
  if (okAvatars.has(a)) return a; if (a.length < 400000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(a)) { okAvatars.add(a); return a; } return ''; };
const av = (p, cls = '') => { const img = avatarOf(p);
  return img ? `<span class="av has-img ${cls}" title="${esc(p)}"><img src="${img}" alt="" draggable="false"></span>`
    : `<span class="av ${cls}" style="background:${grad(p)}" title="${esc(p === ALL ? 'Alle' : p)}">${initials(p)}</span>`; };
const roleOf = (p) => member(p)?.role || '';
const genitive = (n) => (/[sxzß]$/i.test(n) ? `${n}’` : `${n}s`);

// ---------- Zustand ----------
const state = {
  me: null, settings: {}, data: null,
  view: 'projects', projectId: null, tab: 'overview',
  boardFilter: 'all', search: '', calMonth: null,
  chatChannel: 'project', chatDraft: {}, chatAttach: {}, chatFiles: {}, chatAtBottom: true,
};

function seed() {
  const t = now();
  const pid = 'deep-cleaners';
  const d = (n) => { const x = new Date(); x.setDate(x.getDate() + n); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
  const mk = (title, assignee, createdBy, status, priority, due, category, description) => ({
    id: uid(), projectId: pid, title, description, assignee, createdBy, status, priority, due, category,
    createdAt: t, updatedAt: t, seenBy: { Luca: t, Niklas: t, Alex: t }, doneAt: status === 'done' ? t : null,
  });
  return {
    version: 1, deleted: {}, team: DEFAULT_TEAM.map((m) => ({ ...m, createdAt: 1, updatedAt: 1 })),
    projects: [{ id: pid, name: 'Deep Cleaners', description: 'Unterwasser-Müllsammelspiel in Unity – Release auf Steam.', color: '#2fd6e0',
      logo: 'builtin:deepcleaners', createdBy: 'Luca', createdAt: t, updatedAt: t }],
    tasks: [
      mk('Beispiel: Spieler-Steuerung unter Wasser', 'Niklas', 'Luca', 'todo', 'high', d(5), 'Programmierung',
        'Das ist eine Beispiel-Aufgabe – einfach öffnen, ändern oder löschen.'),
      mk('Beispiel: Erste Zone als Grobentwurf', 'Luca', 'Niklas', 'doing', 'mid', d(9), 'Level-Design',
        'Auch ein Beispiel. Mit „Neue Aufgabe“ legt ihr eure echten Aufgaben an.'),
    ],
  };
}

// ---------- Migration (alte Versionen: nur Luca & Niklas, „Beide“) ----------
function migrate(d) {
  d.deleted = d.deleted || {};
  if (!Array.isArray(d.team)) d.team = [];
  for (const k of ['events', 'messages', 'notes', 'files', 'seen', 'config', 'ideas', 'votes']) if (!Array.isArray(d[k])) d[k] = [];
  // Feste IDs: alle PCs erzeugen dieselben Standard-Mitglieder -> kein Doppeln beim Sync
  for (const m of DEFAULT_TEAM) if (!d.team.some((x) => x.id === m.id) && !d.deleted[m.id]) { d.team.push({ ...m, createdAt: 1, updatedAt: 1 }); d.__migrated = true; }
  d.tasks.forEach((t) => { if (t.assignee === 'Beide') { t.assignee = ALL; t.updatedAt = (t.updatedAt || 0) + 1; d.__migrated = true; } });
  if (state.me && !d.team.some((m) => m.name === state.me)) state.me = null;
  return d;
}

// ---------- Speichern / Sync ----------
// Zwei Datenstände zusammenführen: pro Eintrag gewinnt die neuere Änderung, Gelöschtes bleibt gelöscht.
// Wichtig: Nie einfach ersetzen – sonst gehen eigene, noch nicht gespeicherte Änderungen verloren.
function mergeData(a, b) {
  const out = { ...a, ...b, version: 1, deleted: { ...(a.deleted || {}) } };
  for (const [id, t] of Object.entries(b.deleted || {})) out.deleted[id] = Math.max(out.deleted[id] || 0, t);
  for (const key of ['team', 'projects', 'tasks', 'events', 'messages', 'notes', 'files', 'seen', 'config', 'ideas', 'votes']) {
    const map = new Map();
    for (const item of [...(a[key] || []), ...(b[key] || [])]) {
      const cur = map.get(item.id);
      if (!cur || (item.updatedAt || 0) > (cur.updatedAt || 0)) map.set(item.id, item);
      // „Gesehen“-Einträge von zwei Geräten derselben Person zusammenführen (frühester Verlust ausgeschlossen)
      if (key === 'seen' && cur && cur !== item) {
        const win = map.get(item.id), lose = win === item ? cur : item, tasks = { ...(lose.tasks || {}) };
        for (const [id, ts] of Object.entries(win.tasks || {})) tasks[id] = Math.max(tasks[id] || 0, ts);
        map.set(item.id, { ...win, tasks });
      }
    }
    out[key] = [...map.values()].filter((it) => !(out.deleted[it.id] && out.deleted[it.id] >= (it.updatedAt || 0)));
  }
  return out;
}
let saveTimer = null, saveFails = 0;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      const before = dataSig(state.data);
      const merged = await api.save(state.data);
      if (merged) {
        const m = migrate(merged); delete m.__migrated;
        state.data = mergeData(state.data, m);   // was in der Zwischenzeit lokal geändert wurde, bleibt erhalten
        if (dataSig(state.data) !== before) safeRender();
      }
      if (saveFails) toast('Gespeichert');
      saveFails = 0;
    } catch (e) {
      saveFails++;
      if (saveFails === 1) toast('Speichern hat nicht geklappt – wird automatisch wiederholt …', 'alert');
      clearTimeout(saveTimer); saveTimer = setTimeout(persist, Math.min(15000, 1500 * saveFails));
    }
  }, 120);
}
function touch(obj) {
  obj.updatedAt = now(); obj.updatedBy = state.me;
  if ('status' in obj) { if (obj.status === 'done' && obj.doneAt && now() - obj.doneAt < 3000) obj.doneBy = state.me; if (obj.status !== 'done') delete obj.doneBy; }
}

api.onDataChanged((d) => {
  if (!d) return;
  const inc = migrate(d); delete inc.__migrated;
  const incoming = mergeData(state.data, inc);          // zusammenführen statt ersetzen
  if (dataSig(incoming) === dataSig(state.data)) return; // nichts Neues -> nichts tun
  const before = new Set(state.data.tasks.map((t) => t.id));
  const beforeAssign = new Map(state.data.tasks.map((t) => [t.id, (t.assignedAt || 0) + '|' + t.assignee]));
  const beforeMsg = new Set((state.data.messages || []).map((m) => m.id));
  const beforeNote = new Set((state.data.notes || []).map((n) => n.id));
  const beforeIdea = new Map((state.data.ideas || []).map((x) => [x.id, x.status + '|' + x.holder]));
  state.data = incoming;
  notifyIncoming(incoming, beforeMsg, beforeNote);
  for (const x of incoming.ideas || []) {
    if (beforeIdea.get(x.id) === x.status + '|' + x.holder) continue;
    if (x.status === 'review' && x.holder === state.me) toast(`PPP: „${x.title}“ ist jetzt bei dir`, 'ppp');
    else if (x.status === 'done' && beforeIdea.has(x.id)) toast(`PPP fertig: „${x.title}“ – bitte abstimmen`, 'check');
  }
  setTimeout(finalizeIdeas, 0);
  refreshChat();
  try { $('#modalRoot').__refresh?.(); } catch {}
  // neu angelegt ODER dir neu zugeteilt
  const fresh = d.tasks.filter((t) => (!before.has(t.id) || beforeAssign.get(t.id) !== (t.assignedAt || 0) + '|' + t.assignee) && isNewForMe(t));
  fresh.forEach((t) => {
    const by = t.assignedBy || t.createdBy;
    toast(`${by} hat dir eine Aufgabe gegeben: ${t.title}`, 'bolt');
    try { new Notification('NAL – neue Aufgabe', { body: `${by}: ${t.title}` }); } catch {}
  });
  safeRender();
});

// Neu zeichnen, außer wenn gerade getippt wird oder ein Fenster offen ist – dann sobald man fertig ist
let renderPending = false;
function busy() { const a = document.activeElement; return !!$('#modalRoot').innerHTML || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)); }
function safeRender() { if (busy()) { renderPending = true; return; } renderPending = false; render(); }
setInterval(() => { if (renderPending && !busy()) safeRender(); }, 700);

// ---------- Selektoren ----------
const proj = () => state.data.projects.find((p) => p.id === state.projectId);
const tasksOf = (pid) => state.data.tasks.filter((t) => t.projectId === pid);
const isOverdue = (t) => t.status !== 'done' && t.due && dayDiff(t.due) < 0;
// „Gesehen“ steht in einem eigenen Eintrag pro Person (kind 'seen'), damit es sicher gespeichert wird
// und nie mit Änderungen anderer an der Aufgabe kollidiert. seenBy in der Aufgabe gilt weiter (ältere Daten).
const mySeen = () => (state.data.seen || []).find((x) => x.user === state.me);
const seenAt = (t) => Math.max(Number(t.seenBy?.[state.me]) || 0, Number(mySeen()?.tasks?.[t.id]) || 0);
const isNewForMe = (t) => t.status !== 'done' && (t.assignedBy || t.createdBy) !== state.me && (t.assignee === state.me || t.assignee === ALL)
  && seenAt(t) < (t.assignedAt || t.createdAt);
const forPerson = (list, p) => list.filter((t) => t.assignee === p || t.assignee === ALL);
function sortTasks(list) {
  const st = { doing: 0, todo: 1, done: 2 }, pr = { high: 0, mid: 1, low: 2 };
  return [...list].sort((a, b) => st[a.status] - st[b.status] || (a.due || '9999').localeCompare(b.due || '9999') || pr[a.priority] - pr[b.priority] || b.createdAt - a.createdAt);
}
function matchSearch(t) {
  const q = state.search.trim().toLowerCase(); if (!q) return true;
  return [t.title, t.description, t.category, t.assignee].join(' ').toLowerCase().includes(q);
}
// ---------- Chat, Stand-Updates, Dateien ----------
const MSG_MAX = 4000, MAX_ATTACH = 5, MAX_FILES = 10, FILE_MAX = 50 * 1024 * 1024;
const isImg = (f) => /^image\/(png|jpe?g|gif|webp|avif|bmp|svg\+xml)$/i.test(f.type || '');
const isVid = (f) => /^video\//i.test(f.type || '');
const chatChannelOf = () => (state.chatChannel === 'general' ? 'general' : state.projectId);
const msgsOf = (ch) => (state.data.messages || []).filter((m) => m.channel === ch).sort((a, b) => a.createdAt - b.createdAt);
const notesOf = (tid) => (state.data.notes || []).filter((n) => n.taskId === tid).sort((a, b) => b.createdAt - a.createdAt);
const filesOf = (tid) => (state.data.files || []).filter((f) => f.taskId === tid).sort((a, b) => b.createdAt - a.createdAt);
const msgsAbout = (tid) => (state.data.messages || []).filter((m) => (m.taskIds || []).includes(tid)).sort((a, b) => b.createdAt - a.createdAt);
const taskById = (id) => state.data.tasks.find((t) => t.id === id);
const progOf = (t) => (t.status === 'done' ? 100 : Math.max(0, Math.min(100, Number(t.progress) || 0)));
const checkOf = (t) => (Array.isArray(t.checklist) ? t.checklist.filter((c) => c && c.id && typeof c.text === 'string') : []);
const checkPct = (list) => (list.length ? Math.round((list.filter((c) => c.done).length / list.length) * 100) : null);
// Gelesen-Stand pro Kanal – lokal im Browser, pro Person
const readKey = () => `nal-read:${state.me}`;
const readMap = () => { try { return JSON.parse(localStorage.getItem(readKey())) || {}; } catch { return {}; } };
function markRead(ch) { const m = readMap(); m[ch] = now(); try { localStorage.setItem(readKey(), JSON.stringify(m)); } catch {} }
const unreadIn = (ch) => { const t = readMap()[ch] || 0; return (state.data.messages || []).filter((m) => m.channel === ch && m.author !== state.me && m.createdAt > t).length; };
const badge = (n, cls = 'hot') => (n ? `<span class="count ${cls}">${n > 99 ? '99+' : n}</span>` : '');
const fmtSize = (b) => (b < 1024 ? `${b} B` : b < 1048576 ? `${Math.round(b / 1024)} KB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`);
const fmtTime = (ts) => new Date(ts).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Nachrichtentext sicher anzeigen: erst alles maskieren, dann Links und @Erwähnungen hervorheben
function fmtMsg(text) {
  let h = esc(text).replace(/https?:\/\/[^\s<]+/g, (u) => { const tail = (u.match(/(?:[.,!?:;)\]]|&#39;|&quot;)+$/) || [''])[0]; const url = u.slice(0, u.length - tail.length); return `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>${tail}`; });
  const names = PEOPLE_FN().map(reEsc).join('|');
  if (names) h = h.replace(new RegExp(`@(${names})(?![\\wäöüß])`, 'gi'), '<span class="mention">@$1</span>');
  return h;
}
const mentionsMe = (text) => new RegExp(`@${reEsc(state.me || '')}(?![\\wäöüß])`, 'i').test(text || '');

// Feste Spiel-Logos: Deep Cleaners und Expedition Cleaning (eigenes hochgeladenes Logo hat Vorrang)
function builtinLogo(p) {
  if (p.logo === 'builtin:deepcleaners' || (!p.logo && /deep\s*clean/i.test(p.name))) return 'logo-deepcleaners.png';
  if (p.logo === 'builtin:expedition' || (!p.logo && /exp[e]?dition\s*clean/i.test(p.name))) return 'logo-expedition.png';
  return null;
}
function projLogo(p, cls = 'proj-logo') {
  const bl = builtinLogo(p);
  if (bl) return `<img class="${cls}" src="${bl}" alt="">`;
  if (p.logo && p.logo.startsWith('data:')) return `<img class="${cls}" src="${p.logo}" alt="">`;
  return `<div class="${cls}" style="background:linear-gradient(135deg,${p.color},${p.color}55)">${esc(p.name.slice(0, 1).toUpperCase())}</div>`;
}

// ---------- Rendering ----------
let lastViewKey = '';
const dataSig = (d) => { try { return JSON.stringify(d); } catch { return Math.random().toString(); } };
function render() {
  const app = $('#app');
  const key = [state.me, state.view, state.projectId, state.tab, state.boardFilter].join('|');
  const same = key === lastViewKey; lastViewKey = key;
  document.body.classList.toggle('quiet', same);
  const scrolls = same ? $$('.view, .projects-screen, .task-list, .sidebar').map((el) => el.scrollTop) : null;
  renderInner(app);
  if (scrolls) $$('.view, .projects-screen, .task-list, .sidebar').forEach((el, i) => { if (scrolls[i]) el.scrollTop = scrolls[i]; });
}
function renderInner(app) {
  document.documentElement.style.setProperty('--proj', proj()?.color || '#2fd6e0');
  if (api.isWeb) drawCrumbs();
  else $('#tbCrumb').textContent = state.view === 'ppp' ? 'PPP' : state.view === 'vault' ? 'Passwort-Tresor' : state.view === 'appsettings' ? 'Einstellungen' : state.view === 'workspace' && proj() ? proj().name : '';
  renderSync();
  if (!state.me) { app.innerHTML = viewOnboard(); bindOnboard(); return; }
  if (state.view === 'vault') { app.innerHTML = viewVault(); bindVault(); return; }
  if (state.view === 'ppp') { app.innerHTML = viewPPP(); bindPPP(); return; }
  if (state.view === 'appsettings') { app.innerHTML = viewAppSettings(); bindAppSettings(); $('#settingsBack').onclick = () => { state.view = 'projects'; render(); }; return; }
  if (state.view === 'projects' || !proj()) { state.view = 'projects'; app.innerHTML = viewProjects(); bindProjects(); return; }
  app.innerHTML = viewWorkspace(); bindWorkspace();
  hydrateMedia(app);
}

function renderSync() {
  const pill = $('#syncPill');
  if (api.isWeb) { const st = window.__nalOnline || 'Online verbunden'; pill.classList.toggle('shared', st === 'Online verbunden'); $('#syncText').textContent = st; pill.title = api.user?.email || ''; return; }
  const dir = state.settings.dataDir || '';
  const shared = api.isDesktop && dir && dir !== state.settings.defaultDir;
  pill.classList.toggle('shared', !!shared);
  $('#syncText').textContent = shared ? 'Gemeinsamer Ordner verbunden' : 'Nur lokal gespeichert';
  pill.title = dir;
}

// Onboarding
function viewOnboard() {
  if (api.isWeb) return `<div class="center-screen"><div class="glass onboard">
    <img class="big-word" src="logo-nal-wordmark.svg" alt="NAL">
    <h1>Kein Teammitglied gefunden</h1>
    <p>Die Login-E-Mail <b>${esc(api.user?.email || '')}</b> ist keinem Teammitglied zugeordnet. Bitte Luca, sie freizuschalten.</p>
    <div class="row-btns" style="justify-content:center"><button class="btn" id="obLogout">Abmelden</button></div></div></div>`;
  return `<div class="center-screen"><div class="glass onboard">
    <img class="big-word" src="logo-nal-wordmark.svg" alt="NAL">
    <h1>Willkommen im Team-Portal</h1>
    <p>Das Projekt-Cockpit für euer Team. Wer sitzt an diesem PC?</p>
    <div class="who" style="grid-template-columns:repeat(${Math.min(PEOPLE_FN().length, 4)},1fr)">
      ${PEOPLE_FN().map((p) => `<div class="glass who-card" data-who="${esc(p)}">${av(p)}<b>${esc(p)}</b><span>Ich bin ${esc(p)}</span></div>`).join('')}
    </div>
    <img class="gw-onboard" src="logo-glitchworks.svg" alt="Glitchworks Studio"></div></div>`;
}
function bindOnboard() {
  if (api.isWeb) { const b = $('#obLogout'); if (b) b.onclick = () => api.logout(); return; }
  $$('[data-who]').forEach((el) => el.onclick = async () => {
    state.me = el.dataset.who; await api.setSettings({ me: state.me });
    // Web: Login-E-Mail mit dieser Person verknüpfen -> beim nächsten Mal automatisch erkannt
    render();
  });
}

// Projektauswahl
function viewProjects() {
  const h = new Date().getHours();
  const greet = h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';
  const cards = state.data.projects.map((p, i) => {
    const ts = tasksOf(p.id), done = ts.filter((t) => t.status === 'done').length;
    const open = ts.length - done, over = ts.filter(isOverdue).length, mine = forPerson(ts, state.me).filter((t) => t.status !== 'done').length;
    const pct = ts.length ? Math.round(done / ts.length * 100) : 0;
    const unread = unreadIn(p.id), fresh = ts.filter(isNewForMe).length;
    return `<div class="glass proj-card ${fresh ? 'has-new' : ''}" data-open="${p.id}" style="--c:${p.color};animation-delay:${i * 60}ms">
      ${fresh ? `<span class="pc-dot" title="${fresh} neue Aufgabe${fresh > 1 ? 'n' : ''} für dich"></span>` : ''}
      <div class="pc-top">${projLogo(p)}<div><h3>${esc(p.name)}</h3><span class="chip" style="margin-top:6px">${ts.length} Aufgaben</span>${fresh ? `<span class="chip new-chip" style="margin-top:6px"><i></i>${fresh} neu für dich</span>` : ''}${unread ? `<span class="chip chat-new" data-open-chat="${p.id}" style="margin-top:6px">${ic('chat')} ${unread} neu</span>` : ''}</div></div>
      <div class="desc">${esc(p.description || 'Keine Beschreibung')}</div>
      ${(() => { const e = nextEvents(p.id, 1)[0]; return e ? `<div class="pc-evt" style="--ec:${evType(e)[1]}">${ic(evType(e)[2])}<b>${esc(e.title)}</b><span>${relDay(e.date)} · ${fmtDate(e.date)}</span></div>` : ''; })()}
      <div class="pc-stats"><span><b>${open}</b>offen</span><span><b>${mine}</b>für dich</span><span><b style="color:${over ? 'var(--bad)' : 'inherit'}">${over}</b>überfällig</span><span style="margin-left:auto"><b>${pct}%</b></span></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
    </div>`;
  }).join('');
  return `<div class="projects-screen">
    <div class="ps-head"><div>
      <div class="hello"><button type="button" class="hello-me" id="openProfile2" title="Mein Profil bearbeiten">${av(state.me)}<span>${greet}, ${esc(state.me)}</span><span class="hello-edit">${ic('user')} Profil</span></button></div>
      <h1>Welches <em>Projekt</em> heute?</h1></div>
      <div class="row-btns"><button class="btn primary" id="openPPP" title="Pre-Project Planning">${ic('ppp')} PPP ${badge(pppBadgeCount())}</button><button class="btn" id="openSearchP" title="Alles durchsuchen (Strg+K)">${ic('search')} Suchen</button><button class="btn" id="openNews">${ic('bolt')} Was ist neu?</button>${state.data.projects.length ? `<button class="btn" id="openTeamChat">${ic('chat')} Team-Chat ${badge(unreadIn('general'))}</button>` : ''}${driveBtn()}<button class="btn" id="openVault">${ic('lock')} Passwort-Tresor</button>${api.isWeb ? '' : `<button class="btn" id="switchUser">${ic('swap')} Benutzer wechseln</button>`}
        <button class="btn" id="openSettings">${ic('gear')} Einstellungen</button></div>
    </div>
    <div class="ps-grid">${cards}
      <div class="glass proj-card add" id="newProj" style="animation-delay:${state.data.projects.length * 60}ms">
        <div class="plus">${ic('plus')}</div><b style="font-size:16px">Neues Projekt</b><span class="hint">Weitere Spiele oder Ideen anlegen</span>
      </div>
    </div>
    <footer class="gw-foot"><span>Team-Portal von</span><img src="logo-glitchworks.svg" alt="Glitchworks Studio"></footer>
    </div>`;
}
function bindProjects() {
  $$('[data-open]').forEach((el) => el.onclick = (e) => {
    const chat = e.target.closest('[data-open-chat]');
    state.projectId = el.dataset.open; state.view = 'workspace'; state.tab = chat ? 'chat' : 'overview'; state.search = ''; if (chat) state.chatChannel = 'project'; render();
  });
  bindDrive();
  if ($('#openTeamChat')) $('#openTeamChat').onclick = () => {
    if (!proj()) state.projectId = state.data.projects[0].id;
    state.view = 'workspace'; state.tab = 'chat'; state.chatChannel = 'general'; state.search = ''; render();
  };
  $('#newProj').onclick = () => openProjectModal();
  $('#openProfile2').onclick = openProfileModal;
  $('#openSearchP').onclick = openSearch;
  $('#openPPP').onclick = () => { state.view = 'ppp'; render(); };
  $('#openNews').onclick = () => openWhatsNew(state.lastVisit || now() - 864e5, false);
  if ($('#switchUser')) $('#switchUser').onclick = switchUser;
  $('#openSettings').onclick = () => { state.view = 'appsettings'; render(); };
  $('#openVault').onclick = () => { state.view = 'vault'; render(); };
}
function switchUser() {
  modal(`<h2>Wer bist du?<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <div class="who" style="margin-top:22px;grid-template-columns:repeat(${Math.min(PEOPLE_FN().length, 4)},1fr)">${PEOPLE_FN().map((p) => `<div class="glass who-card ${p === state.me ? 'cur' : ''}" data-pick="${esc(p)}">${av(p)}<b>${esc(p)}</b></div>`).join('')}</div>`,
  (root, close) => $$('[data-pick]', root).forEach((el) => el.onclick = async () => {
    state.me = el.dataset.pick; await api.setSettings({ me: state.me }); close(); toast(`Angemeldet als ${state.me}`); render();
  }));
}

// Workspace
function viewWorkspace() {
  const p = proj(), ts = tasksOf(p.id);
  const mineOpen = forPerson(ts, state.me).filter((t) => t.status !== 'done').length;
  const newCount = ts.filter(isNewForMe).length;
  const tabs = [
    ['overview', 'home', 'Übersicht', newCount ? `<span class="count hot">${newCount} neu</span>` : ''],
    ['board', 'board', 'Board', `<span class="count">${ts.filter((t) => t.status !== 'done').length}</span>`],
    ['calendar', 'cal', 'Kalender', ''],
    ['chat', 'chat', 'Chat', badge(state.tab === 'chat' ? unreadIn(state.chatChannel === 'general' ? p.id : 'general') : unreadIn(p.id) + unreadIn('general'))],
    ['settings', 'gear', 'Einstellungen', ''],
  ];
  const titles = { overview: ['Übersicht', `${mineOpen} offene ${mineOpen===1?'Aufgabe':'Aufgaben'} für dich · ${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}`],
    board: ['Board', 'Aufgaben per Drag & Drop verschieben'], calendar: ['Kalender', 'Ereignisse & Deadlines im Blick'], settings: ['Einstellungen', 'Projekt & App'],
    chat: ['Chat', 'Fragen, Probleme & Absprachen – Aufgaben einfach anhängen'] };
  const [tt, sub] = titles[state.tab];
  return `<div class="ws">
    <aside class="glass sidebar">
      <div class="sb-proj">${projLogo(p)}<div><b>${esc(p.name)}</b><span>${ts.length} Aufgaben</span></div></div>
      <nav class="nav">${tabs.map(([k, i, l, c]) => `<button class="${state.tab === k ? 'on' : ''}" data-tab="${k}">${ic(i)} ${l} ${c}</button>`).join('')}</nav>
      <div class="nav-sec">Team</div>
      <nav class="nav">${PEOPLE_FN().map((x) => `<button data-person="${esc(x)}">${av(x)} ${esc(x)}<span class="count">${forPerson(ts, x).filter((t) => t.status !== 'done').length}</span></button>`).join('')}</nav>
      <div class="sb-foot">
        ${driveBtn('btn ghost')}
        <button class="btn ghost" id="backProj">${ic('grid')} Alle Projekte</button>
        <div class="me"><button type="button" class="me-btn" id="openProfile" title="Mein Profil bearbeiten">${av(state.me, 'lg')}<div><b>${esc(state.me)}</b><span>${esc(roleOf(state.me) || 'Profil bearbeiten')}</span></div></button><button class="icon-btn" id="switchUser" style="margin-left:auto" title="Benutzer wechseln">${ic('swap')}</button></div>
      </div>
    </aside>
    <section class="content">
      <div class="topbar"><div><h2>${tt}</h2><div class="sub">${sub}</div></div>
        ${state.tab !== 'settings' && state.tab !== 'chat' ? `<div class="search">${ic('search')}<input class="input" id="search" placeholder="Aufgaben durchsuchen…" value="${esc(state.search)}"></div>` : ''}
        <button class="btn gs-btn" id="openSearchW" title="Alles durchsuchen (Strg+K)">${ic('search')}<span>Alles durchsuchen</span><kbd>Strg K</kbd></button>
        ${state.tab !== 'settings' ? `<button class="btn primary" id="newTask">${ic('plus')} Neue Aufgabe</button>` : ''}
      </div>
      <div class="view ${state.tab === 'chat' ? 'chat-view' : ''}" id="view">${state.tab === 'overview' ? viewOverview(ts) : state.tab === 'board' ? viewBoard(ts) : state.tab === 'calendar' ? viewCalendar(ts) : state.tab === 'chat' ? viewChat() : viewSettings(p)}</div>
    </section></div>`;
}

function taskCard(t, opts = {}) {
  const over = isOverdue(t), n = dayDiff(t.due);
  const dueChip = t.due ? `<span class="chip ${over ? 'overdue' : (n !== null && n <= 2 && t.status !== 'done') ? 'soon' : ''}">${ic('clock')} ${relDue(t.due)}</span>` : '';
  const showAssignee = opts.assignee !== false;
  const fresh = isNewForMe(t);
  return `<div class="task ${t.status} ${fresh ? 'is-new' : ''}" data-task="${t.id}" ${opts.drag ? 'draggable="true"' : ''}>
    <div class="check" data-toggle="${t.id}" title="${t.status === 'done' ? 'Wieder öffnen' : 'Als erledigt markieren'}">${ic('check')}</div>
    <div class="t-body">
      <div class="t-title">${fresh ? '<span class="new-dot" title="Neu für dich"></span>' : ''}${esc(t.title)}${fresh ? '<span class="new-tag">Neu</span>' : ''}</div>
      ${t.description ? `<div class="t-desc">${esc(t.description)}</div>` : ''}
      ${coverHtml(t)}
      <div class="t-meta">
        ${showAssignee ? av(t.assignee) : ''}
        <span class="chip ${t.priority}">${ic('flag')} ${PRIO[t.priority]}</span>
        ${dueChip}
        ${t.category ? `<span class="chip">${esc(t.category)}</span>` : ''}
        ${t.status === 'doing' && !opts.drag ? `<span class="chip mid">${ic('play')} In Arbeit</span>` : ''}
        ${t.status !== 'done' && progOf(t) > 0 ? `<span class="chip prog" title="Stand: ${progOf(t)} %"><i style="width:${progOf(t)}%"></i><em>${progOf(t)} %</em></span>` : ''}
        ${checkOf(t).length ? `<span class="chip ${checkOf(t).every((c) => c.done) ? 'ok' : ''}" title="Checkliste">${ic('check')} ${checkOf(t).filter((c) => c.done).length}/${checkOf(t).length}</span>` : ''}
        ${filesOf(t.id).length ? `<span class="chip" title="Dateien">${ic('clip')} ${filesOf(t.id).length}</span>` : ''}
        ${msgsAbout(t.id).length ? `<span class="chip" title="Im Chat erwähnt">${ic('chat')} ${msgsAbout(t.id).length}</span>` : ''}
        ${t.createdBy !== t.assignee ? `<span class="from">von ${t.createdBy}</span>` : ''}
      </div>
    </div></div>`;
}
// Wie im Planner: das zuerst angehängte Bild einer Aufgabe als Vorschau auf der Karte
const coverOf = (t) => { const imgs = filesOf(t.id).filter((f) => isImg(f) && f.path); return imgs[imgs.length - 1] || null; };
function coverHtml(t) {
  const f = coverOf(t); if (!f) return '';
  return `<div class="t-cover"><img data-media="${esc(f.path)}" alt="${esc(f.name)}" loading="lazy" draggable="false"></div>`;
}
const emptyBox = (txt) => `<div class="empty">${ic('done')}<br>${txt}</div>`;

function viewOverview(all) {
  const ts = all.filter(matchSearch);
  const done = all.filter((t) => t.status === 'done').length, pct = all.length ? Math.round(done / all.length * 100) : 0;
  const cnt = (s) => all.filter((t) => t.status === s).length;
  const over = all.filter(isOverdue).length;
  const dueWeek = all.filter((t) => t.status !== 'done' && t.due && dayDiff(t.due) >= 0 && dayDiff(t.due) <= 7).length;
  const C = 2 * Math.PI * 46;
  const personPct = (p) => { const l = forPerson(all, p); return l.length ? Math.round(l.filter((t) => t.status === 'done').length / l.length * 100) : 0; };
  const kpi = (label, icon, val, foot, color) => `<div class="glass kpi"><div class="k-label"><span class="k-ic" style="color:${color}">${ic(icon)}</span>${label}</div><div class="k-val">${val}</div><div class="k-foot">${foot}</div></div>`;

  const col = (p) => {
    const list = sortTasks(forPerson(ts, p));
    const open = list.filter((t) => t.status !== 'done'), fin = list.filter((t) => t.status === 'done').slice(0, 3);
    return `<div class="glass panel person" style="--pc:${pcolor(p)}">
      <div class="panel-h">${av(p, 'lg')}<div><h3>${esc(genitive(p))} Aufgaben</h3><div class="meta">${open.length} offen · ${list.length - open.length} erledigt</div></div>
        <button class="btn" data-new-for="${esc(p)}" title="Neue Aufgabe für ${esc(p)}">${ic('plus')} ${p === state.me ? 'Mir' : esc(p)}</button></div>
      <div class="task-list">${open.length ? open.map((t) => taskCard(t, { assignee: t.assignee === ALL })).join('') : emptyBox(`${esc(p)} hat gerade nichts offen.`)}
      ${fin.length ? `<div class="nav-sec" style="padding-left:4px">Zuletzt erledigt</div>${fin.map((t) => taskCard(t, { assignee: false })).join('')}` : ''}</div>
    </div>`;
  };

  const upcoming = sortTasks(all.filter((t) => t.status !== 'done' && t.due)).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 6);
  const acts = [...all].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 6);
  const actText = (t) => t.status === 'done' ? 'erledigt' : t.updatedAt - t.createdAt < 2000 ? `erstellt für ${t.assignee}` : 'aktualisiert';

  return `
  <svg width="0" height="0" style="position:absolute"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#8d929c"/></linearGradient></defs></svg>
  <div class="kpis">
    <div class="glass kpi progress">
      <div class="ring"><svg viewBox="0 0 108 108"><circle class="track" cx="54" cy="54" r="46"/><circle class="val" cx="54" cy="54" r="46" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}"/></svg><b>${pct}%</b></div>
      <div class="split"><div class="k-label" style="margin-bottom:4px">Projektfortschritt</div>
        ${PEOPLE_FN().map((p) => `<div class="row">${av(p)} <div class="bar mini" style="--c:${pcolor(p)}"><i style="width:${personPct(p)}%"></i></div><b>${personPct(p)}%</b></div>`).join('')}
      </div>
    </div>
    ${kpi('Offen', 'list', cnt('todo'), `${dueWeek} fällig in 7 Tagen`, '#8e9bff')}
    ${kpi('In Arbeit', 'play', cnt('doing'), 'gerade aktiv', '#ffc94d')}
    ${kpi('Erledigt', 'done', done, `von ${all.length} gesamt`, '#3ee6a8')}
    ${kpi('Überfällig', 'alert', over, over ? 'bitte anschauen' : 'alles im Plan', over ? '#ff5c7a' : '#3ee6a8')}
  </div>
  <div class="people-grid" style="--n:${PEOPLE_FN().length}">
    ${[state.me, ...PEOPLE_FN().filter((p) => p !== state.me)].filter((p) => member(p)).map(col).join('')}
  </div>
  <div class="grid-side">
      <div class="glass panel"><div class="panel-h">${ic('cal')}<h3>Nächste Ereignisse</h3><button class="btn" id="ovEvt">${ic('plus')} Ereignis</button></div>
        <div class="evt-list">${nextEvents(state.projectId).length ? nextEvents(state.projectId).map(evtRow).join('') : emptyBox('Noch keine Ereignisse – z. B. den Release-Termin eintragen.')}</div>
      </div>
      <div class="glass panel"><div class="panel-h">${ic('clock')}<h3>Nächste Deadlines</h3></div>
        <div class="timeline">${upcoming.length ? upcoming.map((t) => { const n = dayDiff(t.due), d = new Date(t.due + 'T00:00:00');
          return `<div class="tl-item" data-task="${t.id}"><div class="tl-date ${n < 0 ? 'overdue' : n === 0 ? 'today' : ''}"><b>${d.getDate()}</b><span>${MON_SHORT[d.getMonth()]}</span></div>
            <div><div class="tl-t">${esc(t.title)}</div><div class="tl-s">${av(t.assignee)} ${relDue(t.due)}</div></div></div>`; }).join('') : emptyBox('Keine Deadlines gesetzt.')}</div>
      </div>
      <div class="glass panel"><div class="panel-h">${ic('bolt')}<h3>Letzte Aktivität</h3></div>
        <div class="activity">${acts.length ? acts.map((t) => `<div class="act">${av(t.updatedBy || t.createdBy)}<div><b>${esc(t.title)}</b> ${actText(t)}<small>${ago(t.updatedAt)}</small></div></div>`).join('') : emptyBox('Noch nichts passiert.')}</div>
      </div>
  </div>`;
}

function viewBoard(all) {
  let ts = all.filter(matchSearch);
  if (state.boardFilter !== 'all') ts = forPerson(ts, state.boardFilter);
  const f = [['all', 'Alle'], ...PEOPLE_FN().map((p) => [p, p])];
  return `<div class="board-filters"><div class="seg" style="width:auto;min-width:${130 * (PEOPLE_FN().length + 1)}px">${f.map(([k, l]) => `<button class="${state.boardFilter === k ? 'on' : ''}" data-filter="${esc(k)}">${k !== 'all' ? av(k) : ic('user')} ${esc(l)}</button>`).join('')}</div>
    <span class="hint">Tipp: Karten zwischen den Spalten ziehen, um den Status zu ändern.</span></div>
  <div class="board">${Object.entries(STATUS).map(([s, label]) => {
    const list = sortTasks(ts.filter((t) => t.status === s));
    return `<div class="glass col" data-col="${s}"><div class="col-h"><span class="pill" style="background:${STATUS_COLOR[s]};box-shadow:0 0 10px ${STATUS_COLOR[s]}"></span>${label}<span class="n">${list.length}</span>
      <button class="icon-btn" data-new-status="${s}" title="Aufgabe hinzufügen">${ic('plus')}</button></div>
      <div class="task-list">${list.map((t) => taskCard(t, { drag: true })).join('') || `<div class="empty">Hierher ziehen</div>`}</div></div>`;
  }).join('')}</div>`;
}

function viewCalendar(all) {
  const ts = all.filter(matchSearch);
  const base = state.calMonth || (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })();
  state.calMonth = base;
  const y = base.getFullYear(), m = base.getMonth();
  const startOffset = (new Date(y, m, 1).getDay() + 6) % 7;
  const start = new Date(y, m, 1 - startOffset);
  const cells = [];
  const total = Math.ceil((startOffset + new Date(y, m + 1, 0).getDate()) / 7) * 7;
  for (let i = 0; i < total; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const evs = ts.filter((t) => t.due === ds);
    const ees = sortEvents(eventsOf(state.projectId).filter((e) => e.date === ds && (!state.search || e.title.toLowerCase().includes(state.search.toLowerCase()))));
    const room = Math.max(0, 4 - ees.length);
    cells.push(`<div class="cal-day ${d.getMonth() !== m ? 'other' : ''} ${ds === todayStr() ? 'today' : ''} ${ees.length ? 'has-evt' : ''}" data-day="${ds}"><div class="d">${d.getDate()}</div>
      ${ees.map((e) => `<div class="cal-evt" style="--ec:${evType(e)[1]}" data-event="${e.id}" title="${esc(evType(e)[0])}: ${esc(e.title)}${e.time ? ' · ' + esc(e.time) : ''}">${ic(evType(e)[2])}<span>${e.time ? `<i>${esc(e.time)}</i> ` : ''}${esc(e.title)}</span></div>`).join('')}
      ${evs.slice(0, room).map((t) => `<div class="cal-ev ${t.status === 'done' ? 'done' : ''} ${isNewForMe(t) ? 'is-new' : ''}" style="border-color:${pcolor(t.assignee)}" data-task="${t.id}" title="${esc(t.title)} – ${esc(t.assignee)}">${esc(t.title)}</div>`).join('')}
      ${evs.length > room ? `<div class="hint">+${evs.length - room} weitere</div>` : ''}</div>`);
  }
  return `<div class="cal-head"><button class="icon-btn" id="calPrev">${ic('left')}</button><h3>${MONTHS[m]} ${y}</h3><button class="icon-btn" id="calNext">${ic('right')}</button>
    <button class="btn" id="calToday" style="margin-left:6px">Heute</button>
    <button class="btn primary" id="calEvt">${ic('plus')} Ereignis</button>
    <span style="margin-left:auto;display:flex;gap:14px" class="hint">${[...PEOPLE_FN(), ALL].map((p) => `<span style="display:flex;align-items:center;gap:6px">${av(p)}${esc(p)}</span>`).join('')}</span></div>
  <div class="glass cal"><div class="cal-grid">${DOW.map((d) => `<div class="cal-dow">${d}</div>`).join('')}${cells.join('')}</div></div>
  <p class="hint" style="margin-top:10px">Doppelklick auf einen Tag: Ereignis oder Aufgabe für diesen Tag anlegen. Ereignisse (z. B. Release) erscheinen farbig ganz oben.</p>`;
}

function viewSettings(p) {
  const s = state.settings;
  return `<div class="settings">
    <div class="glass panel"><div class="panel-h" style="padding:0">${ic('gear')}<h3>Projekt</h3></div>
      <div class="logo-edit">${projLogo(p)}<div class="row-btns"><button class="btn" id="pickLogo">${ic('image')} Logo hochladen</button>
        ${p.logo ? `<button class="btn ghost" id="clearLogo">Entfernen</button>` : ''}</div></div>
      <div class="field"><label>Name</label><input class="input" id="pName" value="${esc(p.name)}"></div>
      <div class="field"><label>Beschreibung</label><textarea class="input" id="pDesc" style="min-height:80px">${esc(p.description)}</textarea></div>
      <div class="field"><label>Farbe</label><div class="swatches">${COLORS.map((c) => `<span class="swatch ${p.color === c ? 'on' : ''}" data-color="${c}" style="background:${c};color:${c}"></span>`).join('')}</div></div>
      <div class="row-btns"><button class="btn primary" id="saveProj">${ic('check')} Speichern</button><span style="flex:1"></span><button class="btn danger" id="delProj">${ic('trash')} Projekt löschen</button></div>
    </div>
    ${appPanels()}
    </div></div>`;
}


// Allgemeine App-Einstellungen (Sync, Benutzer, Team, Version) – im Projekt und im Hauptmenü
function appPanels(cls = 'settings-col') {
  const s = state.settings;
  return `<div class="${cls}">
      ${api.isWeb ? `<div class="glass panel"><div class="panel-h" style="padding:0">${ic('user')}<h3>Konto & Online-Sync</h3></div>
        <p class="hint">Alles wird online gespeichert und ist sofort bei allen im Team – am PC und am Handy. Der Passwort-Tresor wird vorher auf deinem Gerät verschlüsselt.</p>
        <div class="field"><label>Angemeldet als</label><div class="path">${esc(api.user?.email || '')}</div></div>
        <div class="row-btns"><button class="btn" id="changePw">${ic('key')} Passwort ändern</button><button class="btn danger" id="logout">${ic('back')} Abmelden</button></div>
      </div>
      <div class="glass panel"><div class="panel-h" style="padding:0">${ic('folder')}<h3>Geteilter OneDrive-Ordner</h3></div>
        <p class="hint">${driveLink() ? 'Verknüpft – alle im Team sehen den Knopf „OneDrive-Ordner“.' : 'Noch nicht verknüpft.'}</p>
        <div class="row-btns">${driveLink() ? `<a class="btn" href="${esc(driveLink())}" target="_blank" rel="noopener noreferrer">${ic('folder')} Öffnen</a>` : ''}<button class="btn" data-drive-setup>${ic('link')} ${driveLink() ? 'Link ändern' : 'Link einfügen'}</button></div>
      </div>
      <div class="glass panel"><div class="panel-h" style="padding:0">${ic('bolt')}<h3>Push-Benachrichtigungen</h3></div><div id="pushPanel"><p class="hint">Prüfe …</p></div></div>` : `<div class="glass panel"><div class="panel-h" style="padding:0">${ic('folder')}<h3>Gemeinsamer Ordner (SharePoint)</h3></div>
        <p class="hint">Damit alle im Team dieselben Aufgaben sehen, wählt <b>jeder</b> denselben geteilten Ordner – am besten einen SharePoint-Ordner, der über OneDrive mit dem PC synchronisiert ist. Dort liegen eure Aufgaben (<b>nl-portal-data.json</b>) und die aktuelle App-Version (<b>nl-portal-app</b>). Änderungen der anderen kommen nach ein paar Sekunden an, neue Versionen automatisch beim Start.</p>
        <div class="field"><label>Aktueller Speicherort</label><div class="path">${esc(s.dataDir || '')}</div></div>
        <div class="row-btns"><button class="btn primary" id="chooseFolder">${ic('folder')} Geteilten Ordner wählen</button>
          <button class="btn" id="openFolder">Ordner öffnen</button>
          ${s.dataDir && s.dataDir !== s.defaultDir ? `<button class="btn ghost" id="resetFolder">Zurück auf lokal</button>` : ''}</div>
      </div>`}
      <div class="glass panel"><div class="panel-h" style="padding:0">${ic('user')}<h3>Benutzer</h3></div>
        <p class="hint">${api.isWeb ? 'Du bist im Team (wird über deine Login-E-Mail erkannt):' : 'An diesem PC angemeldet als:'}</p>
        ${api.isWeb ? `<div class="team-row">${av(state.me, 'lg')}<div><b>${esc(state.me || '–')}</b><div class="meta">${esc(roleOf(state.me) || api.user?.email || '')}</div></div><button class="btn" id="openProfile3" style="margin-left:auto">${ic('user')} Profil bearbeiten</button></div>`
          : `<div class="seg">${PEOPLE_FN().map((x) => `<button class="${state.me === x ? 'on' : ''}" data-me="${esc(x)}">${av(x)} ${esc(x)}</button>`).join('')}</div>`}
      </div>
      <div class="glass panel"><div class="panel-h" style="padding:0">${ic('user')}<h3>Team</h3><span class="meta">${team().length} Mitglieder</span></div>
        <div class="team-list">${team().map((m) => `<div class="team-row">${av(m.name)}<b>${esc(m.name)}</b>${m.role ? `<span class="meta">${esc(m.role)}</span>` : ''}
          ${api.isWeb ? `<span class="meta">${esc(m.email || 'noch keine Login-E-Mail')}</span>` : ''}
          <span class="meta">${state.data.tasks.filter((t) => t.assignee === m.name && t.status !== 'done').length} offen</span>
          ${m.name !== state.me ? `<button class="icon-btn" data-rm-member="${m.id}" title="Aus dem Team entfernen">${ic('trash')}</button>` : '<span class="chip">Du</span>'}</div>`).join('')}</div>
        <div class="row-btns"><input class="input" id="newMember" placeholder="Name, z. B. Alex" style="flex:1"><button class="btn primary" id="addMember">${ic('plus')} Hinzufügen</button></div>
        <p class="hint">Das Team gilt für alle Projekte${api.isWeb ? '. Wer du bist, legt dein Login fest – die E-Mails sind fest hinterlegt.' : ' und wird über den geteilten Ordner mit allen synchronisiert.'}</p>
        <div class="team-row">${ic('bolt')}<div><b>NAL ${api.isWeb ? APP_VERSION : esc(state.info?.ui || '')}</b><div class="hint">${api.isWeb ? 'Web-Version · immer automatisch aktuell' : state.info ? (state.info.source === 'shared' ? 'Geladen aus dem geteilten Ordner' : state.info.shared ? 'Aktuellste Version – im geteilten Ordner für alle bereitgestellt' : 'Lokale Version – Updates kommen, sobald ein geteilter Ordner verbunden ist') : 'Browser-Vorschau'} ${api.isWeb ? '' : ` · Start-App ${esc(state.info?.shell || '–')}`}</div></div>
          ${api.isWeb ? `<button class="btn" id="showNews" style="margin-left:auto">${ic('bolt')} Neuigkeiten</button>` : ''}${api.reload ? `<button class="btn" id="checkUpd" style="margin-left:auto">Nach Updates suchen</button>` : ''}</div>
      </div>
    </div>`;
}

// =====================================================================
// ---------- PPP – Pre-Project Planning ----------
// Idee einreichen -> geht in zufälliger Reihenfolge an die anderen -> jeder darf ändern und weiterschicken
// -> „Fertig mit PPP“ -> alle stimmen zu -> wird automatisch ein Projekt.
// Zustimmungen sind eigene Einträge (kind 'vote'), damit gleichzeitiges Zustimmen nie verloren geht.
// =====================================================================
const IDEA_TITLE_MAX = 120, IDEA_DESC_MAX = 20000;
const ideasAll = () => (state.data.ideas || []).filter((x) => x && x.id);
const ideaById = (id) => ideasAll().find((x) => x.id === id);
// Antwort pro Person: 'yes' (einverstanden), 'no' (nicht einverstanden, mit Begründung) oder null (offen)
// Abstimmungsrunden: nach einem „nicht einverstanden“ überarbeitet die Person die Idee, danach stimmen alle neu ab.
// Es zählen nur Antworten aus der aktuellen Runde.
const ideaRound = (id) => ideaById(id)?.voteRound || 1;
const voteChoice = (v) => (v.round || 1) !== ideaRound(v.ideaId) ? null : v.vote === 'yes' || v.vote === 'no' ? v.vote : v.yes ? 'yes' : null;
const voteRow = (id, who) => (state.data.votes || []).find((v) => v.ideaId === id && v.user === who);
const voteOf = (id, who) => { const v = voteRow(id, who); return v ? voteChoice(v) : null; };
const votesOf = (id) => (state.data.votes || []).filter((v) => v.ideaId === id && voteChoice(v) === 'yes');
const vetosOf = (id) => (state.data.votes || []).filter((v) => v.ideaId === id && voteChoice(v) === 'no');
const hasVoted = (id, who) => voteOf(id, who) === 'yes';
const hasAnswered = (id, who) => !!voteOf(id, who);
// Zurückziehen geht nur, solange außer dem Ersteller noch niemand etwas an der Idee gemacht hat
const canWithdraw = (x) => x.author === state.me && x.status !== 'project' && !(x.history || []).some((e) => e.by && e.by !== x.author);
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ideaWaitingForMe = (x) => (x.status === 'review' && x.holder === state.me) || (x.status === 'done' && !hasAnswered(x.id, state.me));
const pppBadgeCount = () => ideasAll().filter(ideaWaitingForMe).length;

// Wort-genaue Gegenüberstellung vorher/nachher (für den Änderungsverlauf)
function wordDiff(a, b) {
  const A = String(a || '').split(/(\s+)/), B = String(b || '').split(/(\s+)/);
  if (A.length * B.length > 4e6) return `<del>${esc(a)}</del><ins>${esc(b)}</ins>`;   // sehr lange Texte: einfach beide zeigen
  const n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  let i = 0, j = 0, out = '';
  while (i < n && j < m) {
    if (A[i] === B[j]) { out += esc(A[i]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) { out += `<del>${esc(A[i])}</del>`; i++; }
    else { out += `<ins>${esc(B[j])}</ins>`; j++; }
  }
  while (i < n) out += `<del>${esc(A[i++])}</del>`;
  while (j < m) out += `<ins>${esc(B[j++])}</ins>`;
  return out;
}
function ideaRoute(x) {
  const route = [x.author, ...(x.route || [])];
  const idx = x.status === 'review' && !x.revise ? (x.route || []).indexOf(x.holder) : (x.route || []).length;
  return `<div class="idea-route">${route.map((p, k) => {
    const st = k === 0 ? 'done' : k - 1 < idx ? 'done' : k - 1 === idx && x.status === 'review' ? 'now' : 'todo';
    return `<span class="ir-step ${st}" title="${k === 0 ? 'Idee von ' : st === 'now' ? 'Gerade bei ' : st === 'done' ? 'Bearbeitet von ' : 'Danach: '}${esc(p)}">${av(p, 'sm')}${st === 'done' ? `<i>${ic('check')}</i>` : ''}</span>`;
  }).join(`<span class="ir-line"></span>`)}<span class="ir-line"></span>${x.revise && x.status === 'review' ? `<span class="ir-step now ir-rev" title="Überarbeitung durch ${esc(x.holder)}">${av(x.holder, 'sm')}</span><span class="ir-line"></span>` : ''}<span class="ir-step ${x.status === 'done' || x.status === 'project' ? 'now' : 'todo'} ir-end" title="Abstimmung${(x.voteRound || 1) > 1 ? ' – Runde ' + x.voteRound : ''}">${ic('check')}</span></div>`;
}
function ideaCard(x) {
  const votes = votesOf(x.id), wait = ideaWaitingForMe(x);
  const where = x.status === 'review' ? (x.revise ? (x.holder === state.me ? 'Du überarbeitest sie' : `${esc(x.holder)} überarbeitet sie`) : x.holder === state.me ? 'Bei dir – du bist dran' : `Gerade bei ${esc(x.holder)}`)
    : x.status === 'done' ? `Abstimmung: ${votes.length}/${PEOPLE_FN().length}${vetosOf(x.id).length ? ` · ${vetosOf(x.id).length} dagegen` : ''}` : x.status === 'project' ? 'Ist jetzt ein Projekt' : '';
  return `<button type="button" class="glass idea-card ${wait ? 'mine' : ''} st-${x.status}" data-idea="${x.id}">
    ${wait ? '<span class="pc-dot"></span>' : ''}
    <div class="ic-top"><b>${esc(x.title)}</b></div>
    <p>${esc((x.description || '').slice(0, 180))}${(x.description || '').length > 180 ? ' …' : ''}</p>
    ${ideaRoute(x)}
    <div class="ic-foot">${av(x.author, 'xs')}<span>Idee von ${esc(x.author)} · ${ago(x.createdAt)}</span>${(x.files || []).length ? `<span class="chip">${ic('clip')} ${x.files.length}</span>` : ''}<span class="chip ${wait ? 'new-chip' : ''}">${where}</span></div>
  </button>`;
}
function viewPPP() {
  const all = ideasAll().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const mine = all.filter((x) => x.status === 'review' && x.holder === state.me);
  const moving = all.filter((x) => x.status === 'review' && x.holder !== state.me);
  const done = all.filter((x) => x.status === 'done');
  const projects = all.filter((x) => x.status === 'project');
  const sec = (title, icon, list, empty) => `<div class="ppp-sec"><h3>${ic(icon)} ${title} <span>${list.length}</span></h3>
    ${list.length ? `<div class="idea-grid">${list.map(ideaCard).join('')}</div>` : `<div class="hint ppp-none">${empty}</div>`}</div>`;
  return `<div class="projects-screen ppp">
    <div class="ps-head"><div>
      <div class="hello"><button class="btn ghost" id="pppBack" style="padding:6px 10px 6px 6px">${ic('back')} Hauptmenü</button></div>
      <h1 class="ppp-h1"><img class="ppp-logo" src="logo-ppp.svg?v=2" alt="">PPP <span class="ppp-sub">Pre-Project Planning</span></h1></div>
      <div class="row-btns"><button class="btn primary" id="ideaNew">${ic('plus')} Idee einreichen</button></div>
    </div>
    <div class="ppp-how glass">${ic('ppp')}<span><b>So läuft’s:</b> Idee einreichen → geht in zufälliger Reihenfolge an die anderen → jeder kann sie verbessern und weiterschicken → „Fertig mit PPP“ → alle drei stimmen zu → wird ein Projekt.</span></div>
    ${sec('Bei dir', 'bolt', mine, 'Gerade liegt keine Idee bei dir.')}
    ${sec('Fertig mit PPP – Abstimmung', 'check', done, 'Noch keine Idee ist durch alle durch.')}
    ${sec('Unterwegs', 'swap', moving, 'Keine Ideen bei den anderen.')}
    ${projects.length ? sec('Sind Projekte geworden', 'grid', projects, '') : ''}
  </div>`;
}
function bindPPP() {
  $('#pppBack').onclick = () => { state.view = 'projects'; render(); };
  $('#ideaNew').onclick = () => openIdeaNew();
  $$('[data-idea]').forEach((b) => b.onclick = () => openIdea(b.dataset.idea));
  finalizeIdeas();
}
// Dateien für eine Idee hochladen (sofort beim Auswählen). Gibt ein kleines Steuer-Objekt zurück.
function ideaUploader(root, folder, onDone) {
  const pend = [];   // {tmp, name, size, type, status:'up'|'ok'|'err', id, path, preview}
  const draw = () => {
    const el = $('.idf-pend', root); if (!el) return;
    el.innerHTML = pend.map((f) => `<div class="fchip ${f.status}" data-fchip="${f.tmp}"><span class="fchip-ic">${f.preview ? `<img src="${f.preview}" alt="">` : ic(isVid(f) ? 'play' : 'file')}</span>
      <span class="fchip-main"><b>${esc(f.name)}</b><small>${f.status === 'up' ? 'wird hochgeladen …' : f.status === 'err' ? 'Fehler beim Hochladen' : fmtSize(f.size)}</small></span>
      ${f.status === 'up' ? '<span class="spin"></span>' : `<button type="button" class="icon-btn sm" data-unpend="${f.tmp}" title="Entfernen">${ic('x')}</button>`}</div>`).join('');
    $$('[data-unpend]', el).forEach((b) => b.onclick = () => { const i = pend.findIndex((x) => x.tmp === b.dataset.unpend); if (i < 0) return; const [f] = pend.splice(i, 1); if (f.path) api.removeFiles?.([f.path]).catch(() => {}); if (f.preview) URL.revokeObjectURL(f.preview); draw(); });
  };
  const add = (fileList) => {
    if (!api.uploadFile) return toast('Dateien gehen in der Web-Version (glitchworks.de/dashboard)', 'alert');
    for (const file of [...fileList]) {
      if (pend.length >= 20) { toast('Höchstens 20 Dateien auf einmal', 'alert'); break; }
      if (!file.size) { toast(`„${file.name}“ ist leer`, 'alert'); continue; }
      if (file.size > FILE_MAX) { toast(`„${file.name}“ ist größer als 50 MB`, 'alert'); continue; }
      const f = { tmp: uid(), name: (file.name || 'datei').slice(0, 200), size: file.size, type: file.type || '', status: 'up', preview: isImg(file) ? URL.createObjectURL(file) : '' };
      pend.push(f);
      api.uploadFile(file, folder).then(({ id, path }) => { f.id = id; f.path = path; f.status = 'ok'; onDone?.(f, pend); })
        .catch((e) => { f.status = 'err'; toast(e.message || 'Hochladen fehlgeschlagen', 'alert'); }).finally(draw);
    }
    draw();
  };
  const drop = $('.idf-drop', root), input = $('.idf-input', root);
  if (drop && input) {
    drop.onclick = (e) => { if (e.target === drop || drop.contains(e.target)) input.click(); };
    input.onchange = () => { add(input.files); input.value = ''; };
    drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
    drop.ondragleave = () => drop.classList.remove('over');
    drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer?.files?.length) add(e.dataTransfer.files); };
  }
  return { pend, add, busy: () => pend.some((f) => f.status === 'up'), ready: () => pend.filter((f) => f.status === 'ok').map((f) => ({ id: f.id, name: f.name, size: f.size, type: f.type, path: f.path, by: state.me, at: now() })), draw };
}
const ideaDropHtml = () => api.uploadFile ? `<div class="field"><label>Dateien (optional)</label>
  <div class="idf-drop drop" role="button" tabindex="0">${ic('upload')}<span><b>Bilder, Videos oder Dateien hierher ziehen</b> oder tippen zum Auswählen</span><small>max. 50 MB pro Datei · nur fürs Team sichtbar</small></div>
  <input type="file" class="idf-input" multiple hidden><div class="idf-pend att-row"></div></div>` : '';

function openIdeaNew() {
  const others = PEOPLE_FN().filter((p) => p !== state.me);
  modal(`<h2>${ic('ppp')} Idee einreichen<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <div class="form">
      <div class="field"><label>Überschrift</label><input class="input" id="idTitle" maxlength="${IDEA_TITLE_MAX}" placeholder="z. B. Koop-Spiel in einer verrückten Fabrik"></div>
      <div class="field"><label>Spielbeschreibung</label><textarea class="input" id="idDesc" maxlength="${IDEA_DESC_MAX}" style="min-height:220px" placeholder="Worum geht’s? Spielablauf, Ziel, was macht es besonders, Stil, Plattform …"></textarea></div>
      ${ideaDropHtml()}
      <p class="hint">Nach dem Abschicken geht die Idee in zufälliger Reihenfolge an ${others.map(esc).join(' und ') || 'die anderen'}.</p>
      <div class="actions"><span class="spacer"></span><button class="btn" data-cancel>Abbrechen</button><button class="btn primary" id="idSend">${ic('send')} Abschicken</button></div>
    </div>`, (root, close) => {
    const t = $('#idTitle', root), d = $('#idDesc', root); setTimeout(() => t.focus(), 50);
    const newId = uid(), up = ideaUploader(root, 'idea-' + newId);
    root.__dirty = () => !!(t.value.trim() || d.value.trim() || up.pend.length);
    $('#idSend', root).onclick = () => {
      const title = t.value.trim().slice(0, IDEA_TITLE_MAX), description = d.value.trim().slice(0, IDEA_DESC_MAX);
      if (!title) { t.focus(); t.style.borderColor = 'var(--bad)'; return; }
      if (!description) { d.focus(); d.style.borderColor = 'var(--bad)'; return; }
      if (up.busy()) return toast('Einen Moment – die Dateien werden noch hochgeladen', 'clock');
      const route = shuffle(others), at = now(), files = up.ready();
      const x = { id: newId, title, description, author: state.me, createdAt: at, route, holder: route[0] || null, status: route.length ? 'review' : 'done', files,
        history: [{ id: uid(), at, by: state.me, type: 'created', title, description }, ...(route.length ? [{ id: uid(), at, by: state.me, type: 'passed', to: route[0] }] : [])] };
      touch(x); state.data.ideas.push(x); persist(); close(); render();
      toast(route.length ? `Idee abgeschickt – zuerst ist ${route[0]} dran` : 'Idee eingereicht', 'send');
    };
  }, { isDirty: () => !!$('#modalRoot').__dirty?.(), onClose: () => { $('#modalRoot').__dirty = null; } });
}
function historyHtml(x) {
  const h = (x.history || []).map((e, i) => [e, i]).sort((a, b) => b[0].at - a[0].at || b[1] - a[1]).map(([e]) => e);   // neueste oben, gleiche Zeit: spätere zuerst
  const label = { created: 'hat die Idee eingereicht', edited: 'hat die Idee geändert', passed: 'hat weitergeschickt', done: 'hat die Runde abgeschlossen – fertig mit PPP', vote: 'ist einverstanden', veto: 'ist nicht einverstanden – überarbeitet die Idee', reround: 'hat überarbeitet – neue Abstimmungsrunde', unvote: 'hat die Zustimmung zurückgenommen', project: 'Alle haben zugestimmt – Projekt angelegt', file: 'hat eine Datei angehängt', unfile: 'hat eine Datei entfernt' };
  return h.map((e) => `<div class="hist ${e.type}"><div class="hist-h">${e.type === 'project' ? ic('grid') : av(e.by, 'xs')}<b>${e.type === 'project' ? '' : esc(e.by)}</b><span>${label[e.type] || e.type}${e.type === 'passed' && e.to ? ` an <b>${esc(e.to)}</b>` : ''}${(e.type === 'file' || e.type === 'unfile') && e.name ? `: <b>${esc(e.name)}</b>` : ''}</span><time title="${esc(new Date(e.at).toLocaleString('de-DE'))}">${ago(e.at)}</time></div>
    ${e.note ? `<div class="hist-note">„${fmtMsg(e.note)}“</div>` : ''}
    ${e.type === 'edited' ? `<details class="hist-diff"><summary>Änderungen ansehen</summary>
      ${e.prevTitle !== e.title ? `<div class="hd-l">Überschrift</div><div class="hd">${wordDiff(e.prevTitle, e.title)}</div>` : ''}
      ${e.prevDescription !== e.description ? `<div class="hd-l">Beschreibung</div><div class="hd">${wordDiff(e.prevDescription, e.description)}</div>` : ''}</details>` : ''}
    ${e.type === 'created' ? `<details class="hist-diff"><summary>Ursprüngliche Fassung</summary><div class="hd-l">${esc(e.title)}</div><div class="hd">${esc(e.description)}</div></details>` : ''}
  </div>`).join('');
}
function openIdea(id) {
  const x0 = ideaById(id); if (!x0) return toast('Diese Idee gibt es nicht mehr', 'alert');
  const canEdit = x0.status === 'review' && x0.holder === state.me;
  const next = () => { const x = ideaById(id), r = x.route || []; return x.revise ? null : r[r.indexOf(x.holder) + 1] || null; };
  const team = PEOPLE_FN();
  const voteBox = (x) => { const mine = voteRow(x.id, state.me), my = voteOf(x.id, state.me);
    return `<div class="vote-box"><div class="vb-h">${ic('check')}<b>Abstimmung${(x.voteRound || 1) > 1 ? ` · Runde ${x.voteRound}` : ''}</b><span>${votesOf(x.id).length}/${team.length} einverstanden${vetosOf(x.id).length ? ` · ${vetosOf(x.id).length} dagegen` : ''}</span></div>
    <div class="vb-people">${team.map((p) => { const c = voteOf(x.id, p), r = voteRow(x.id, p);
      return `<div class="vb-row"><span class="vb-p ${c || ''}">${av(p, 'sm')}<span>${esc(p)}</span>${c === 'yes' ? ic('check') : c === 'no' ? ic('x') : '<i>offen</i>'}</span>${c && r?.reason ? `<span class="vb-reason">„${esc(r.reason)}“</span>` : ''}</div>`; }).join('')}</div>
    ${x.status === 'done' ? `<div class="vb-me">
      ${my ? `<p class="hint">Deine Antwort: <b>${my === 'yes' ? 'einverstanden' : 'nicht einverstanden'}</b>. Du kannst sie noch ändern.</p>` : ''}
      <div class="field"><label>Begründung <span class="vb-req" id="vbReq">(bei „nicht einverstanden“ Pflicht)</span></label>
        <textarea class="input" id="voteReason" maxlength="1000" placeholder="Warum bist du (nicht) einverstanden?">${esc(mine && voteChoice(mine) ? mine.reason || '' : '')}</textarea></div>
      <div class="actions"><button class="btn ${my === 'yes' ? 'ok-on' : 'primary'}" id="voteYes">${ic('check')} Ich bin einverstanden</button>
        <button class="btn danger ${my === 'no' ? 'danger-on' : ''}" id="voteNo">${ic('x')} Ich bin nicht einverstanden</button></div></div>` : ''}
    ${x.status === 'project' && x.projectId ? `<button class="btn primary" id="ideaGoProj">${ic('grid')} Zum Projekt</button>` : ''}</div>`; };
  modal(`<h2>${ic('ppp')} ${canEdit ? 'Idee bearbeiten' : 'Idee'}<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <div class="idea-modal">
      <div class="form im-main">
        ${ideaRoute(x0)}
        <div class="field"><label>Überschrift</label>${canEdit ? `<input class="input" id="imTitle" maxlength="${IDEA_TITLE_MAX}" value="${esc(x0.title)}">` : `<div class="im-ro im-title">${esc(x0.title)}</div>`}</div>
        <div class="field"><label>Spielbeschreibung</label>${canEdit ? `<textarea class="input" id="imDesc" maxlength="${IDEA_DESC_MAX}" style="min-height:260px">${esc(x0.description)}</textarea>` : `<div class="im-ro">${fmtMsg(x0.description)}</div>`}</div>
        ${(x0.files || []).length || canEdit ? `<div class="field"><label>Dateien ${(x0.files || []).length ? `<span class="cl-count">${x0.files.length}</span>` : ''}</label>
          ${(x0.files || []).length ? `<div class="idea-files bubble">${msgMediaHtml(x0)}</div>` : ''}
          ${canEdit ? `<div class="idea-file-tools">${(x0.files || []).map((f) => `<button type="button" class="chip idf-rm" data-rmfile="${esc(f.id)}" title="Datei entfernen">${ic('x')} ${esc(f.name.length > 28 ? f.name.slice(0, 26) + '…' : f.name)}</button>`).join('')}</div>` : ''}</div>` : ''}
        ${canEdit ? ideaDropHtml() : ''}
        ${canEdit ? `${x0.revise ? `<p class="hint rev-hint">Du warst nicht einverstanden. Überarbeite die Idee so, wie du sie willst – danach stimmen alle in Runde ${x0.voteRound || 1} neu ab.</p>` : ''}<div class="field"><label>Notiz für ${next() ? esc(next()) : 'alle'} (optional)</label><input class="input" id="imNote" maxlength="500" placeholder="z. B. „Hab das Ende umgebaut, schau mal drüber“"></div>
          <div class="actions"><button class="btn" id="imSave">${ic('check')} Änderungen speichern</button><span class="spacer"></span>
          <button class="btn primary" id="imPass">${ic('send')} ${next() ? `Weiterschicken an ${esc(next())}` : x0.revise ? 'Überarbeitet – neue Abstimmung starten' : 'Fertig – zur Abstimmung'}</button></div>`
          : x0.status === 'review' ? `<p class="hint">Gerade bei <b>${esc(x0.holder)}</b>. Du kannst sie ändern, sobald sie bei dir ist.</p>` : ''}
        ${x0.status !== 'review' ? voteBox(x0) : x0.revise ? `<p class="hint">In Überarbeitung bei <b>${esc(x0.holder)}</b> nach „nicht einverstanden“. Danach startet Abstimmungsrunde ${x0.voteRound || 1}.</p>` : ''}
        ${canWithdraw(x0) ? `<div class="actions" style="margin-top:6px"><button class="btn danger ghost" id="imDel">${ic('trash')} Idee zurückziehen</button></div>` : ''}
      </div>
      <aside class="im-side"><h4>${ic('clock')} Änderungsverlauf</h4><div class="hist-list">${historyHtml(x0)}</div></aside>
    </div>`, (root, close) => {
    const tI = $('#imTitle', root), dI = $('#imDesc', root);
    bindChatRefs($('.idea-files', root) || root.querySelector('.idea-modal'));   // Vorschau, Großansicht, Download
    if (canEdit) {
      // Neue Dateien werden sofort an die Idee gehängt (mit Verlaufseintrag) – unabhängig von „Speichern“
      ideaUploader(root, 'idea-' + id, (f, pend) => {
        const x = ideaById(id); if (!x || x.holder !== state.me) return;
        const rec = { id: f.id, name: f.name, size: f.size, type: f.type, path: f.path, by: state.me, at: now() };
        x.files = [...(x.files || []), rec];
        x.history = [...(x.history || []), { id: uid(), at: now(), by: state.me, type: 'file', name: f.name }];
        touch(x); persist();
        const i = pend.indexOf(f); if (i >= 0) pend.splice(i, 1);
        if (!pend.length) { const keep = { t: tI.value, d: dI.value }; root.__dirty = null; close(); openIdea(id); const t2 = $('#imTitle'), d2 = $('#imDesc'); if (t2) { t2.value = keep.t; d2.value = keep.d; } }
      });
      $$('[data-rmfile]', root).forEach((b) => b.onclick = () => {
        if (!b.dataset.sure) { b.dataset.sure = 1; b.classList.add('danger-on'); b.innerHTML = `${ic('trash')} Wirklich entfernen?`; return; }
        const x = ideaById(id); if (!x) return;
        const f = (x.files || []).find((y) => y.id === b.dataset.rmfile); if (!f) return;
        x.files = x.files.filter((y) => y.id !== f.id);
        x.history = [...(x.history || []), { id: uid(), at: now(), by: state.me, type: 'unfile', name: f.name }];
        touch(x); persist(); api.removeFiles?.([f.path]).catch(() => {});
        const keep = { t: tI.value, d: dI.value }; root.__dirty = null; close(); openIdea(id); const t2 = $('#imTitle'), d2 = $('#imDesc'); if (t2) { t2.value = keep.t; d2.value = keep.d; }
      });
    }
    // Änderungen in die Idee schreiben (mit Verlaufseintrag), gibt true zurück wenn sich etwas geändert hat
    const commit = () => {
      const x = ideaById(id); if (!x || !tI) return false;
      if (x.holder !== state.me || x.status !== 'review') { toast('Die Idee ist inzwischen nicht mehr bei dir', 'alert'); close(); render(); return null; }
      const title = tI.value.trim().slice(0, IDEA_TITLE_MAX), description = dI.value.trim().slice(0, IDEA_DESC_MAX);
      if (!title || !description) { (title ? dI : tI).style.borderColor = 'var(--bad)'; toast('Überschrift und Beschreibung dürfen nicht leer sein', 'alert'); return null; }
      if (title === x.title && description === x.description) return false;
      x.history = [...(x.history || []), { id: uid(), at: now(), by: state.me, type: 'edited', prevTitle: x.title, prevDescription: x.description, title, description }];
      x.title = title; x.description = description; touch(x); return true;
    };
    if (tI) root.__dirty = () => { const x = ideaById(id); return !!x && (tI.value.trim() !== x.title || dI.value.trim() !== x.description); };
    if ($('#imSave', root)) $('#imSave', root).onclick = () => { const r = commit(); if (r === null) return; if (r) { persist(); toast('Änderungen gespeichert'); close(); openIdea(id); } else toast('Keine Änderungen'); };
    if ($('#imPass', root)) $('#imPass', root).onclick = () => {
      const r = commit(); if (r === null) return;
      const x = ideaById(id), to = next(), note = ($('#imNote', root)?.value || '').trim().slice(0, 500), at = now();
      if (to) { x.holder = to; x.history = [...x.history, { id: uid(), at, by: state.me, type: 'passed', to, note }]; toast(`Weitergeschickt an ${to}`, 'send'); }
      else { const re = !!x.revise; x.holder = null; x.status = 'done'; x.revise = false; x.history = [...x.history, { id: uid(), at, by: state.me, type: re ? 'reround' : 'done', note }]; toast(re ? `Runde ${x.voteRound || 1} – jetzt stimmen alle neu ab` : 'Fertig mit PPP – jetzt stimmen alle ab', 'check'); }
      touch(x); persist(); root.__dirty = null; close(); render();
    };
    const castVote = (choice) => {
      const x = ideaById(id); if (!x || x.status !== 'done') return;
      const rI = $('#voteReason', root), reason = (rI?.value || '').trim().slice(0, 1000);
      if (choice === 'no' && !reason) { rI.style.borderColor = 'var(--bad)'; rI.focus(); $('#vbReq', root)?.classList.add('bad'); toast('Bitte begründe, warum du nicht einverstanden bist', 'alert'); return; }
      const vid = `vote-${x.id}-${String(member(state.me)?.id || state.me).replace(/[^\w-]/g, '')}`.slice(0, 80);
      let v = (state.data.votes || []).find((y) => y.id === vid);
      if (!v) { v = { id: vid, ideaId: x.id, user: state.me }; state.data.votes.push(v); }
      if (voteChoice(v) === choice && (v.reason || '') === reason) return toast('Deine Antwort ist schon gespeichert');
      v.vote = choice; v.yes = choice === 'yes'; v.reason = reason; v.round = x.voteRound || 1; v.at = now(); touch(v);
      x.history = [...(x.history || []), { id: uid(), at: now(), by: state.me, type: choice === 'yes' ? 'vote' : 'veto', note: reason, round: x.voteRound || 1 }];
      if (choice === 'no') {   // Wer nicht einverstanden ist, überarbeitet die Idee – danach neue Runde für alle
        x.status = 'review'; x.holder = state.me; x.revise = true; x.voteRound = (x.voteRound || 1) + 1;
        toast('Jetzt bist du dran: Überarbeite die Idee, danach stimmen alle neu ab', 'ppp');
      }
      touch(x); persist(); finalizeIdeas(); close(); render(); openIdea(id);
    };
    if ($('#voteYes', root)) $('#voteYes', root).onclick = () => castVote('yes');
    if ($('#voteNo', root)) $('#voteNo', root).onclick = () => castVote('no');
    if ($('#voteReason', root)) $('#voteReason', root).oninput = (e) => { e.target.style.borderColor = ''; $('#vbReq', root)?.classList.remove('bad'); };
    if ($('#ideaGoProj', root)) $('#ideaGoProj', root).onclick = () => { const x = ideaById(id); close(); state.projectId = x.projectId; state.view = 'workspace'; state.tab = 'overview'; render(); };
    if ($('#imDel', root)) $('#imDel', root).onclick = () => { if (!canWithdraw(ideaById(id) || x0)) return toast('Zurückziehen geht nicht mehr – jemand hat schon an der Idee gearbeitet', 'alert'); close(); confirmModal('Idee zurückziehen?', `„${esc(x0.title)}“ wird für alle entfernt.`, () => {
      const gone = (ideaById(id)?.files || []).map((f) => f.path).filter(Boolean); if (gone.length) api.removeFiles?.(gone).catch(() => {});
      state.data.deleted[id] = now(); state.data.ideas = state.data.ideas.filter((y) => y.id !== id);
      (state.data.votes || []).filter((v) => v.ideaId === id).forEach((v) => { state.data.deleted[v.id] = now(); });
      state.data.votes = (state.data.votes || []).filter((v) => v.ideaId !== id); persist(); render(); toast('Idee zurückgezogen', 'trash');
    }); };
  }, { cls: 'wide', isDirty: () => !!$('#modalRoot').__dirty?.(), onClose: () => { $('#modalRoot').__dirty = null; } });
}
// Wenn alle zugestimmt haben: Projekt anlegen (feste ID, damit es auch bei zwei Geräten gleichzeitig nur EIN Projekt wird)
function finalizeIdeas() {
  const team = PEOPLE_FN(); let changed = false;
  for (const x of ideasAll()) {
    if (x.status !== 'done' || !team.length || !team.every((p) => hasVoted(x.id, p))) continue;
    const pid = ('pp-' + x.id).slice(0, 80);
    if (!state.data.projects.some((p) => p.id === pid) && !state.data.deleted[pid]) {
      const p = { id: pid, name: x.title.slice(0, 60), description: x.description.slice(0, 400), color: COLORS[state.data.projects.length % COLORS.length], logo: '', createdBy: x.author, createdAt: now(), fromIdea: x.id };
      touch(p); state.data.projects.push(p);
    }
    x.status = 'project'; x.projectId = pid; x.history = [...(x.history || []), { id: uid(), at: now(), by: state.me, type: 'project' }]; touch(x); changed = true;
    toast(`🎉 Alle dafür – „${x.title}“ ist jetzt ein Projekt!`, 'grid');
  }
  if (changed) { persist(); safeRender(); }
}

function viewAppSettings() {
  return `<div class="projects-screen">
    <div class="ps-head"><div>
      <div class="hello"><button class="btn ghost" id="settingsBack" style="padding:6px 10px 6px 6px">${ic('back')} Hauptmenü</button></div>
      <h1>Einstellungen</h1></div>
    </div>
    ${appPanels('settings-grid')}
  </div>`;
}

function bindAppSettings() {
  if ($('#logout')) $('#logout').onclick = () => api.logout();
  drawPushPanel();
  bindDrive();
  if ($('#showNews')) $('#showNews').onclick = () => openChangelog(CHANGELOG);
  if ($('#changePw')) $('#changePw').onclick = () => modal(`<h2>Passwort ändern<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <form class="form" id="cpForm"><div class="field"><label>Neues Passwort</label><input class="input" type="password" id="cp1" autocomplete="new-password" minlength="10"></div>
    <div class="field"><label>Wiederholen</label><input class="input" type="password" id="cp2" autocomplete="new-password"></div>
    <div class="actions"><span class="spacer"></span><button type="button" class="btn" data-cancel>Abbrechen</button><button class="btn primary" type="submit">Speichern</button></div><p class="hint" id="cpMsg"></p></form>`,
    (root, close) => { $('#cpForm', root).onsubmit = async (e) => { e.preventDefault(); const a = $('#cp1', root).value, b = $('#cp2', root).value;
      if (a.length < 10) return ($('#cpMsg', root).textContent = 'Mindestens 10 Zeichen.'); if (a !== b) return ($('#cpMsg', root).textContent = 'Stimmen nicht überein.');
      try { await api.changePassword(a); close(); toast('Passwort geändert'); } catch (ex) { $('#cpMsg', root).textContent = ex.message; } }; });
  if ($('#openProfile3')) $('#openProfile3').onclick = openProfileModal;
  if (!api.isWeb) $$('[data-mail]').forEach((inp) => inp.onchange = () => { const m = team().find((x) => x.id === inp.dataset.mail); if (!m) return; m.email = inp.value.trim().toLowerCase(); touch(m); persist(); toast('E-Mail gespeichert'); });
  if ($('#chooseFolder')) $('#chooseFolder').onclick = async () => {
    if (!api.isDesktop) return toast('Nur in der Desktop-App verfügbar', 'alert');
    const r = await api.chooseFolder(); if (!r) return;
    state.settings = await api.getSettings(); if (r.data) state.data = migrate(r.data); toast('Gemeinsamer Ordner verbunden'); render(); setTimeout(() => api.reload?.(), 900);
  };
  if ($('#openFolder')) $('#openFolder').onclick = () => api.openFolder();
  if ($('#checkUpd')) $('#checkUpd').onclick = () => api.reload();
  if ($('#resetFolder')) $('#resetFolder').onclick = async () => { const r = await api.resetFolder(); state.settings = await api.getSettings(); if (r?.data) state.data = migrate(r.data); render(); setTimeout(() => api.reload?.(), 300); };
  if (!api.isWeb) $$('[data-me]').forEach((b) => b.onclick = async () => { state.me = b.dataset.me; await api.setSettings({ me: state.me }); render(); });
  const addM = () => {
    const name = $('#newMember').value.trim().slice(0, 24);
    if (!name) return $('#newMember').focus();
    if (member(name)) return toast(`${name} ist schon im Team`, 'alert');
    const [c1, c2] = MEMBER_COLORS[team().length % MEMBER_COLORS.length];
    const m = { id: 'm-' + uid(), name, c1, c2, createdAt: now() }; touch(m);
    state.data.team.push(m); persist(); render(); toast(`${name} ist jetzt im Team`);
  };
  $('#addMember').onclick = addM; $('#newMember').onkeydown = (e) => { if (e.key === 'Enter') addM(); };
  $$('[data-rm-member]').forEach((b) => b.onclick = () => {
    const m = team().find((x) => x.id === b.dataset.rmMember);
    confirmModal(`${esc(m.name)} aus dem Team entfernen?`, 'Bestehende Aufgaben bleiben erhalten und können neu zugewiesen werden.', () => {
      state.data.deleted[m.id] = now(); state.data.team = state.data.team.filter((x) => x.id !== m.id); persist(); render();
    });
  });
}

// ---------- Events Workspace ----------
function bindWorkspace() {
  const p = proj();
  $('#openSearchW').onclick = openSearch;
  bindDrive();
  $$('[data-tab]').forEach((b) => b.onclick = () => { state.tab = b.dataset.tab; if (state.tab === 'chat') state.chatAtBottom = true; render(); });
  if (state.tab === 'chat') bindChat();
  $$('[data-person]').forEach((b) => b.onclick = () => { state.tab = 'board'; state.boardFilter = b.dataset.person; render(); });
  $('#backProj').onclick = () => { state.view = 'projects'; render(); };
  $('#switchUser').onclick = switchUser;
  $('#openProfile').onclick = openProfileModal;
  const nt = $('#newTask'); if (nt) nt.onclick = () => openTaskModal();
  const se = $('#search');
  if (se) se.oninput = (e) => { state.search = e.target.value; const pos = e.target.selectionStart; render(); const n = $('#search'); n.focus(); n.setSelectionRange(pos, pos); };

  $$('[data-task]').forEach((el) => el.onclick = (e) => { if (e.target.closest('[data-toggle]')) return; openTaskModal(state.data.tasks.find((t) => t.id === el.dataset.task)); });
  $$('[data-toggle]').forEach((el) => el.onclick = (e) => {
    e.stopPropagation(); const t = state.data.tasks.find((x) => x.id === el.dataset.toggle);
    t.status = t.status === 'done' ? 'todo' : 'done'; t.doneAt = t.status === 'done' ? now() : null; markSeen(t); touch(t);
    if (t.status === 'done') toast(`Erledigt: ${t.title}`); persist(); render();
  });
  $$('[data-new-for]').forEach((b) => b.onclick = () => openTaskModal(null, { assignee: b.dataset.newFor }));
  $$('[data-new-status]').forEach((b) => b.onclick = () => openTaskModal(null, { status: b.dataset.newStatus, assignee: state.boardFilter !== 'all' ? state.boardFilter : state.me }));
  $$('[data-filter]').forEach((b) => b.onclick = () => { state.boardFilter = b.dataset.filter; render(); });

  // Drag & Drop (Board)
  $$('.task[draggable]').forEach((el) => {
    el.ondragstart = (e) => { e.dataTransfer.setData('text/plain', el.dataset.task); el.classList.add('dragging'); };
    el.ondragend = () => el.classList.remove('dragging');
  });
  $$('[data-col]').forEach((col) => {
    col.ondragover = (e) => { e.preventDefault(); col.classList.add('drag-over'); };
    col.ondragleave = (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove('drag-over'); };
    col.ondrop = (e) => {
      e.preventDefault(); col.classList.remove('drag-over');
      const t = state.data.tasks.find((x) => x.id === e.dataTransfer.getData('text/plain'));
      if (t && t.status !== col.dataset.col) { t.status = col.dataset.col; t.doneAt = t.status === 'done' ? now() : null; markSeen(t); touch(t); persist(); render(); }
    };
  });

  // Kalender
  const cm = (d) => { state.calMonth = new Date(state.calMonth.getFullYear(), state.calMonth.getMonth() + d, 1); render(); };
  if ($('#calPrev')) { $('#calPrev').onclick = () => cm(-1); $('#calNext').onclick = () => cm(1); $('#calToday').onclick = () => { state.calMonth = null; render(); }; }
  $$('[data-day]').forEach((el) => el.ondblclick = (e) => { if (e.target.closest('[data-event],[data-task]')) return; openDayChoice(el.dataset.day); });
  if ($('#ovEvt')) $('#ovEvt').onclick = () => openEventModal(null, { date: todayStr() });
  if ($('#calEvt')) $('#calEvt').onclick = () => openEventModal(null, { date: todayStr() });
  $$('[data-event]').forEach((el) => el.onclick = (e) => { e.stopPropagation(); openEventModal(state.data.events.find((x) => x.id === el.dataset.event)); });
  // Handy: Tipp auf einen Tag zeigt dessen Aufgaben
  if (matchMedia('(max-width: 820px)').matches) $$('[data-day]').forEach((el) => el.onclick = (e) => {
    e.stopPropagation();
    const ds = el.dataset.day, list = sortTasks(tasksOf(state.projectId).filter((t) => t.due === ds));
    const ees = sortEvents(eventsOf(state.projectId).filter((x) => x.date === ds));
    modal(`<h2>${fmtDate(ds)}<button class="icon-btn" data-close>${ic('x')}</button></h2>
      ${ees.length ? `<div class="evt-list" style="margin-top:16px">${ees.map(evtRow).join('')}</div>` : ''}
      <div class="task-list" style="margin-top:16px">${list.length ? list.map((t) => taskCard(t)).join('') : '<div class="empty">Keine Aufgaben an diesem Tag.</div>'}</div>
      <div class="actions" style="margin-top:16px"><span class="spacer"></span><button class="btn" id="dayEvt">${ic('cal')} Ereignis</button><button class="btn primary" id="dayNew">${ic('plus')} Aufgabe</button></div>`,
    (root, close) => {
      $('#dayNew', root).onclick = () => { close(); openTaskModal(null, { due: ds }); };
      $('#dayEvt', root).onclick = () => { close(); openEventModal(null, { date: ds }); };
      $$('[data-event]', root).forEach((c) => c.onclick = () => { close(); openEventModal(state.data.events.find((x) => x.id === c.dataset.event)); });
      $$('[data-task]', root).forEach((c) => c.onclick = () => { close(); openTaskModal(state.data.tasks.find((t) => t.id === c.dataset.task)); });
    });
  });

  // Einstellungen
  if (state.tab === 'settings') {
    let color = p.color;
    $$('[data-color]').forEach((s) => s.onclick = () => { color = s.dataset.color; $$('[data-color]').forEach((x) => x.classList.toggle('on', x === s)); document.documentElement.style.setProperty('--proj', color); });
    $('#saveProj').onclick = () => { const p = proj(); if (!p) return; p.name = $('#pName').value.trim() || p.name; p.description = $('#pDesc').value.trim(); p.color = color; touch(p); persist(); toast('Projekt gespeichert'); render(); };
    $('#pickLogo').onclick = async () => {
      const r = await api.chooseImage();
      if (!api.isDesktop && !api.isWeb) return toast('Logo-Upload nur in der Desktop-App', 'alert');
      if (r?.error) return toast(r.error, 'alert'); if (r?.dataUrl) { const p = proj(); p.logo = r.dataUrl; touch(p); persist(); render(); toast('Logo aktualisiert'); }
    };
    if ($('#clearLogo')) $('#clearLogo').onclick = () => { p.logo = ''; touch(p); persist(); render(); };
    $('#delProj').onclick = () => confirmModal(`Projekt „${esc(p.name)}“ löschen?`, 'Alle Aufgaben in diesem Projekt werden ebenfalls gelöscht – auch bei deinem Teampartner.', () => {
      const t = now(); state.data.deleted[p.id] = t; tasksOf(p.id).forEach((x) => state.data.deleted[x.id] = t);
      state.data.projects = state.data.projects.filter((x) => x.id !== p.id); state.data.tasks = state.data.tasks.filter((x) => x.projectId !== p.id);
      state.view = 'projects'; persist(); render();
    });
    bindAppSettings();
  }

  bindSeenOnHover();
}
// Neue Aufgabe gilt als gesehen, sobald man kurz mit der Maus drüberfährt (oder sie öffnet).
// Nur die betroffenen Karten werden angepasst – kein Neuzeichnen, damit z. B. Drag & Drop nicht abbricht.
function bindSeenOnHover() {
  $$('.is-new[data-task]').forEach((el) => {
    let timer = null;
    el.addEventListener('mouseenter', () => { timer = setTimeout(() => seeTask(el.dataset.task), 350); });
    el.addEventListener('mouseleave', () => clearTimeout(timer));
  });
}
function seeTask(id) {
  const t = taskById(id);
  if (!t || !isNewForMe(t)) return;
  markSeen(t); persist();
  $$(`[data-task="${CSS.escape(id)}"]`).forEach((c) => { c.classList.add('seen-now'); c.classList.remove('is-new'); c.querySelector('.new-dot')?.remove(); c.querySelector('.new-tag')?.remove(); });
  const n = tasksOf(state.projectId).filter(isNewForMe).length, tab = $('[data-tab="overview"]');
  if (tab) { $$('.count', tab).forEach((x) => x.remove()); if (n) tab.insertAdjacentHTML('beforeend', `<span class="count hot">${n} neu</span>`); }
}
function markSeen(t) {
  if (!t || !state.me) return;
  if (!Array.isArray(state.data.seen)) state.data.seen = [];
  let row = mySeen();
  if (!row) { const m = member(state.me); row = { id: 'seen-' + String(m?.id || state.me).replace(/[^\w-]/g, '').slice(0, 60), user: state.me, tasks: {} }; state.data.seen.push(row); }
  // nur Einträge zu Aufgaben behalten, die es noch gibt (hält den Eintrag klein)
  const alive = new Set(state.data.tasks.map((x) => x.id)), tasks = {};
  for (const [id, ts] of Object.entries(row.tasks || {})) if (alive.has(id)) tasks[id] = ts;
  tasks[t.id] = now();
  row.tasks = tasks; touch(row);
}

// =====================================================================
// ---------- Chat ----------
// Zwei Kanäle: das aktuelle Projekt und „Ganzes Team“. Nachrichten können Aufgaben anhängen;
// ein Klick darauf öffnet die Aufgabe. Neue Nachrichten kommen live (ohne dass dein Entwurf verloren geht).
// =====================================================================
function dayLabel(ts) {
  const d = new Date(ts), t = new Date(); t.setHours(0, 0, 0, 0);
  const n = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - t) / 864e5);
  return n === 0 ? 'Heute' : n === -1 ? 'Gestern' : d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
}
function taskRef(id, opts = {}) {
  const t = taskById(id);
  if (!t) return `<div class="tref gone">${ic('alert')}<span>Aufgabe wurde gelöscht</span></div>`;
  const pr = progOf(t), other = t.projectId !== state.projectId ? state.data.projects.find((x) => x.id === t.projectId) : null;
  return `<button type="button" class="tref" data-open-task="${t.id}" style="--sc:${STATUS_COLOR[t.status]}">
    <span class="tref-dot"></span>
    <span class="tref-main"><b>${esc(t.title)}</b>
      <span class="tref-sub">${STATUS[t.status]} · Stand ${pr} % · ${esc(t.assignee)}${other ? ` · ${esc(other.name)}` : ''}</span>
      <span class="tref-bar"><i style="width:${pr}%"></i></span></span>
    ${opts.remove ? `<span class="icon-btn sm" data-unattach="${t.id}" title="Entfernen">${ic('x')}</span>` : ic('arrow', 'icon tref-go')}
  </button>`;
}
// Bilder/Videos/Dateien einer Nachricht. Die Adressen holt hydrateMedia() nachträglich (private, zeitlich begrenzte Links).
function msgMediaHtml(m) {
  const fs = (m.files || []).filter((f) => f && f.path);
  if (!fs.length) return '';
  const media = fs.filter((f) => isImg(f) || isVid(f)), other = fs.filter((f) => !isImg(f) && !isVid(f));
  return `${media.length ? `<div class="msg-media n${Math.min(media.length, 4)}">${media.map((f) => isImg(f)
      ? `<button type="button" class="mm-img" data-lightbox="${esc(m.id)}:${esc(f.id)}" title="${esc(f.name)}"><img alt="${esc(f.name)}" data-media="${esc(f.path)}"></button>`
      : `<div class="mm-vid"><video controls playsinline preload="metadata" data-media="${esc(f.path)}" data-name="${esc(f.name)}" data-frag="#t=0.1"></video></div>`).join('')}</div>` : ''}
    ${other.map((f) => `<button type="button" class="mm-file" data-dlmsgfile="${esc(m.id)}:${esc(f.id)}">${ic('file')}<span><b>${esc(f.name)}</b><small>${fmtSize(f.size || 0)}</small></span>${ic('download')}</button>`).join('')}`;
}
function chatBlocks(ch) {
  const list = msgsOf(ch), out = [];
  let prev = null, prevDay = '';
  for (const m of list) {
    const day = new Date(m.createdAt).toDateString();
    if (day !== prevDay) { out.push({ key: 'day:' + day, html: `<div class="day-sep" data-key="day:${esc(day)}"><span>${dayLabel(m.createdAt)}</span></div>` }); prev = null; prevDay = day; }
    const mine = m.author === state.me, cont = prev && prev.author === m.author && m.createdAt - prev.createdAt < 5 * 60 * 1000;
    out.push({ key: 'msg:' + m.id, html: `<div class="msg ${mine ? 'mine' : ''} ${cont ? 'cont' : ''} ${!mine && mentionsMe(m.text) ? 'ping' : ''}" data-msg="${m.id}" data-key="msg:${esc(m.id)}">
      ${mine ? '' : cont ? '<span class="av-sp"></span>' : av(m.author)}
      <div class="msg-col">
        ${cont ? '' : `<div class="msg-meta"><b>${esc(mine ? 'Du' : m.author)}</b><span>${fmtTime(m.createdAt)}</span></div>`}
        <div class="bubble" title="${esc(new Date(m.createdAt).toLocaleString('de-DE'))}">
          ${msgMediaHtml(m)}
          ${m.text ? `<div class="msg-text">${fmtMsg(m.text)}</div>` : ''}
          ${(m.taskIds || []).length ? `<div class="msg-refs">${m.taskIds.map((id) => taskRef(id)).join('')}</div>` : ''}
        </div>
      </div>
      ${mine ? `<button class="icon-btn sm msg-del" data-delmsg="${m.id}" title="Nachricht löschen">${ic('trash')}</button>` : ''}
    </div>` });
    prev = m;
  }
  return out;
}
const CHAT_EMPTY = () => `<div class="chat-empty">${ic('chat')}<b>Noch keine Nachrichten</b><span>Schreib die erste – z. B. eine Frage oder ein Problem. Mit ${ic('clip')} hängst du eine Aufgabe an, mit ${ic('image')} Bilder, Videos oder Dateien.</span></div>`;
function chatListHtml(ch) { const b = chatBlocks(ch); return b.length ? b.map((x) => x.html).join('') : CHAT_EMPTY(); }
// Liste aktualisieren, ohne unveränderte Nachrichten neu zu bauen (laufende Videos / geladene Bilder bleiben)
function patchChatList(el, ch) {
  const blocks = chatBlocks(ch);
  if (!blocks.length) { el.innerHTML = CHAT_EMPTY(); return; }
  if (el.querySelector('.chat-empty')) el.innerHTML = '';
  const old = new Map([...el.children].filter((c) => c.dataset.key).map((c) => [c.dataset.key, c]));
  const tpl = document.createElement('template');
  const frag = document.createDocumentFragment();
  for (const b of blocks) {
    const ex = old.get(b.key);
    if (ex && ex.__html === b.html) { frag.appendChild(ex); continue; }
    tpl.innerHTML = b.html.trim(); const node = tpl.content.firstElementChild; node.__html = b.html; frag.appendChild(node);
  }
  el.replaceChildren(frag);
}
// Private Medien-Links (1 Std. gültig) zwischenspeichern
const mediaCache = new Map();
async function mediaUrl(path) {
  const c = mediaCache.get(path);
  if (c && c.exp > now()) return c.url;
  const url = await api.fileUrl(path, undefined, 3600);
  mediaCache.set(path, { url, exp: now() + 50 * 60 * 1000 });
  return url;
}
function hydrateMedia(scope) {
  if (!api.fileUrl) return;
  $$('[data-media]', scope).forEach(async (el) => {
    if (el.dataset.loaded) return; el.dataset.loaded = '1';
    try {
      const url = await mediaUrl(el.dataset.media);
      if (el.tagName === 'VIDEO') {
        // Manche Formate (z. B. iPhone-HEVC in Chrome) kann der Browser nicht abspielen -> Download anbieten
        el.onerror = () => { const w = el.closest('.mm-vid'); if (!w || w.querySelector('.mm-nocodec')) return; w.classList.add('nocodec');
          w.insertAdjacentHTML('beforeend', `<button type="button" class="mm-nocodec">${ic('download')} Video herunterladen – dein Browser kann es hier nicht abspielen</button>`);
          w.querySelector('.mm-nocodec').onclick = () => downloadFile({ path: el.dataset.media, name: el.dataset.name || 'video' }); };
        el.src = /^https?:/.test(url) ? url + (el.dataset.frag || '') : url;   // #t=0.1 zeigt auf dem iPhone das erste Bild als Vorschau
      } else el.src = url;
      if (el.tagName === 'IMG') el.onload = () => { if (state.chatAtBottom) scrollChat(true); };
    } catch { el.dataset.loaded = ''; el.closest('.mm-img, .mm-vid')?.classList.add('broken'); }
  });
}
function findMsgFile(key) { const [mid, fid] = key.split(':'); const m = (state.data.messages || []).find((x) => x.id === mid) || (state.data.ideas || []).find((x) => x.id === mid); return m ? { m, f: (m.files || []).find((x) => x.id === fid) } : {}; }
function openLightbox(key, onBack) {
  const { m, f } = findMsgFile(key); if (!f) return;
  const imgs = (m.files || []).filter(isImg); let i = Math.max(0, imgs.findIndex((x) => x.id === f.id));
  modal(`<div class="lb-head"><b id="lbName"></b><span class="spacer"></span><button class="icon-btn" id="lbDl" title="Herunterladen">${ic('download')}</button><button class="icon-btn" data-close>${ic('x')}</button></div>
    <div class="lb-body">${imgs.length > 1 ? `<button class="icon-btn lb-nav" id="lbPrev">${ic('left')}</button>` : ''}<img id="lbImg" alt="">${imgs.length > 1 ? `<button class="icon-btn lb-nav r" id="lbNext">${ic('left')}</button>` : ''}</div>`,
  (root) => {
    const show = async () => { const x = imgs[i]; $('#lbName', root).textContent = `${x.name} · ${fmtSize(x.size || 0)}`; try { $('#lbImg', root).src = await mediaUrl(x.path); } catch { toast('Bild konnte nicht geladen werden', 'alert'); } };
    $('#lbDl', root).onclick = () => downloadFile(imgs[i]);
    if ($('#lbPrev', root)) { $('#lbPrev', root).onclick = () => { i = (i - 1 + imgs.length) % imgs.length; show(); }; $('#lbNext', root).onclick = () => { i = (i + 1) % imgs.length; show(); }; }
    $('.lb-body', root).onclick = (e) => { if (e.target.classList.contains('lb-body')) root.querySelector('[data-close]').click(); };
    show();
  }, { cls: 'lightbox', onClose: () => onBack?.() });
}
async function downloadFile(f) {
  const w = window.open('', '_blank');   // sofort öffnen, sonst blockt der Browser das Fenster
  try { const url = await api.fileUrl(f.path, f.name); if (w) { w.opener = null; w.location.href = url; } else location.href = url; }
  catch (e) { if (w) w.close(); toast('Datei konnte nicht geladen werden: ' + e.message, 'alert'); }
}
// ---- Dateien zum Senden vorbereiten (werden sofort hochgeladen, die Nachricht geht erst raus, wenn alles da ist)
function fileChips(ch) {
  return (state.chatFiles[ch] || []).map((f) => `<div class="fchip ${f.status}" data-fchip="${f.tmp}">
    <span class="fchip-ic">${f.preview ? `<img src="${f.preview}" alt="">` : ic(isVid(f) ? 'play' : 'file')}</span>
    <span class="fchip-main"><b>${esc(f.name)}</b><small>${f.status === 'up' ? 'wird hochgeladen …' : f.status === 'err' ? 'Fehler – nochmal versuchen' : fmtSize(f.size)}</small></span>
    ${f.status === 'up' ? '<span class="spin"></span>' : `<button type="button" class="icon-btn sm" data-unfile="${f.tmp}" title="Entfernen">${ic('x')}</button>`}</div>`).join('');
}
function drawAttRow(ch) {
  const row = $('#attRow'); if (!row) return;
  row.innerHTML = fileChips(ch) + attChips(ch); bindChatRefs(row);
  $$('[data-unfile]', row).forEach((b) => b.onclick = () => {
    const list = state.chatFiles[ch] || [], f = list.find((x) => x.tmp === b.dataset.unfile);
    state.chatFiles[ch] = list.filter((x) => x !== f);
    if (f?.path) api.removeFiles?.([f.path]).catch(() => {});
    if (f?.preview) URL.revokeObjectURL(f.preview);
    drawAttRow(ch);
  });
  const send = $('#chatSend'); if (send) send.classList.toggle('waiting', (state.chatFiles[ch] || []).some((f) => f.status === 'up'));
}
function addChatFiles(ch, fileList) {
  if (!api.uploadFile) return toast('Bilder & Dateien gehen in der Web-Version (glitchworks.de/dashboard)', 'alert');
  const list = state.chatFiles[ch] = state.chatFiles[ch] || [];
  for (const file of [...fileList]) {
    if (list.length >= MAX_FILES) { toast(`Höchstens ${MAX_FILES} Dateien pro Nachricht`, 'alert'); break; }
    if (!file.size) { toast(`„${file.name}“ ist leer`, 'alert'); continue; }
    if (file.size > FILE_MAX) { toast(`„${file.name}“ ist größer als 50 MB`, 'alert'); continue; }
    const f = { tmp: uid(), name: file.name || 'datei', size: file.size, type: file.type || '', status: 'up', preview: isImg(file) ? URL.createObjectURL(file) : '' };
    list.push(f);
    api.uploadFile(file, 'chat-' + ch).then(({ id, path }) => { f.id = id; f.path = path; f.status = 'ok'; })
      .catch((e) => { f.status = 'err'; toast(e.message || 'Hochladen fehlgeschlagen', 'alert'); })
      .finally(() => { if (chatChannelOf() === ch) drawAttRow(ch); });
  }
  drawAttRow(ch);
}
const attChips = (ch) => (state.chatAttach[ch] || []).filter(taskById).map((id) => taskRef(id, { remove: true })).join('');
function viewChat() {
  const p = proj(), ch = chatChannelOf();
  return `<div class="glass chat">
    <div class="chat-head"><div class="seg chat-ch">
      <button class="${ch !== 'general' ? 'on' : ''}" data-chan="project">${ic('chat')}<span>${esc(p.name)}</span>${ch !== 'general' ? '' : badge(unreadIn(p.id))}</button>
      <button class="${ch === 'general' ? 'on' : ''}" data-chan="general">${ic('user')}<span>Ganzes Team</span>${ch === 'general' ? '' : badge(unreadIn('general'))}</button>
    </div></div>
    <div class="chat-list" id="chatList">${chatListHtml(ch)}</div>
    <div class="composer">
      <div class="att-row" id="attRow">${fileChips(ch)}${attChips(ch)}</div>
      <div class="comp-row">
        <button class="icon-btn" id="attTask" title="Aufgabe anhängen">${ic('clip')}</button>
        <button class="icon-btn" id="attMedia" title="Bild, Video oder Datei senden">${ic('image')}</button>
        <input type="file" id="mediaInput" multiple hidden>
        <textarea class="input" id="chatInput" rows="1" maxlength="${MSG_MAX}" placeholder="Nachricht schreiben …">${esc(state.chatDraft[ch] || '')}</textarea>
        <button class="btn primary" id="chatSend" title="Senden">${ic('send')}<span>Senden</span></button>
      </div>
      <div class="comp-hint">Enter = senden · Shift+Enter = neue Zeile · @Name erwähnt jemanden · Bilder auch per Einfügen (Strg+V) oder Hineinziehen</div>
    </div></div>`;
}
function bindChatRefs(scope) {
  $$('[data-open-task]', scope).forEach((b) => b.onclick = (e) => {
    if (e.target.closest('[data-unattach]')) { e.stopPropagation(); const ch = chatChannelOf(); state.chatAttach[ch] = (state.chatAttach[ch] || []).filter((x) => x !== e.target.closest('[data-unattach]').dataset.unattach); drawAttRow(ch); return; }
    openTaskById(b.dataset.openTask);
  });
  $$('[data-delmsg]', scope).forEach((b) => b.onclick = () => confirmModal('Nachricht löschen?', 'Sie verschwindet für alle im Team – samt Bildern, Videos und Dateien darin.', () => {
    const id = b.dataset.delmsg, m = state.data.messages.find((x) => x.id === id);
    state.data.deleted[id] = now(); state.data.messages = state.data.messages.filter((x) => x.id !== id); persist(); refreshChat();
    const paths = (m?.files || []).map((f) => f.path).filter(Boolean); if (paths.length) api.removeFiles?.(paths).catch(() => {});
  }));
  $$('[data-lightbox]', scope).forEach((b) => b.onclick = () => {
    const { m } = findMsgFile(b.dataset.lightbox);
    if (m && ideaById(m.id) && $('.idea-modal')) {   // aus einer Idee heraus: danach zurück in die Idee, Entwurf bleibt
      const keep = { t: $('#imTitle')?.value, d: $('#imDesc')?.value, n: $('#imNote')?.value };
      $('#modalRoot').__dirty = null;
      return openLightbox(b.dataset.lightbox, () => setTimeout(() => { openIdea(m.id); if ($('#imTitle') && keep.t != null) { $('#imTitle').value = keep.t; $('#imDesc').value = keep.d; if ($('#imNote')) $('#imNote').value = keep.n || ''; } }, 0));
    }
    openLightbox(b.dataset.lightbox);
  });
  $$('[data-dlmsgfile]', scope).forEach((b) => b.onclick = () => { const { f } = findMsgFile(b.dataset.dlmsgfile); if (f) downloadFile(f); });
  hydrateMedia(scope);
}
function scrollChat(force) { const el = $('#chatList'); if (el && (force || state.chatAtBottom)) el.scrollTop = el.scrollHeight; }
function bindChat() {
  const ch = chatChannelOf(), inp = $('#chatInput'), list = $('#chatList');
  markRead(ch);
  $$('[data-chan]').forEach((b) => b.onclick = () => { state.chatChannel = b.dataset.chan; state.chatAtBottom = true; render(); });
  const byKey = new Map(chatBlocks(ch).map((b) => [b.key, b.html]));
  [...list.children].forEach((c) => { if (c.dataset.key) c.__html = byKey.get(c.dataset.key); });
  bindChatRefs(list);
  list.onscroll = () => { state.chatAtBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 60; };
  const grow = () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 160) + 'px'; };
  inp.oninput = () => { state.chatDraft[ch] = inp.value; grow(); };
  const touchDev = matchMedia('(hover: none)').matches;
  inp.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !touchDev && !e.isComposing) { e.preventDefault(); sendMsg(); } };
  $('#chatSend').onclick = () => { sendMsg(); if (!touchDev) inp.focus(); };
  $('#attTask').onclick = () => openTaskPicker(ch, (ids) => { state.chatAttach[ch] = ids; drawAttRow(ch); inp.focus(); });
  const mi = $('#mediaInput');
  $('#attMedia').onclick = () => mi.click();
  mi.onchange = () => { addChatFiles(ch, mi.files); mi.value = ''; };
  inp.onpaste = (e) => { const fs = [...(e.clipboardData?.files || [])]; if (fs.length) { e.preventDefault(); addChatFiles(ch, fs); } };
  const box = $('.chat');
  box.ondragover = (e) => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); box.classList.add('drop-over'); } };
  box.ondragleave = (e) => { if (!box.contains(e.relatedTarget)) box.classList.remove('drop-over'); };
  box.ondrop = (e) => { if (!e.dataTransfer?.files?.length) return; e.preventDefault(); box.classList.remove('drop-over'); addChatFiles(ch, e.dataTransfer.files); };
  drawAttRow(ch);
  grow();
  requestAnimationFrame(() => scrollChat(true));
  if (state.focusChat) { state.focusChat = false; setTimeout(() => inp.focus(), 60); }
}
function sendMsg() {
  const ch = chatChannelOf(), inp = $('#chatInput');
  const text = inp.value.trim().slice(0, MSG_MAX);
  const taskIds = (state.chatAttach[ch] || []).filter(taskById).slice(0, MAX_ATTACH);
  const pend = state.chatFiles[ch] || [];
  if (pend.some((f) => f.status === 'up')) return toast('Einen Moment – die Dateien werden noch hochgeladen', 'clock');
  const files = pend.filter((f) => f.status === 'ok').map((f) => ({ id: f.id, name: f.name.slice(0, 200), size: f.size, type: f.type, path: f.path }));
  if (!text && !taskIds.length && !files.length) return;
  const m = { id: uid(), channel: ch, author: state.me, text, taskIds, files, createdAt: now() };
  touch(m); state.data.messages.push(m);
  pend.forEach((f) => { if (f.preview) URL.revokeObjectURL(f.preview); });
  state.chatDraft[ch] = ''; state.chatAttach[ch] = []; state.chatFiles[ch] = [];
  inp.value = ''; inp.style.height = 'auto'; drawAttRow(ch);
  markRead(ch); state.chatAtBottom = true; persist(); refreshChat();
  // Erlaubnis für Desktop-Benachrichtigungen einmalig beim ersten Senden erfragen (braucht einen Klick)
  try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch {}
}
// Nur die Nachrichtenliste neu zeichnen – Eingabefeld und Entwurf bleiben unangetastet
function refreshChat() {
  const el = $('#chatList');
  if (!el || state.view !== 'workspace' || state.tab !== 'chat' || !proj()) return;
  const ch = chatChannelOf();
  patchChatList(el, ch); bindChatRefs(el);
  if (document.visibilityState === 'visible') markRead(ch);
  scrollChat();
  const other = ch === 'general' ? state.projectId : 'general', b = $(`[data-chan="${ch === 'general' ? 'project' : 'general'}"]`);
  if (b) { $$('.count', b).forEach((x) => x.remove()); b.insertAdjacentHTML('beforeend', badge(unreadIn(other))); }
  const tab = $('[data-tab="chat"]');
  if (tab) { $$('.count', tab).forEach((x) => x.remove()); tab.insertAdjacentHTML('beforeend', badge(unreadIn(other))); }
}
// ---------- Geteilter OneDrive-Ordner (Link für alle im Team) ----------
const ONEDRIVE_HOSTS = /(^|\.)(sharepoint\.com|onedrive\.live\.com|onedrive\.com|1drv\.ms)$/i;
function cleanDriveLink(v) {
  try { const u = new URL(String(v || '').trim()); return u.protocol === 'https:' && ONEDRIVE_HOSTS.test(u.hostname) ? u.href : ''; } catch { return ''; }
}
const driveLink = () => cleanDriveLink((state.data.config || []).find((x) => x.id === 'links')?.onedrive);
const driveBtn = (cls = 'btn') => driveLink()
  ? `<a class="${cls}" href="${esc(driveLink())}" target="_blank" rel="noopener noreferrer" title="Geteilten OneDrive-Ordner öffnen">${ic('folder')} OneDrive-Ordner</a>`
  : `<button type="button" class="${cls}" data-drive-setup title="OneDrive-Link einrichten">${ic('folder')} OneDrive verknüpfen</button>`;
function openDriveSetup() {
  const cur = driveLink();
  modal(`<h2>${ic('folder')} OneDrive-Ordner verknüpfen<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <div class="form">
      <p class="hint">Füge den Freigabe-Link des Ordners ein, den du mit dem Team geteilt hast. Danach haben alle im Portal einen Knopf „OneDrive-Ordner“.</p>
      <ol class="steps-mini"><li>OneDrive im Browser öffnen (onedrive.live.com)</li><li>Rechtsklick auf den Ordner → <b>Teilen</b> → <b>Link kopieren</b></li><li>Hier einfügen und speichern</li></ol>
      <div class="field"><label>Freigabe-Link</label><input class="input" id="driveUrl" placeholder="https://1drv.ms/f/… oder https://…sharepoint.com/…" value="${esc(cur)}"></div>
      <p class="hint">Öffnen können ihn nur Leute, für die der Ordner in OneDrive freigegeben ist.</p>
      <div class="actions">${cur ? `<button class="btn danger" id="driveDel">${ic('trash')} Entfernen</button>` : ''}<span class="spacer"></span><button class="btn" data-cancel>Abbrechen</button><button class="btn primary" id="driveSave">${ic('check')} Speichern</button></div>
    </div>`, (root, close) => {
    const inp = $('#driveUrl', root); setTimeout(() => inp.focus(), 50);
    const put = (url) => {
      if (!Array.isArray(state.data.config)) state.data.config = [];
      let row = state.data.config.find((x) => x.id === 'links');
      if (!row) { row = { id: 'links' }; state.data.config.push(row); }
      row.onedrive = url; touch(row); persist(); close(); render();
    };
    $('#driveSave', root).onclick = () => {
      const url = cleanDriveLink(inp.value);
      if (!url) { inp.style.borderColor = 'var(--bad)'; return toast('Bitte einen OneDrive- oder SharePoint-Link einfügen (beginnt mit https://)', 'alert'); }
      put(url); toast('OneDrive-Ordner verknüpft', 'folder');
    };
    inp.onkeydown = (e) => { if (e.key === 'Enter') $('#driveSave', root).click(); };
    if ($('#driveDel', root)) $('#driveDel', root).onclick = () => { put(''); toast('Link entfernt'); };
  });
}
const bindDrive = () => $$('[data-drive-setup]').forEach((b) => b.onclick = openDriveSetup);

// Pfad oben links: Glitchworks (Webseite) / NAL (alle Projekte) / Projekt / Bereich – alles anklickbar
const TAB_NAMES = { overview: 'Übersicht', board: 'Board', calendar: 'Kalender', chat: 'Chat', settings: 'Einstellungen' };
function drawCrumbs() {
  const el = $('.tb-left'); if (!el) return;
  const p = state.view === 'workspace' ? proj() : null;
  const parts = [
    `<a class="cr cr-home" href="/" title="Zur Glitchworks-Webseite"><img src="/logo-glitchworks-icon.svg" alt=""><span>Glitchworks</span></a>`,
    state.me ? `<button type="button" class="cr cr-nal ${state.view === 'projects' ? 'cur' : ''}" data-crumb="projects" title="Alle Projekte"><img src="logo-nal.svg" alt=""><span>NAL</span></button>` : `<span class="cr cur"><img src="logo-nal.svg" alt=""><span>NAL</span></span>`,
  ];
  if (p) parts.push(`<button type="button" class="cr ${state.tab === 'overview' ? 'cur' : ''}" data-crumb="project" title="Projekt-Übersicht">${esc(p.name)}</button>`);
  if (p && state.tab !== 'overview') parts.push(`<span class="cr cur">${TAB_NAMES[state.tab] || ''}</span>`);
  if (state.view === 'vault') parts.push(`<span class="cr cur">Passwort-Tresor</span>`);
  if (state.view === 'appsettings') parts.push(`<span class="cr cur">Einstellungen</span>`);
  if (state.view === 'ppp') parts.push(`<span class="cr cur">PPP</span>`);
  el.innerHTML = `<nav class="crumbs" aria-label="Pfad">${parts.join('<span class="cr-sep">/</span>')}</nav>`;
  $$('[data-crumb]', el).forEach((b) => b.onclick = () => {
    if (b.dataset.crumb === 'projects') { state.view = 'projects'; state.search = ''; }
    else { state.view = 'workspace'; state.tab = 'overview'; }
    render();
  });
}

function openTaskById(id) {
  const t = taskById(id);
  if (!t) return toast('Diese Aufgabe gibt es nicht mehr', 'alert');
  if (t.projectId !== state.projectId) { state.projectId = t.projectId; if (state.tab === 'chat' && state.chatChannel !== 'general') state.tab = 'board'; }
  state.view = 'workspace'; render();
  openTaskModal(t);
}
// Aufgaben zum Anhängen auswählen (bis zu 5)
function openTaskPicker(ch, onDone) {
  const sel = new Set(state.chatAttach[ch] || []);
  const pool = ch === 'general' ? state.data.tasks : tasksOf(state.projectId);
  const pname = (t) => state.data.projects.find((p) => p.id === t.projectId)?.name || '';
  const rows = (q) => {
    const ql = q.trim().toLowerCase();
    const list = sortTasks(pool.filter((t) => !ql || [t.title, t.description, t.assignee, t.category, pname(t)].join(' ').toLowerCase().includes(ql))).slice(0, 80);
    return list.length ? list.map((t) => `<button type="button" class="pick-row ${sel.has(t.id) ? 'on' : ''}" data-pick="${t.id}" style="--sc:${STATUS_COLOR[t.status]}">
      <span class="pick-box">${ic('check')}</span><span class="tref-dot"></span>
      <span class="pick-main"><b>${esc(t.title)}</b><span>${STATUS[t.status]} · ${esc(t.assignee)} · Stand ${progOf(t)} %${ch === 'general' ? ' · ' + esc(pname(t)) : ''}</span></span></button>`).join('')
      : '<div class="empty" style="padding:24px">Keine passende Aufgabe gefunden.</div>';
  };
  modal(`<h2>${ic('clip')} Aufgabe anhängen<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <div class="search" style="margin:16px 0 12px;width:100%">${ic('search')}<input class="input" id="pickQ" placeholder="Aufgabe suchen …"></div>
    <div class="pick-list" id="pickList">${rows('')}</div>
    <div class="actions" style="margin-top:14px"><span class="hint" id="pickInfo"></span><span class="spacer"></span><button class="btn" data-cancel>Abbrechen</button><button class="btn primary" id="pickOk">${ic('check')} Anhängen</button></div>`,
  (root, close) => {
    const info = () => { $('#pickInfo', root).textContent = sel.size ? `${sel.size} ausgewählt` : `bis zu ${MAX_ATTACH} Aufgaben`; };
    const bind = () => $$('[data-pick]', root).forEach((b) => b.onclick = () => {
      const id = b.dataset.pick;
      if (sel.has(id)) sel.delete(id); else { if (sel.size >= MAX_ATTACH) return toast(`Höchstens ${MAX_ATTACH} Aufgaben pro Nachricht`, 'alert'); sel.add(id); }
      b.classList.toggle('on', sel.has(id)); info();
    });
    const q = $('#pickQ', root); setTimeout(() => q.focus(), 50);
    q.oninput = () => { $('#pickList', root).innerHTML = rows(q.value); bind(); };
    $('#pickOk', root).onclick = () => { close(); onDone([...sel]); };
    bind(); info();
  });
}
// Hinweise auf neue Nachrichten / Stand-Updates der anderen
function notifyIncoming(d, beforeMsg, beforeNote) {
  const viewing = (ch) => document.visibilityState === 'visible' && state.view === 'workspace' && state.tab === 'chat' && chatChannelOf() === ch;
  for (const m of d.messages || []) {
    if (beforeMsg.has(m.id) || m.author === state.me || now() - m.createdAt > 10 * 60 * 1000 || viewing(m.channel)) continue;
    const where = m.channel === 'general' ? 'Team-Chat' : state.data.projects.find((p) => p.id === m.channel)?.name || 'Chat';
    const fs = m.files || [];
    const body = m.text ? m.text.slice(0, 120) : fs.length ? (fs.every(isImg) ? (fs.length === 1 ? 'hat ein Bild geschickt' : `hat ${fs.length} Bilder geschickt`) : fs.some(isVid) ? 'hat ein Video geschickt' : 'hat eine Datei geschickt')
      : `hat ${(m.taskIds || []).length === 1 ? 'eine Aufgabe' : 'Aufgaben'} angehängt`;
    toast(`${mentionsMe(m.text) ? '🔔 ' : ''}${m.author} (${where}): ${body}`, 'chat');
    try { if (document.visibilityState !== 'visible') new Notification(`NAL – ${m.author}${mentionsMe(m.text) ? ' hat dich erwähnt' : ''}`, { body: `${where}: ${body}` }); } catch {}
  }
  for (const n of d.notes || []) {
    if (beforeNote.has(n.id) || n.author === state.me || now() - n.createdAt > 10 * 60 * 1000) continue;
    const t = d.tasks.find((x) => x.id === n.taskId);
    if (t && (t.assignee === state.me || t.assignee === ALL || t.createdBy === state.me)) toast(`${n.author} – neuer Stand bei „${t.title}“: ${n.progress} %`, 'pulse');
  }
}


// =====================================================================
// ---------- Passwort-Tresor ----------
// Verschlüsselung komplett hier in der App (WebCrypto):
//   Master-Passwort --PBKDF2-SHA256, 600.000 Runden, zufälliges Salt--> AES-256-GCM-Schlüssel
//   Jeder Eintrag wird einzeln mit eigenem Zufalls-IV verschlüsselt (Titel, Benutzer, Passwort, URL, Notizen).
// Auf OneDrive landen nur verschlüsselte Daten (nal-tresor.<PC>.json). Das Master-Passwort
// wird nirgends gespeichert – vergessen = Tresor nicht mehr zu öffnen.
// =====================================================================
const VAULT_ITER = 600000;
const VAULT_CHECK = 'NAL-TRESOR-OK';
const AUTO_LOCK_MS = 5 * 60 * 1000;
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = (buf) => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); };
const unb64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
const rnd = (n) => crypto.getRandomValues(new Uint8Array(n));

const vault = { status: 'unknown', key: null, header: null, records: new Map(), items: [], foreign: 0,
  lastActivity: 0, show: new Set(), search: '', busy: false };

async function deriveKey(password, saltB64, iterations) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(saltB64), iterations },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(key, text) {
  const iv = rnd(12);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text));
  return { iv: b64(iv), ct: b64(ct) };
}
async function open_(key, box) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct));
  return dec.decode(pt);
}

// Alle Tresor-Dateien lesen und zusammenführen (pro Eintrag gewinnt die neuere Änderung)
async function vaultReadAll() {
  const files = (await api.vaultLoad?.()) || [];
  const valid = files.map((f) => f.data).filter((d) => d && d.kind === 'nal-tresor' && d.kdf && d.check);
  if (!valid.length) return null;
  valid.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  const header = { kdf: valid[0].kdf, check: valid[0].check, createdAt: valid[0].createdAt };
  const records = new Map(); let foreign = 0;
  for (const d of valid) {
    if (d.kdf.salt !== header.kdf.salt) { foreign += (d.entries || []).length; continue; } // mit anderem Master-Passwort angelegt
    for (const r of d.entries || []) {
      const cur = records.get(r.id);
      if (!cur || (r.updatedAt || 0) > (cur.updatedAt || 0)) records.set(r.id, r);
    }
  }
  return { header, records, foreign };
}

async function vaultRefresh() {
  const r = await vaultReadAll();
  if (!r) { vault.status = 'empty'; vault.header = null; vault.records = new Map(); return; }
  vault.header = r.header; vault.foreign = r.foreign;
  if (vault.status !== 'open') { vault.status = 'locked'; vault.records = r.records; return; }
  // Offen: neue/geänderte Einträge der anderen übernehmen und entschlüsseln
  for (const [id, rec] of r.records) {
    const cur = vault.records.get(id);
    if (!cur || (rec.updatedAt || 0) > (cur.updatedAt || 0)) vault.records.set(id, rec);
  }
  await vaultDecryptAll();
}

async function vaultDecryptAll() {
  const items = [];
  for (const rec of vault.records.values()) {
    if (rec.deleted || !rec.box) continue;
    try { items.push({ id: rec.id, updatedAt: rec.updatedAt, updatedBy: rec.updatedBy, ...JSON.parse(await open_(vault.key, rec.box)) }); }
    catch { /* Eintrag mit anderem Schlüssel – überspringen */ }
  }
  items.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'de'));
  vault.items = items;
}

async function vaultWrite() {
  const obj = { kind: 'nal-tresor', v: 1, createdAt: vault.header.createdAt, kdf: vault.header.kdf, check: vault.header.check,
    entries: [...vault.records.values()] };
  await api.vaultSave(obj);
}

async function vaultCreate(pw) {
  const salt = b64(rnd(16));
  const key = await deriveKey(pw, salt, VAULT_ITER);
  vault.header = { kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: VAULT_ITER, salt }, check: await seal(key, VAULT_CHECK), createdAt: now() };
  vault.key = key; vault.records = new Map(); vault.items = []; vault.status = 'open'; vault.lastActivity = now();
  await vaultWrite();
}

async function vaultUnlock(pw) {
  await vaultRefresh();
  if (!vault.header) throw new Error('Kein Tresor gefunden');
  const key = await deriveKey(pw, vault.header.kdf.salt, vault.header.kdf.iterations);
  let ok = false;
  try { ok = (await open_(key, vault.header.check)) === VAULT_CHECK; } catch { ok = false; }
  if (!ok) throw new Error('Falsches Master-Passwort');
  vault.key = key; vault.status = 'open'; vault.lastActivity = now();
  await vaultDecryptAll();
}

function vaultLock() {
  vault.key = null; vault.items = []; vault.show.clear(); vault.search = '';
  if (vault.status === 'open') vault.status = 'locked';
}

async function vaultPut(id, fields) {
  const rec = { id: id || 'v-' + uid(), box: await seal(vault.key, JSON.stringify(fields)), updatedAt: now(), updatedBy: state.me };
  vault.records.set(rec.id, rec);
  await vaultDecryptAll(); await vaultWrite();
}
async function vaultDelete(id) {
  vault.records.set(id, { id, deleted: true, updatedAt: now(), updatedBy: state.me });
  await vaultDecryptAll(); await vaultWrite();
}

// Passwort-Generator (echter Zufall, gleichverteilt)
function genPassword(len = 20) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*?-_+=';
  const out = []; const lim = 256 - (256 % chars.length);
  while (out.length < len) for (const b of rnd(len * 2)) { if (b < lim && out.length < len) out.push(chars[b % chars.length]); }
  return out.join('');
}
function pwStrength(pw) {
  let pool = 0; if (/[a-z]/.test(pw)) pool += 26; if (/[A-Z]/.test(pw)) pool += 26; if (/\d/.test(pw)) pool += 10; if (/[^a-zA-Z0-9]/.test(pw)) pool += 30;
  const bits = pw.length * Math.log2(pool || 1);
  return bits < 40 ? ['schwach', 'bad', 25] : bits < 60 ? ['okay', 'warn', 55] : bits < 80 ? ['gut', 'ok', 80] : ['sehr stark', 'ok', 100];
}

// In die Zwischenablage – nach 30 Sekunden automatisch wieder leeren
let clipTimer = null;
async function copySecret(text, what) {
  try { await navigator.clipboard.writeText(text); } catch { return toast('Kopieren nicht möglich', 'alert'); }
  toast(`${what} kopiert – wird in 30 s aus der Zwischenablage gelöscht`, 'check');
  clearTimeout(clipTimer);
  clipTimer = setTimeout(async () => { try { if ((await navigator.clipboard.readText()) === text) await navigator.clipboard.writeText(''); } catch { try { await navigator.clipboard.writeText(''); } catch {} } }, 30000);
}

// Automatisch sperren nach 5 Minuten ohne Aktivität
['mousemove', 'keydown', 'mousedown', 'wheel'].forEach((ev) => document.addEventListener(ev, () => { if (vault.status === 'open') vault.lastActivity = now(); }, { passive: true }));
setInterval(() => {
  if (vault.status === 'open' && now() - vault.lastActivity > AUTO_LOCK_MS) {
    vaultLock(); $('#modalRoot').innerHTML = '';
    if (state.view === 'vault') render();
    toast('Tresor wurde automatisch gesperrt', 'lock');
  }
}, 10000);
api.onVaultChanged?.(async () => { if (vault.status === 'unknown') return; await vaultRefresh(); if (state.view === 'vault') safeRender(); });

const hostOf = (u) => { try { return new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u).host; } catch { return u || ''; } };

function viewVault() {
  const head = `<div class="ps-head"><div>
      <div class="hello"><button class="btn ghost" id="vaultBack" style="padding:6px 10px 6px 6px">${ic('back')} Hauptmenü</button></div>
      <h1>Passwort-<em>Tresor</em></h1></div>
      ${vault.status === 'open' ? `<div class="row-btns"><button class="btn" id="vaultLockBtn">${ic('lock')} Sperren</button><button class="btn primary" id="vaultNew">${ic('plus')} Neuer Eintrag</button></div>` : ''}
    </div>`;
  if (!api.vaultLoad) return `<div class="projects-screen">${head}<div class="glass vault-gate"><div class="vg-ic">${ic('lock')}</div><h2>Update nötig</h2>
    <p class="hint">Für den Tresor braucht NAL einmal eine Neuinstallation. Bitte <b>Installieren.cmd</b> aus dem Ordner <b>NL Portal\\Setup</b> ausführen.</p></div></div>`;
  if (vault.status === 'unknown') return `<div class="projects-screen">${head}<div class="glass vault-gate"><p class="hint">Tresor wird geladen …</p></div></div>`;
  if (vault.status === 'empty') return `<div class="projects-screen">${head}
    <form class="glass vault-gate" id="vaultForm" autocomplete="off">
      <div class="vg-ic">${ic('lock')}</div>
      <h2>Tresor einrichten</h2>
      <p class="hint">Lege ein <b>Master-Passwort</b> fest. Damit öffnet ihr den Tresor – alle im Team nutzen dasselbe. Die Passwörter werden mit AES-256 verschlüsselt im OneDrive-Ordner gespeichert.</p>
      <div class="field"><label>Master-Passwort</label><input class="input" type="password" id="vp1" autocomplete="new-password" placeholder="Mindestens 12 Zeichen"></div>
      <div class="strength" id="vStrength"><i></i><span></span></div>
      <div class="field"><label>Wiederholen</label><input class="input" type="password" id="vp2" autocomplete="new-password"></div>
      <p class="warn-box">${ic('alert')}<span>Das Master-Passwort kann <b>nicht wiederhergestellt</b> werden. Vergesst ihr es, sind die gespeicherten Passwörter verloren. Schreibt es euch sicher auf.</span></p>
      <button class="btn primary" type="submit" id="vaultGo">${ic('lock')} Tresor anlegen</button>
      <p class="hint" id="vErr"></p>
    </form></div>`;
  if (vault.status === 'locked') return `<div class="projects-screen">${head}
    <form class="glass vault-gate" id="vaultForm" autocomplete="off">
      <div class="vg-ic">${ic('lock')}</div>
      <h2>Tresor gesperrt</h2>
      <p class="hint">${vault.records.size ? `${[...vault.records.values()].filter((r) => !r.deleted).length} verschlüsselte Einträge.` : ''} Gib das Master-Passwort ein.</p>
      <div class="field"><input class="input" type="password" id="vp1" autocomplete="current-password" placeholder="Master-Passwort"></div>
      <button class="btn primary" type="submit" id="vaultGo">${ic('key')} Entsperren</button>
      <p class="hint" id="vErr"></p>
    </form></div>`;
  // offen
  const q = vault.search.trim().toLowerCase();
  const list = vault.items.filter((it) => !q || [it.title, it.user, it.url, it.notes, it.cat].join(' ').toLowerCase().includes(q));
  return `<div class="projects-screen">${head}
    <div class="vault-bar"><div class="search">${ic('search')}<input class="input" id="vSearch" placeholder="Tresor durchsuchen …" value="${esc(vault.search)}"></div>
      <span class="hint">${vault.items.length} ${vault.items.length === 1 ? 'Eintrag' : 'Einträge'} · sperrt sich nach 5 Min. Inaktivität automatisch</span></div>
    ${vault.foreign ? `<p class="warn-box">${ic('alert')}<span>${vault.foreign} Einträge wurden mit einem anderen Master-Passwort angelegt und können hier nicht angezeigt werden.</span></p>` : ''}
    <div class="vault-list">${list.length ? list.map((it) => `
      <div class="glass vrow" data-vedit="${it.id}">
        <div class="v-av">${esc((it.title || '?').trim().slice(0, 1).toUpperCase())}</div>
        <div class="v-main"><b>${esc(it.title || 'Ohne Titel')}</b><span>${esc(it.user || '')}${it.url ? ` · ${esc(hostOf(it.url))}` : ''}</span></div>
        <code class="v-pw">${vault.show.has(it.id) ? esc(it.pass || '') : '••••••••••••'}</code>
        <div class="v-act">
          <button class="icon-btn" data-vshow="${it.id}" title="${vault.show.has(it.id) ? 'Verbergen' : 'Anzeigen'}">${ic(vault.show.has(it.id) ? 'eyeoff' : 'eye')}</button>
          <button class="icon-btn" data-vcopyu="${it.id}" title="Benutzername kopieren">${ic('user')}</button>
          <button class="icon-btn" data-vcopyp="${it.id}" title="Passwort kopieren">${ic('copy')}</button>
        </div>
      </div>`).join('') : `<div class="glass vault-gate"><div class="vg-ic">${ic('key')}</div><p class="hint">${q ? 'Nichts gefunden.' : 'Noch keine Passwörter. Lege mit „Neuer Eintrag“ das erste an.'}</p></div>`}</div>
  </div>`;
}

function bindVault() {
  $('#vaultBack').onclick = () => { state.view = 'projects'; render(); };
  if (vault.status === 'unknown' && api.vaultLoad) { vaultRefresh().then(() => { if (state.view === 'vault') render(); }); return; }
  const form = $('#vaultForm');
  if (form) {
    const p1 = $('#vp1'), err = $('#vErr'); setTimeout(() => p1.focus(), 60);
    if (vault.status === 'empty') p1.oninput = () => { const [l, c, w] = pwStrength(p1.value); const st = $('#vStrength'); st.className = 'strength ' + c; $('i', st).style.width = (p1.value ? w : 0) + '%'; $('span', st).textContent = p1.value ? l : ''; };
    form.onsubmit = async (e) => {
      e.preventDefault(); if (vault.busy) return;
      const pw = p1.value; err.textContent = '';
      if (vault.status === 'empty') {
        if (pw.length < 12) return (err.textContent = 'Bitte mindestens 12 Zeichen.');
        if (pw !== $('#vp2').value) return (err.textContent = 'Die beiden Passwörter stimmen nicht überein.');
      }
      vault.busy = true; $('#vaultGo').textContent = 'Einen Moment …';
      try { vault.status === 'empty' ? await vaultCreate(pw) : await vaultUnlock(pw); render(); toast(vault.items.length ? 'Tresor entsperrt' : 'Tresor bereit', 'lock'); }
      catch (ex) { err.textContent = ex.message || 'Fehler'; $('#vaultGo').innerHTML = vault.status === 'empty' ? `${ic('lock')} Tresor anlegen` : `${ic('key')} Entsperren`; p1.select(); }
      finally { vault.busy = false; }
    };
    return;
  }
  if (vault.status !== 'open') return;
  $('#vaultLockBtn').onclick = () => { vaultLock(); render(); toast('Tresor gesperrt', 'lock'); };
  $('#vaultNew').onclick = () => openVaultModal();
  const vs = $('#vSearch'); vs.oninput = (e) => { vault.search = e.target.value; const pos = e.target.selectionStart; render(); const n = $('#vSearch'); n.focus(); n.setSelectionRange(pos, pos); };
  const item = (id) => vault.items.find((x) => x.id === id);
  $$('[data-vshow]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); const id = b.dataset.vshow; vault.show.has(id) ? vault.show.delete(id) : vault.show.add(id); render(); });
  $$('[data-vcopyu]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); const it = item(b.dataset.vcopyu); if (it?.user) copySecret(it.user, 'Benutzername'); });
  $$('[data-vcopyp]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); const it = item(b.dataset.vcopyp); if (it?.pass) copySecret(it.pass, 'Passwort'); });
  $$('[data-vedit]').forEach((el) => el.onclick = () => openVaultModal(item(el.dataset.vedit)));
}

function openVaultModal(it = null) {
  const isNew = !it; const v = it ? { ...it } : { title: '', user: '', pass: genPassword(), url: '', notes: '', cat: '' };
  const initial = JSON.stringify([v.title, v.user, v.pass, v.url, v.notes, v.cat]);
  modal(`<h2>${isNew ? 'Neuer Eintrag' : 'Eintrag bearbeiten'}<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <form class="form" id="vForm" autocomplete="off">
      <div class="field"><label>Titel</label><input class="input" id="vTitle" placeholder="z. B. Steam-Account, Unity, Domain" value="${esc(v.title)}"></div>
      <div class="two">
        <div class="field"><label>Benutzername / E-Mail</label><input class="input" id="vUser" value="${esc(v.user)}" autocomplete="off"></div>
        <div class="field"><label>Webseite</label><input class="input" id="vUrl" placeholder="https://…" value="${esc(v.url)}"></div>
      </div>
      <div class="field"><label>Passwort</label>
        <div class="pw-row"><input class="input mono" type="password" id="vPass" value="${esc(v.pass)}" autocomplete="new-password">
          <button type="button" class="icon-btn" id="vEye" title="Anzeigen">${ic('eye')}</button>
          <button type="button" class="icon-btn" id="vGen" title="Neues sicheres Passwort erzeugen">${ic('dice')}</button>
          <button type="button" class="icon-btn" id="vCopy" title="Kopieren">${ic('copy')}</button></div>
        <div class="strength" id="vStr"><i></i><span></span></div>
      </div>
      <div class="field"><label>Notizen</label><textarea class="input" id="vNotes" style="min-height:80px" placeholder="z. B. Sicherheitsfragen, 2FA-Hinweise">${esc(v.notes)}</textarea></div>
      ${!isNew ? `<div class="meta-line">Zuletzt geändert von ${esc(it.updatedBy || '?')} · ${ago(it.updatedAt)}</div>` : ''}
      <div class="actions">${!isNew ? `<button type="button" class="btn danger" id="vDel">${ic('trash')} Löschen</button>` : ''}<span class="spacer"></span>
        <button type="button" class="btn" data-cancel>Abbrechen</button>
        <button type="submit" class="btn primary" id="vSave">${ic('check')} Speichern</button></div>
    </form>`, (root, close) => {
    const pass = $('#vPass', root);
    const upd = () => { const [l, c, w] = pwStrength(pass.value); const st = $('#vStr', root); st.className = 'strength ' + c; $('i', st).style.width = (pass.value ? w : 0) + '%'; $('span', st).textContent = pass.value ? l : ''; };
    upd(); pass.oninput = upd;
    $('#vEye', root).onclick = () => { pass.type = pass.type === 'password' ? 'text' : 'password'; $('#vEye', root).innerHTML = ic(pass.type === 'password' ? 'eye' : 'eyeoff'); };
    $('#vGen', root).onclick = () => { pass.value = genPassword(); pass.type = 'text'; upd(); };
    $('#vCopy', root).onclick = () => pass.value && copySecret(pass.value, 'Passwort');
    setTimeout(() => $('#vTitle', root).focus(), 50);
    const cur = () => [$('#vTitle', root).value, $('#vUser', root).value, pass.value, $('#vUrl', root).value, $('#vNotes', root).value, v.cat];
    root.__dirty = () => JSON.stringify(cur()) !== initial;
    $('#vForm', root).onsubmit = async (e) => {
      e.preventDefault();
      const [title, user, pw, url, notes] = cur();
      if (!title.trim()) { $('#vTitle', root).focus(); $('#vTitle', root).style.borderColor = 'var(--bad)'; return; }
      $('#vSave', root).textContent = 'Speichert …';
      try { await vaultPut(it?.id, { title: title.trim(), user: user.trim(), pass: pw, url: url.trim(), notes, cat: v.cat }); close(); render(); toast('Im Tresor gespeichert', 'lock'); }
      catch (ex) { toast('Speichern fehlgeschlagen: ' + (ex.message || ex), 'alert'); $('#vSave', root).innerHTML = `${ic('check')} Speichern`; }
    };
    if (!isNew) $('#vDel', root).onclick = () => { close(); confirmModal(`„${esc(it.title)}“ löschen?`, 'Der Eintrag wird für alle im Team aus dem Tresor entfernt.', async () => { await vaultDelete(it.id); render(); toast('Eintrag gelöscht', 'trash'); }); };
  }, { isDirty: () => !!$('#modalRoot').__dirty?.(), onClose: () => { $('#modalRoot').__dirty = null; } });
}

// ---------- Modals ----------
function modal(html, onMount, opts = {}) {
  const root = $('#modalRoot');
  root.innerHTML = `<div class="modal-bg"><div class="glass modal ${opts.cls || ''}">${html}</div></div>`;
  const bg = $('.modal-bg', root);
  const close = () => { root.innerHTML = ''; root.__refresh = null; document.removeEventListener('keydown', esc_); opts.onClose?.(); };
  // Versehentliches Schließen (Esc, Klick daneben, X) fragt nach, wenn etwas eingetippt wurde
  const tryClose = () => {
    if (!opts.isDirty?.()) return close();
    if ($('.discard-bar', root)) return;
    const bar = document.createElement('div'); bar.className = 'discard-bar';
    bar.innerHTML = `<span>${ic('alert')} Du hast ungespeicherte Änderungen.</span><button class="btn" data-keep>Weiter bearbeiten</button><button class="btn danger" data-discard>Verwerfen</button>`;
    $('.modal', root).appendChild(bar);
    $('[data-keep]', bar).onclick = () => bar.remove();
    $('[data-discard]', bar).onclick = () => { opts.onDiscard?.(); close(); };
  };
  const esc_ = (e) => { if (e.key === 'Escape') tryClose(); };
  document.addEventListener('keydown', esc_);
  let downOnBg = false;
  bg.onmousedown = (e) => { downOnBg = e.target === bg; };
  bg.onmouseup = (e) => { if (downOnBg && e.target === bg) tryClose(); downOnBg = false; };
  $$('[data-close]', root).forEach((b) => b.onclick = tryClose);
  $$('[data-cancel]', root).forEach((b) => b.onclick = () => { opts.onDiscard?.(); close(); });
  onMount && onMount(root, close);
}

// ---------- Entwürfe: Aufgaben-Texte werden beim Tippen lokal gesichert ----------
const draftKey = (taskId) => `nal-draft:${taskId || 'new:' + state.projectId}`;
const readDraft = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const writeDraft = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const dropDraft = (k) => { try { localStorage.removeItem(k); } catch {} };


// ---------- Ereignisse ----------
function evtRow(e) {
  const [label, color, icon] = evType(e), d = new Date(e.date + 'T00:00:00'), n = dayDiff(e.date);
  return `<div class="tl-item evt-row" data-event="${e.id}" style="--ec:${color}"><div class="tl-date evt-date"><b>${d.getDate()}</b><span>${MON_SHORT[d.getMonth()]}</span></div>
    <div style="min-width:0"><div class="tl-t">${esc(e.title)}</div><div class="tl-s"><span class="evt-tag">${ic(icon)}${label}</span>${e.time ? esc(e.time) + ' Uhr · ' : ''}${relDay(e.date)}${e.projectId === '*' ? ' · alle Projekte' : ''}</div></div></div>`;
}
function openDayChoice(ds) {
  modal(`<h2>${fmtDate(ds)}<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <p class="hint" style="margin:10px 0 16px">Was möchtest du für diesen Tag eintragen?</p>
    <div class="two"><button class="btn big-choice" id="chEvt">${ic('cal')}<b>Ereignis</b><span>Release, Meeting, Termin …</span></button>
    <button class="btn big-choice" id="chTask">${ic('list')}<b>Aufgabe</b><span>Etwas, das jemand erledigen muss</span></button></div>`,
  (root, close) => {
    $('#chEvt', root).onclick = () => { close(); openEventModal(null, { date: ds }); };
    $('#chTask', root).onclick = () => { close(); openTaskModal(null, { due: ds }); };
  });
}
function openEventModal(ev = null, preset = {}) {
  const isNew = !ev;
  const e = ev ? { ...ev } : { title: '', date: preset.date || todayStr(), time: '', type: 'release', note: '', projectId: state.projectId };
  const initial = JSON.stringify([e.title, e.date, e.time, e.type, e.note, e.projectId]);
  modal(`
    <h2>${isNew ? 'Neues Ereignis' : 'Ereignis bearbeiten'}<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <div class="form">
      <div class="field"><label>Was passiert?</label><input class="input" id="eTitle" placeholder="z. B. Steam-Release, Demo auf der Gamescom …" value="${esc(e.title)}" maxlength="120"></div>
      <div class="field"><label>Art</label><div class="seg" id="segE" style="flex-wrap:wrap">${Object.entries(EVT).map(([k, [l, c, i]]) => `<button type="button" class="${e.type === k ? 'on' : ''}" data-et="${k}" style="--ec:${c}"><span class="evt-dot"></span>${l}</button>`).join('')}</div></div>
      <div class="two">
        <div class="field"><label>Datum</label><input type="date" class="input" id="eDate" value="${esc(e.date)}"></div>
        <div class="field"><label>Uhrzeit (optional)</label><input type="time" class="input" id="eTime" value="${esc(e.time || '')}"></div>
      </div>
      <div class="field"><label>Notiz (optional)</label><textarea class="input" id="eNote" placeholder="Links, Details …" style="min-height:80px">${esc(e.note || '')}</textarea></div>
      <label class="check-line"><input type="checkbox" id="eAll" ${e.projectId === '*' ? 'checked' : ''}> In allen Projekten anzeigen</label>
      ${!isNew ? `<div class="meta-line">Eingetragen von ${esc(e.createdBy || '–')} · zuletzt geändert ${ago(e.updatedAt)}</div>` : ''}
      <div class="actions">
        ${!isNew ? `<button class="btn danger" id="eDel">${ic('trash')} Löschen</button>` : ''}<span class="spacer"></span>
        <button class="btn" data-cancel>Abbrechen</button>
        <button class="btn primary" id="eSave">${ic('check')} ${isNew ? 'Eintragen' : 'Speichern'}</button>
      </div>
    </div>`, (root, close) => {
    $$('#segE button', root).forEach((b) => b.onclick = () => { e.type = b.dataset.et; $$('#segE button', root).forEach((x) => x.classList.toggle('on', x === b)); });
    const title = $('#eTitle', root); setTimeout(() => title.focus(), 50);
    const vals = () => ({ title: title.value.trim(), date: $('#eDate', root).value, time: $('#eTime', root).value, type: e.type, note: $('#eNote', root).value.trim(),
      projectId: $('#eAll', root).checked ? '*' : (ev && ev.projectId !== '*' ? ev.projectId : state.projectId) });
    root.__dirty = () => { const v = vals(); return JSON.stringify([v.title, v.date, v.time, v.type, v.note, v.projectId]) !== initial; };
    const save = () => {
      const v = vals();
      if (!v.title) { title.focus(); title.style.borderColor = 'var(--bad)'; return; }
      if (!v.date) { $('#eDate', root).style.borderColor = 'var(--bad)'; return; }
      if (isNew) { const n = { id: uid(), createdBy: state.me, createdAt: now(), ...v }; touch(n); state.data.events.push(n); toast(`${EVT[v.type][0]} eingetragen: ${fmtDate(v.date)}`); }
      else { const cur = state.data.events.find((x) => x.id === ev.id); if (cur) { Object.assign(cur, v); touch(cur); } toast('Ereignis gespeichert'); }
      persist(); close(); render();
    };
    $('#eSave', root).onclick = save;
    title.onkeydown = (k) => { if (k.key === 'Enter') save(); };
    if ($('#eDel', root)) $('#eDel', root).onclick = () => {
      const b = $('#eDel', root);
      if (!b.dataset.sure) { b.dataset.sure = 1; b.innerHTML = `${ic('trash')} Wirklich löschen?`; return; }
      state.data.events = state.data.events.filter((x) => x.id !== ev.id); state.data.deleted[ev.id] = now();
      persist(); close(); render(); toast('Ereignis gelöscht');
    };
  }, { isDirty: () => !!$('#modalRoot').__dirty?.(), onClose: () => { $('#modalRoot').__dirty = null; } });
}

function openTaskModal(task = null, preset = {}) {
  const isNew = !task;
  const t = task ? { ...task } : { title: '', description: '', assignee: preset.assignee || PEOPLE_FN().find((p) => p !== state.me) || state.me, status: preset.status || 'todo',
    priority: 'mid', due: preset.due || '', category: '', progress: 0 };
  t.progress = Math.max(0, Math.min(100, Number(t.progress) || 0));
  if (task && isNewForMe(task)) { markSeen(task); persist(); }
  const dKey = draftKey(task?.id);
  const draft = readDraft(dKey);
  const restored = !!(draft && (isNew || draft.ts > (task.updatedAt || 0)) && (draft.title || draft.description));
  if (restored) Object.assign(t, draft.vals || {}, { title: draft.title, description: draft.description });
  const sig = (x) => JSON.stringify([x.title, x.description, x.assignee, x.priority, x.status, x.due, x.category, Number(x.progress) || 0]);
  const base = { ...t };              // gespeicherter Stand – Stand-Updates gelten sofort als gespeichert
  let initial = sig(base);
  const pendingFiles = [];            // neue Aufgabe: Dateien werden nach dem Anlegen hochgeladen
  let checklist = checkOf(task || {}).map((c) => ({ ...c }));   // Checkliste wird bei bestehenden Aufgaben sofort gespeichert
  const canFiles = !!api.uploadFile;
  const segBtns = (name, opts, val) => opts.map(([k, l]) => `<button type="button" class="${val === k ? 'on' : ''}" data-${name}="${esc(k)}">${l}</button>`).join('');
  const side = `
    <section class="tm-sec"><h4>${ic('pulse')} Stand</h4>
      <div class="prog-row"><input type="range" id="tProg" min="0" max="100" step="5" value="${t.status === 'done' ? 100 : t.progress}"><b id="tProgVal">${t.status === 'done' ? 100 : t.progress} %</b></div>
      ${isNew ? '<p class="hint">Nach dem Anlegen könnt ihr hier Stand-Updates schreiben.</p>' : `
      <textarea class="input" id="noteText" maxlength="2000" placeholder="Wie ist der Stand gerade? z. B. „Steuerung läuft, Kollision fehlt noch“"></textarea>
      <button type="button" class="btn" id="notePost">${ic('pulse')} Stand-Update posten</button>
      <div class="notes" id="notesList"></div>`}
    </section>
    <section class="tm-sec"><h4>${ic('clip')} Dateien <span class="count" id="fileCount"></span></h4>
      ${canFiles ? `<label class="drop" id="fileDrop">${ic('upload')}<span><b>Dateien hierher ziehen</b> oder tippen zum Auswählen</span><small>max. 50 MB pro Datei · nur fürs Team sichtbar</small>
        <input type="file" id="fileInput" multiple hidden></label>` : '<p class="hint">Dateien anhängen geht in der Web-Version (glitchworks.de/dashboard).</p>'}
      <div class="files" id="filesList"></div>
    </section>
    ${isNew ? '' : `<section class="tm-sec"><h4>${ic('chat')} Im Chat</h4>
      <div class="about" id="aboutList"></div>
      <button type="button" class="btn" id="askChat">${ic('chat')} Im Chat dazu fragen</button>
    </section>`}`;
  modal(`
    <h2>${isNew ? 'Neue Aufgabe' : 'Aufgabe bearbeiten'}<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <div class="task-modal">
    <div class="form tm-main">
      <div class="field"><label>Titel</label><input class="input" id="tTitle" placeholder="Was ist zu tun?" value="${esc(t.title)}"></div>
      <div class="field"><label>Worum geht es?</label><textarea class="input" id="tDesc" placeholder="Details, Links, Hinweise …">${esc(t.description)}</textarea></div>
      <div class="field"><label class="cl-label">Checkliste <span id="clCount"></span></label>
        <div class="cl-bar" id="clBar" hidden><i></i></div>
        <div class="checklist" id="clList"></div>
        <div class="cl-add"><input class="input" id="clNew" maxlength="200" placeholder="+ Schritt hinzufügen (Enter)"><button type="button" class="btn" id="clAdd">${ic('plus')}</button></div>
      </div>
      <div class="field"><label>Zuweisen an</label><div class="seg" id="segA" style="flex-wrap:wrap">${segBtns('a', [...PEOPLE_FN().concat(t.assignee && t.assignee !== ALL && !member(t.assignee) ? [t.assignee] : []).map((p) => [p, av(p) + ' ' + esc(p)]), [ALL, av(ALL) + ' Alle']], t.assignee)}</div></div>
      <div class="two">
        <div class="field"><label>Zu erledigen bis</label><input type="date" class="input" id="tDue" value="${esc(t.due)}"></div>
        <div class="field"><label>Bereich</label><select class="input" id="tCat"><option value="">– keiner –</option>${CATS.map((c) => `<option ${t.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      </div>
      <div class="two">
        <div class="field"><label>Priorität</label><div class="seg" id="segP">${segBtns('p', [['low', 'Niedrig'], ['mid', 'Mittel'], ['high', 'Hoch']], t.priority)}</div></div>
        <div class="field"><label>Status</label><div class="seg" id="segS">${segBtns('s', Object.entries(STATUS), t.status)}</div></div>
      </div>
      ${!isNew ? `<div class="meta-line">Erstellt von ${t.createdBy} · ${ago(t.createdAt)} · zuletzt geändert ${ago(t.updatedAt)}</div>` : ''}
      <div class="actions">
        ${!isNew ? `<button class="btn danger" id="tDel">${ic('trash')} Löschen</button>` : ''}<span class="spacer"></span>
        <button class="btn" data-cancel>Abbrechen</button>
        <button class="btn primary" id="tSave">${ic('check')} ${isNew ? 'Aufgabe anlegen' : 'Speichern'}</button>
      </div>
    </div>
    <aside class="tm-side">${side}</aside>
    </div>`, (root, close) => {
    const prog = $('#tProg', root), progVal = $('#tProgVal', root);
    const setProg = (v) => { prog.value = v; progVal.textContent = `${v} %`; };
    const pick = (sel, attr, key) => $$(`${sel} button`, root).forEach((b) => b.onclick = () => {
      t[key] = b.dataset[attr]; $$(`${sel} button`, root).forEach((x) => x.classList.toggle('on', x === b));
      if (key === 'status' && t.status === 'done') setProg(100);
    });
    pick('#segA', 'a', 'assignee'); pick('#segP', 'p', 'priority'); pick('#segS', 's', 'status');
    const setStatus = (st) => { t.status = st; $$('#segS button', root).forEach((x) => x.classList.toggle('on', x.dataset.s === st)); };
    prog.oninput = () => {
      progVal.textContent = `${prog.value} %`;
      if (Number(prog.value) < 100 && t.status === 'done') setStatus('doing');
      if (Number(prog.value) > 0 && t.status === 'todo') setStatus('doing');
    };
    // ---- Checkliste ----
    const clSave = () => {
      const pct = checkPct(checklist);
      if (pct !== null) { prog.step = '1'; setProg(pct); prog.disabled = true; } else { prog.disabled = false; prog.step = '5'; }
      if (pct !== null) { if (pct === 100 && t.status !== 'done') setStatus('done'); else if (pct < 100 && t.status === 'done') setStatus('doing'); else if (pct > 0 && t.status === 'todo') setStatus('doing'); }
      if (isNew) return;
      const cur = taskById(task.id); if (!cur) return;
      cur.checklist = checklist.map((c) => ({ ...c }));
      if (pct !== null) {
        cur.progress = pct;
        if (pct === 100 && cur.status !== 'done') { cur.status = 'done'; cur.doneAt = now(); }
        else if (pct < 100 && cur.status === 'done') { cur.status = 'doing'; cur.doneAt = null; }
        else if (pct > 0 && cur.status === 'todo') cur.status = 'doing';
      }
      touch(cur); persist();
      base.progress = cur.progress; base.status = cur.status; t.progress = cur.progress; initial = sig(base);
    };
    const clDraw = () => {
      const el = $('#clList', root), done = checklist.filter((c) => c.done).length, pct = checkPct(checklist);
      $('#clCount', root).textContent = checklist.length ? `${done}/${checklist.length}` : '';
      $('#clBar', root).hidden = !checklist.length; $('#clBar i', root).style.width = (pct || 0) + '%';
      el.innerHTML = checklist.map((c) => `<div class="cl-item ${c.done ? 'done' : ''}" data-cl="${c.id}">
        <button type="button" class="cl-box" data-cltoggle="${c.id}" title="${c.done ? 'Wieder öffnen' : 'Abhaken'}">${ic('check')}</button>
        <input class="cl-text" data-cledit="${c.id}" value="${esc(c.text)}" maxlength="200">
        ${c.done && c.doneBy ? `<span class="cl-by" title="${esc(new Date(c.doneAt || 0).toLocaleString('de-DE'))}">${av(c.doneBy, 'xs')}</span>` : ''}
        <button type="button" class="icon-btn sm" data-cldel="${c.id}" title="Entfernen">${ic('x')}</button></div>`).join('');
      $$('[data-cltoggle]', el).forEach((b) => b.onclick = () => { const c = checklist.find((x) => x.id === b.dataset.cltoggle); c.done = !c.done; c.doneBy = c.done ? state.me : null; c.doneAt = c.done ? now() : null; clSave(); clDraw(); });
      $$('[data-cldel]', el).forEach((b) => b.onclick = () => { checklist = checklist.filter((x) => x.id !== b.dataset.cldel); clSave(); clDraw(); });
      $$('[data-cledit]', el).forEach((inp) => {
        inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); inp.blur(); } };
        inp.onchange = () => { const c = checklist.find((x) => x.id === inp.dataset.cledit); const v = inp.value.trim(); if (!v) { checklist = checklist.filter((x) => x !== c); clDraw(); } else c.text = v; clSave(); };
      });
    };
    const clAdd = () => { const i = $('#clNew', root), v = i.value.trim(); if (!v) return; if (checklist.length >= 50) return toast('Höchstens 50 Schritte', 'alert');
      checklist.push({ id: uid(), text: v.slice(0, 200), done: false }); i.value = ''; clSave(); clDraw(); i.focus(); };
    $('#clAdd', root).onclick = clAdd;
    $('#clNew', root).onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); clAdd(); } };
    clDraw(); if (checklist.length) { prog.step = '1'; setProg(checkPct(checklist)); prog.disabled = true; }
    const title = $('#tTitle', root); if (isNew) setTimeout(() => title.focus(), 50);
    if (restored) toast('Nicht gespeicherter Entwurf wiederhergestellt', 'bolt');
    const current = () => ({ title: title.value, description: $('#tDesc', root).value,
      vals: { assignee: t.assignee, priority: t.priority, status: t.status, due: $('#tDue', root).value, category: $('#tCat', root).value, progress: Number(prog.value) } });
    let draftTimer = null;
    const saveDraft = () => { clearTimeout(draftTimer); draftTimer = setTimeout(() => { if (title.isConnected) writeDraft(dKey, { ...current(), ts: now() }); }, 250); };
    const form = $('.tm-main', root); form.addEventListener('input', saveDraft); form.addEventListener('click', saveDraft); prog.addEventListener('input', saveDraft);
    root.__dirty = () => { const c = current(); return sig({ title: c.title, description: c.description, ...c.vals }) !== initial || restored || pendingFiles.length > 0 || (isNew && checklist.length > 0); };

    // --- Stand-Updates, Dateien, Chat-Bezüge (werden auch live aktualisiert) ---
    const liveId = () => task?.id || t.id;
    const drawNotes = () => {
      const el = $('#notesList', root); if (!el) return;
      const list = notesOf(liveId());
      el.innerHTML = list.length ? list.map((n) => `<div class="note"><div class="note-h">${av(n.author)}<b>${esc(n.author)}</b><span class="chip prog sm"><i style="width:${n.progress}%"></i><em>${n.progress} %</em></span><span class="note-t" title="${esc(new Date(n.createdAt).toLocaleString('de-DE'))}">${ago(n.createdAt)}</span>
        ${n.author === state.me ? `<button type="button" class="icon-btn sm" data-delnote="${n.id}" title="Löschen">${ic('trash')}</button>` : ''}</div>
        ${n.text ? `<div class="note-text">${fmtMsg(n.text)}</div>` : ''}</div>`).join('') : '<p class="hint">Noch keine Stand-Updates.</p>';
      $$('[data-delnote]', el).forEach((b) => b.onclick = () => {
        if (!b.dataset.sure) { b.dataset.sure = 1; b.classList.add('danger-on'); b.title = 'Nochmal tippen zum Löschen'; return; }
        state.data.deleted[b.dataset.delnote] = now(); state.data.notes = state.data.notes.filter((x) => x.id !== b.dataset.delnote); persist(); drawNotes();
      });
    };
    const fileRow = (f, pending) => `<div class="file ${pending ? 'pending' : ''}" ${pending ? '' : `data-file="${f.id}"`}>
      <span class="file-ic">${/^image\//.test(f.type || '') && !pending ? `<img alt="" data-thumb="${f.id}">` : ic('file')}</span>
      <button type="button" class="file-main" ${pending ? 'disabled' : `data-openfile="${f.id}"`}><b>${esc(f.name)}</b><span>${fmtSize(f.size)} · ${pending ? (pending === 'up' ? 'wird hochgeladen …' : 'wird beim Anlegen hochgeladen') : `${esc(f.author)} · ${ago(f.createdAt)}`}</span></button>
      ${pending ? (pending === 'up' ? '<span class="spin"></span>' : `<button type="button" class="icon-btn sm" data-unpend="${f.id}" title="Entfernen">${ic('x')}</button>`)
        : `<button type="button" class="icon-btn sm" data-dlfile="${f.id}" title="Herunterladen">${ic('download')}</button><button type="button" class="icon-btn sm" data-delfile="${f.id}" title="Löschen">${ic('trash')}</button>`}
    </div>`;
    const uploading = new Map();
    let filesSig = '';
    const drawFiles = () => {
      const el = $('#filesList', root); if (!el) return;
      const list = isNew ? [] : filesOf(liveId());
      filesSig = list.map((f) => f.id).join(',');
      el.innerHTML = [...pendingFiles.map((x) => fileRow(x, 'later')), ...[...uploading.values()].map((x) => fileRow(x, 'up')), ...list.map((f) => fileRow(f))].join('');
      $('#fileCount', root).textContent = list.length || '';
      $$('[data-unpend]', el).forEach((b) => b.onclick = () => { const i = pendingFiles.findIndex((x) => x.id === b.dataset.unpend); if (i >= 0) pendingFiles.splice(i, 1); drawFiles(); });
      const fOf = (id) => (state.data.files || []).find((x) => x.id === id);
      const openFile = async (f, download) => {
        const w = window.open('', '_blank');   // sofort öffnen, sonst blockt der Browser das Fenster
        try { const url = await api.fileUrl(f.path, download ? f.name : undefined); if (w) { w.opener = null; w.location.href = url; } else location.href = url; }
        catch (e) { if (w) w.close(); toast('Datei konnte nicht geöffnet werden: ' + e.message, 'alert'); }
      };
      $$('[data-openfile]', el).forEach((b) => b.onclick = () => { const f = fOf(b.dataset.openfile); if (f) openFile(f, false); });
      $$('[data-dlfile]', el).forEach((b) => b.onclick = () => { const f = fOf(b.dataset.dlfile); if (f) openFile(f, true); });
      $$('[data-delfile]', el).forEach((b) => b.onclick = () => {
        if (!b.dataset.sure) { b.dataset.sure = 1; b.classList.add('danger-on'); b.title = 'Nochmal tippen zum Löschen'; toast('Nochmal auf den Papierkorb tippen, um die Datei zu löschen', 'alert'); return; }
        const f = fOf(b.dataset.delfile); if (!f) return;
        state.data.deleted[f.id] = now(); state.data.files = state.data.files.filter((x) => x.id !== f.id); persist(); drawFiles(); render();
        api.removeFiles([f.path]).catch(() => {}); toast('Datei gelöscht', 'trash');
      });
      $$('[data-thumb]', el).forEach(async (img) => { const f = fOf(img.dataset.thumb); if (!f) return; try { img.src = await api.fileUrl(f.path); } catch {} });
    };
    const uploadFor = async (taskId, files) => {
      for (const file of files) {
        const tmp = { id: 'up-' + uid(), name: file.name, size: file.size, type: file.type };
        uploading.set(tmp.id, tmp); drawFiles();
        try {
          const { id, path } = await api.uploadFile(file, taskId);
          const rec = { id, taskId, name: file.name.slice(0, 200), size: file.size, type: file.type || '', path, author: state.me, createdAt: now() };
          touch(rec); state.data.files.push(rec); persist(); render();
        } catch (e) { toast(e.message || 'Hochladen fehlgeschlagen', 'alert'); }
        uploading.delete(tmp.id); if (root.isConnected) drawFiles();
      }
    };
    const addFiles = (fl) => {
      const files = [...fl].filter((f) => { if (f.size > FILE_MAX) { toast(`„${f.name}“ ist größer als 50 MB`, 'alert'); return false; } if (!f.size) { toast(`„${f.name}“ ist leer`, 'alert'); return false; } return true; });
      if (!files.length) return;
      if (isNew) { files.forEach((f) => pendingFiles.push({ id: 'p-' + uid(), name: f.name, size: f.size, type: f.type, file: f })); drawFiles(); return; }
      uploadFor(task.id, files);
    };
    const drop = $('#fileDrop', root);
    if (drop) {
      $('#fileInput', root).onchange = (e) => { addFiles(e.target.files); e.target.value = ''; };
      drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
      drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); addFiles(e.dataTransfer.files); };
    }
    const drawAbout = () => {
      const el = $('#aboutList', root); if (!el) return;
      const list = msgsAbout(task.id).slice(0, 4);
      el.innerHTML = list.length ? list.map((m) => `<div class="about-row">${av(m.author)}<div><b>${esc(m.author)}</b><span>${ago(m.createdAt)} · ${m.channel === 'general' ? 'Ganzes Team' : 'Projekt-Chat'}</span>${m.text ? `<p>${fmtMsg(m.text.length > 160 ? m.text.slice(0, 160) + ' …' : m.text)}</p>` : ''}</div></div>`).join('')
        : '<p class="hint">Noch nicht im Chat besprochen.</p>';
    };
    drawNotes(); drawFiles(); drawAbout();
    $('#modalRoot').__refresh = () => { if (!root.isConnected || !$('.task-modal', root)) return; drawNotes(); if (!uploading.size && !isNew && filesOf(liveId()).map((f) => f.id).join(',') !== filesSig) drawFiles(); drawAbout(); };

    if (!isNew) $('#notePost', root).onclick = () => {
      const text = $('#noteText', root).value.trim(), pr = Number(prog.value);
      const cur = taskById(task.id);
      if (!cur) return toast('Diese Aufgabe wurde inzwischen gelöscht', 'alert');
      if (!text && pr === progOf(cur)) { $('#noteText', root).focus(); return toast('Schreib kurz, wie der Stand ist – oder ändere den Fortschritt', 'alert'); }
      const n = { id: uid(), taskId: task.id, author: state.me, text: text.slice(0, 2000), progress: pr, createdAt: now() };
      touch(n); state.data.notes.push(n);
      cur.progress = pr;
      if (pr === 100 && cur.status !== 'done') { cur.status = 'done'; cur.doneAt = now(); }
      else if (pr < 100 && cur.status === 'done') { cur.status = 'doing'; cur.doneAt = null; }
      else if (pr > 0 && cur.status === 'todo') cur.status = 'doing';
      touch(cur); setStatus(cur.status); t.progress = pr;
      base.progress = pr; base.status = cur.status; initial = sig({ ...base, title: base.title, description: base.description });
      task = { ...cur };   // weitere Bearbeitung baut auf dem neuen Stand auf
      $('#noteText', root).value = ''; persist(); drawNotes(); toast('Stand-Update gepostet', 'pulse');
    };

    const save = (after) => {
      const tt = title.value.trim(); if (!tt) { title.focus(); title.style.borderColor = 'var(--bad)'; return false; }
      const vals = { title: tt, description: $('#tDesc', root).value.trim(), assignee: t.assignee, priority: t.priority, status: t.status, due: $('#tDue', root).value, category: $('#tCat', root).value,
        progress: t.status === 'done' ? 100 : Number(prog.value) };
      let id;
      if (isNew) {
        const n = { id: uid(), projectId: state.projectId, createdBy: state.me, createdAt: now(), seenBy: { [state.me]: now() }, ...vals, doneAt: vals.status === 'done' ? now() : null,
          checklist: checklist.map((c) => ({ ...c })) };
        touch(n); state.data.tasks.push(n); id = n.id;
        toast(vals.assignee === state.me ? 'Aufgabe angelegt' : `Aufgabe an ${vals.assignee} vergeben`);
        if (pendingFiles.length) { const files = pendingFiles.map((x) => x.file); toast(`${files.length} ${files.length === 1 ? 'Datei wird' : 'Dateien werden'} hochgeladen …`, 'upload'); uploadFor(n.id, files).then(() => { toast('Dateien angehängt', 'clip'); safeRender(); }); }
      } else {
        // Immer auf den AKTUELLEN Datenstand schreiben (der Sync kann ihn inzwischen ersetzt haben)
        let cur = taskById(task.id);
        if (!cur) { cur = { ...task }; state.data.tasks.push(cur); }   // wurde woanders gelöscht -> wiederherstellen
        const wasDone = cur.status === 'done', prevAssignee = cur.assignee; Object.assign(cur, vals);
        if (vals.assignee !== prevAssignee) { cur.assignedAt = now(); cur.assignedBy = state.me; }
        if (!wasDone && cur.status === 'done') cur.doneAt = now(); if (cur.status !== 'done') cur.doneAt = null;
        touch(cur); id = cur.id; if (!after) toast('Gespeichert');
      }
      clearTimeout(draftTimer); dropDraft(dKey);
      close(); persist(); render(); after?.(id);
      return true;
    };
    $('#tSave', root).onclick = () => save();
    form.onkeydown = (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.target.tagName === 'INPUT')) save(); };
    if (!isNew) $('#askChat', root).onclick = () => {
      const go = (id) => {
        const cur = taskById(id); if (!cur) return;
        state.projectId = cur.projectId; state.view = 'workspace'; state.tab = 'chat'; state.chatChannel = 'project';
        const ch = cur.projectId, list = state.chatAttach[ch] || [];
        if (!list.includes(id)) state.chatAttach[ch] = [...list, id].slice(-MAX_ATTACH);
        state.chatAtBottom = true; state.focusChat = true; render();
      };
      if (root.__dirty()) save(go); else { close(); go(task.id); }
    };
    if (!isNew) $('#tDel', root).onclick = () => { close(); confirmModal('Aufgabe löschen?', `„${esc(task.title)}“ wird für alle im Team entfernt – samt Stand-Updates und Dateien.`, () => {
      const ts = now(), files = filesOf(task.id);
      state.data.deleted[task.id] = ts; state.data.tasks = state.data.tasks.filter((x) => x.id !== task.id);
      notesOf(task.id).forEach((n) => { state.data.deleted[n.id] = ts; }); state.data.notes = state.data.notes.filter((n) => n.taskId !== task.id);
      files.forEach((f) => { state.data.deleted[f.id] = ts; }); state.data.files = state.data.files.filter((f) => f.taskId !== task.id);
      if (files.length) api.removeFiles?.(files.map((f) => f.path)).catch(() => {});
      dropDraft(dKey); persist(); render(); toast('Aufgabe gelöscht', 'trash');
    }); };
  }, { cls: 'wide', isDirty: () => !!$('#modalRoot').__dirty?.(), onDiscard: () => dropDraft(draftKey(task?.id)), onClose: () => { $('#modalRoot').__dirty = null; } });
}

// ---------- Mein Profil: Profilbild, Farbe, Rolle ----------
// Das Bild wird im Browser quadratisch zugeschnitten und auf 192 × 192 Pixel verkleinert (wenige KB),
// damit es überall schnell als Icon erscheint.
function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Dieses Bildformat kann der Browser nicht öffnen – bitte JPG oder PNG nehmen.')); };
    img.src = url;
  });
}
function avatarFrom(img, zoom = 1, ox = 0.5, oy = 0.5) {
  const S = 192, c = document.createElement('canvas'); c.width = c.height = S;
  const side = Math.min(img.naturalWidth, img.naturalHeight) / zoom;
  const sx = (img.naturalWidth - side) * ox, sy = (img.naturalHeight - side) * oy;
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  g.fillStyle = '#16161c'; g.fillRect(0, 0, S, S);
  g.drawImage(img, sx, sy, side, side, 0, 0, S, S);
  let q = 0.86, out = c.toDataURL('image/jpeg', q);
  while (out.length > 60000 && q > 0.5) { q -= 0.08; out = c.toDataURL('image/jpeg', q); }
  return out;
}
function openProfileModal() {
  const me = member(state.me);
  if (!me) return toast('Dein Profil wurde nicht gefunden', 'alert');
  const draft = { avatar: avatarOf(state.me), c1: me.c1, c2: me.c2, role: me.role || '' };
  let src = null, zoom = 1, ox = 0.5, oy = 0.5;
  const preview = () => draft.avatar ? `<img src="${draft.avatar}" alt="">` : `<span style="background:linear-gradient(135deg,${draft.c1},${draft.c2})">${esc(state.me.slice(0, 1).toUpperCase())}</span>`;
  modal(`<h2>${ic('user')} Mein Profil<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <div class="form profile">
      <div class="pf-top">
        <div class="pf-pic" id="pfPic">${preview()}</div>
        <div class="pf-actions">
          <b class="pf-name">${esc(state.me)}</b>
          <span class="hint">So sehen dich die anderen überall – im Chat, an Aufgaben und im Team.</span>
          <div class="row-btns"><button type="button" class="btn primary" id="pfPick">${ic('image')} Bild auswählen</button>
            <button type="button" class="btn" id="pfRemove" ${draft.avatar ? '' : 'hidden'}>${ic('trash')} Entfernen</button></div>
          <input type="file" id="pfFile" accept="image/png,image/jpeg,image/webp,image/gif" hidden>
        </div>
      </div>
      <div class="pf-crop" id="pfCrop" hidden>
        <div class="field"><label>Zoom</label><input type="range" id="pfZoom" min="1" max="3" step="0.05" value="1"></div>
        <div class="two"><div class="field"><label>Links ↔ Rechts</label><input type="range" id="pfX" min="0" max="1" step="0.01" value="0.5"></div>
          <div class="field"><label>Oben ↕ Unten</label><input type="range" id="pfY" min="0" max="1" step="0.01" value="0.5"></div></div>
      </div>
      <div class="field"><label>Rolle im Team (optional)</label><input class="input" id="pfRole" maxlength="60" placeholder="z. B. Programmierung & Level-Design" value="${esc(draft.role)}"></div>
      <div class="field"><label>Farbe (wenn kein Bild gesetzt ist)</label><div class="pf-colors">${MEMBER_COLORS.map(([a, b]) => `<button type="button" class="pf-color ${draft.c1 === a ? 'on' : ''}" data-c1="${a}" data-c2="${b}" style="background:linear-gradient(135deg,${a},${b})"></button>`).join('')}</div></div>
      <p class="hint">Den Namen kannst du nicht ändern, weil eure Aufgaben daran hängen. Falls nötig, sag Luca Bescheid.</p>
      <div class="actions"><span class="spacer"></span><button class="btn" data-cancel>Abbrechen</button><button class="btn primary" id="pfSave">${ic('check')} Speichern</button></div>
    </div>`, (root, close) => {
    const redraw = () => { $('#pfPic', root).innerHTML = preview(); $('#pfRemove', root).hidden = !draft.avatar; };
    const recrop = () => { if (src) { draft.avatar = avatarFrom(src, zoom, ox, oy); redraw(); } };
    $('#pfPick', root).onclick = () => $('#pfFile', root).click();
    $('#pfFile', root).onchange = async (e) => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      if (f.size > 15 * 1024 * 1024) return toast('Das Bild ist größer als 15 MB', 'alert');
      try { const { img, url } = await loadImageFile(f); src = img; zoom = 1; ox = oy = 0.5;
        $('#pfZoom', root).value = 1; $('#pfX', root).value = 0.5; $('#pfY', root).value = 0.5;
        $('#pfCrop', root).hidden = false; recrop(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (err) { toast(err.message, 'alert'); }
    };
    $('#pfZoom', root).oninput = (e) => { zoom = Number(e.target.value); recrop(); };
    $('#pfX', root).oninput = (e) => { ox = Number(e.target.value); recrop(); };
    $('#pfY', root).oninput = (e) => { oy = Number(e.target.value); recrop(); };
    $('#pfRemove', root).onclick = () => { draft.avatar = ''; src = null; $('#pfCrop', root).hidden = true; redraw(); };
    $$('.pf-color', root).forEach((b) => b.onclick = () => { draft.c1 = b.dataset.c1; draft.c2 = b.dataset.c2; $$('.pf-color', root).forEach((x) => x.classList.toggle('on', x === b)); redraw(); });
    root.__dirty = () => draft.avatar !== avatarOf(state.me) || draft.c1 !== me.c1 || $('#pfRole', root).value.trim() !== (me.role || '');
    $('#pfSave', root).onclick = () => {
      const cur = member(state.me); if (!cur) return close();
      cur.avatar = draft.avatar || ''; cur.c1 = draft.c1; cur.c2 = draft.c2; cur.role = $('#pfRole', root).value.trim().slice(0, 60);
      touch(cur); persist(); close(); render(); toast('Profil gespeichert');
    };
  }, { isDirty: () => !!$('#modalRoot').__dirty?.(), onClose: () => { $('#modalRoot').__dirty = null; } });
}

function openProjectModal() {
  let color = COLORS[(state.data.projects.length + 1) % COLORS.length];
  modal(`<h2>Neues Projekt<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <div class="form">
      <div class="field"><label>Projektname</label><input class="input" id="npName" placeholder="z. B. Nächstes Spiel"></div>
      <div class="field"><label>Beschreibung</label><textarea class="input" id="npDesc" style="min-height:80px" placeholder="Worum geht's?"></textarea></div>
      <div class="field"><label>Farbe</label><div class="swatches">${COLORS.map((c) => `<span class="swatch ${c === color ? 'on' : ''}" data-color="${c}" style="background:${c};color:${c}"></span>`).join('')}</div></div>
      <p class="hint">Ein eigenes Logo kannst du danach unter „Einstellungen“ hochladen.</p>
      <div class="actions"><span class="spacer"></span><button class="btn" data-close>Abbrechen</button><button class="btn primary" id="npSave">${ic('plus')} Projekt anlegen</button></div>
    </div>`, (root, close) => {
    $$('[data-color]', root).forEach((s) => s.onclick = () => { color = s.dataset.color; $$('[data-color]', root).forEach((x) => x.classList.toggle('on', x === s)); });
    const n = $('#npName', root); setTimeout(() => n.focus(), 50);
    $('#npSave', root).onclick = () => {
      const name = n.value.trim(); if (!name) { n.focus(); n.style.borderColor = 'var(--bad)'; return; }
      const p = { id: uid(), name, description: $('#npDesc', root).value.trim(), color, logo: '', createdBy: state.me, createdAt: now() }; touch(p);
      state.data.projects.push(p); close(); persist(); state.projectId = p.id; state.view = 'workspace'; state.tab = 'overview'; render();
    };
  });
}

function confirmModal(title, text, onYes) {
  modal(`<h2>${title}</h2><p class="hint" style="margin-top:12px;font-size:14px">${text}</p>
    <div class="actions" style="margin-top:22px"><span class="spacer"></span><button class="btn" data-close>Abbrechen</button><button class="btn danger" id="yes">${ic('trash')} Löschen</button></div>`,
  (root, close) => { $('#yes', root).onclick = () => { close(); onYes(); }; });
}

function toast(msg, icon = 'check') {
  const el = document.createElement('div'); el.className = 'glass toast'; el.innerHTML = `${ic(icon)}<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(el); setTimeout(() => { el.style.transition = '.3s'; el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; setTimeout(() => el.remove(), 300); }, 3200);
}

// ---------- Updates ----------
function updateBanner(html, btn) {
  let el = $('#updBanner');
  if (!el) { el = document.createElement('div'); el.id = 'updBanner'; el.className = 'glass upd-banner'; document.body.appendChild(el); }
  el.innerHTML = `${ic('bolt')}<span>${html}</span>${btn ? `<button class="btn primary" id="updGo">${btn}</button>` : ''}<button class="icon-btn" id="updX">${ic('x')}</button>`;
  $('#updX').onclick = () => el.remove();
  if (btn) $('#updGo').onclick = async () => { $('#updGo').textContent = 'Lädt…'; await new Promise((r) => setTimeout(r, 300)); api.reload?.(); };
}
api.onUpdate?.((u) => {
  if (u.needsInstaller) updateBanner(`Version ${esc(u.version)} ist da – bitte einmal <b>Installieren.cmd</b> aus dem geteilten Ordner ausführen.`);
  else updateBanner(`Neue Version <b>${esc(u.version)}</b> ist verfügbar${u.notes ? ' – ' + esc(u.notes) : ''}.`, 'Jetzt aktualisieren');
});

// ---------- Hintergrund-Blasen ----------
function bubbles() {
  const box = $('#bubbles');
  for (let i = 0; i < 22; i++) {
    const b = document.createElement('span'); const s = 6 + Math.random() * 22;
    Object.assign(b.style, { width: s + 'px', height: s + 'px', left: Math.random() * 100 + '%', animationDuration: 14 + Math.random() * 22 + 's', animationDelay: -Math.random() * 30 + 's' });
    b.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px'); box.appendChild(b);
  }
}

// ---------- Start ----------
// =====================================================================
// ---------- Suche über alles (Strg+K) ----------
// Aufgaben (inkl. Checklisten), Chat, Dateien, Termine, Stand-Updates und Projekte – über alle Projekte hinweg.
// =====================================================================
function hl(text, words, max = 0) {
  let t = String(text || '');
  if (max && t.length > max) {
    const low = t.toLowerCase(), i = Math.min(...words.map((w) => low.indexOf(w)).filter((x) => x >= 0), t.length);
    const start = Math.max(0, Math.min(i - Math.floor(max / 3), t.length - max));
    t = (start > 0 ? '… ' : '') + t.slice(start, start + max) + (start + max < t.length ? ' …' : '');
  }
  if (!words.length) return esc(t);
  const re = new RegExp(`(${words.map(reEsc).join('|')})`, 'gi');
  return t.split(re).map((part, k) => (k % 2 ? `<mark>${esc(part)}</mark>` : esc(part))).join('');
}
function searchAll(q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return { words, groups: [] };
  const hit = (...parts) => { const h = parts.join(' ').toLowerCase(); return words.every((w) => h.includes(w)); };
  const pname = (id) => (id === 'general' ? 'Ganzes Team' : state.data.projects.find((p) => p.id === id)?.name || '');
  const groups = [];
  const tasks = state.data.tasks.filter((t) => hit(t.title, t.description, t.assignee, t.category, pname(t.projectId), checkOf(t).map((c) => c.text).join(' ')))
    .sort((a, b) => (a.status === 'done') - (b.status === 'done') || (b.updatedAt || 0) - (a.updatedAt || 0));
  if (tasks.length) groups.push(['Aufgaben', 'list', tasks.slice(0, 12).map((t) => {
    const cl = checkOf(t).find((c) => hit(c.text)), inDesc = !hit(t.title) && t.description && hit(t.description);
    return { act: `task:${t.id}`, title: hl(t.title, words), sub: `${STATUS[t.status]} · ${esc(t.assignee)} · ${esc(pname(t.projectId))}${cl ? ` · ☐ ${hl(cl.text, words, 60)}` : inDesc ? ` · ${hl(t.description, words, 70)}` : ''}`, dot: STATUS_COLOR[t.status] };
  })]);
  const msgs = (state.data.messages || []).filter((m) => hit(m.text, m.author, (m.files || []).map((f) => f.name).join(' '))).sort((a, b) => b.createdAt - a.createdAt);
  if (msgs.length) groups.push(['Chat', 'chat', msgs.slice(0, 10).map((m) => ({ act: `msg:${m.id}`, title: m.text ? hl(m.text, words, 90) : hl((m.files || []).map((f) => f.name).join(', '), words), sub: `${esc(m.author)} · ${esc(pname(m.channel))} · ${ago(m.createdAt)}`, av: m.author }))]);
  const files = [
    ...(state.data.files || []).filter((f) => hit(f.name, f.author)).map((f) => ({ f, where: taskById(f.taskId)?.title || 'Aufgabe', act: `task:${f.taskId}` })),
    ...(state.data.messages || []).flatMap((m) => (m.files || []).filter((f) => hit(f.name)).map((f) => ({ f, where: 'Chat · ' + pname(m.channel), act: `msg:${m.id}` }))),
    ...ideasAll().flatMap((x) => (x.files || []).filter((f) => hit(f.name)).map((f) => ({ f, where: 'PPP · ' + x.title, act: `idea:${x.id}` }))),
  ];
  if (files.length) groups.push(['Dateien', 'clip', files.slice(0, 10).map(({ f, where, act }) => ({ act, title: hl(f.name, words), sub: `${fmtSize(f.size || 0)} · ${esc(where)}`, icon: isImg(f) ? 'image' : isVid(f) ? 'play' : 'file' }))]);
  const evs = (state.data.events || []).filter((e) => hit(e.title, e.note, evType(e)[0])).sort((a, b) => a.date.localeCompare(b.date));
  if (evs.length) groups.push(['Termine', 'cal', evs.slice(0, 8).map((e) => ({ act: `event:${e.id}`, title: hl(e.title, words), sub: `${evType(e)[0]} · ${fmtDate(e.date)}${e.time ? ' · ' + esc(e.time) : ''} · ${e.projectId === '*' ? 'alle Projekte' : esc(pname(e.projectId))}`, dot: evType(e)[1] }))]);
  const notes = (state.data.notes || []).filter((n) => hit(n.text, n.author)).sort((a, b) => b.createdAt - a.createdAt);
  if (notes.length) groups.push(['Stand-Updates', 'pulse', notes.slice(0, 8).map((n) => ({ act: `task:${n.taskId}`, title: hl(n.text, words, 90), sub: `${esc(n.author)} · ${n.progress} % · ${esc(taskById(n.taskId)?.title || 'gelöschte Aufgabe')}`, av: n.author }))]);
  const ideas = ideasAll().filter((x) => hit(x.title, x.description, x.author));
  if (ideas.length) groups.push(['Ideen (PPP)', 'ppp', ideas.slice(0, 8).map((x) => ({ act: `idea:${x.id}`, title: hl(x.title, words), sub: `Idee von ${esc(x.author)} · ${x.status === 'review' ? 'bei ' + esc(x.holder) : x.status === 'done' ? 'Abstimmung' : 'Projekt'}${!hit(x.title) ? ' · ' + hl(x.description, words, 70) : ''}`, av: x.author }))]);
  const projs = state.data.projects.filter((p) => hit(p.name, p.description));
  if (projs.length) groups.push(['Projekte', 'grid', projs.map((p) => ({ act: `proj:${p.id}`, title: hl(p.name, words), sub: esc(p.description || ''), dot: p.color }))]);
  return { words, groups };
}
function runSearchAction(act) {
  const [kind, id] = [act.slice(0, act.indexOf(':')), act.slice(act.indexOf(':') + 1)];
  if (kind === 'task') return openTaskById(id);
  if (kind === 'idea') { state.view = 'ppp'; render(); return openIdea(id); }
  if (kind === 'proj') { state.projectId = id; state.view = 'workspace'; state.tab = 'overview'; state.search = ''; return render(); }
  if (kind === 'event') {
    const e = (state.data.events || []).find((x) => x.id === id); if (!e) return;
    if (e.projectId !== '*') state.projectId = e.projectId; else if (!proj()) state.projectId = state.data.projects[0]?.id;
    state.view = 'workspace'; state.tab = 'calendar'; const d = new Date(e.date + 'T00:00:00'); state.calMonth = new Date(d.getFullYear(), d.getMonth(), 1); render();
    return openEventModal(e);
  }
  if (kind === 'msg') {
    const m = (state.data.messages || []).find((x) => x.id === id); if (!m) return;
    if (m.channel === 'general') { state.chatChannel = 'general'; if (!proj()) state.projectId = state.data.projects[0]?.id; }
    else { state.chatChannel = 'project'; state.projectId = m.channel; }
    state.view = 'workspace'; state.tab = 'chat'; state.chatAtBottom = false; render();
    requestAnimationFrame(() => { const el = $(`.msg[data-msg="${CSS.escape(id)}"]`); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2200); } });
  }
}
function openSearch() {
  if ($('.modal.search-modal')) return;
  let sel = 0, acts = [];
  modal(`<div class="gs-head">${ic('search')}<input class="input" id="gsQ" placeholder="Alles durchsuchen – Aufgaben, Chat, Dateien, Termine …" autocomplete="off"><kbd>Esc</kbd></div>
    <div class="gs-results" id="gsRes"><div class="gs-empty">${ic('search')}<span>Tippe, um über alle Projekte zu suchen.<br><small>Tipp: mehrere Wörter grenzen ein, z. B. „Niklas Steuerung“</small></span></div></div>`,
  (root, close) => {
    const q = $('#gsQ', root), res = $('#gsRes', root);
    const mark = () => { $$('.gs-item', res).forEach((x, i) => x.classList.toggle('on', i === sel)); $$('.gs-item', res)[sel]?.scrollIntoView({ block: 'nearest' }); };
    const draw = () => {
      const { groups } = searchAll(q.value); acts = []; sel = 0;
      if (!q.value.trim()) { res.innerHTML = `<div class="gs-empty">${ic('search')}<span>Tippe, um über alle Projekte zu suchen.<br><small>Tipp: mehrere Wörter grenzen ein, z. B. „Niklas Steuerung“</small></span></div>`; return; }
      if (!groups.length) { res.innerHTML = `<div class="gs-empty">${ic('search')}<span>Nichts gefunden für „${esc(q.value.trim())}“.</span></div>`; return; }
      res.innerHTML = groups.map(([label, icon, items]) => `<div class="gs-group"><div class="gs-gh">${ic(icon)} ${label} <span>${items.length}</span></div>
        ${items.map((it) => { acts.push(it.act); return `<button type="button" class="gs-item" data-gs="${acts.length - 1}">
          <span class="gs-lead">${it.av ? av(it.av, 'sm') : it.icon ? ic(it.icon) : `<i style="background:${it.dot || '#888'}"></i>`}</span>
          <span class="gs-main"><b>${it.title}</b>${it.sub ? `<span>${it.sub}</span>` : ''}</span>${ic('arrow', 'icon gs-go')}</button>`; }).join('')}</div>`).join('');
      $$('[data-gs]', res).forEach((b) => { b.onclick = () => { const a = acts[Number(b.dataset.gs)]; close(); runSearchAction(a); }; b.onmousemove = () => { sel = Number(b.dataset.gs); mark(); }; });
      mark();
    };
    q.oninput = draw;
    q.onkeydown = (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, acts.length - 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); mark(); }
      else if (e.key === 'Enter' && acts[sel]) { e.preventDefault(); const a = acts[sel]; close(); runSearchAction(a); }
    };
    setTimeout(() => q.focus(), 30);
  }, { cls: 'search-modal' });
}

// =====================================================================
// ---------- „Was ist neu seit deinem letzten Besuch?“ ----------
// Der Zeitpunkt des letzten Besuchs steht im persönlichen „Gesehen“-Eintrag (gilt auf allen Geräten).
// =====================================================================
function whatsNew(since) {
  const me = state.me, other = (who) => who && who !== me;
  const pn = (id) => state.data.projects.find((p) => p.id === id)?.name || '';
  const newForMe = state.data.tasks.filter(isNewForMe);
  const doneByOthers = state.data.tasks.filter((t) => t.status === 'done' && (t.doneAt || 0) > since && other(t.doneBy || t.updatedBy));
  const createdByOthers = state.data.tasks.filter((t) => (t.createdAt || 0) > since && other(t.createdBy) && !newForMe.includes(t));
  const notes = (state.data.notes || []).filter((n) => n.createdAt > since && other(n.author));
  const files = (state.data.files || []).filter((f) => f.createdAt > since && other(f.author));
  const chans = [...new Set((state.data.messages || []).map((m) => m.channel))].map((ch) => [ch, unreadIn(ch)]).filter(([, n]) => n);
  const today = todayStr();
  const mineOpen = state.data.tasks.filter((t) => t.status !== 'done' && (t.assignee === me || t.assignee === ALL) && t.due);
  const dueToday = mineOpen.filter((t) => t.due === today), overdue = mineOpen.filter((t) => t.due < today);
  const evToday = (state.data.events || []).filter((e) => e.date === today);
  const sections = [];
  const tl = (list) => list.slice(0, 5).map((t) => `<button type="button" class="wn-row" data-wn="task:${t.id}"><i style="background:${STATUS_COLOR[t.status]}"></i><b>${esc(t.title)}</b><span>${esc(pn(t.projectId))}</span></button>`).join('') + (list.length > 5 ? `<div class="wn-more">+ ${list.length - 5} weitere</div>` : '');
  const ideasMe = ideasAll().filter(ideaWaitingForMe);
  if (ideasMe.length) sections.push(['ppp', `PPP: ${ideasMe.length} Idee${ideasMe.length > 1 ? 'n warten' : ' wartet'} auf dich`, ideasMe.map((x) => `<button type="button" class="wn-row" data-wn="idea:${x.id}">${av(x.author, 'xs')}<b>${esc(x.title)}</b><span>${x.status === 'done' ? 'abstimmen' : 'bearbeiten'}</span></button>`).join(''), 'hot']);
  if (newForMe.length) sections.push(['bolt', `${newForMe.length} neue Aufgabe${newForMe.length > 1 ? 'n' : ''} für dich`, tl(newForMe), 'hot']);
  if (overdue.length || dueToday.length) sections.push(['clock', [dueToday.length ? `${dueToday.length} heute fällig` : '', overdue.length ? `${overdue.length} überfällig` : ''].filter(Boolean).join(' · '), tl([...overdue, ...dueToday])]);
  if (evToday.length) sections.push(['cal', `Heute: ${evToday.map((e) => esc(e.title)).join(', ')}`, '']);
  const nMsg = chans.reduce((a, [, n]) => a + n, 0);
  if (chans.length) sections.push(['chat', `${nMsg} neue Chat-Nachricht${nMsg > 1 ? 'en' : ''}`, chans.map(([ch, n]) => `<button type="button" class="wn-row" data-wn="chat:${ch}"><i style="background:#fff"></i><b>${ch === 'general' ? 'Ganzes Team' : esc(pn(ch))}</b><span>${n} neu</span></button>`).join('')]);
  if (doneByOthers.length) sections.push(['check', `${doneByOthers.length} erledigt von den anderen`, doneByOthers.slice(0, 5).map((t) => `<button type="button" class="wn-row" data-wn="task:${t.id}">${av(t.doneBy || t.updatedBy, 'xs')}<b>${esc(t.title)}</b><span>${esc(t.doneBy || t.updatedBy || '')}</span></button>`).join('')]);
  if (createdByOthers.length) sections.push(['plus', `${createdByOthers.length} neue Aufgabe${createdByOthers.length > 1 ? 'n' : ''} im Team`, tl(createdByOthers)]);
  if (notes.length) sections.push(['pulse', `${notes.length} Stand-Update${notes.length > 1 ? 's' : ''}`, notes.slice(0, 4).map((n) => `<button type="button" class="wn-row" data-wn="task:${n.taskId}">${av(n.author, 'xs')}<b>${esc(taskById(n.taskId)?.title || '–')}</b><span>${n.progress} %</span></button>`).join('')]);
  if (files.length) sections.push(['clip', `${files.length} neue Datei${files.length > 1 ? 'en' : ''} an Aufgaben`, '']);
  return sections;
}
function openWhatsNew(since, auto) {
  const sections = whatsNew(since);
  if (auto && !sections.some((x) => x[3] === 'hot' || ['chat', 'check', 'plus', 'pulse', 'clip'].includes(x[0]))) return;   // nichts Spannendes -> nicht stören
  const d = Math.max(0, now() - since), when = d < 36e5 ? `vor ${Math.max(1, Math.round(d / 6e4))} Min.` : d < 864e5 ? `vor ${Math.round(d / 36e5)} Std.` : `vor ${Math.round(d / 864e5)} Tag${Math.round(d / 864e5) > 1 ? 'en' : ''}`;
  modal(`<h2>${ic('bolt')} Was ist neu?<button class="icon-btn" data-close>${ic('x')}</button></h2>
    <p class="hint" style="margin:6px 0 16px">Seit deinem letzten Besuch (${when})</p>
    ${sections.length ? `<div class="wn">${sections.map(([icon, head, body, cls]) => `<div class="wn-sec ${cls || ''}"><div class="wn-h">${ic(icon)}<b>${head}</b></div>${body ? `<div class="wn-list">${body}</div>` : ''}</div>`).join('')}</div>`
      : `<div class="empty" style="padding:26px">Alles ruhig – seitdem ist nichts passiert.</div>`}
    <div class="actions" style="margin-top:16px"><span class="spacer"></span><button class="btn primary" data-cancel>${ic('check')} Alles klar</button></div>`,
  (root, close) => {
    $$('[data-wn]', root).forEach((b) => b.onclick = () => {
      const [kind, id] = b.dataset.wn.split(':'); close();
      if (kind === 'task') openTaskById(id);
      else if (kind === 'idea') { state.view = 'ppp'; render(); openIdea(id); }
      else { state.chatChannel = id === 'general' ? 'general' : 'project'; if (id !== 'general') state.projectId = id; else if (!proj()) state.projectId = state.data.projects[0]?.id; state.view = 'workspace'; state.tab = 'chat'; state.chatAtBottom = true; render(); }
    });
  }, { cls: 'wn-modal' });
}
// Beim Start: letzten Besuch merken, ggf. Zusammenfassung zeigen
// =====================================================================
// ---------- „Neu im NAL“: nach jedem Update einmal kurz erklären, was dazugekommen ist ----------
// Neue Einträge immer OBEN ergänzen und APP_VERSION erhöhen. Welche Version jemand zuletzt gesehen hat,
// steht im persönlichen „Gesehen“-Eintrag (gilt auf allen Geräten).
// =====================================================================
const CHANGELOG = [
  { v: '2.11.0', date: '30.12.2026', items: [
    ['ppp', 'Abstimmen mit Begründung', 'Am Ende von PPP gibt es „Ich bin einverstanden“ und „Ich bin nicht einverstanden“. Bei „nicht einverstanden“ musst du begründen, bei „einverstanden“ kannst du.'],
    ['ppp', 'Nicht einverstanden? Dann überarbeiten', 'Wer nicht einverstanden ist, bekommt die Idee zurück und überarbeitet sie so, wie er sie will. Danach startet eine neue Abstimmungsrunde für alle – so lange, bis alle drei einverstanden sind.'],
    ['trash', 'Zurückziehen nur am Anfang', 'Eine Idee kannst du nur zurückziehen, solange noch niemand anderes daran gearbeitet hat.'] ] },
  { v: '2.9.0', date: '28.12.2026', items: [
    ['image', 'Bild-Vorschau auf Aufgaben', 'Hängt an einer Aufgabe ein Bild, siehst du das zuerst angehängte direkt auf der Aufgabenkarte – wie im Planner.'] ] },
  { v: '2.8.1', date: '27.12.2026', items: [
    ['upload', 'Größere Dateien', 'Dateien dürfen jetzt bis zu 50 MB groß sein – im Chat, an Aufgaben und in PPP-Ideen.'] ] },
  { v: '2.8.0', date: '27.12.2026', items: [
    ['clip', 'Dateien in PPP-Ideen', 'Beim Einreichen und Bearbeiten kannst du Bilder, Videos und andere Dateien anhängen (bis 50 MB). Bilder und Videos siehst du direkt als Vorschau.'] ] },
  { v: '2.7.1', date: '27.12.2026', items: [
    ['ppp', 'Eigenes PPP-Logo', 'Drei Pfeile im Kreislauf – einer für jeden von euch. Steht jetzt am PPP-Knopf und im PPP-Bereich.'],
    ['bolt', '„Neu im NAL“', 'Nach jedem Update zeigt dieses Fenster einmal kurz, was neu ist. Später nochmal ansehen: Einstellungen → „Neuigkeiten“.'] ] },
  { v: '2.7.0', date: '27.12.2026', items: [
    ['ppp', 'PPP – Pre-Project Planning', 'Idee mit Überschrift und Spielbeschreibung einreichen. Sie geht in zufälliger Reihenfolge an die anderen, jeder kann sie verbessern und weiterschicken.'],
    ['clock', 'Kompletter Änderungsverlauf', 'Wer die Idee hatte, wer was geändert hat – mit Vorher/Nachher (rot = gelöscht, grün = neu).'],
    ['check', 'Abstimmung & automatisches Projekt', 'Unter „Fertig mit PPP“ stimmen alle drei zu – dann wird automatisch ein richtiges Projekt daraus.'] ] },
  { v: '2.6.0', date: '23.12.2026', items: [
    ['folder', 'OneDrive-Ordner', 'Knopf im Hauptmenü und in der Seitenleiste öffnet euren geteilten OneDrive-Ordner.'],
    ['grid', 'Klickbarer Pfad oben links', 'Glitchworks / NAL / Projekt – ein Klick bringt dich zur Webseite, zu allen Projekten oder zur Projekt-Übersicht.'] ] },
  { v: '2.5.0', date: '21.12.2026', items: [
    ['bolt', 'Push-Benachrichtigungen', 'Neue Aufgaben, Chat-Nachrichten und Erwähnungen aufs Handy – auch wenn NAL zu ist. Einschalten in den Einstellungen.'],
    ['check', 'Checklisten in Aufgaben', 'Schritte zum Abhaken; der Fortschritt rechnet sich automatisch.'],
    ['search', 'Suche über alles (Strg+K)', 'Aufgaben, Chat, Dateien, Termine und Ideen in allen Projekten auf einmal durchsuchen.'] ] },
];
const vNum = (v) => String(v || '0').split('.').map((x) => parseInt(x, 10) || 0).reduce((a, x) => a * 1000 + x, 0);
function openChangelog(entries, onDone) {
  const list = entries.length ? entries : CHANGELOG;
  modal(`<div class="cl-hero"><span class="cl-burst">${ic('bolt')}</span><div><h2 style="margin:0">Neu im NAL</h2><span class="hint">Version ${esc(list[0].v)} · ${esc(list[0].date)}</span></div><button class="icon-btn" data-close style="margin-left:auto">${ic('x')}</button></div>
    <div class="cl-list">${list.map((e, k) => `${k ? `<div class="cl-ver">Version ${esc(e.v)} · ${esc(e.date)}</div>` : ''}${e.items.map(([icon, title, text], i) => `<div class="cl-item" style="animation-delay:${(k * 3 + i) * 70}ms"><span class="cl-ic">${ic(icon)}</span><div><b>${esc(title)}</b><p>${esc(text)}</p></div></div>`).join('')}`).join('')}</div>
    <div class="actions" style="margin-top:16px"><span class="spacer"></span><button class="btn primary" data-cancel>${ic('check')} Alles klar</button></div>`,
  () => {}, { cls: 'changelog', onClose: () => onDone?.() });
}
function markVersionSeen() {
  if (!state.me) return;
  if (!Array.isArray(state.data.seen)) state.data.seen = [];
  let row = mySeen();
  if (!row) { const m = member(state.me); row = { id: 'seen-' + String(m?.id || state.me).replace(/[^\w-]/g, '').slice(0, 60), user: state.me, tasks: {} }; state.data.seen.push(row); }
  if (row.lastVersion === APP_VERSION) return;
  row.lastVersion = APP_VERSION; touch(row); persist();
}
function startVisit() {
  if (!state.me || !Array.isArray(state.data.seen)) return;
  const row = mySeen(), since = Number(row?.lastVisit) || 0;
  state.lastVisit = since;
  const seenV = row?.lastVersion;
  // Noch nie gesehen -> nur das neueste Update zeigen; sonst alles seit der zuletzt gesehenen Version
  const fresh = !seenV ? CHANGELOG.slice(0, 1) : CHANGELOG.filter((e) => vNum(e.v) > vNum(seenV));
  const afterNews = () => { if (since && now() - since > 30 * 60 * 1000) openWhatsNew(since, true); };
  if (fresh.length && api.isWeb) { markVersionSeen(); openChangelog(fresh, afterNews); }
  else afterNews();
  setLastVisit();
}
function setLastVisit() {
  if (!state.me) return;
  if (!Array.isArray(state.data.seen)) state.data.seen = [];
  let row = mySeen();
  if (!row) { const m = member(state.me); row = { id: 'seen-' + String(m?.id || state.me).replace(/[^\w-]/g, '').slice(0, 60), user: state.me, tasks: {} }; state.data.seen.push(row); }
  row.lastVisit = now(); touch(row); persist();
}

// =====================================================================
// ---------- Push-Benachrichtigungen (auch wenn NAL geschlossen ist) ----------
// =====================================================================
const closeModals = () => { const b = $('#modalRoot [data-close]'); if (b) b.click(); if ($('#modalRoot [data-close]')) $('#modalRoot').innerHTML = ''; };
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!api.pushKey;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let swReg = null;
async function swReady() {
  if (!('serviceWorker' in navigator)) return null;
  if (!swReg) swReg = await navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' });
  await navigator.serviceWorker.ready;
  return swReg;
}
const b64ToBytes = (b64) => { const s = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, (c) => c.charCodeAt(0)); };
async function pushState() {
  if (!pushSupported()) return isIOS() && !isStandalone() ? 'ios-install' : 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  const reg = await swReady().catch(() => null);
  const sub = reg && (await reg.pushManager.getSubscription().catch(() => null));
  return sub && Notification.permission === 'granted' ? 'on' : 'off';
}
async function enablePush() {
  if (!pushSupported()) throw new Error(isIOS() ? 'Auf dem iPhone geht das nur, wenn NAL auf dem Home-Bildschirm installiert ist.' : 'Dieser Browser unterstützt keine Push-Benachrichtigungen.');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Benachrichtigungen wurden nicht erlaubt.');
  const reg = await swReady();
  let sub = await reg.pushManager.getSubscription();
  const key = await api.pushKey();
  if (sub) {   // altes Abo mit anderem Schlüssel ersetzen
    const old = sub.options?.applicationServerKey;
    if (old && btoa(String.fromCharCode(...new Uint8Array(old))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') !== key) { await sub.unsubscribe(); sub = null; }
  }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(key) });
  await api.pushSave(sub);
  try { localStorage.setItem('nal-push-asked', '1'); } catch {}
}
async function disablePush() {
  const reg = await swReady().catch(() => null);
  const sub = reg && (await reg.pushManager.getSubscription());
  if (sub) { await api.pushRemove(sub.endpoint).catch(() => {}); await sub.unsubscribe().catch(() => {}); }
}
async function drawPushPanel() {
  const el = $('#pushPanel'); if (!el) return;
  const st = await pushState();
  const txt = { on: ['ok', 'Aktiv auf diesem Gerät – du bekommst neue Aufgaben und Chat-Nachrichten, auch wenn NAL zu ist.'],
    off: ['', 'Aus. Aktiviere es, damit du neue Aufgaben und Nachrichten sofort aufs Handy oder den PC bekommst.'],
    denied: ['bad', 'Blockiert. Erlaube Benachrichtigungen für glitchworks.de in den Browser- bzw. Handy-Einstellungen und lade die Seite neu.'],
    'ios-install': ['', 'Auf dem iPhone: in Safari auf „Teilen“ → „Zum Home-Bildschirm“ tippen, NAL von dort öffnen und hier aktivieren.'],
    unsupported: ['bad', 'Dieser Browser kann keine Push-Benachrichtigungen. Am besten Chrome, Edge, Firefox oder Safari nehmen.'] }[st];
  el.innerHTML = `<p class="hint push-st ${txt[0]}">${txt[1]}</p>
    <div class="row-btns">${st === 'on' ? `<button class="btn" id="pushTest">${ic('bolt')} Test senden</button><button class="btn ghost" id="pushOff">Ausschalten</button>`
      : st === 'off' ? `<button class="btn primary" id="pushOn">${ic('bolt')} Push aktivieren</button>` : ''}</div>`;
  const busy = (b, t) => { b.disabled = true; b.innerHTML = `<span class="spin"></span> ${t}`; };
  if ($('#pushOn')) $('#pushOn').onclick = async (e) => { busy(e.currentTarget, 'Aktiviere …'); try { await enablePush(); toast('Push-Benachrichtigungen sind an', 'bolt'); } catch (err) { toast(err.message, 'alert'); } drawPushPanel(); };
  if ($('#pushOff')) $('#pushOff').onclick = async () => { await disablePush(); toast('Push auf diesem Gerät ausgeschaltet'); drawPushPanel(); };
  if ($('#pushTest')) $('#pushTest').onclick = async (e) => { busy(e.currentTarget, 'Sende …');
    try { const r = await api.pushTest(); toast(r?.sent ? 'Test gesendet – gleich sollte eine Benachrichtigung kommen' : 'Kein Gerät gefunden – bitte Push nochmal aktivieren', r?.sent ? 'bolt' : 'alert'); } catch (err) { toast('Test fehlgeschlagen: ' + err.message, 'alert'); }
    drawPushPanel(); };
}
// Einmaliger Hinweis im Hauptmenü
async function maybeAskPush() {
  try { if (localStorage.getItem('nal-push-asked')) return; } catch { return; }
  const st = await pushState();
  if (st !== 'off' || state.view !== 'projects' || $('#pushAsk')) return;
  const host = $('.ps-head'); if (!host) return;
  host.insertAdjacentHTML('afterend', `<div class="glass push-ask" id="pushAsk">${ic('bolt')}<div><b>Benachrichtigungen aufs Handy?</b><span>Neue Aufgaben und Chat-Nachrichten sofort bekommen – auch wenn NAL zu ist.</span></div>
    <button class="btn primary" id="pushAskYes">Aktivieren</button><button class="icon-btn" id="pushAskNo" title="Nicht jetzt">${ic('x')}</button></div>`);
  const done = () => { try { localStorage.setItem('nal-push-asked', '1'); } catch {} $('#pushAsk')?.remove(); };
  $('#pushAskNo').onclick = done;
  $('#pushAskYes').onclick = async () => { try { await enablePush(); toast('Push-Benachrichtigungen sind an', 'bolt'); } catch (err) { toast(err.message, 'alert'); } done(); };
}
// Antippen einer Benachrichtigung -> passende Stelle öffnen
function openFromLink(open) {
  if (!open || !/^(task|msg|idea):[\w-]{1,80}$/.test(open) || !state.me) return;
  setTimeout(() => runSearchAction(open), 150);
}

async function init() {
  $('#tbMin').onclick = () => api.minimize(); $('#tbMax').onclick = () => api.maximize(); $('#tbClose').onclick = () => api.close();
  if (!api.isDesktop && !api.inDesktopApp) { $('.tb-controls').style.display = 'none'; document.body.classList.add('is-web'); }
  bubbles();
  await api.ready?.();           // Web: erst nach dem Login weiter
  state.settings = await api.getSettings();
  state.me = state.settings.me || null;
  let d = await api.load();
  if (!d || !d.projects || (!api.isWeb && !d.projects.length)) { d = seed(); d = (await api.save(d)) || d; }
  state.data = migrate(d);
  if (api.isWeb && api.user?.email) {   // Wer bin ich? -> über die Login-E-Mail
    const m = team().find((x) => (x.email || '').toLowerCase() === api.user.email.toLowerCase());
    state.me = m ? m.name : null;  // Web: nur der Login entscheidet, keine freie Auswahl
    if (m) await api.setSettings({ me: m.name });
  }
  if (d.__migrated) { delete d.__migrated; state.data = (await api.save(state.data)) || state.data; }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'n' && (e.ctrlKey || e.metaKey) && state.view === 'workspace') { e.preventDefault(); openTaskModal(); }
    if ((e.key || '').toLowerCase() === 'k' && (e.ctrlKey || e.metaKey) && state.me && state.data.projects) { e.preventDefault(); openSearch(); }
  });
  setInterval(() => safeRender(), 60000);
  render();
  startVisit();
  if (api.isWeb && 'serviceWorker' in navigator) {
    swReady().catch(() => {});
    navigator.serviceWorker.addEventListener('message', (e) => { if (e.data?.nalOpen) { closeModals(); openFromLink(e.data.nalOpen); } });
    const m = location.hash.match(/^#open=(.+)$/);
    if (m) { history.replaceState(null, '', location.pathname + location.search); closeModals(); openFromLink(decodeURIComponent(m[1])); }
    else setTimeout(maybeAskPush, 1500);
    window.addEventListener('hashchange', () => { const h = location.hash.match(/^#open=(.+)$/); if (h) { history.replaceState(null, '', location.pathname + location.search); closeModals(); openFromLink(decodeURIComponent(h[1])); } });
  }
  // Weggehen = Besuch beendet; nach längerer Pause beim Zurückkommen kurz zusammenfassen
  document.addEventListener('visibilitychange', () => {
    if (!state.me) return;
    if (document.visibilityState === 'hidden') setLastVisit();
    else { const since = Number(mySeen()?.lastVisit) || 0; if (since && now() - since > 2 * 3600 * 1000 && !$('#modalRoot').innerHTML) { openWhatsNew(since, true); setLastVisit(); } }
  });
  const info = await api.appInfo?.();
  state.info = info || null;
  if (info?.published) toast(`Version ${info.ui} wurde für alle im Team bereitgestellt`, 'bolt');
  if (info?.pending) toast(`Update ${info.pending} wird noch synchronisiert …`, 'clock');
  if (info?.needsInstaller) updateBanner(`Version ${esc(info.needsInstaller)} ist da – bitte einmal <b>Installieren.cmd</b> aus dem geteilten Ordner ausführen.`);
  if (state.tab === 'settings') render();
}
init();
