'use strict';

/* ============ Stockage ============ */
const KEY = 'muscu-v1';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const SEED = () => ({
  settings: { name: '', weeklyGoal: 4, theme: 'volt', activeSplit: null, sfx: true, gym: null },
  // Split : planning de la semaine, du lundi (0) au dimanche (6) ; chaque jour = id de programme ou null (repos)
  splits: [],
  programs: [
    { id: uid(), name: 'Push A', tags: ['Pecs', 'Épaules', 'Triceps'], color: 'lime', exercises: [
      { name: 'Développé couché', sets: 4, reps: 8, rest: 90 },
      { name: 'Développé incliné haltères', sets: 3, reps: 10, rest: 90 },
      { name: 'Développé militaire', sets: 4, reps: 8, rest: 90 },
      { name: 'Élévations latérales', sets: 4, reps: 12, rest: 60 },
      { name: 'Dips', sets: 3, reps: 10, rest: 90 },
      { name: 'Extensions triceps poulie', sets: 4, reps: 12, rest: 60 },
    ] },
    { id: uid(), name: 'Pull A', tags: ['Dos', 'Biceps'], color: 'blue', exercises: [
      { name: 'Tractions', sets: 4, reps: 8, rest: 120 },
      { name: 'Rowing barre', sets: 4, reps: 8, rest: 90 },
      { name: 'Tirage horizontal', sets: 3, reps: 10, rest: 90 },
      { name: 'Face pull', sets: 3, reps: 15, rest: 60 },
      { name: 'Curl haltères', sets: 4, reps: 10, rest: 60 },
    ] },
    { id: uid(), name: 'Legs', tags: ['Quadris', 'Ischios'], color: 'orange', exercises: [
      { name: 'Squat', sets: 4, reps: 6, rest: 150 },
      { name: 'Soulevé de terre roumain', sets: 3, reps: 8, rest: 120 },
      { name: 'Presse à cuisses', sets: 3, reps: 12, rest: 90 },
      { name: 'Leg curl', sets: 3, reps: 12, rest: 60 },
      { name: 'Fentes marchées', sets: 3, reps: 10, rest: 90 },
      { name: 'Mollets debout', sets: 4, reps: 15, rest: 60 },
    ] },
  ],
  history: [],
  weights: [],
  active: null,
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const d = Object.assign(SEED(), JSON.parse(raw)); d.settings = Object.assign(SEED().settings, d.settings); return d; }
  } catch (e) { /* données illisibles : on repart à zéro */ }
  return SEED();
}
let db = load();

/* ============ Thèmes ============ */
const THEMES = [
  { id: 'volt', name: 'Volt', sub: 'Sombre', bg: '#0C0D0F', fg: '#F4F5F7', ac: '#D4FF3A', font: "'Barlow Condensed'", meta: '#0C0D0F', dark: true },
  { id: 'craie', name: 'Craie', sub: 'Clair', bg: '#F3EFE7', fg: '#17150F', ac: '#F25C1F', font: 'Archivo', meta: '#F3EFE7', dark: false },
  { id: 'abysse', name: 'Abysse', sub: 'Bleu nuit', bg: '#0A1220', fg: '#EAF1FB', ac: '#4FE0E8', font: 'Sora', meta: '#0A1220', dark: true },
  { id: 'brut', name: 'Brut', sub: 'Néo-brutaliste', bg: '#E9E8E3', fg: '#111111', ac: '#FFE14D', font: "'Space Grotesk'", meta: '#E9E8E3', dark: false },
];
function applyTheme() {
  const t = THEMES.find(x => x.id === db.settings.theme) || THEMES[0];
  document.documentElement.dataset.theme = t.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.meta);
  try { localStorage.setItem('muscu-theme', t.id); } catch (e) {}
}
applyTheme();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast('Impossible d’enregistrer'); }
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ============ État d'interface ============ */
const ui = { view: db.active ? 'session' : 'home', histEx: null, draft: null, detailId: null, confirm: null, lib: { group: 'Tous', q: '', pick: false, swap: null }, fix: null, exId: null, addOpen: false, splitDraft: null };

/* ============ Utilitaires ============ */
const $app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtKg = n => (n == null || n === '' || isNaN(n)) ? '—' : String(Math.round(Number(n) * 100) / 100).replace('.', ',');
const parseNum = v => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const clock = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const duration = ms => { const m = Math.round(ms / 60000); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MONTHS_S = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const COLORS = ['lime', 'orange', 'blue', 'pink'];
const pc = c => 'pc-' + (COLORS.includes(c) ? c : 'lime');
// Initiales d'un programme : 1re lettre du premier et du dernier mot (« Full body C » → FC, « Haut A » → HA), sinon 1re lettre + 1re consonne (Push → PS, Pull → PL)
const initials = name => {
  const w = String(name).trim().split(/\s+/).filter(x => /^[\p{L}\d]/u.test(x));
  if (!w.length) return '?';
  if (w[1]) return (w[0][0] + w[w.length - 1][0]).toUpperCase();
  const c = w[0].slice(1).match(/[b-df-hj-np-tv-z]/i);
  return (w[0][0] + (c ? c[0] : w[0][1] || '')).toUpperCase();
};

const I = {
  check: (w = 3.5) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>`,
  chev: '<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  down: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  next: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  trophy: '<svg class="gold" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/></svg>',
  up: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
  dn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  home: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  dumbbell: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/></svg>',
  chart: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  book: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"/><path d="M12 8v7M12 10l-5 3M12 10l5 3M12 15l-3 6M12 15l3 6"/></svg>',
  scale: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a5 5 0 0 1 8 0M12 9l1.5-2"/></svg>',
  user: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
};

let toastTimer;
function toast(msg) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 2600);
}

/* ============ Calculs à partir de l'historique ============ */
const doneSets = ex => ex.sets.filter(s => s.done);
const sessionSets = s => s.exercises.reduce((n, e) => n + doneSets(e).length, 0);

function lastSetsFor(exName) {
  for (let i = db.history.length - 1; i >= 0; i--) {
    const e = db.history[i].exercises.find(x => x.name === exName && doneSets(x).length);
    if (e) return doneSets(e);
  }
  return null;
}
// Séries faites sur cet exercice lors de la séance précédant beforeId
function prevSetsFor(exName, beforeId) {
  const i = db.history.findIndex(s => s.id === beforeId);
  for (let j = (i < 0 ? db.history.length : i) - 1; j >= 0; j--) {
    const e = db.history[j].exercises.find(x => x.name === exName && doneSets(x).length);
    if (e) return doneSets(e);
  }
  return null;
}
const topSet = sets => sets.reduce((b, x) => !b || x.kg > b.kg || (x.kg === b.kg && x.reps > b.reps) ? x : b, null);
const sessionVolume = s => s.exercises.reduce((n, e) => n + doneSets(e).reduce((m, x) => m + (x.kg || 0) * (x.reps || 0), 0), 0);

/* Séries par muscle : le muscle principal d'un exercice compte pour 1 série, les secondaires pour ½ */
const MUSCLE_GROUPS = [
  ['Pecs', /pec/], ['Dos', /^dos|haut du dos|trapeze|lombaire/], ['Épaules', /epaule/],
  ['Biceps', /biceps|avant-bras/], ['Triceps', /triceps/], ['Quadriceps', /quadri/], ['Ischios', /ischio/],
  ['Fessiers', /fessier|adducteur|abducteur/], ['Mollets', /mollet/], ['Abdos', /abdo|oblique|gainage|flechisseur/],
];
function muscleShare(exName) {
  const lib = findExercise(exName), out = {};
  if (!lib) return out;
  lib.muscles.forEach((m, i) => {
    const g = MUSCLE_GROUPS.find(([, re]) => re.test(normName(m)));
    if (g) out[g[0]] = Math.max(out[g[0]] || 0, i === 0 ? 1 : 0.5);
  });
  return out;
}
function muscleSets(sessions) {
  const tot = {};
  sessions.forEach(s => s.exercises.forEach(e => {
    const n = doneSets(e).length, sh = muscleShare(e.name);
    for (const g in sh) tot[g] = (tot[g] || 0) + n * sh[g];
  }));
  return tot;
}
function weekSessions(offset) {
  const today = startOfDay(Date.now());
  const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay() + 6) % 7) + 7 * offset);
  const end = new Date(monday); end.setDate(monday.getDate() + 7);
  return db.history.filter(s => s.start >= monday.getTime() && s.start < end.getTime());
}
const fmtSets = n => fmtKg(Math.round(n * 2) / 2);
// Barres horizontales : séries par muscle, avec la zone conseillée de 10 à 20 séries
function muscleBars(tot, compact) {
  const rows = MUSCLE_GROUPS.map(([g]) => [g, tot[g] || 0]).filter(([, v]) => !compact || v > 0);
  if (compact) rows.sort((a, b) => b[1] - a[1]);
  const max = Math.max(20, ...rows.map(([, v]) => v));
  return `<div class="mbars" role="list">${rows.map(([g, v]) => `<div class="mbar ${v >= 10 ? 'ok' : v > 0 ? 'low' : 'none'}" role="listitem" aria-label="${g} : ${fmtSets(v)} série${v > 1 ? 's' : ''}">
    <span class="mbar-name">${g}</span>
    <span class="mbar-track">${compact ? '' : `<i class="mbar-zone" style="left:${10 / max * 100}%;width:${10 / max * 100}%"></i>`}<i class="mbar-fill" style="width:${v / max * 100}%"></i></span>
    <span class="mbar-n num">${fmtSets(v)}</span></div>`).join('')}</div>`;
}

/* Poids de corps : une pesée par jour au maximum */
function addWeight(kg) {
  const today = startOfDay(Date.now()).getTime();
  db.weights = (db.weights || []).filter(w => startOfDay(w.d).getTime() !== today);
  db.weights.push({ id: uid(), d: Date.now(), kg });
  db.weights.sort((a, b) => a.d - b.d);
  save();
}
const todayWeight = () => (db.weights || []).find(w => startOfDay(w.d).getTime() === startOfDay(Date.now()).getTime());

function bestFor(exName, beforeId) {
  let best = null;
  for (const s of db.history) {
    if (s.id === beforeId) break;
    for (const e of s.exercises) if (e.name === exName) for (const st of doneSets(e)) {
      if (!best || st.kg > best.kg || (st.kg === best.kg && st.reps > best.reps)) best = st;
    }
  }
  return best;
}
function nextProgram() {
  if (!db.programs.length) return null;
  const last = db.history[db.history.length - 1];
  if (!last) return db.programs[0];
  const i = db.programs.findIndex(p => p.id === last.programId);
  return db.programs[(i + 1) % db.programs.length] || db.programs[0];
}
function daysSince(programId) {
  for (let i = db.history.length - 1; i >= 0; i--) {
    if (db.history[i].programId === programId || db.history[i].withId === programId) {
      const d = Math.round((startOfDay(Date.now()) - startOfDay(db.history[i].start)) / 86400000);
      return d === 0 ? 'Auj.' : 'J-' + d;
    }
  }
  return '—';
}
function weekDays() {
  const today = startOfDay(Date.now());
  const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const sp = activeSplit();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday); d.setDate(monday.getDate() + i);
    const done = db.history.some(s => startOfDay(s.start).getTime() === d.getTime());
    return { letter: 'LMMJVSD'[i], name: WEEK[i], done, today: d.getTime() === today.getTime(), plan: sp ? splitProgram(sp, i) : null };
  });
}

/* ============ Split (planning de la semaine) ============ */
const WEEK = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const cap = s => s[0].toUpperCase() + s.slice(1);
const todayIdx = () => (new Date().getDay() + 6) % 7;
const activeSplit = () => db.splits.find(s => s.id === db.settings.activeSplit) || null;
const splitProgram = (sp, i) => db.programs.find(p => p.id === sp.days[i]) || null;
const splitCount = sp => sp.days.filter((_, i) => splitProgram(sp, i)).length;

// Séance prévue par le split actif : celle du jour, sinon la prochaine de la semaine
function splitPlan() {
  const sp = activeSplit();
  if (!sp) return null;
  const t = todayIdx(), today = splitProgram(sp, t);
  const doneToday = db.history.some(s => startOfDay(s.start).getTime() === startOfDay(Date.now()).getTime());
  if (today && !doneToday) return { sp, program: today, inDays: 0, label: 'Aujourd’hui · ' + sp.name };
  for (let k = 1; k <= 7; k++) {
    const p = splitProgram(sp, (t + k) % 7);
    if (p) return { sp, program: p, inDays: k, label: (doneToday ? 'Séance du jour faite' : 'Repos aujourd’hui') + ' · ' + (k === 1 ? 'demain' : k === 7 ? WEEK[t] + ' prochain' : WEEK[(t + k) % 7]) };
  }
  return { sp, program: null, label: '' };
}

// Modèles : chaque jour = nom d'un programme décrit dans TEMPLATE_PROGRAMS, ou 0 (repos)
const TEMPLATE_PROGRAMS = {
  'Push': { tags: ['Pecs', 'Épaules', 'Triceps'], color: 'lime', ex: ['Développé couché', 'Développé incliné haltères', 'Développé militaire', 'Élévations latérales', 'Dips', 'Extensions triceps poulie'] },
  'Pull': { tags: ['Dos', 'Biceps'], color: 'blue', ex: ['Tractions', 'Rowing barre', 'Tirage horizontal', 'Face pull', 'Curl haltères', 'Curl marteau'] },
  'Legs': { tags: ['Quadris', 'Ischios', 'Mollets'], color: 'orange', ex: ['Squat', 'Soulevé de terre roumain', 'Presse à cuisses', 'Leg curl', 'Leg extension', 'Mollets debout'] },
  'Haut A': { tags: ['Pecs', 'Dos', 'Épaules', 'Bras'], color: 'lime', ex: ['Développé couché', 'Rowing barre', 'Développé militaire', 'Tirage vertical', 'Curl barre', 'Extensions triceps poulie'] },
  'Bas A': { tags: ['Quadris', 'Ischios', 'Abdos'], color: 'orange', ex: ['Squat', 'Soulevé de terre roumain', 'Leg extension', 'Leg curl', 'Mollets debout', 'Gainage'] },
  'Haut B': { tags: ['Pecs', 'Dos', 'Épaules', 'Bras'], color: 'blue', ex: ['Développé incliné haltères', 'Tractions', 'Développé haltères assis', 'Rowing haltère', 'Élévations latérales', 'Curl marteau'] },
  'Bas B': { tags: ['Fessiers', 'Ischios', 'Abdos'], color: 'pink', ex: ['Soulevé de terre', 'Fentes bulgares', 'Hip thrust', 'Presse à cuisses', 'Mollets assis', 'Relevé de jambes suspendu'] },
  'Full body A': { tags: ['Tout le corps'], color: 'lime', ex: ['Squat', 'Développé couché', 'Rowing barre', 'Développé militaire', 'Crunch'] },
  'Full body B': { tags: ['Tout le corps'], color: 'blue', ex: ['Soulevé de terre', 'Développé incliné haltères', 'Tractions', 'Fentes marchées', 'Gainage'] },
  'Full body C': { tags: ['Tout le corps'], color: 'orange', ex: ['Front squat', 'Dips', 'Tirage horizontal', 'Élévations latérales', 'Hip thrust'] },
  'Pecs': { tags: ['Pecs'], color: 'lime', ex: ['Développé couché', 'Développé incliné haltères', 'Butterfly', 'Dips', 'Crossover poulie haute'] },
  'Dos': { tags: ['Dos'], color: 'blue', ex: ['Tractions', 'Rowing barre', 'Tirage vertical', 'Rowing haltère', 'Haussements d’épaules'] },
  'Jambes': { tags: ['Quadris', 'Ischios', 'Mollets'], color: 'orange', ex: ['Squat', 'Presse à cuisses', 'Soulevé de terre roumain', 'Leg extension', 'Leg curl', 'Mollets debout'] },
  'Épaules': { tags: ['Épaules'], color: 'pink', ex: ['Développé militaire', 'Élévations latérales', 'Élévations frontales', 'Face pull', 'Rowing menton'] },
  'Bras & abdos': { tags: ['Biceps', 'Triceps', 'Abdos'], color: 'lime', ex: ['Curl barre', 'Barre au front', 'Curl marteau', 'Extensions triceps poulie', 'Crunch à la poulie', 'Relevé de jambes suspendu'], ss: ['Curl barre', 'Curl marteau'] }, // supersets biceps → triceps
};
const SPLIT_TEMPLATES = [
  { id: 'ppl3', name: 'Push Pull Legs', sub: '3 séances · idéal pour débuter', days: ['Push', 0, 'Pull', 0, 'Legs', 0, 0] },
  { id: 'fb3', name: 'Full body', sub: '3 séances · tout le corps à chaque fois', days: ['Full body A', 0, 'Full body B', 0, 'Full body C', 0, 0] },
  { id: 'ul4', name: 'Haut / Bas', sub: '4 séances · force et volume', days: ['Haut A', 'Bas A', 0, 'Haut B', 'Bas B', 0, 0] },
  { id: 'bro5', name: 'Split classique', sub: '5 séances · un groupe musculaire par jour', days: ['Pecs', 'Dos', 'Jambes', 0, 'Épaules', 'Bras & abdos', 0] },
  { id: 'ppl6', name: 'Push Pull Legs × 2', sub: '6 séances · niveau avancé', days: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs', 0] },
];

// Crée le split d'un modèle ; réutilise les programmes qui portent déjà le même nom
function splitFromTemplate(tplId) {
  const tpl = SPLIT_TEMPLATES.find(t => t.id === tplId);
  if (!tpl) return null;
  let created = 0;
  const idFor = name => {
    const found = db.programs.find(p => normName(p.name) === normName(name)) || db.programs.find(p => normName(p.name) === normName(name + ' A'));
    if (found) return found.id;
    const def = TEMPLATE_PROGRAMS[name];
    const p = { id: uid(), name, tags: def.tags.slice(), color: def.color, exercises: def.ex.map(findExercise).filter(Boolean).map(e => (def.ss || []).includes(e.name) ? { ...exEntry(e), ss: true } : exEntry(e)) };
    db.programs.push(p); created++;
    return p.id;
  };
  const sp = { id: uid(), name: tpl.name, days: tpl.days.map(d => d ? idFor(d) : null) };
  db.splits.push(sp);
  db.settings.activeSplit = sp.id;
  save();
  return { sp, created };
}

/* ============ Récupération : quand refaire une séance, laquelle enchaîner ============ */
// Repères courants de musculation, pas une mesure : 1 jour de repos après un travail léger, jusqu'à 3 jours
// après une grosse séance. Les petits muscles récupèrent un peu plus vite que les jambes, le dos et les pecs.
const SMALL_MUSCLES = ['Épaules', 'Biceps', 'Triceps', 'Mollets', 'Abdos'];
const recoveryHours = (g, sets, piled) => Math.min(24 + 5 * sets, piled ? 96 : 72) * (SMALL_MUSCLES.includes(g) ? 0.8 : 1);
const addDays = (d, n) => { const x = startOfDay(d); x.setDate(x.getDate() + n); return x; };
const dayDiff = (a, b) => Math.round((startOfDay(a) - startOfDay(b)) / 86400000);

// Performances en baisse : au moins la moitié des exercices (2 minimum) sous la fois précédente, de plus de 3 %
function perfDropped(s, before) {
  const score = e => Math.max(...doneSets(e).map(x => (x.kg > 0 ? x.kg * (1 + x.reps / 30) : x.reps)));
  let known = 0, down = 0;
  s.exercises.forEach(e => {
    if (!doneSets(e).length) return;
    for (let i = before.length - 1; i >= 0; i--) {
      const p = before[i].exercises.find(x => x.name === e.name && doneSets(x).length);
      if (p) { known++; if (score(e) < score(p) * 0.97) down++; return; }
    }
  });
  return down >= 2 && down * 2 >= known;
}

// État de chaque muscle : { day: premier jour où il est prêt, pct: récupération estimée, last: dernière séance }
function muscleRecovery(now = Date.now()) {
  const out = {}, hist = db.history.filter(s => s.start <= now).sort((a, b) => a.start - b.start);
  hist.forEach((s, i) => {
    if (dayDiff(now, s.start) > 14) return;
    const tot = muscleSets([s]), tired = perfDropped(s, hist.slice(0, i));
    for (const g in tot) {
      const direct = s.exercises.some(e => doneSets(e).length && muscleShare(e.name)[g] === 1);
      if (tot[g] < 2 && !direct) continue; // travail trop léger pour compter
      const prev = out[g];
      // Muscle retravaillé avant d'être prêt : la fatigue restante s'ajoute
      const left = prev ? prev.sets * Math.max(0, 1 - (s.start - prev.last) / 3600000 / prev.hours) : 0;
      const sets = tot[g] + left, hours = recoveryHours(g, sets, left > 0) + (tired ? 24 : 0);
      out[g] = { sets, hours, tired, last: s.end || s.start, day: addDays(s.start, Math.max(direct ? 2 : 1, Math.ceil((hours - 6) / 24))) }; // 6 h de marge : l'heure exacte importe peu ; muscle ciblé : toujours un jour complet de repos
    }
  });
  for (const g in out) {
    const m = out[g];
    m.ready = dayDiff(m.day, now) <= 0;
    m.pct = m.ready ? 100 : Math.max(5, Math.min(95, Math.round((now - m.last) / 3600000 / m.hours * 100)));
  }
  return out;
}

// Muscles principaux d'un programme (les muscles à peine sollicités ne bloquent pas la séance)
function programMuscles(p) {
  const tot = {};
  p.exercises.forEach(e => { const sh = muscleShare(e.name); for (const g in sh) tot[g] = (tot[g] || 0) + Number(e.sets || 0) * sh[g]; });
  const max = Math.max(0, ...Object.values(tot));
  return Object.keys(tot).filter(g => tot[g] >= 2 && tot[g] >= max * 0.4);
}

// Pause générale : pas deux séances le même jour, et un jour de repos après 3 jours d'affilée (plus si le split le prévoit)
function restNeed(now = Date.now()) {
  const days = new Set(db.history.map(s => startOfDay(s.start).getTime()));
  const has = n => days.has(addDays(now, n).getTime());
  const sp = activeSplit();
  let limit = 3;
  if (sp) { let run = 0; for (let i = 0; i < 14; i++) { run = splitProgram(sp, i % 7) ? run + 1 : 0; limit = Math.max(limit, Math.min(run, 6)); } }
  const from = has(0) ? 0 : -1;
  let run = 0;
  while (has(from - run)) run++;
  return { run, doneToday: has(0), pause: run >= limit, day: addDays(now, run >= limit ? from + 2 : has(0) ? 1 : 0) };
}

// Pour chaque programme : premier jour conseillé et ce qui le retarde ; le meilleur choix en premier
function recoveryPlan(now = Date.now()) {
  const muscles = muscleRecovery(now), rest = restNeed(now);
  const last = db.history[db.history.length - 1], li = last ? db.programs.findIndex(p => p.id === last.programId) : -1;
  const n = db.programs.length;
  const items = db.programs.filter(p => p.exercises.length).map(p => {
    const main = programMuscles(p);
    let day = rest.day, wait = [];
    main.forEach(g => {
      const m = muscles[g];
      if (!m || m.ready) return;
      if (m.day > day) { day = m.day; wait = [g]; } else if (m.day.getTime() === day.getTime()) wait.push(g);
    });
    // Aucun exercice reconnu : 2 jours entre deux séances identiques
    if (!main.length) {
      const l = [...db.history].reverse().find(s => s.programId === p.id);
      if (l && addDays(l.start, 2) > day) day = addDays(l.start, 2);
    }
    // Muscles ciblés en complément (souvent les abdos) : ils ne retardent pas la séance, mais on conseille de les sauter ce jour-là
    const skip = Object.keys(muscles).filter(g => !main.includes(g) && muscles[g].day > day && hasDirect(p.exercises, g));
    return { p, day, wait, skip, known: main.length > 0, inDays: dayDiff(day, now), order: (db.programs.indexOf(p) - li - 1 + n) % n };
  }).sort((a, b) => a.day - b.day || a.order - b.order); // à égalité : le suivant dans la rotation
  return { items, best: items[0] || null, muscles, rest };
}
const whenLabel = n => n <= 0 ? 'aujourd’hui' : n === 1 ? 'demain' : n < 7 ? DAYS[addDays(Date.now(), n).getDay()] : `dans ${n} jours`;
const listFr = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
function waitReason(it, rest) {
  const why = waitWhy(it, rest);
  return it.skip.length ? `${why} · sans ${listFr(it.skip.map(g => g.toLowerCase()))}, encore en récupération` : why;
}
function waitWhy(it, rest) {
  if (rest.pause && it.inDays > 0 && it.day.getTime() === rest.day.getTime()) return `Pause après ${rest.run} jours d’affilée`;
  if (it.wait.length) return `En récupération : ${listFr(it.wait.map(g => g.toLowerCase()))}`;
  if (!it.known) return 'Exercices hors bibliothèque : estimation simple';
  return it.inDays > 0 ? 'Prêt dès demain' : 'Muscles récupérés';
}

// Conseil principal ; avec un split actif, on vérifie que la séance prévue tombe assez tard
function recoveryAdvice() {
  const plan = recoveryPlan(), { rest, items } = plan;
  // Une petite séance seule n'est pas un bon conseil : on nomme la séance groupée
  const pair = plan.best && pairShort(plan.best.p, plan.best.inDays), host = pair && pair.p.parts && items.find(x => x.p.id === pair.p.id);
  const best = host ? { ...host, p: pair.p, inDays: pair.inDays } : plan.best;
  if (!best) return null;
  const sp = splitPlan();
  if (sp && sp.program) {
    const it = items.find(x => x.p.id === sp.program.id);
    if (it) {
      if (it.inDays <= sp.inDays) return { ...plan, title: `${it.p.name} ${whenLabel(sp.inDays)} : feu vert`, sub: sp.inDays ? 'Tu auras récupéré pour la séance prévue par ton split.' : 'Tu as récupéré pour la séance prévue par ton split.' };
      const alt = best.p.id !== it.p.id && best.inDays <= sp.inDays ? ` En attendant, ${best.p.name} est possible ${whenLabel(sp.inDays)}.` : '';
      return { ...plan, title: `${it.p.name} : attends plutôt ${whenLabel(it.inDays)}`, sub: `${waitReason(it, rest)}.${alt}` };
    }
  }
  if (best.inDays <= 0) return { ...plan, title: `${best.p.name} aujourd’hui`, sub: waitReason(best, rest) + '.' };
  return { ...plan, title: `${rest.doneToday ? '' : 'Repos aujourd’hui, '}${best.p.name} ${whenLabel(best.inDays)}`, sub: waitReason(best, rest) + '.' };
}

function recoveryCard() {
  if (!db.history.length) return '';
  const a = recoveryAdvice();
  if (!a) return '';
  return `<button type="button" class="card reco-card" data-go="recovery"><span class="between"><span class="label accent">Récupération</span>${I.chev}</span>
    <span class="reco-title">${esc(cap(a.title))}</span><span class="item-sub">${esc(a.sub)}</span></button>`;
}
const recoveryRow = (it, rest) => `<div class="list-item"><div class="badge ${pc(it.p.color)}">${esc(initials(it.p.name))}</div>
  <div class="col grow"><span class="item-title">${esc(it.p.name)}</span><span class="item-sub">${esc(waitReason(it, rest))}</span></div><span class="trend ${it.inDays <= 0 ? 'up' : ''}">${esc(cap(whenLabel(it.inDays)))}</span></div>`;

function viewRecovery() {
  const a = recoveryAdvice();
  const muscles = a ? MUSCLE_GROUPS.map(([g]) => [g, a.muscles[g]]).filter(([, m]) => m) : [];
  const tired = muscles.filter(([, m]) => m.tired && !m.ready).map(([g]) => g.toLowerCase());
  const unknown = [...new Set(db.history.slice(-10).flatMap(s => s.exercises.map(e => e.name)).filter(n => !findExercise(n)))];
  return `<main class="screen with-nav">
    <div class="between"><button type="button" class="icon-btn" aria-label="Retour à l’accueil" data-go="home">${I.back}</button><span class="item-title">Récupération</span><div style="width:44px"></div></div>
    ${a && db.history.length ? `<section class="card reco-card"><span class="label accent">Conseil</span><span class="reco-title">${esc(cap(a.title))}</span><span class="item-sub">${esc(a.sub)}</span></section>
    <section class="stack"><h2 class="h2">Quand faire chaque séance</h2>${a.items.map(it => recoveryRow(it, a.rest)).join('')}</section>
    ${muscles.length ? `<section class="stack"><h2 class="h2">Tes muscles</h2><div class="mbars">${muscles.map(([g, m]) => `<div class="mbar reco ${m.ready ? 'ok' : 'low'}">
      <span class="mbar-name">${g}</span><span class="mbar-track" aria-hidden="true"><i class="mbar-fill" style="width:${m.pct}%"></i></span><span class="reco-day">${m.ready ? 'Prêt' : esc(cap(whenLabel(dayDiff(m.day, Date.now()))))}</span></div>`).join('')}</div></section>` : ''}
    ${tired.length ? `<p class="muted reco-note">Tes performances ont baissé à la dernière séance (${esc(listFr(tired))}) : un jour de repos a été ajouté.</p>` : ''}
    ${unknown.length ? `<p class="muted reco-note">Non pris en compte, car absents de la bibliothèque : ${esc(listFr(unknown))}.</p>` : ''}
    <p class="muted reco-note">Estimation d’après tes séries par muscle, leur enchaînement et l’évolution de tes charges. Elle ne connaît ni ton sommeil ni tes courbatures : en cas de douleur ou de grosse fatigue, repose-toi.</p>`
    : '<div class="empty">Termine une première séance pour obtenir un conseil.</div>'}
  </main>${nav('home')}`;
}
// Fin de séance : quand refaire la même, et laquelle enchaîner
function recoveryRecap(s) {
  if (db.history[db.history.length - 1] !== s || dayDiff(Date.now(), s.start) > 1) return '';
  const { items, rest } = recoveryPlan();
  const same = items.find(x => x.p.id === s.programId), next = items.find(x => x.p.id !== s.programId);
  if (!same && !next) return '';
  return `<section class="stack"><h2 class="h2">Et ensuite ?</h2>
    ${next ? `<span class="day-name">Séance à enchaîner</span>${recoveryRow(next, rest)}` : ''}
    ${same ? `<span class="day-name">Refaire la même</span>${recoveryRow(same, rest)}` : ''}</section>`;
}

/* ============ Séance ============ */
// Charge suggérée (double progression) : si toutes les séries de la dernière fois ont atteint
// l'objectif de reps, on ajoute un palier de charge ; sinon même charge, une rep de plus visée.
function suggestFor(name, target, count) {
  const prev = lastSetsFor(name);
  if (!prev) return null;
  const at = i => prev[Math.min(i, prev.length - 1)];
  const lib = findExercise(name), equip = lib ? lib.equip : '';
  const loaded = prev.some(p => p.kg > 0);
  const hit = prev.length >= count && prev.every(p => p.reps >= target);
  const inc = !hit || !loaded ? 0 : /Haltère/.test(equip) ? 2 : /Kettlebell/.test(equip) ? 4 : 2.5;
  const sets = Array.from({ length: count }, (_, i) => {
    const p = at(i);
    if (inc) return { kg: p.kg > 0 ? p.kg + inc : p.kg, reps: target };
    // Objectif pas atteint : même charge, une rep de plus (sans dépasser l'objectif) ; poids du corps réussi : une rep de plus
    return { kg: p.kg, reps: hit && !loaded ? p.reps + 1 : p.reps >= target ? target : p.reps + 1 };
  });
  return { sets, inc, hit };
}

// Exercice d'un programme → exercice de séance, avec les charges suggérées
function sessionExercise(e) {
  const n = Math.max(1, e.sets), sug = suggestFor(e.name, e.reps, n);
  return {
    name: e.name, rest: e.rest, target: e.reps, ss: !!e.ss, inc: sug ? sug.inc : 0,
    sets: Array.from({ length: n }, (_, i) => ({ kg: sug ? sug.sets[i].kg : null, reps: null, sr: sug ? sug.sets[i].reps : null, done: false })),
  };
}
function startSession(programId, withId) {
  const main = db.programs.find(x => x.id === programId), small = withId && db.programs.find(x => x.id === withId);
  const p = main && small ? joinPrograms(main, small) : main;
  if (!p || !p.exercises.length) { toast('Ce programme n’a aucun exercice'); return; }
  db.active = {
    id: uid(), programId: p.id, ...(p.parts ? { withId: small.id } : {}), name: p.name, start: Date.now(), idx: 0, rest: null,
    exercises: p.exercises.map(sessionExercise),
  };
  save(); unlockAudio(); keepAwake(); go('session');
}

function validateSet(i, from) {
  const a = db.active, ex = a.exercises[a.idx], s = ex.sets[i];
  if (s.done) { s.done = false; save(); render(); return; }
  const prev = lastSetsFor(ex.name) || [];
  if (s.kg == null) s.kg = prev[i] ? prev[i].kg : 0;
  if (s.reps == null) s.reps = s.sr != null ? s.sr : prev[i] ? prev[i].reps : ex.target;
  // Record : au-dessus de l'historique et des séries déjà validées aujourd'hui (même règle que finishSession)
  const best = bestFor(ex.name, null), record = !!best && s.kg > Math.max(best.kg, ...doneSets(ex).map(x => x.kg || 0));
  s.done = true;
  celebrateSet(from, s, doneSets(ex).length - 1, record, ex.name);
  // Pré-remplir la série suivante avec la même charge
  const nxt = ex.sets[i + 1];
  if (nxt && !nxt.done && nxt.kg == null) nxt.kg = s.kg;
  const allDone = a.exercises.every(x => x.sets.every(y => y.done));
  const [g0, g1] = ssGroup(a.exercises, a.idx);
  if (g1 > g0) {
    // Superset : on passe à l'exercice suivant du même tour sans repos ; la pause vient après le dernier
    const tgt = ssTarget(a.exercises, g0, g1);
    if (tgt && tgt.si === i && tgt.x > a.idx) { a.idx = tgt.x; save(); go('session'); toast(`Enchaîne : ${a.exercises[tgt.x].name}`); return; }
    a.idx = tgt ? tgt.x : g1;
    const rest = a.exercises[g1].rest;
    if (!allDone && rest > 0) {
      a.rest = { endsAt: Date.now() + rest * 1000, total: rest, label: `Superset · tour ${i + 1} validé` };
      save(); unlockAudio(); go('rest');
    } else { save(); render(); bumpSet(i); }
    return;
  }
  if (!allDone && ex.rest > 0) {
    a.rest = { endsAt: Date.now() + ex.rest * 1000, total: ex.rest, label: `Série ${i + 1} validée · ${isTimed(ex) ? `${s.kg > 0 ? fmtKg(s.kg) + ' kg × ' : ''}${s.reps} s` : `${fmtKg(s.kg)} kg × ${s.reps}`}` };
    save(); unlockAudio(); go('rest');
  } else { save(); render(); bumpSet(i); }
}

/* Chrono des exercices tenus (gainage…) : préparation, puis décompte ; la série se valide seule à la fin.
   ui.hold = { i: série, startsAt: début réel, total: secondes visées, go: départ signalé,
   sides: nombre de côtés à faire (planche latérale : 2), side: côté en cours } */
const HOLD_PREP = 5;
const isTimed = ex => !!(findExercise(ex.name) || {}).sec;
function startHold() {
  const a = db.active, ex = a.exercises[a.idx], i = ex.sets.findIndex(s => !s.done);
  if (i < 0) return;
  const s = ex.sets[i], p = (lastSetsFor(ex.name) || [])[i];
  a.rest = null; save(); unlockAudio(); keepAwake();
  go('hold', { hold: { i, startsAt: Date.now() + HOLD_PREP * 1000, total: s.reps || s.sr || (p && p.reps) || Number(ex.target) || 30, go: false, side: 1, sides: findExercise(ex.name).sides || 1 } });
}
// done : temps atteint ; sinon arrêt avant la fin, qui enregistre les secondes tenues (rien pendant la préparation)
function endHold(done) {
  const h = ui.hold, a = db.active, held = Math.floor((Date.now() - h.startsAt) / 1000);
  if (!done && held < 1) { ui.hold = null; go('session', null, 'prev'); return; }
  if (h.side < h.sides) { // autre côté, aussi longtemps que le premier
    if (!done) h.total = Math.min(held, h.total);
    h.side++; h.go = false; h.startsAt = Date.now() + HOLD_PREP * 1000; render(); return;
  }
  ui.hold = null; ui.view = 'session';
  const s = a.exercises[a.idx].sets[h.i];
  s.reps = done ? h.total : Math.min(held, h.total);
  validateSet(h.i, null);
}
// Affichage du moment : préparation (compte à rebours) ou effort (temps restant)
function holdState() {
  const h = ui.hold, t = (Date.now() - h.startsAt) / 1000, prep = t < 0;
  return { prep, left: prep ? -t : h.total - t, part: prep ? 1 : Math.max(0, 1 - t / h.total) };
}
let lastHoldSec = 0;
function tickHold() {
  const h = ui.hold, st = holdState(), visible = document.visibilityState === 'visible';
  if (!st.prep && !h.go) { h.go = true; render(); if (visible) { beep([0]); bigWord('GO !'); } return; }
  if (!st.prep && st.left <= 0) { if (visible) beep(); endHold(true); return; }
  const n = Math.ceil(st.left), el = $app.querySelector('[data-tick="hold"]');
  if (el) el.textContent = st.prep ? n : mmss(n);
  const ring = $app.querySelector('[data-tick="hold-ring"]');
  if (ring) ring.setAttribute('stroke-dashoffset', 2 * Math.PI * 132 * (1 - st.part));
  if (n !== lastHoldSec) { lastHoldSec = n; if (n <= 3 && visible) { fxClass(el, 'fx-bump'); sfx.tick(); } }
}
function viewHold() {
  const a = db.active, h = ui.hold, ex = a.exercises[a.idx], st = holdState(), C = 2 * Math.PI * 132, n = Math.ceil(st.left);
  return `<div class="rest">
    <div class="between">
      <button type="button" class="icon-btn" aria-label="Annuler le chrono" data-action="hold-cancel">${I.back}</button>
      <span class="rest-badge">Série ${h.i + 1} / ${ex.sets.length}${h.sides > 1 ? ` · côté ${h.side} / ${h.sides}` : ''}</span>
      <div style="width:44px"></div>
    </div>
    <div class="col" style="align-items:center;gap:18px">
      <h1 class="ex-title" style="text-align:center">${esc(ex.name)}</h1>
      <span class="label ${st.prep ? '' : 'accent'}" style="letter-spacing:.14em" role="status">${st.prep ? (h.side > 1 ? 'Change de côté' : 'Mets-toi en position') : 'Tiens bon'}</span>
      <div class="ring">
        <svg viewBox="0 0 300 300" aria-hidden="true">
          <circle class="track" cx="150" cy="150" r="132" fill="none" stroke-width="18"/>
          <circle class="fg" data-tick="hold-ring" cx="150" cy="150" r="132" fill="none" stroke-width="18" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - st.part)}" transform="rotate(-90 150 150)"/>
        </svg>
        <div class="col" style="align-items:center;gap:0"><span class="ring-time num" data-tick="hold" role="timer" aria-live="off">${st.prep ? n : mmss(n)}</span><span class="muted" style="font-size:14px">objectif ${h.total} s</span></div>
      </div>
      <div class="grid2"><button type="button" class="big-btn" data-action="hold-adj" data-d="-5">−5 s</button><button type="button" class="big-btn" data-action="hold-adj" data-d="5">+5 s</button></div>
    </div>
    <button type="button" class="btn ${st.prep ? 'secondary' : ''}" data-action="${st.prep ? 'hold-cancel' : 'hold-stop'}">${st.prep ? 'Annuler' : h.side < h.sides ? 'Arrêter ce côté' : 'Arrêter et valider'}</button>
  </div>`;
}
const bumpSet = i => fxClass($app.querySelectorAll('.check')[i], 'fx-bump');

// Indices [début, fin] du superset contenant l'exercice x (ex.ss = enchaîné avec le suivant)
function ssGroup(list, x) {
  let a = x, b = x;
  while (a > 0 && list[a - 1].ss) a--;
  while (b < list.length - 1 && list[b].ss) b++;
  return [a, b];
}
// Prochaine série d'un superset : plus petit numéro de série non faite, puis premier exercice du tour
function ssTarget(list, g0, g1) {
  let best = null;
  for (let x = g0; x <= g1; x++) {
    const si = list[x].sets.findIndex(y => !y.done);
    if (si >= 0 && (!best || si < best.si)) best = { x, si };
  }
  return best;
}

function nextUp() {
  const a = db.active;
  for (let x = a.idx; x < a.exercises.length; x++) {
    const ex = a.exercises[x], si = ex.sets.findIndex(s => !s.done);
    if (si >= 0) return { ex, si, prev: (lastSetsFor(ex.name) || [])[si] };
  }
  return null;
}

// Records battus par ces exercices, par rapport aux séances précédant beforeId (null : toutes)
const recordsOf = (exercises, beforeId) => [...new Set(exercises.filter(e => {
  const best = bestFor(e.name, beforeId), top = Math.max(...e.sets.map(s => s.kg));
  return best ? top > best.kg : false;
}).map(e => e.name))];

/* Changer d'exercice : la bibliothèque sert de sélecteur, ui.lib.swap dit où va le choix
   { to: 'session', x } séance en cours · { to: 'past', id, x, view } séance terminée · { to: 'add' } ajout en fin de séance */
function swapTarget() {
  const w = ui.lib.swap, s = !w ? null : w.to === 'past' ? db.history.find(h => h.id === w.id) : db.active;
  return s && w.x != null ? s.exercises[w.x] : null;
}
function openSwap(swap, group) {
  ui.lib = { group, q: '', pick: true, swap };
  const ex = swapTarget(), e = ex && findExercise(ex.name);
  if (e) ui.lib.group = e.group;
  go('library', { confirm: null });
}
function closeSwap() {
  const w = ui.lib.swap;
  ui.lib.pick = false; ui.lib.swap = null;
  go(w.to === 'past' ? w.view : 'session', null, 'prev');
  $app.querySelector('.fix')?.scrollIntoView({ block: 'center' });
}
function applySwap(e) {
  const w = ui.lib.swap, a = db.active, old = swapTarget();
  if (w.to === 'add') {
    if (a) { a.exercises.push(sessionExercise(exEntry(e))); a.idx = a.exercises.length - 1; save(); }
  } else if (old && old.name !== e.name) {
    if (w.to === 'past') {
      const s = db.history.find(h => h.id === w.id);
      old.name = e.name; s.records = recordsOf(s.exercises, s.id);
      ui.fix = { id: w.id, x: w.x };
    } else {
      // Les séries validées sont gardées ; les autres prennent les charges suggérées du nouvel exercice
      const n = sessionExercise({ ...exEntry(e), sets: old.sets.length, ss: old.ss });
      n.sets = n.sets.map((x, i) => old.sets[i].done ? { ...old.sets[i], sr: x.sr } : x);
      a.exercises[w.x] = n;
    }
    save(); toast(`${w.to === 'past' ? 'Corrigé' : 'Remplacé'} : ${e.name}`);
  }
  closeSwap();
}
const swapPastBtn = (s, x, view) => `<button type="button" class="link-btn" data-action="swap-past" data-id="${esc(s.id)}" data-x="${x}" data-view="${view}" aria-label="Changer l’exercice ${esc(s.exercises[x].name)}">Changer</button>`;
// Après une correction : charges et reps modifiables, car celles de l'ancien exercice ne conviennent pas toujours
function fixFields(s, x) {
  if (!ui.fix || ui.fix.id !== s.id || ui.fix.x !== x) return '';
  const e = s.exercises[x], unit = (findExercise(e.name) || {}).sec ? 'Secondes' : 'Répétitions';
  return `<div class="fix"><span class="item-sub">Vérifie tes séries (kg × ${unit.toLowerCase()})</span>
    ${e.sets.map((y, i) => `<div class="row" style="gap:8px"><span class="set-n">${i + 1}</span>
      <input class="input num grow" inputmode="decimal" data-fix="${i}" data-f="kg" value="${fmtKg(y.kg)}" aria-label="Poids série ${i + 1}"><span class="muted">×</span>
      <input class="input num grow" inputmode="numeric" data-fix="${i}" data-f="reps" value="${y.reps}" aria-label="${unit} série ${i + 1}"></div>`).join('')}
    <button type="button" class="btn secondary small" data-action="fix-done">C’est bon</button></div>`;
}

function finishSession() {
  const a = db.active;
  const exercises = a.exercises.filter(e => doneSets(e).length).map(e => ({ name: e.name, sets: doneSets(e).map(s => ({ kg: s.kg || 0, reps: s.reps || 0, done: true })) }));
  if (!exercises.length) {
    db.active = null; save(); releaseAwake(); go('home'); toast('Séance annulée (aucune série validée)'); return;
  }
  const records = recordsOf(exercises, null);
  db.history.push({ id: a.id, programId: a.programId, ...(a.withId ? { withId: a.withId } : {}), name: a.name, start: a.start, end: Date.now(), exercises, records });
  db.active = null; save(); releaseAwake();
  go('recap', { detailId: a.id });
  confetti(records.length ? 110 : 70); sfx.finish(); buzz([40, 60, 40, 60, 120]);
}

// Texte à coller dans l'application Alimentation : tout l'historique, réduit à ce qui lui sert.
async function copyForFood() {
  const text = JSON.stringify({
    app: 'muscu',
    history: db.history.map(s => ({ id: s.id, name: s.name, start: s.start, end: s.end, sets: sessionSets(s) })),
    weights: (db.weights || []).map(w => ({ id: w.id, d: w.d, kg: w.kg })),
  });
  try { await navigator.clipboard.writeText(text); toast('Copié. Dans Alimentation : « Coller ma séance »'); }
  catch (e) { toast('Copie impossible sur ce navigateur'); }
}

/* ============ Son, vibration, écran allumé ============ */
let actx = null;
function unlockAudio() {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch (e) { /* audio indisponible */ }
}
function beep(times = [0, 0.25, 0.5]) {
  if (!actx) return;
  times.forEach((t, i) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = i === 2 ? 1320 : 880; o.type = 'sine';
    g.gain.setValueAtTime(0.0001, actx.currentTime + t);
    g.gain.exponentialRampToValueAtTime(0.4, actx.currentTime + t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + 0.2);
    o.connect(g).connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 0.22);
  });
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}
let wakeLock = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch (e) { /* refusé */ }
}
function releaseAwake() { try { wakeLock && wakeLock.release(); } catch (e) {} wakeLock = null; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (db.active) keepAwake(); tick(); } });

/* ============ Rendu ============ */
// .enter déclenche les animations d'arrivée ; un simple render() la retire pour ne pas les rejouer
let enterTimer;
function go(view, extra, dir = 'next') {
  Object.assign(ui, { view }, extra || {});
  render();
  $app.dataset.dir = dir; $app.classList.add('enter');
  clearTimeout(enterTimer); enterTimer = setTimeout(() => $app.classList.remove('enter'), 1500);
  if (ui.view === 'recap' || ui.view === 'profile') countUp($app);
  window.scrollTo(0, 0);
}

function nav(active) {
  const items = [['home', 'Accueil', I.home], ['programs', 'Programmes', I.dumbbell], ['library', 'Exercices', I.book], ['history', 'Historique', I.chart], ['profile', 'Profil', I.user]];
  return `<nav class="nav" aria-label="Navigation principale"><div class="nav-inner">${items.map(([v, l, ic]) =>
    `<button type="button" data-go="${v}" class="${active === v ? 'active' : ''}" ${active === v ? 'aria-current="page"' : ''}>${ic}${l}</button>`).join('')}</div></nav>`;
}

function programItem(p) {
  return `<button type="button" class="list-item" data-action="edit-program" data-id="${p.id}">
    <div class="badge ${pc(p.color)}">${esc(initials(p.name))}</div>
    <div class="col grow"><span class="item-title">${esc(p.name)}</span><span class="item-sub">${esc((p.tags || []).join(', ') || 'Sans groupe')} · ${p.exercises.length} exercice${p.exercises.length > 1 ? 's' : ''}</span></div>${I.chev}</button>`;
}

function viewHome() {
  const now = new Date();
  const week = weekDays(), done = week.filter(d => d.done).length;
  const plan = splitPlan();
  // Sans split : la séance dont les muscles ont récupéré en premier, sinon la rotation habituelle
  const reco = !plan && db.history.length ? recoveryPlan().best : null;
  const planned = plan ? plan.program : reco ? reco.p : nextProgram();
  // Une petite séance est groupée avec une vraie ; le jour prévu par un split ne bouge pas
  const pick = pairShort(planned, plan ? plan.inDays : reco ? reco.inDays : 0, !!plan), p = pick.p;
  const goal = plan ? splitCount(plan.sp) : db.settings.weeklyGoal;
  const name = db.settings.name.trim();
  const others = db.programs.filter(x => !p || !(p.parts || [p]).some(y => y.id === x.id));
  let hero = '';
  if (p) {
    const sets = p.exercises.reduce((n, e) => n + Number(e.sets || 0), 0);
    const mins = programDuration(p).min;
    hero = `<section class="card hero">
      <div class="between"><span class="label accent">${esc(plan ? plan.label : reco ? 'Conseillé ' + whenLabel(pick.inDays) : 'Au programme')}</span><span class="muted" style="font-size:13px;white-space:nowrap">~${mins} min</span></div>
      <h1 class="hero-title">${esc(p.name)}</h1>
      ${p.tags && p.tags.length ? `<div class="chips">${p.tags.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>` : ''}
      <div class="stats"><div><b>${p.exercises.length}</b><span>exercices</span></div><div><b>${sets}</b><span>séries</span></div><div><b>${daysSince(p.id)}</b><span>dernière fois</span></div></div>
      <button type="button" class="btn" data-action="start" data-id="${p.id}" ${p.parts ? `data-with="${esc(p.parts[1].id)}"` : ''}>${I.play} Démarrer la séance</button>
      ${p.parts ? `<button type="button" class="text-btn" data-action="start" data-id="${esc(p.parts[1].id)}">Seulement ${esc(p.parts[1].name)} (~${programDuration(p.parts[1]).min} min)</button>` : ''}
    </section>`;
  } else if (plan) {
    hero = `<div class="empty">Ton split « ${esc(plan.sp.name)} » ne contient aucune séance.<br><button type="button" class="btn small" style="margin-top:14px" data-action="edit-split" data-id="${plan.sp.id}">Modifier le split</button></div>`;
  } else {
    hero = `<div class="empty">Aucun programme pour l’instant.<br><button type="button" class="btn small" style="margin-top:14px" data-action="new-program">Créer un programme</button></div>`;
  }
  const dayLabel = d => `${cap(d.name)}${d.plan ? ' : ' + d.plan.name : activeSplit() ? ' : repos' : ''}${d.done ? ', séance faite' : ''}${d.today ? ' (aujourd’hui)' : ''}`;
  const dot = d => d.done ? `<div class="dot done">${I.check()}</div>`
    : d.plan ? `<div class="dot plan ${pc(d.plan.color)}">${esc(initials(d.plan.name))}</div>`
    : `<div class="dot"></div>`;
  return `<main class="screen with-nav">
    <div class="between">
      <div class="row"><div class="avatar">${esc(name ? name[0].toUpperCase() : 'M')}</div>
        <div class="col"><span class="muted" style="font-size:13px">${DAYS[now.getDay()][0].toUpperCase() + DAYS[now.getDay()].slice(1)} ${now.getDate()} ${MONTHS[now.getMonth()]}</span>
        <span style="font-size:18px;font-weight:700">${name ? 'Salut ' + esc(name) : 'Salut !'}</span></div></div>
    </div>
    ${db.active ? `<button type="button" class="resume" data-go="session"><span class="grow"><span class="label accent">Séance en cours</span><br><span class="item-title">${esc(db.active.name)}</span></span>${I.chev}</button>${restMini('home')}` : ''}
    <section class="stack">
      <div class="between"><span class="label">Cette semaine</span><span class="muted" style="font-size:13px"><b style="color:var(--text)">${done}</b> / ${goal} séances</span></div>
      <div class="week">${week.map(d => `<div class="day ${d.today ? 'today' : ''}" role="img" aria-label="${esc(dayLabel(d))}"><span aria-hidden="true">${d.letter}</span>${dot(d)}</div>`).join('')}</div>
      ${plan ? '' : `<button type="button" class="text-btn" style="align-self:flex-start" data-go="splits">Planifier ma semaine avec un split ›</button>`}
    </section>
    ${hero}
    ${gymCard(p, pick.inDays, pick.alone)}
    ${recoveryCard()}
    ${coachCard()}
    ${weighCard()}
    ${others.length ? `<section class="stack"><div class="between"><h2 class="h2">Mes programmes</h2><button type="button" class="text-btn" data-go="programs">Tout voir</button></div>
      ${others.map(o => `<div class="row" style="gap:8px">${programItem(o).replace('class="list-item"', 'class="list-item grow"')}<button type="button" class="icon-btn ink" aria-label="Démarrer ${esc(o.name)}" data-action="start" data-id="${o.id}">${I.play}</button></div>`).join('')}</section>` : ''}
  </main>${nav('home')}`;
}

// Les 7 jours d'un split en pastilles (initiales du programme, ou vide pour le repos)
function splitWeek(days) {
  const t = todayIdx();
  return `<div class="split-week" aria-hidden="true">${days.map((id, i) => {
    const p = db.programs.find(x => x.id === id);
    return `<div class="split-day ${i === t ? 'today' : ''}"><span>${'LMMJVSD'[i]}</span><div class="badge ${p ? pc(p.color) : 'off'}">${p ? esc(initials(p.name)) : '–'}</div></div>`;
  }).join('')}</div>`;
}
const splitSummary = sp => sp.days.map((_, i) => splitProgram(sp, i)).map((p, i) => cap(WEEK[i]) + ' : ' + (p ? p.name : 'repos')).join(', ');

function viewPrograms() {
  const sp = activeSplit();
  return `<main class="screen with-nav">
    <div class="between"><h1 class="title-xl">Programmes</h1><button type="button" class="icon-btn ink" aria-label="Nouveau programme" data-action="new-program">${I.plus}</button></div>
    <section class="stack">
      <div class="between"><h2 class="h2">Mon split</h2><button type="button" class="text-btn" data-go="splits">${db.splits.length ? 'Gérer les splits' : 'Modèles'}</button></div>
      ${sp ? `<button type="button" class="card split-card" data-action="edit-split" data-id="${sp.id}" aria-label="Modifier le split ${esc(sp.name)} — ${esc(splitSummary(sp))}">
          <div class="between"><span class="item-title">${esc(sp.name)}</span><span class="item-sub">${splitCount(sp)} séance${splitCount(sp) > 1 ? 's' : ''} / sem. ${I.chev}</span></div>
          ${splitWeek(sp.days)}</button>`
        : `<button type="button" class="dashed" data-go="splits">+ Organiser ma semaine (split)</button>`}
    </section>
    <section class="stack">
      <h2 class="h2">Mes programmes</h2>
      ${db.programs.length ? db.programs.map(programItem).join('') : '<div class="empty">Aucun programme. Appuie sur + pour en créer un.</div>'}
    </section>
  </main>${nav('programs')}`;
}

function viewSplits() {
  const act = db.settings.activeSplit;
  return `<main class="screen with-nav">
    <div class="between"><button type="button" class="icon-btn" aria-label="Retour aux programmes" data-go="programs">${I.back}</button><span class="item-title">Splits</span><div style="width:44px"></div></div>
    <p class="muted" style="font-size:14px;line-height:1.5">Un split répartit tes programmes sur la semaine. L’accueil te propose alors la séance prévue chaque jour.</p>
    ${db.splits.length ? `<section class="stack"><h2 class="h2">Mes splits</h2>
      ${db.splits.map(s => `<button type="button" class="list-item" data-action="edit-split" data-id="${s.id}" aria-label="${esc(s.name)}${s.id === act ? ', actif' : ''} — ${esc(splitSummary(s))}">
        <div class="col grow" style="gap:10px"><div class="between"><span class="item-title">${esc(s.name)}</span>${s.id === act ? '<span class="active-tag">Actif</span>' : `<span class="item-sub">${splitCount(s)} séances</span>`}</div>${splitWeek(s.days)}</div></button>`).join('')}
    </section>` : ''}
    <section class="stack"><h2 class="h2">Partir d’un modèle</h2>
      ${SPLIT_TEMPLATES.map(t => `<button type="button" class="list-item" data-action="split-tpl" data-id="${t.id}">
        <div class="col grow" style="gap:10px"><div class="col"><span class="item-title">${esc(t.name)}</span><span class="item-sub">${esc(t.sub)}</span></div>
        <div class="split-week" aria-hidden="true">${t.days.map((d, i) => `<div class="split-day"><span>${'LMMJVSD'[i]}</span><div class="badge ${d ? pc(TEMPLATE_PROGRAMS[d].color) : 'off'}">${d ? esc(initials(d)) : '–'}</div></div>`).join('')}</div></div>${I.plus}</button>`).join('')}
      <button type="button" class="dashed" data-action="new-split">+ Split personnalisé</button>
    </section>
  </main>${nav('programs')}`;
}

function viewSplitEdit() {
  const d = ui.splitDraft;
  if (!d) return viewSplits();
  const n = d.days.filter(id => db.programs.some(p => p.id === id)).length;
  const isActive = db.settings.activeSplit === d.id;
  return `<main class="screen">
    <div class="between"><button type="button" class="icon-btn" aria-label="Retour" data-go="splits">${I.back}</button>
      <span class="item-title">${d.isNew ? 'Nouveau split' : 'Modifier le split'}</span><div style="width:44px"></div></div>
    <label class="field"><span>Nom</span><input class="input" data-sbind="name" value="${esc(d.name)}" placeholder="Push Pull Legs" autocomplete="off"></label>
    <section class="stack">
      <div class="between"><h2 class="h2">Semaine</h2><span class="muted" style="font-size:13px">${n} séance${n > 1 ? 's' : ''} · ${7 - n} repos</span></div>
      ${d.days.map((id, i) => { const p = db.programs.find(x => x.id === id); return `<div class="day-row">
        <div class="badge ${p ? pc(p.color) : 'off'}" aria-hidden="true">${p ? esc(initials(p.name)) : '–'}</div>
        <label class="grow col" style="gap:4px"><span class="day-name">${cap(WEEK[i])}</span>
          <span class="select-wrap"><select class="input" data-split-day="${i}">
            <option value="">Repos</option>${db.programs.map(x => `<option value="${x.id}" ${x.id === id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}
          </select>${I.down}</span></label></div>`; }).join('')}
      ${db.programs.length ? '' : '<div class="empty">Crée d’abord un programme pour pouvoir le placer dans ta semaine.</div>'}
    </section>
    <div class="stack" style="margin-top:6px">
      <button type="button" class="btn" data-action="save-split">${d.isNew || !isActive ? 'Enregistrer et activer' : 'Enregistrer'}</button>
      ${d.isNew ? '' : `${isActive ? `<button type="button" class="btn secondary" data-action="deactivate-split">Désactiver ce split</button>` : ''}
      <button type="button" class="btn danger" data-action="del-split">${ui.confirm === 'del-split' ? 'Confirmer la suppression' : 'Supprimer le split'}</button>`}
    </div>
  </main>`;
}

function viewEdit() {
  const d = ui.draft;
  const colorBtns = COLORS.map((k, i) =>
    `<button type="button" class="color-pick ${pc(k)}" data-action="color" data-c="${k}" aria-label="Couleur ${i + 1}" aria-pressed="${d.color === k}">${esc(initials(d.name || '?'))}</button>`).join('');
  return `<main class="screen">
    <div class="between"><button type="button" class="icon-btn" aria-label="Retour" data-action="cancel-edit">${I.back}</button>
      <span class="item-title">${d.isNew ? 'Nouveau programme' : 'Modifier'}</span><div style="width:44px"></div></div>
    <label class="field"><span>Nom</span><input class="input" data-bind="name" value="${esc(d.name)}" placeholder="Push A" autocomplete="off"></label>
    <label class="field"><span>Groupes musculaires (séparés par des virgules)</span><input class="input" data-bind="tags" value="${esc(d.tags)}" placeholder="Pecs, Épaules, Triceps" autocomplete="off"></label>
    <div class="field"><span>Couleur</span><div class="row" style="gap:8px">${colorBtns}</div></div>
    <div class="stack">
      <h2 class="h2">Exercices</h2>
      ${d.exercises.map((e, i, all) => {
        const linked = e.ss && i < all.length - 1, closes = !linked && i > 0 && all[i - 1].ss;
        return `<div class="ex-edit ${linked || closes ? 'in-ss' : ''}">
        ${linked && (i === 0 || !all[i - 1].ss) ? '<span class="ss-tag">Superset</span>' : ''}
        <div class="row" style="gap:8px"><label class="grow"><span class="sr">Nom de l’exercice ${i + 1}</span><input class="input" data-bind="ex.${i}.name" value="${esc(e.name)}" placeholder="Nom de l’exercice" autocomplete="off"></label>
        <div class="mini"><button type="button" aria-label="Monter" data-action="ex-up" data-i="${i}">${I.up}</button><button type="button" aria-label="Descendre" data-action="ex-down" data-i="${i}">${I.dn}</button><button type="button" aria-label="Supprimer" class="del" data-action="ex-del" data-i="${i}">${I.x}</button></div></div>
        <div class="grid3">
          <label class="field"><span>Séries</span><input class="input num" inputmode="numeric" data-bind="ex.${i}.sets" value="${esc(e.sets)}"></label>
          <label class="field"><span>Reps</span><input class="input num" inputmode="numeric" data-bind="ex.${i}.reps" value="${esc(e.reps)}"></label>
          ${linked
            ? `<div class="field"><span>Repos</span><div class="input num ss-none">Aucun</div></div>`
            : `<label class="field"><span>${closes ? 'Repos après (s)' : 'Repos (s)'}</span><input class="input num" inputmode="numeric" data-bind="ex.${i}.rest" value="${esc(e.rest)}"></label>`}
        </div></div>
        ${i < all.length - 1 ? `<button type="button" class="link-btn ${linked ? 'on' : ''}" data-action="ex-link" data-i="${i}" aria-pressed="${!!linked}">${linked ? '⇣ Enchaîné sans repos · délier' : '+ Enchaîner en superset'}</button>` : ''}`;
      }).join('')}
      <div class="grid2" style="gap:8px"><button type="button" class="dashed" data-action="lib-pick">+ Depuis la bibliothèque</button><button type="button" class="dashed" data-action="ex-add">+ Exercice libre</button></div>
    </div>
    <div class="stack" style="margin-top:6px">
      <button type="button" class="btn" data-action="save-program">Enregistrer</button>
      ${d.isNew ? '' : `<button type="button" class="btn secondary" data-action="start" data-id="${d.id}">${I.play} Démarrer ce programme</button>
      <button type="button" class="btn danger" data-action="del-program">${ui.confirm === 'del-program' ? 'Confirmer la suppression' : 'Supprimer le programme'}</button>`}
    </div>
  </main>`;
}

/* ============ Bibliothèque d'exercices ============ */
function libMatches() {
  const q = normName(ui.lib.q);
  return EXERCISES.filter(e => (ui.lib.group === 'Tous' || e.group === ui.lib.group) &&
    (!q || normName(e.name).includes(q) || e.muscles.some(m => normName(m).includes(q)) || normName(e.equip).includes(q)));
}
function libList() {
  const list = libMatches();
  if (!list.length) return '<div class="empty">Aucun exercice ne correspond.</div>';
  return list.map(e => `<div class="row" style="gap:8px"><button type="button" class="list-item grow ex-item" data-action="open-ex" data-id="${esc(e.id)}">
    <div class="fig-thumb">${exerciseSvg(e, { animate: false, label: false })}</div>
    <div class="col grow"><span class="item-title">${esc(e.name)}</span><span class="item-sub">${esc(e.muscles.join(', '))} · ${esc(e.equip)}</span></div>${ui.lib.pick ? '' : I.chev}</button>
    ${ui.lib.pick ? `<button type="button" class="icon-btn ink" aria-label="${swapTarget() ? 'Choisir' : 'Ajouter'} ${esc(e.name)}" data-action="pick-ex" data-id="${esc(e.id)}">${swapTarget() ? I.check(3) : I.plus}</button>` : ''}</div>`).join('');
}
function viewLibrary() {
  const pick = ui.lib.pick, swap = pick && ui.lib.swap, old = swap && swapTarget(), kept = old && swap.to === 'session' ? doneSets(old).length : 0;
  const groups = ['Tous', ...GROUPS];
  return `<main class="screen ${pick ? '' : 'with-nav'}">
    ${pick
      ? `<div class="between"><button type="button" class="icon-btn" aria-label="Retour" data-action="pick-cancel">${I.back}</button><span class="item-title">${old ? 'Changer d’exercice' : 'Ajouter un exercice'}</span><div style="width:44px"></div></div>
        ${old ? `<p class="muted" style="margin:0">À la place de <b>${esc(old.name)}</b>.${kept ? ` ${kept > 1 ? `Tes ${kept} séries validées passeront` : 'Ta série validée passera'} sur le nouvel exercice.` : ''}</p>` : ''}`
      : '<h1 class="title-xl">Exercices</h1>'}
    <label><span class="sr">Rechercher un exercice</span><input class="input" type="search" data-lib-q value="${esc(ui.lib.q)}" placeholder="Rechercher (nom, muscle, matériel)" autocomplete="off" enterkeyhint="search"></label>
    <div class="tabs" role="tablist">${groups.map(g => `<button type="button" class="tab ${ui.lib.group === g ? 'active' : ''}" data-action="lib-group" data-g="${esc(g)}" aria-pressed="${ui.lib.group === g}">${esc(g)}</button>`).join('')}</div>
    <div class="stack" id="lib-list">${libList()}</div>
  </main>${pick ? '' : nav('library')}`;
}
function viewExercise() {
  const e = findExercise(ui.exId);
  if (!e) return viewLibrary();
  const pick = ui.lib.pick;
  const inProg = p => p.exercises.some(x => normName(x.name) === normName(e.name));
  const progs = ui.addOpen && !pick ? `<div class="stack add-list">${db.programs.length ? db.programs.map(p => `<button type="button" class="list-item" data-action="add-to-prog" data-id="${p.id}">
      <div class="badge ${pc(p.color)}">${esc(initials(p.name))}</div><div class="col grow"><span class="item-title">${esc(p.name)}</span><span class="item-sub">${p.exercises.length} exercice${p.exercises.length > 1 ? 's' : ''}${inProg(p) ? ' · déjà dedans' : ''}</span></div>${I.plus}</button>`).join('')
      : '<div class="empty">Aucun programme.</div>'}
      <button type="button" class="dashed" data-action="new-prog-with-ex">+ Nouveau programme avec cet exercice</button></div>` : '';
  return `<main class="screen ${pick ? '' : 'with-nav'}">
    <div class="between"><button type="button" class="icon-btn" aria-label="Retour" data-action="ex-back">${I.back}</button><span class="label">${esc(e.group)}</span><div style="width:44px"></div></div>
    <div class="fig-hero">${exerciseSvg(e)}</div>
    <h1 class="ex-title">${esc(e.name)}</h1>
    <div class="chips">${e.muscles.map(m => `<span class="chip"><i class="fig-legend" aria-hidden="true"></i>${esc(m)}</span>`).join('')}<span class="chip muted">${esc(e.equip)}</span></div>
    <div class="ex-facts"><div><b class="num">${e.sets}</b><span>séries</span></div><div><b class="num">${e.reps}</b><span>${e.sec ? 'secondes' : 'reps'}</span></div><div><b class="num">${mmss(e.rest)}</b><span>repos</span></div></div>
    <section class="stack"><h2 class="h2">Conseils</h2><ol class="tips">${e.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ol></section>
    ${pick
      ? `<button type="button" class="btn" data-action="pick-ex" data-id="${esc(e.id)}">${swapTarget() ? 'Choisir cet exercice' : `${I.plus} Ajouter à « ${esc(ui.lib.swap ? db.active.name : ui.draft.name.trim() || 'mon programme')} »`}</button>`
      : `<button type="button" class="btn ${ui.addOpen ? 'secondary' : ''}" data-action="add-open">${ui.addOpen ? 'Fermer' : I.plus + ' Ajouter à un programme'}</button>${progs}`}
  </main>${pick ? '' : nav('library')}`;
}
const exEntry = e => ({ name: e.name, sets: e.sets, reps: e.reps, rest: e.rest });

function viewSession() {
  const a = db.active;
  if (!a) return viewHome();
  const ex = a.exercises[a.idx];
  const prev = lastSetsFor(ex.name) || [];
  const best = bestFor(ex.name, null);
  const cur = ex.sets.findIndex(s => !s.done);
  const [g0, g1] = ssGroup(a.exercises, a.idx), inSS = g1 > g0;
  const ssNext = inSS ? (a.idx < g1 ? a.exercises[a.idx + 1] : ssTarget(a.exercises, g0, g1) && a.exercises[ssTarget(a.exercises, g0, g1).x]) : null;
  const following = ssNext && ssNext !== ex ? ssNext : a.exercises[g1 + 1];
  const followLabel = ssNext && ssNext !== ex ? (a.idx < g1 ? 'Enchaîne' : 'Après repos') : 'Ensuite';
  const isLast = a.idx === a.exercises.length - 1, sec = !!(findExercise(ex.name) || {}).sec;
  const rows = ex.sets.map((s, i) => {
    const p = prev[i];
    const cls = s.done ? 'done' : i === cur ? 'current' : '';
    return `<div class="set ${cls} num">
      <span class="set-n">${i + 1}</span>
      <span class="set-prev">${p ? fmtKg(p.kg) + ' × ' + p.reps : '—'}</span>
      <label style="display:flex"><span class="sr">Poids série ${i + 1}</span><input type="text" inputmode="decimal" data-set="${i}" data-f="kg" value="${s.kg == null ? '' : fmtKg(s.kg)}" placeholder="${p ? fmtKg(p.kg) : 'kg'}"></label>
      <label style="display:flex"><span class="sr">Répétitions série ${i + 1}</span><input type="text" inputmode="numeric" data-set="${i}" data-f="reps" value="${s.reps == null ? '' : s.reps}" placeholder="${s.sr != null ? s.sr : p ? p.reps : ex.target}"></label>
      <button type="button" class="check ${s.done ? 'on' : ''}" data-action="validate" data-i="${i}" aria-label="${s.done ? 'Annuler la série ' + (i + 1) : 'Valider la série ' + (i + 1)}">${s.done ? I.check() : I.check(3)}</button>
    </div>`;
  }).join('');
  return `<div class="session">
    <header class="session-head">
      <div class="between">
        <button type="button" class="icon-btn" aria-label="Réduire la séance" data-go="home">${I.down}</button>
        <div class="col" style="align-items:center;gap:0"><span class="muted" style="font-size:13px">${esc(a.name)}</span><span class="timer num" data-tick="elapsed">${clock((Date.now() - a.start) / 1000)}</span></div>
        <button type="button" class="pill-btn" data-action="finish">${ui.confirm === 'finish' ? 'Confirmer' : 'Terminer'}</button>
      </div>
      <div class="progress" style="grid-template-columns:repeat(${a.exercises.length},minmax(0,1fr))" role="img" aria-label="Exercice ${a.idx + 1} sur ${a.exercises.length}">
        ${a.exercises.map((e, i) => `<div class="${i === a.idx ? 'cur' : e.sets.every(s => s.done) ? 'done' : ''}"></div>`).join('')}
      </div>
      ${restMini()}
    </header>
    <main class="session-body">
      ${gymWarning()}
      <section class="card" style="padding:18px 16px;gap:14px">
        <div class="between" style="align-items:flex-start">
          <div class="col" style="gap:6px"><span class="label">Exercice ${a.idx + 1} / ${a.exercises.length}</span><h1 class="ex-title">${esc(ex.name)}</h1></div>
          <button type="button" class="link-btn" style="flex:none;margin:0" data-action="swap-ex">Changer</button>
        </div>
        ${findExercise(ex.name) ? `<button type="button" class="fig-box session-fig" data-action="open-ex" data-id="${esc(findExercise(ex.name).id)}" aria-label="Voir la fiche de l’exercice">${exerciseSvg(findExercise(ex.name))}</button>` : ''}
        <div class="chips">
          ${best ? `<span class="chip" style="font-size:12px">${I.trophy} Record ${fmtKg(best.kg)} kg × ${best.reps}</span>` : ''}
          ${inSS ? `<span class="chip ss-chip" style="font-size:12px">Superset ${a.idx - g0 + 1}/${g1 - g0 + 1}</span>` : ''}
          <span class="chip" style="font-size:12px">${inSS && a.idx < g1 ? 'Sans repos' : 'Repos ' + mmss(a.exercises[g1].rest)}</span>
          <span class="chip" style="font-size:12px">Objectif ${ex.target} ${sec ? 's' : 'reps'}</span>
          ${ex.inc ? `<span class="chip ss-chip" style="font-size:12px">${I.up} +${fmtKg(ex.inc)} kg · objectif atteint la dernière fois</span>` : ''}
        </div>
        <div class="sets-head"><span>#</span><span>Préc.</span><span style="text-align:center">kg</span><span style="text-align:center">${sec ? 'Sec.' : 'Reps'}</span><span></span></div>
        ${rows}
        ${sec && cur >= 0 ? `<button type="button" class="btn" data-action="hold-start">${I.play} Chrono · série ${cur + 1}</button>` : ''}
        <div class="grid2" style="gap:8px">
          <button type="button" class="dashed" data-action="add-set">+ Série</button>
          <button type="button" class="dashed" data-action="del-set" ${ex.sets.length <= 1 ? 'disabled style="opacity:.4"' : ''}>− Série</button>
        </div>
      </section>
      ${following ? `<div class="list-item"><span class="label">${followLabel}</span><span class="grow item-title">${esc(following.name)}</span><span class="item-sub">${following.sets.length} × ${following.target}</span></div>` : ''}
      ${isLast ? absFinisherBtn() : ''}
      <button type="button" class="btn danger small" data-action="del-active">${ui.confirm === 'del-active' ? 'Confirmer la suppression' : 'Supprimer cette séance'}</button>
    </main>
    <div class="session-foot">
      ${a.idx > 0 ? `<button type="button" class="icon-btn" aria-label="Exercice précédent" data-action="prev-ex">${I.back}</button>` : ''}
      ${isLast
        ? `<button type="button" class="btn" data-action="finish">${ui.confirm === 'finish' ? 'Confirmer la fin de séance' : 'Terminer la séance'}</button>`
        : `<button type="button" class="btn" data-action="next-ex">Exercice suivant ${I.next}</button>`}
    </div>
  </div>`;
}

// Rappel du repos en cours quand on a quitté l'écran de récupération : touche pour y revenir
function restMini(cls = '') {
  const a = db.active;
  if (!a || !a.rest) return '';
  const left = Math.max(0, (a.rest.endsAt - Date.now()) / 1000);
  return `<button type="button" class="rest-mini ${cls}" data-rest-mini data-go="rest" aria-label="Repos en cours, revoir le minuteur">
    <span class="rest-mini-bar" data-tick="rest-bar" style="transform:scaleX(${left / a.rest.total})"></span>
    <span class="label">Repos</span><span class="grow"></span><span class="num rest-mini-time" data-tick="rest-mini">${mmss(left)}</span>${I.chev}
  </button>`;
}

function viewRest() {
  const a = db.active;
  if (!a || !a.rest) return viewSession();
  const left = Math.max(0, (a.rest.endsAt - Date.now()) / 1000);
  const C = 2 * Math.PI * 132;
  const n = nextUp();
  return `<div class="rest">
    <div class="between">
      <button type="button" class="icon-btn" aria-label="Revenir à la séance (le repos continue)" data-go="session">${I.back}</button>
      <span class="rest-badge">${I.check(3)} ${esc(a.rest.label)}</span>
      <div style="width:44px"></div>
    </div>
    <div class="col" style="align-items:center;gap:18px">
      <span class="label" style="letter-spacing:.14em">Récupération</span>
      <div class="ring">
        <svg viewBox="0 0 300 300" aria-hidden="true">
          <circle class="track" cx="150" cy="150" r="132" fill="none" stroke-width="18"/>
          <circle class="fg" data-tick="ring" cx="150" cy="150" r="132" fill="none" stroke-width="18" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - left / a.rest.total)}" transform="rotate(-90 150 150)"/>
        </svg>
        <div class="col" style="align-items:center;gap:0"><span class="ring-time num" data-tick="rest" role="timer" aria-live="off">${mmss(left)}</span><span class="muted" style="font-size:14px">sur ${mmss(a.rest.total)}</span></div>
      </div>
      <div class="grid2"><button type="button" class="big-btn" data-action="rest-adj" data-d="-15">−15 s</button><button type="button" class="big-btn" data-action="rest-adj" data-d="15">+15 s</button></div>
    </div>
    <div class="stack" style="gap:14px">
      ${n ? `<div class="list-item next-card">
        <div class="badge">${n.si + 1}</div>
        <div class="col grow"><span class="label" style="letter-spacing:.08em">Prochaine série</span><span class="item-title" style="font-size:16px">${esc(n.ex.name)}</span></div>
        <span class="display" style="font-size:26px">${n.ex.sets[n.si].kg != null ? fmtKg(n.ex.sets[n.si].kg) + ' × ' : ''}${n.ex.sets[n.si].sr != null ? n.ex.sets[n.si].sr : n.prev ? n.prev.reps : n.ex.target}</span></div>` : ''}
      <button type="button" class="btn" data-action="skip-rest">Passer le repos</button>
    </div>
  </div>`;
}

function chartSvg(points, label = `Évolution de la charge maximale, de ${fmtKg(points[0].v)} à ${fmtKg(points[points.length - 1].v)} kg`) {
  const W = 326, H = 150, pad = 10;
  const vals = points.map(p => p.v), min = Math.min(...vals), max = Math.max(...vals);
  const span = max - min || 1;
  const xy = points.map((p, i) => [points.length === 1 ? W / 2 : pad + i * (W - 2 * pad) / (points.length - 1), 130 - (p.v - min) / span * 95]);
  const line = xy.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  const last = xy[xy.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(label)}">
    <line x1="0" y1="30" x2="${W}" y2="30" class="grid"/><line x1="0" y1="75" x2="${W}" y2="75" class="grid"/><line x1="0" y1="120" x2="${W}" y2="120" class="grid"/>
    ${xy.length > 1 ? `<polygon points="${xy[0][0]},${H} ${line} ${last[0]},${H}" class="area"/>
    <polyline class="line" points="${line}" fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
    <circle cx="${last[0]}" cy="${last[1]}" r="6" class="pt" stroke-width="3"/>
  </svg>`;
}

function viewHistory() {
  const freq = {};
  db.history.forEach(s => s.exercises.forEach(e => { freq[e.name] = (freq[e.name] || 0) + 1; }));
  const names = Object.keys(freq).sort((a, b) => freq[b] - freq[a]);
  if (!ui.histEx || !freq[ui.histEx]) ui.histEx = names[0] || null;
  let chart = '';
  if (ui.histEx) {
    const pts = db.history.map(s => {
      const e = s.exercises.find(x => x.name === ui.histEx);
      return e ? { v: Math.max(...e.sets.map(x => x.kg)), d: new Date(s.start) } : null;
    }).filter(Boolean).slice(-12);
    const first = pts[0], last = pts[pts.length - 1], maxV = Math.max(...pts.map(p => p.v));
    const delta = last.v - first.v;
    const weeks = Math.max(1, Math.round((last.d - first.d) / (7 * 86400000)));
    chart = `<figure class="card" style="margin:0;padding:18px 16px;gap:14px">
      <div class="between" style="align-items:flex-end">
        <div class="col"><span class="label" style="letter-spacing:.08em">Charge max</span><span class="display" style="font-size:44px;line-height:1">${fmtKg(maxV)} <span style="font-size:22px;color:var(--muted)">kg</span></span></div>
        ${pts.length > 1 ? `<span class="delta">${delta >= 0 ? '+' : '−'}${fmtKg(Math.abs(delta))} kg · ${weeks} sem.</span>` : ''}
      </div>
      ${chartSvg(pts)}
      <div class="between muted" style="font-size:12px"><span>${first.d.getDate()} ${MONTHS_S[first.d.getMonth()]}</span><span>${last.d.getDate()} ${MONTHS_S[last.d.getMonth()]}</span></div>
    </figure>`;
  }
  const recent = db.history.slice().reverse().slice(0, 30);
  return `<main class="screen with-nav" style="gap:18px">
    <h1 class="title-xl">Progression</h1>
    ${names.length ? `<div class="tabs" role="tablist">${names.map(n => `<button type="button" role="tab" class="tab ${n === ui.histEx ? 'active' : ''}" aria-selected="${n === ui.histEx}" data-action="hist-ex" data-name="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}
    ${chart || '<div class="empty">Termine ta première séance pour voir ta progression ici.</div>'}
    ${db.history.length ? (() => { const wk = ui.volWeek || 0, tot = muscleSets(weekSessions(wk)), n = weekSessions(wk).length; return `<section class="card" style="gap:14px">
      <h2 class="h2">Séries par muscle</h2>
        <div class="seg" role="group" aria-label="Semaine affichée"><button type="button" data-action="vol-week" data-w="-1" aria-pressed="${wk === -1}">Semaine dernière</button><button type="button" data-action="vol-week" data-w="0" aria-pressed="${wk === 0}">Cette semaine</button></div>
      ${n ? muscleBars(tot, false) : '<p class="muted" style="font-size:14px">Aucune séance cette semaine-là.</p>'}
      <p class="muted" style="font-size:12px;line-height:1.5"><i class="mbar-key" aria-hidden="true"></i> Repère : 10 à 20 séries par muscle et par semaine. Le muscle principal d’un exercice compte pour 1 série, les muscles secondaires pour ½.</p>
    </section>`; })() : ''}
    ${recent.length ? `<section class="stack"><h2 class="h2">Séances récentes</h2>
      ${recent.map(s => { const d = new Date(s.start); return `<button type="button" class="list-item" data-action="detail" data-id="${s.id}">
        <div class="date-badge"><b>${String(d.getDate()).padStart(2, '0')}</b><span>${MONTHS_S[d.getMonth()]}</span></div>
        <div class="col grow"><span class="item-title">${esc(s.name)}</span><span class="item-sub">${duration(s.end - s.start)} · ${sessionSets(s)} série${sessionSets(s) > 1 ? 's' : ''}</span></div>
        ${s.records && s.records.length ? `<span class="record">${I.trophy} Record</span>` : I.chev}</button>`; }).join('')}</section>` : ''}
  </main>${nav('history')}`;
}

function viewRecap() {
  const s = db.history.find(x => x.id === ui.detailId);
  if (!s) return viewHome();
  const vol = sessionVolume(s), sets = sessionSets(s);
  const idx = db.history.indexOf(s);
  const prev = db.history.slice(0, idx).reverse().find(x => s.programId ? x.programId === s.programId : x.name === s.name);
  let cmp = '';
  if (prev) {
    const pv = sessionVolume(prev), dv = pv ? Math.round((vol - pv) / pv * 100) : 0, dd = Math.round(((s.end - s.start) - (prev.end - prev.start)) / 60000);
    cmp = `<p class="muted recap-cmp">Par rapport au dernier « ${esc(s.name)} » : <b class="${dv >= 0 ? 'up' : 'down'}">${dv >= 0 ? '+' : '−'}${Math.abs(dv)} % de volume</b>, ${dd === 0 ? 'même durée' : `${Math.abs(dd)} min de ${dd > 0 ? 'plus' : 'moins'}`}.</p>`;
  }
  const exRows = s.exercises.map((e, x) => {
    const top = topSet(doneSets(e)), before = prevSetsFor(e.name, s.id), pt = before && topSet(before);
    let tag;
    if (!pt) tag = '<span class="trend new">Nouveau</span>';
    else if (top.kg !== pt.kg) tag = `<span class="trend ${top.kg > pt.kg ? 'up' : 'down'}">${top.kg > pt.kg ? '+' : '−'}${fmtKg(Math.abs(top.kg - pt.kg))} kg</span>`;
    else {
      // Même charge max : on compare le total de reps faites à cette charge
      const reps = l => l.filter(x => x.kg === top.kg).reduce((n, x) => n + x.reps, 0), dr = reps(doneSets(e)) - reps(before);
      tag = dr ? `<span class="trend ${dr > 0 ? 'up' : 'down'}">${dr > 0 ? '+' : '−'}${Math.abs(dr)} rep${Math.abs(dr) > 1 ? 's' : ''}</span>` : '<span class="trend same">=</span>';
    }
    return `<div class="list-item recap-ex"><div class="col grow"><span class="item-title">${esc(e.name)}${(s.records || []).includes(e.name) ? ` <span class="record" style="display:inline-flex">${I.trophy}</span>` : ''}</span>
      <span class="item-sub">${doneSets(e).length} série${doneSets(e).length > 1 ? 's' : ''} · meilleure ${fmtKg(top.kg)} × ${top.reps}${pt ? ` (avant ${fmtKg(pt.kg)} × ${pt.reps})` : ''}</span></div>${tag}${swapPastBtn(s, x, 'recap')}</div>${fixFields(s, x)}`;
  }).join('');
  const msets = muscleSets([s]), tw = todayWeight();
  const n = (s.records || []).length;
  return `<main class="screen recap">
    <div class="col" style="align-items:center;gap:10px;text-align:center">
      <div class="recap-badge">${I.check(3)}</div>
      <span class="label accent">Séance terminée</span>
      <h1 class="hero-title">${esc(s.name)}</h1>
    </div>
    <div class="stats" style="border:0"><div><b>${duration(s.end - s.start)}</b><span>durée</span></div><div><b>${sets}</b><span>séries</span></div><div><b>${fmtKg(Math.round(vol))}</b><span>kg soulevés</span></div></div>
    ${cmp}
    ${n ? `<section class="card recap-records"><span class="record" style="font-size:15px">${I.trophy} ${n} record${n > 1 ? 's' : ''} battu${n > 1 ? 's' : ''} !</span>
      ${s.records.map(r => { const t = topSet(doneSets(s.exercises.find(e => e.name === r))); return `<div class="between"><span>${esc(r)}</span><b class="num">${fmtKg(t.kg)} kg × ${t.reps}</b></div>`; }).join('')}</section>` : ''}
    <section class="stack"><h2 class="h2">Exercice par exercice</h2>${exRows}</section>
    ${Object.keys(msets).length ? `<section class="stack"><h2 class="h2">Muscles travaillés</h2>${muscleBars(msets, true)}</section>` : ''}
    ${recoveryRecap(s)}
    <section class="card" style="gap:12px">
      <span class="label">Pesée du jour <span style="text-transform:none;letter-spacing:0;font-weight:500">(facultatif)</span></span>
      <div class="row" style="gap:8px"><label class="grow" style="display:flex"><span class="sr">Poids de corps en kg</span><input class="input num grow" inputmode="decimal" data-weight placeholder="${tw ? fmtKg(tw.kg) : 'kg'}" value="${tw ? fmtKg(tw.kg) : ''}"></label>
      <button type="button" class="btn secondary small" style="width:auto;padding:0 18px" data-action="weigh">${tw ? 'Mettre à jour' : 'Enregistrer'}</button></div>
    </section>
    <button type="button" class="btn secondary" data-action="copy-food">Copier pour Alimentation</button>
    <button type="button" class="btn" data-go="home">Retour à l’accueil</button>
  </main>`;
}

function viewDetail() {
  const s = db.history.find(x => x.id === ui.detailId);
  if (!s) return viewHistory();
  const d = new Date(s.start);
  const vol = s.exercises.reduce((n, e) => n + e.sets.reduce((m, x) => m + x.kg * x.reps, 0), 0);
  return `<main class="screen">
    <div class="between"><button type="button" class="icon-btn" aria-label="Retour" data-go="history">${I.back}</button><span class="item-title">${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}</span><div style="width:44px"></div></div>
    <h1 class="hero-title">${esc(s.name)}</h1>
    <div class="stats" style="border:0"><div><b>${duration(s.end - s.start)}</b><span>durée</span></div><div><b>${sessionSets(s)}</b><span>séries</span></div><div><b>${fmtKg(Math.round(vol))}</b><span>kg soulevés</span></div></div>
    <div class="stack">${s.exercises.map((e, i) => `<div class="detail-ex">
      <div class="between"><span class="item-title">${esc(e.name)}</span>${(s.records || []).includes(e.name) ? `<span class="record">${I.trophy} Record</span>` : ''}${swapPastBtn(s, i, 'detail')}</div>
      ${fixFields(s, i) || `<div class="detail-sets">${e.sets.map(x => `<span class="chip num">${fmtKg(x.kg)} × ${x.reps}</span>`).join('')}</div>`}</div>`).join('')}</div>
    <button type="button" class="btn danger" data-action="del-session">${ui.confirm === 'del-session' ? 'Confirmer la suppression' : 'Supprimer cette séance'}</button>
  </main>`;
}

/* ---------- Poids de corps : tendance, objectif, courbe ---------- */
const DAY_MS = 86400000;
const r1kg = n => Math.round(n * 10) / 10;
const signKg = n => (n >= 0 ? '+' : '−') + fmtKg(Math.abs(r1kg(n)));
// Moyenne des pesées des 7 derniers jours (jour de la pesée inclus) : gomme l'eau, le sel, les repas
function weightAvg(ws, i) {
  const from = startOfDay(ws[i].d).getTime() - 6 * DAY_MS;
  const win = ws.slice(0, i + 1).filter(w => w.d >= from);
  return win.reduce((n, w) => n + w.kg, 0) / win.length;
}
function weightTrend() {
  const ws = db.weights || [];
  if (!ws.length) return null;
  const avgs = ws.map((w, i) => ({ d: w.d, kg: w.kg, avg: weightAvg(ws, i) }));
  const last = avgs[avgs.length - 1];
  // Rythme : écart de moyenne sur ~4 semaines (au moins 10 jours d'écart), ramené à la semaine
  const ref = avgs.find(a => a.d >= last.d - 28 * DAY_MS);
  const span = (last.d - ref.d) / DAY_MS;
  const rate = span >= 10 ? (last.avg - ref.avg) / span * 7 : null;
  const ref30 = avgs.find(a => a.d >= last.d - 30 * DAY_MS);
  const delta30 = (last.d - ref30.d) / DAY_MS >= 7 ? last.avg - ref30.avg : null;
  return { avgs, last, rate, delta30 };
}
const daysAgo = d => Math.round((startOfDay(Date.now()) - startOfDay(d)) / DAY_MS);
const agoLabel = d => { const n = daysAgo(d); return n === 0 ? 'aujourd’hui' : n === 1 ? 'hier' : `il y a ${n} jours`; };

function goalInfo(tr) {
  const goal = db.settings.weightGoal;
  if (goal == null || !tr) return null;
  const cur = tr.last.avg, left = goal - cur, from = db.settings.weightGoalFrom ?? cur;
  const dir = Math.sign(goal - from) || Math.sign(left) || 1; // +1 : prise, −1 : perte
  const reached = Math.abs(left) < 0.2 || Math.sign(left) !== dir;
  const progress = reached ? 1 : from === goal ? 0 : Math.max(0, Math.min(1, (cur - from) / (goal - from)));
  let pace;
  if (reached) pace = 'Objectif atteint ! Garde ce cap ou fixe-toi un nouvel objectif.';
  else if (tr.rate == null) pace = 'Encore quelques jours de pesées pour calculer ton rythme.';
  else if (Math.abs(tr.rate) < 0.05) pace = `Rythme : stable · ${dir < 0 ? 'réduis' : 'augmente'} un peu les calories pour avancer.`;
  else if (Math.sign(tr.rate) === dir) pace = `Rythme : ${signKg(tr.rate)} kg/sem. · objectif dans ~${Math.max(1, Math.round(Math.abs(left / tr.rate)))} sem.`;
  else pace = `Rythme : ${signKg(tr.rate)} kg/sem. · tu t’éloignes de l’objectif.`;
  return { goal, left, dir, reached, progress, pace };
}

// Courbe : pesées en points, moyenne 7 j en trait, objectif en pointillés ; abscisse proportionnelle aux dates
function weightChart(tr, goal) {
  const W = 326, H = 150, padX = 8, top = 16, bot = 132;
  const pts = tr.avgs.filter(a => a.d >= tr.last.d - 60 * DAY_MS);
  const ys = pts.flatMap(a => [a.kg, a.avg]);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  const showGoal = goal != null && goal >= lo - 4 && goal <= hi + 4;
  if (showGoal) { lo = Math.min(lo, goal); hi = Math.max(hi, goal); }
  if (hi - lo < 2) { const m = (hi + lo) / 2; lo = m - 1; hi = m + 1; }
  const t0 = pts[0].d, t1 = pts[pts.length - 1].d, span = t1 - t0 || 1;
  const X = d => pts.length === 1 ? W / 2 : padX + (d - t0) / span * (W - 2 * padX);
  const Y = v => bot - (v - lo) / (hi - lo) * (bot - top);
  const line = pts.map(a => `${X(a.d).toFixed(1)},${Y(a.avg).toFixed(1)}`).join(' ');
  const l = pts[pts.length - 1];
  const svg = `<svg class="chart wchart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Poids de corps : moyenne sur 7 jours de ${fmtKg(r1kg(pts[0].avg))} à ${fmtKg(r1kg(l.avg))} kg${goal != null ? `, objectif ${fmtKg(goal)} kg` : ''}">
    <line x1="0" y1="30" x2="${W}" y2="30" class="grid"/><line x1="0" y1="75" x2="${W}" y2="75" class="grid"/><line x1="0" y1="120" x2="${W}" y2="120" class="grid"/>
    ${showGoal ? `<line x1="0" y1="${Y(goal).toFixed(1)}" x2="${W}" y2="${Y(goal).toFixed(1)}" class="goal" vector-effect="non-scaling-stroke"/>` : ''}
    ${pts.map(a => `<circle cx="${X(a.d).toFixed(1)}" cy="${Y(a.kg).toFixed(1)}" r="3" class="wraw"/>`).join('')}
    ${pts.length > 1 ? `<polyline class="line" points="${line}" fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
    <circle cx="${X(l.d).toFixed(1)}" cy="${Y(l.avg).toFixed(1)}" r="6" class="pt" stroke-width="3"/>
  </svg>`;
  const d0 = new Date(t0), d1 = new Date(t1);
  return svg + `<div class="between muted" style="font-size:12px"><span>${d0.getDate()} ${MONTHS_S[d0.getMonth()]}</span>
    <span class="wlegend"><span><i class="lg-raw"></i>pesées</span><span><i class="lg-avg"></i>moy. 7 j</span>${goal != null ? `<span><i class="lg-goal"></i>${showGoal ? 'objectif' : `objectif ${fmtKg(goal)} kg ${goal < lo ? '↓' : '↑'}`}</span>` : ''}</span>
    <span>${d1.getDate()} ${MONTHS_S[d1.getMonth()]}</span></div>`;
}

const weighForm = (tw, label) => `<div class="row" style="gap:8px"><label class="grow" style="display:flex"><span class="sr">Poids de corps en kg</span><input class="input num grow" inputmode="decimal" enterkeyhint="done" data-weight placeholder="${tw ? fmtKg(tw.kg) : 'Poids du jour (kg)'}"></label>
  <button type="button" class="btn small" style="width:auto;padding:0 18px" data-action="weigh">${label || (tw ? 'Mettre à jour' : 'Enregistrer')}</button></div>`;

function weightSection() {
  const ws = db.weights || [], tw = todayWeight(), tr = weightTrend(), gi = goalInfo(tr);
  const last = tr && tr.last;
  return `<section class="stack" id="poids">
    <h2 class="h2">Poids de corps</h2>
    ${last ? `<div class="card" style="padding:18px 16px;gap:14px">
      <div class="between" style="align-items:flex-end">
        <div class="col"><span class="label" style="letter-spacing:.08em">Moyenne 7 jours</span><span class="display" style="font-size:44px;line-height:1">${fmtKg(r1kg(last.avg))} <span style="font-size:22px;color:var(--muted)">kg</span></span>
          <span class="muted" style="font-size:13px;margin-top:4px">Dernière pesée : ${fmtKg(last.kg)} kg, ${agoLabel(last.d)}</span></div>
        ${tr.delta30 != null ? `<span class="delta">${signKg(tr.delta30)} kg · 30 j</span>` : ''}
      </div>
      ${weightChart(tr, db.settings.weightGoal)}
      ${gi ? `<div class="wgoal">
        <div class="between"><span class="item-title">Objectif ${fmtKg(gi.goal)} kg</span><span class="muted num" style="font-size:13px">${gi.reached ? 'atteint' : `encore ${fmtKg(Math.abs(r1kg(gi.left)))} kg à ${gi.dir < 0 ? 'perdre' : 'prendre'}`}</span></div>
        <div class="wgoal-bar" role="progressbar" aria-label="Progression vers l’objectif" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(gi.progress * 100)}"><i style="width:${gi.progress * 100}%"></i></div>
        <span class="muted" style="font-size:13px;line-height:1.5">${gi.pace}</span>
      </div>` : ''}
    </div>` : '<p class="muted" style="font-size:13px;line-height:1.5">Pèse-toi de préférence le matin, à jeun : la moyenne sur 7 jours donnera ta vraie tendance.</p>'}
    ${weighForm(tw)}
    <label class="field"><span>Objectif de poids (kg) <small class="muted" style="font-weight:500">· vide = aucun</small></span><input class="input num" inputmode="decimal" data-wgoal value="${db.settings.weightGoal != null ? fmtKg(db.settings.weightGoal) : ''}" placeholder="ex. 75"></label>
    ${ws.length ? `<div class="stack" style="gap:6px">${ws.slice(-5).reverse().map(w => { const d = new Date(w.d); return `<div class="between weigh-row"><span class="muted">${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS_S[d.getMonth()]}</span><span class="row" style="gap:6px"><b class="num">${fmtKg(w.kg)} kg</b><button type="button" class="icon-btn small-x" aria-label="Supprimer la pesée du ${d.getDate()} ${MONTHS[d.getMonth()]}" data-action="del-weight" data-id="${w.id}">${I.x}</button></span></div>`; }).join('')}</div>` : ''}
  </section>`;
}

// Carte de l'accueil : pesée en un geste, rappel au-delà de 3 jours sans pesée
function weighCard() {
  const tw = todayWeight(), tr = weightTrend(), gi = goalInfo(tr);
  if (tw) {
    const sub = [`moy. 7 j ${fmtKg(r1kg(tr.last.avg))} kg`, gi && (gi.reached ? 'objectif atteint' : `encore ${fmtKg(Math.abs(r1kg(gi.left)))} kg`)].filter(Boolean).join(' · ');
    return `<button type="button" class="list-item" data-action="open-weight"><div class="badge off">${I.scale}</div>
      <div class="col grow"><span class="item-title">Poids du jour · ${fmtKg(tw.kg)} kg</span><span class="item-sub">${sub}</span></div>${I.chev}</button>`;
  }
  const last = tr && tr.last, n = last ? daysAgo(last.d) : null;
  const sub = !last ? 'Note ton poids pour suivre ta tendance.'
    : n >= 3 ? `<b class="accent">Pas de pesée depuis ${n} jours</b>`
    : `Dernière : ${fmtKg(last.kg)} kg, ${agoLabel(last.d)}`;
  return `<section class="card weigh-card ${n != null && n >= 3 ? 'due' : ''}" style="gap:12px;padding:16px">
    <div class="between"><span class="label">Pesée du jour</span><button type="button" class="text-btn" data-action="open-weight">Suivi ›</button></div>
    <span class="muted" style="font-size:13px">${sub}</span>
    ${weighForm(null, 'OK')}
  </section>`;
}

function viewProfile() {
  const total = db.history.length;
  const vol = db.history.reduce((n, s) => n + s.exercises.reduce((m, e) => m + e.sets.reduce((k, x) => k + x.kg * x.reps, 0), 0), 0);
  return `<main class="screen with-nav">
    <h1 class="title-xl">Profil</h1>
    <div class="stats" style="border:0"><div><b>${total}</b><span>séances</span></div><div><b>${fmtKg(Math.round(vol / 1000 * 10) / 10)} t</b><span>soulevées</span></div><div><b>${db.programs.length}</b><span>programmes</span></div></div>
    <section class="stack">
      <h2 class="h2">Thème</h2>
      <div class="themes">${THEMES.map(t => `<button type="button" class="theme-opt" data-action="theme" data-t="${t.id}" aria-pressed="${(db.settings.theme || 'volt') === t.id}">
        <span class="theme-prev" style="background:${t.bg};color:${t.fg};${t.id === 'brut' ? 'border:2px solid #111;border-radius:0' : ''}" aria-hidden="true"><b style="font-family:${t.font};font-weight:800">Aa</b><i style="background:${t.ac};${t.id === 'brut' ? 'border-radius:0;outline:2px solid #111' : ''}"></i></span>
        <span class="theme-name">${t.name}<small>${t.sub}</small></span></button>`).join('')}</div>
    </section>
    <button type="button" class="switch-row" role="switch" aria-checked="${!!db.settings.sfx}" data-action="sfx"><span class="col"><span class="item-title">Sons d’effet</span><span class="item-sub">Séries, records, fin de séance. Le signal de fin de repos reste actif.</span></span><span class="switch" aria-hidden="true"></span></button>
    <label class="field"><span>Prénom</span><input class="input" data-setting="name" value="${esc(db.settings.name)}" placeholder="Ton prénom" autocomplete="given-name"></label>
    <label class="field"><span>Objectif de séances par semaine</span><input class="input num" inputmode="numeric" data-setting="weeklyGoal" value="${esc(db.settings.weeklyGoal)}"></label>
    ${gymSection()}
    ${weightSection()}
    <section class="stack">
      <h2 class="h2">Sauvegarde</h2>
      <p class="muted" style="font-size:13px;line-height:1.5">Tes données restent sur ce téléphone. Exporte-les de temps en temps (fichier à garder dans Fichiers ou iCloud).</p>
      <button type="button" class="btn secondary small" data-action="export">Exporter mes données</button>
      <label class="btn secondary small" style="cursor:pointer">Importer une sauvegarde<input type="file" accept="application/json,.json" data-action="import" class="sr"></label>
    </section>
    <section class="stack">
      <h2 class="h2">Alimentation</h2>
      <p class="muted" style="font-size:13px;line-height:1.5">Copie tes séances et tes pesées, puis touche « Coller ma séance » dans le journal d’Alimentation. Celles déjà transmises ne sont pas ajoutées deux fois.</p>
      <button type="button" class="btn secondary small" data-action="copy-food">Copier pour Alimentation</button>
    </section>
    <section class="stack">
      <h2 class="h2">Application</h2>
      <div class="between"><span class="muted" style="font-size:13px">Version installée</span><span class="num" style="font-weight:700">${esc(appVersion || '—')}</span></div>
      <button type="button" class="btn secondary small" data-action="check-update">Rechercher une mise à jour</button>
    </section>
    <button type="button" class="btn danger small" data-action="reset">${ui.confirm === 'reset' ? 'Tout effacer, vraiment ?' : 'Réinitialiser l’application'}</button>
  </main>${nav('profile')}`;
}

function render() {
  if ((ui.view === 'session' || ui.view === 'rest') && !db.active) ui.view = 'home';
  if (ui.view === 'rest' && !db.active.rest) ui.view = 'session';
  if (ui.view === 'hold' && !(db.active && ui.hold)) ui.view = db.active ? 'session' : 'home';
  const views = { home: viewHome, programs: viewPrograms, edit: viewEdit, session: viewSession, rest: viewRest, hold: viewHold, history: viewHistory, detail: viewDetail, recap: viewRecap, profile: viewProfile, library: viewLibrary, exercise: viewExercise, splits: viewSplits, splitEdit: viewSplitEdit, recovery: viewRecovery, coach: viewCoach };
  $app.classList.remove('enter');
  $app.innerHTML = (views[ui.view] || viewHome)();
  startFigAnim();
}

/* ============ Minuteurs ============ */
let lastTick = 0;
function tick() {
  const a = db.active;
  if (!a) return;
  const el = $app.querySelector('[data-tick="elapsed"]');
  if (el) el.textContent = clock((Date.now() - a.start) / 1000);
  if (ui.hold) { tickHold(); return; }
  if (a.rest) {
    const left = (a.rest.endsAt - Date.now()) / 1000;
    if (left <= 0) {
      a.rest = null; save();
      $app.querySelectorAll('[data-rest-mini]').forEach(el => el.remove());
      if (document.visibilityState === 'visible') beep();
      if (ui.view === 'rest') { go('session'); if (document.visibilityState === 'visible') bigWord('GO !'); }
      return;
    }
    const r = $app.querySelector('[data-tick="rest"]');
    if (r) r.textContent = mmss(left);
    // Trois dernières secondes : le chiffre bat et un tic l'accompagne
    const sec = Math.round(left);
    if (sec !== lastTick) {
      lastTick = sec;
      if (sec >= 1 && sec <= 3 && document.visibilityState === 'visible') { fxClass(r, 'fx-bump'); sfx.tick(); }
    }
    $app.querySelectorAll('[data-tick="rest-mini"]').forEach(el => { el.textContent = mmss(left); });
    $app.querySelectorAll('[data-tick="rest-bar"]').forEach(el => { el.style.transform = `scaleX(${left / a.rest.total})`; });
    const ring = $app.querySelector('[data-tick="ring"]');
    if (ring) { const C = 2 * Math.PI * 132; ring.setAttribute('stroke-dashoffset', C * (1 - left / a.rest.total)); }
  }
}
setInterval(tick, 250);

/* ============ Événements ============ */
function openEditor(p) {
  ui.draft = p
    ? { id: p.id, isNew: false, name: p.name, tags: (p.tags || []).join(', '), color: p.color || 'lime', exercises: p.exercises.map(e => ({ ...e })) }
    : { id: uid(), isNew: true, name: '', tags: '', color: 'lime', exercises: [{ name: '', sets: 3, reps: 10, rest: 90 }] };
  go('edit', { confirm: null });
}

$app.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) { if (g.dataset.go === 'library') ui.lib.pick = false; go(g.dataset.go, { confirm: null }); return; }
  const t = e.target.closest('[data-action]');
  if (!t || t.tagName === 'INPUT') return;
  const act = t.dataset.action, a = db.active;
  const needConfirm = key => { if (ui.confirm === key) { ui.confirm = null; return false; } ui.confirm = key; render(); $app.querySelectorAll(`[data-action="${key}"]`).forEach(b => fxClass(b, 'fx-shake')); setTimeout(() => { if (ui.confirm === key) { ui.confirm = null; render(); } }, 3500); return true; };
  if (coachAction(act, t.dataset) || gymAction(act)) return;
  switch (act) {
    case 'start':
      if (db.active) { toast('Une séance est déjà en cours'); go('session'); break; }
      startSession(t.dataset.id, t.dataset.with); break;
    case 'validate': validateSet(Number(t.dataset.i), t.getBoundingClientRect()); break;
    case 'add-set': { const ex = a.exercises[a.idx], l = ex.sets[ex.sets.length - 1]; ex.sets.push({ kg: l ? l.kg : null, reps: null, sr: l ? l.sr : null, done: false }); save(); render(); fxClass([...$app.querySelectorAll('.set')].pop(), 'fx-bump'); break; }
    case 'del-set': { const ex = a.exercises[a.idx]; if (ex.sets.length > 1) { ex.sets.pop(); save(); render(); } break; }
    case 'next-ex': a.idx = Math.min(a.exercises.length - 1, a.idx + 1); save(); go('session'); break;
    case 'prev-ex': a.idx = Math.max(0, a.idx - 1); save(); go('session', null, 'prev'); break;
    case 'finish': if (needConfirm('finish')) break; finishSession(); break;
    case 'del-active': if (needConfirm('del-active')) break; db.active = null; save(); releaseAwake(); go('home'); toast('Séance supprimée, rien n’a été enregistré'); break;
    case 'rest-adj': a.rest.endsAt += Number(t.dataset.d) * 1000; a.rest.total = Math.max(a.rest.total + Number(t.dataset.d), 1); save(); tick(); fxClass($app.querySelector('[data-tick="rest"]'), 'fx-bump'); break;
    case 'hold-start': startHold(); break;
    case 'hold-cancel': ui.hold = null; go('session', null, 'prev'); break;
    case 'hold-stop': if (ui.hold) endHold(false); break;
    case 'hold-adj': {
      const h = ui.hold; if (!h) break;
      const held = Math.max(0, Math.ceil((Date.now() - h.startsAt) / 1000));
      h.total = Math.max(5, held + 1, h.total + Number(t.dataset.d)); render(); break;
    }
    case 'skip-rest': a.rest = null; save(); go('session'); break;
    case 'hist-ex': ui.histEx = t.dataset.name; render(); $app.querySelector('.chart')?.classList.add('draw'); break;
    case 'vol-week': ui.volWeek = Number(t.dataset.w); render(); break;
    case 'weigh': {
      const inp = $app.querySelector('[data-weight]'), kg = parseNum(inp && inp.value);
      if (kg == null || kg < 20 || kg > 400) { toast('Entre un poids en kg, par exemple 78,5'); inp && inp.focus(); break; }
      addWeight(Math.round(kg * 10) / 10); { const y = window.scrollY; render(); window.scrollTo(0, y); } toast(`Pesée enregistrée : ${fmtKg(Math.round(kg * 10) / 10)} kg`); break;
    }
    case 'open-weight': go('profile'); $app.classList.remove('enter'); requestAnimationFrame(() => document.getElementById('poids')?.scrollIntoView()); break;
    case 'del-weight': { db.weights = (db.weights || []).filter(w => w.id !== t.dataset.id); save(); const y = window.scrollY; render(); window.scrollTo(0, y); break; }
    case 'detail': go('detail', { detailId: t.dataset.id, confirm: null, fix: null }); break;
    case 'del-session': if (needConfirm('del-session')) break; db.history = db.history.filter(s => s.id !== ui.detailId); save(); go('history'); toast('Séance supprimée'); break;
    case 'new-program': openEditor(null); break;
    case 'edit-program': openEditor(db.programs.find(p => p.id === t.dataset.id)); break;
    case 'cancel-edit': go('programs'); break;
    case 'color': ui.draft.color = t.dataset.c; render(); break;
    case 'ex-add': ui.draft.exercises.push({ name: '', sets: 3, reps: 10, rest: 90 }); render(); $app.querySelectorAll('.ex-edit .input')[(ui.draft.exercises.length - 1) * 4]?.focus(); break;
    case 'ex-del': ui.draft.exercises.splice(Number(t.dataset.i), 1); render(); break;
    case 'ex-link': { const x = ui.draft.exercises[Number(t.dataset.i)]; x.ss = !x.ss; render(); break; }
    case 'ex-up': case 'ex-down': {
      const i = Number(t.dataset.i), j = act === 'ex-up' ? i - 1 : i + 1, x = ui.draft.exercises;
      if (j >= 0 && j < x.length) { [x[i], x[j]] = [x[j], x[i]]; render(); } break;
    }
    case 'save-program': {
      const d = ui.draft;
      if (!d.name.trim()) { toast('Donne un nom au programme'); break; }
      const exercises = d.exercises.filter(x => x.name.trim()).map(x => ({ name: x.name.trim(), sets: Math.max(1, parseInt(x.sets) || 1), reps: Math.max(1, parseInt(x.reps) || 1), rest: Math.max(0, parseInt(x.rest) || 0), ...(x.ss ? { ss: true } : {}) }));
      if (exercises.length) delete exercises[exercises.length - 1].ss; // le dernier n'a rien à quoi s'enchaîner
      const p = { id: d.id, name: d.name.trim(), tags: d.tags.split(',').map(s => s.trim()).filter(Boolean), color: d.color, exercises };
      const i = db.programs.findIndex(x => x.id === d.id);
      if (i >= 0) db.programs[i] = p; else db.programs.push(p);
      save(); go('programs'); toast('Programme enregistré'); break;
    }
    case 'del-program': {
      if (needConfirm('del-program')) break;
      const id = ui.draft.id;
      db.programs = db.programs.filter(p => p.id !== id);
      db.splits.forEach(s => { s.days = s.days.map(x => x === id ? null : x); }); // le jour devient un jour de repos
      save(); go('programs'); toast('Programme supprimé'); break;
    }
    case 'split-tpl': {
      const r = splitFromTemplate(t.dataset.id); if (!r) break;
      ui.splitDraft = { id: r.sp.id, isNew: false, name: r.sp.name, days: r.sp.days.slice() };
      go('splitEdit', { confirm: null });
      toast(r.created ? `Split activé · ${r.created} programme${r.created > 1 ? 's' : ''} créé${r.created > 1 ? 's' : ''}` : 'Split activé'); break;
    }
    case 'new-split': ui.splitDraft = { id: uid(), isNew: true, name: '', days: Array(7).fill(null) }; go('splitEdit', { confirm: null }); break;
    case 'edit-split': {
      const s = db.splits.find(x => x.id === t.dataset.id); if (!s) break;
      ui.splitDraft = { id: s.id, isNew: false, name: s.name, days: s.days.slice() };
      go('splitEdit', { confirm: null }); break;
    }
    case 'save-split': {
      const d = ui.splitDraft;
      if (!d.name.trim()) { toast('Donne un nom au split'); break; }
      const s = { id: d.id, name: d.name.trim(), days: d.days.map(x => db.programs.some(p => p.id === x) ? x : null) };
      const i = db.splits.findIndex(x => x.id === d.id);
      if (i >= 0) db.splits[i] = s; else db.splits.push(s);
      db.settings.activeSplit = s.id;
      save(); go('programs'); toast('Split enregistré et activé'); break;
    }
    case 'deactivate-split': db.settings.activeSplit = null; save(); go('splits'); toast('Split désactivé'); break;
    case 'del-split': {
      if (needConfirm('del-split')) break;
      db.splits = db.splits.filter(s => s.id !== ui.splitDraft.id);
      if (db.settings.activeSplit === ui.splitDraft.id) db.settings.activeSplit = null;
      save(); go('splits'); toast('Split supprimé (les programmes sont conservés)'); break;
    }
    case 'copy-food': copyForFood(); break;
    case 'export': {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const file = new File([blob], `muscu-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Sauvegarde Muscu' }).catch(() => {}); }
      else { const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = file.name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
      break;
    }
    case 'reset': if (needConfirm('reset')) break; db = SEED(); save(); applyTheme(); go('home'); toast('Application réinitialisée'); break;
    case 'lib-group': ui.lib.group = t.dataset.g; render(); break;
    case 'open-ex': {
      const from = ['session', 'coach'].includes(ui.view) ? ui.view : 'library';
      if (from !== 'library') ui.lib.pick = false;
      go('exercise', { exId: t.dataset.id, addOpen: false, exBack: from }); break;
    }
    case 'ex-back': go(ui.exBack === 'coach' ? 'coach' : ui.exBack === 'session' && db.active ? 'session' : 'library'); break;
    case 'add-open': ui.addOpen = !ui.addOpen; render(); break;
    case 'add-to-prog': {
      const p = db.programs.find(x => x.id === t.dataset.id), e = findExercise(ui.exId);
      if (!p || !e) break;
      p.exercises.push(exEntry(e)); save(); ui.addOpen = false; render(); toast(`Ajouté à ${p.name}`); break;
    }
    case 'new-prog-with-ex': {
      const e = findExercise(ui.exId); if (!e) break;
      openEditor(null); ui.draft.exercises = [exEntry(e)]; ui.draft.tags = e.group; render(); break;
    }
    case 'lib-pick': ui.lib.pick = true; ui.lib.swap = null; go('library'); break;
    case 'swap-ex': openSwap({ to: 'session', x: a.idx }, 'Tous'); break;
    case 'swap-past': openSwap({ to: 'past', id: t.dataset.id, x: Number(t.dataset.x), view: t.dataset.view }, 'Tous'); break;
    case 'abs-choose': openSwap({ to: 'add' }, 'Abdos'); break;
    case 'fix-done': { ui.fix = null; const y = window.scrollY; render(); window.scrollTo(0, y); break; }
    case 'pick-cancel': if (ui.lib.swap) { closeSwap(); break; } ui.lib.pick = false; go('edit'); break;
    case 'pick-ex': {
      const e = findExercise(t.dataset.id); if (!e) break;
      if (ui.lib.swap) { applySwap(e); break; }
      if (!ui.draft) break;
      const x = ui.draft.exercises;
      if (x.length === 1 && !x[0].name.trim()) x.length = 0;
      x.push(exEntry(e)); ui.lib.pick = false; go('edit'); toast(`${e.name} ajouté`); break;
    }
    case 'check-update': checkUpdate(true); break;
    case 'sfx': db.settings.sfx = !db.settings.sfx; save(); t.setAttribute('aria-checked', db.settings.sfx); sfx.set(2); break;
    case 'theme': db.settings.theme = t.dataset.t; save(); applyTheme(); render(); break;
  }
});

$app.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.libQ != null) { ui.lib.q = t.value; const l = $app.querySelector('#lib-list'); if (l) l.innerHTML = libList(); return; }
  if (t.dataset.fix != null && ui.fix) {
    const s = db.history.find(h => h.id === ui.fix.id); if (!s) return;
    s.exercises[ui.fix.x].sets[Number(t.dataset.fix)][t.dataset.f] = Math.max(0, (t.dataset.f === 'kg' ? parseNum(t.value) : parseInt(t.value)) || 0);
    s.records = recordsOf(s.exercises, s.id); save(); return;
  }
  if (t.dataset.set != null && db.active) {
    const s = db.active.exercises[db.active.idx].sets[Number(t.dataset.set)];
    const v = t.dataset.f === 'kg' ? parseNum(t.value) : (parseInt(t.value) || null);
    s[t.dataset.f] = t.value.trim() === '' ? null : v;
    save(); return;
  }
  if (t.dataset.sbind && ui.splitDraft) { ui.splitDraft.name = t.value; return; }
  if (t.dataset.bind && ui.draft) {
    const path = t.dataset.bind.split('.');
    if (path[0] === 'ex') ui.draft.exercises[Number(path[1])][path[2]] = t.value;
    else ui.draft[path[0]] = t.value;
    return;
  }
  if (t.dataset.setting) {
    db.settings[t.dataset.setting] = t.dataset.setting === 'weeklyGoal' ? Math.max(1, parseInt(t.value) || 1) : t.value;
    save();
  }
});

$app.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.dataset.weight != null) { e.preventDefault(); e.target.closest('.row')?.querySelector('[data-action="weigh"]')?.click(); }
});

$app.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.gym != null) { gymInput(t); return; }
  if (t.dataset.wgoal != null) {
    const g = parseNum(t.value);
    if (t.value.trim() === '') { db.settings.weightGoal = null; db.settings.weightGoalFrom = null; }
    else if (g == null || g < 30 || g > 300) { toast('Entre un objectif en kg, par exemple 75'); return; }
    else { db.settings.weightGoal = r1kg(g); const tr = weightTrend(); db.settings.weightGoalFrom = tr ? r1kg(tr.last.avg) : null; }
    save(); const y = window.scrollY; render(); window.scrollTo(0, y); return;
  }
  if (t.dataset.splitDay != null && ui.splitDraft) {
    ui.splitDraft.days[Number(t.dataset.splitDay)] = t.value || null;
    const y = window.scrollY; render(); window.scrollTo(0, y); return;
  }
  if (t.dataset.action !== 'import' || !t.files[0]) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      if (!Array.isArray(data.programs) || !Array.isArray(data.history)) throw new Error('format');
      db = Object.assign(SEED(), data); db.settings = Object.assign(SEED().settings, db.settings); save(); applyTheme(); go('home'); toast('Sauvegarde importée');
    } catch (err) { toast('Fichier de sauvegarde invalide'); }
  };
  r.readAsText(t.files[0]);
});

// Sélectionner tout le contenu d'un champ de série au toucher
$app.addEventListener('focusin', e => { if (e.target.dataset.set != null || e.target.dataset.fix != null) setTimeout(() => e.target.select(), 0); });

render();
if (db.active) keepAwake();

/* ============ Mises à jour ============ */
// Dès qu'une nouvelle version est déployée, le service worker la télécharge
// (à l'ouverture de l'app, au retour au premier plan, puis toutes les 15 min)
// et un bandeau propose de recharger.
let swReg = null, appVersion = '', updateReady = false;
function showUpdateBar() {
  if (updateReady) return;
  updateReady = true;
  const bar = document.createElement('div');
  bar.className = 'update-bar'; bar.setAttribute('role', 'status');
  bar.innerHTML = '<span>Nouvelle version disponible</span><button type="button">Mettre à jour</button>';
  bar.querySelector('button').addEventListener('click', () => location.reload());
  document.body.appendChild(bar);
}
async function checkUpdate(manual) {
  if (updateReady) { if (manual) location.reload(); return; }
  if (!swReg) { if (manual) toast('Mise à jour indisponible dans ce navigateur'); return; }
  try { await swReg.update(); } catch (e) { if (manual) toast('Pas de connexion'); return; }
  if (!manual) return;
  if (swReg.installing || swReg.waiting) toast('Téléchargement de la mise à jour…');
  else if (!updateReady) toast('L’application est à jour');
}
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker;
  const hadController = !!sw.controller;
  sw.addEventListener('message', e => { if (e.data && e.data.version) { appVersion = e.data.version.replace(/^muscu-/, ''); if (ui.view === 'profile') render(); } });
  sw.addEventListener('controllerchange', () => { if (hadController) showUpdateBar(); sw.controller && sw.controller.postMessage('version'); });
  if (sw.controller) sw.controller.postMessage('version');
  window.addEventListener('load', () => sw.register('sw.js', { updateViaCache: 'none' }).then(r => { swReg = r; }).catch(() => {}));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(false); });
  setInterval(() => checkUpdate(false), 15 * 60 * 1000);
}
