'use strict';
/* ============ Salle de sport : horaires, trajet, heure de départ conseillée ============
   Réglages dans db.settings.gym (null tant que rien n'est réglé). Heures en « HH:MM », calculs en minutes depuis minuit.
   Deux créneaux par jour : avant le travail (si une heure d'arrivée est indiquée), puis jusqu'à la fermeture. */
const GYM_DAYS = [['week', 'Lundi à vendredi'], ['sat', 'Samedi'], ['sun', 'Dimanche']];
const GYM_DEFAULT = () => ({
  on: true, travel: 15, change: 15,
  week: { open: '07:00', close: '', busy: '09:00', closed: false },
  sat: { open: '08:00', close: '', busy: '', closed: false },
  sun: { open: '08:00', close: '', busy: '', closed: false },
});
const toMin = v => { const m = /^(\d{1,2}):(\d{2})/.exec(v || ''); return m ? m[1] * 60 + Number(m[2]) : null; };
const hourLabel = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}\u00a0h${m % 60 ? '\u00a0' + String(m % 60).padStart(2, '0') : ''}`; };
const minOfDay = t => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); };
const durLabel = m => m < 60 ? `${m} min` : hourLabel(m);
const gymOn = () => !!(db.settings.gym && db.settings.gym.on);

function gymDay(date) {
  const g = db.settings.gym, w = new Date(date).getDay(), c = g[w === 0 ? 'sun' : w === 6 ? 'sat' : 'week'] || {};
  const open = toMin(c.open), busy = toMin(c.busy);
  let close = toMin(c.close);
  if (open == null || c.closed) return { closed: true };
  if (close != null && close <= open) close += 1440; // fermeture à minuit ou après
  return { open, close, busy: busy != null && busy > open ? busy : null };
}

// Durée prévue : moyenne des 3 dernières fois, sinon estimation d'après les séries et les repos ; arrondie aux 5 min supérieures
const plannedMinutes = p => Math.round(p.exercises.reduce((n, e) => n + e.sets * (Number(e.rest || 0) + 45), 0) / 60);
function programDuration(p) {
  const real = db.history.filter(s => s.programId === p.id).map(s => (s.end - s.start) / 60000).filter(m => m >= 10 && m <= 240).slice(-3);
  const m = real.length ? real.reduce((a, b) => a + b, 0) / real.length : plannedMinutes(p);
  return { min: Math.max(10, Math.ceil(m / 5) * 5), known: real.length };
}

// Habitude : matin ou non d'après les 10 dernières séances, et heure de début habituelle (médiane)
function gymHabit() {
  const all = db.history.slice(-10).map(s => minOfDay(s.start)), am = all.filter(m => m < 720).sort((a, b) => a - b);
  const morning = am.length > 0 && am.length * 2 >= all.length;
  return { morning, at: morning ? Math.round(am[Math.floor(am.length / 2)] / 5) * 5 : null };
}

// Créneaux du jour pour une séance de `dur` minutes : première et dernière heure de début possibles
function gymSlots(day, dur) {
  const g = db.settings.gym, need = dur + Number(g.change || 0), out = {};
  const last = day.close != null ? day.close - need : null;
  if (day.busy != null) {
    const to = day.busy - Number(g.travel || 0) - need;
    out.am = { from: day.open, to: last != null ? Math.min(to, last) : to };
  }
  out.day = { from: day.busy != null ? day.busy : day.open, to: last };
  return out;
}

// Conseil pour le programme p, prévu dans inDays jours : { title, lines, ask } ; ask = heure de fermeture manquante
function gymAdvice(p, inDays, now = Date.now()) {
  const g = db.settings.gym, travel = Number(g.travel || 0), change = Number(g.change || 0);
  const { min: dur, known } = programDuration(p), habit = gymHabit(), cur = minOfDay(now);
  const lines = [], about = `Environ ${durLabel(dur)} de séance${known ? ', d’après ' + (known > 1 ? `tes ${known} dernières fois` : 'ta dernière fois') : ' (estimation)'}.`;
  const endAt = start => hourLabel(start + dur + change);
  // Une autre séance récupérée ce jour-là et assez courte pour tenir dans `room` minutes
  const shorter = (room, k) => {
    const it = recoveryPlan(now).items.filter(x => x.p.id !== p.id && x.inDays <= k).find(x => programDuration(x.p).min <= room);
    return it ? ` ${it.p.name} (${durLabel(programDuration(it.p).min)}) tiendrait.` : '';
  };

  for (let k = Math.max(0, inDays); k < Math.max(0, inDays) + 8; k++) {
    const day = gymDay(addDays(now, k)), when = whenLabel(k);
    if (day.closed) { lines.push(`Salle fermée ${when}.`); continue; }
    const s = gymSlots(day, dur), evening = s.day.to != null && s.day.to >= s.day.from;
    const limit = evening ? `pars avant ${hourLabel(s.day.to - travel)}, début à ${hourLabel(s.day.to)} au plus tard (fermeture à ${hourLabel(day.close)}).` : '';
    const missing = s.am && s.am.to < s.am.from ? s.am.from - s.am.to : 0;
    const tight = missing ? `Avant ${hourLabel(day.busy)}, il manque ${missing} min.${shorter(dur - missing, k)}` : '';

    if (k === 0) {
      // Avant le travail, ou le matin des jours libres quand c'est l'habitude
      const am = s.am || (habit.morning && cur < 720 ? { from: s.day.from, to: s.day.to != null ? s.day.to : 720 } : null);
      if (am && cur <= am.to) {
        const by = s.am ? ` Pour être à l’heure à ${hourLabel(day.busy)}, commence avant ${hourLabel(am.to)}.` : '';
        if (cur >= am.from) {
          return { title: `Ce matin : ${p.name}`, lines: [...lines, `Si tu commences maintenant, tu as fini vers ${endAt(cur)}, vestiaire compris.${by}`, cur + travel > am.to ? 'Trop juste si tu n’es pas déjà sur place.' : '', about] };
        }
        const start = Math.min(am.to, Math.max(am.from, cur + travel, habit.at || 0));
        if (start >= cur + travel) return { title: `Ce matin : pars à ${hourLabel(start - travel)}`, lines: [...lines, `Début à ${hourLabel(start)}, fini vers ${endAt(start)}, vestiaire compris.${by}`, about] };
      }
      if (day.close == null) return { title: `${p.name} aujourd’hui`, lines: [...lines, 'Indique l’heure de fermeture de ta salle pour connaître l’heure limite.', about], ask: true };
      if (evening && cur + travel <= s.day.to) return { title: `${p.name} : pars avant ${hourLabel(s.day.to - travel)}`, lines: [...lines, `Début à ${hourLabel(s.day.to)} au plus tard, ta salle ferme à ${hourLabel(day.close)}.`, about] };
      if (evening && cur <= s.day.to) return { title: `${p.name} : commence avant ${hourLabel(s.day.to)}`, lines: [...lines, `Possible seulement si tu es déjà sur place : ta salle ferme à ${hourLabel(day.close)}.`, about] };
      lines.push(`Trop tard aujourd’hui pour ${p.name}.${shorter(day.close - change - Math.max(cur + travel, day.open), 0)}`);
      continue;
    }

    const am = s.am || (habit.morning ? { from: s.day.from, to: s.day.to != null ? s.day.to : 720 } : null);
    if (am && am.to >= am.from && (habit.morning || !evening)) {
      const start = Math.min(am.to, Math.max(am.from, habit.at || 0));
      return { title: `${cap(when)} matin : pars à ${hourLabel(start - travel)}`, lines: [...lines, `${p.name} : début à ${hourLabel(start)}, fini vers ${endAt(start)}, vestiaire compris.`, limit ? `Sinon, plus tard : ${limit}` : '', about], ask: day.close == null };
    }
    if (evening) return { title: `${cap(when)} : ${p.name}`, lines: [...lines, cap(limit), am && am.to >= am.from ? `Le matin est aussi possible dès ${hourLabel(am.from)}.` : tight, about] };
    if (day.close == null) return { title: `${cap(when)} : ${p.name}`, lines: [...lines, tight, `Ouverture à ${hourLabel(day.open)}.`, 'Indique l’heure de fermeture de ta salle pour connaître l’heure limite.', about], ask: true };
    lines.push(`${cap(when)}, la séance ne tient pas dans les horaires.${shorter(day.close - change - day.open, k)}`);
  }
  return { title: 'Aucun créneau trouvé', lines: ['Vérifie les horaires de ta salle dans Profil.', about], ask: true };
}

function gymCard(p, inDays) {
  ui.gymFor = p ? { id: p.id, inDays } : null;
  if (!p || db.active) return '';
  if (!db.settings.gym) return `<button type="button" class="card reco-card" id="gym-card" data-action="gym-open"><span class="between"><span class="label accent">Ma salle</span>${I.chev}</span>
    <span class="reco-title">À quelle heure partir ?</span><span class="item-sub">Indique les horaires de ta salle et ton trajet.</span></button>`;
  if (!gymOn()) return '';
  const a = gymAdvice(p, inDays);
  return `<button type="button" class="card reco-card" id="gym-card" data-action="gym-open"><span class="between"><span class="label accent">Ma salle</span>${I.chev}</span>
    <span class="reco-title">${esc(a.title)}</span>${a.lines.filter(Boolean).map(l => `<span class="item-sub gym-line">${esc(l)}</span>`).join('')}
    ${a.ask ? '<span class="label accent">Compléter les horaires</span>' : ''}</button>`;
}
// L'heure avance : seule la carte est redessinée, pour ne pas effacer une saisie en cours sur l'accueil
function refreshGymCard() {
  const el = document.getElementById('gym-card'), f = ui.gymFor, p = f && db.programs.find(x => x.id === f.id);
  if (ui.view === 'home' && el && p) el.outerHTML = gymCard(p, f.inDays);
}
setInterval(refreshGymCard, 60000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshGymCard(); });

// Pendant la séance : prévenir si les séries restantes ne tiennent plus avant le travail ou la fermeture
function gymWarning(now = Date.now()) {
  const a = db.active;
  if (!a || !gymOn()) return '';
  const g = db.settings.gym, day = gymDay(a.start);
  if (day.closed) return '';
  const before = day.busy != null && minOfDay(a.start) < day.busy, end = before ? day.busy - Number(g.travel || 0) : day.close;
  if (end == null) return '';
  const cur = Math.floor((now - startOfDay(a.start)) / 60000), room = end - Number(g.change || 0) - cur;
  const left = Math.ceil(a.exercises.reduce((n, e) => n + e.sets.filter(s => !s.done).length * (Number(e.rest || 0) + 45), 0) / 60);
  if (!left || left <= room || room < -60) return '';
  const why = before ? `pour être à l’heure à ${hourLabel(day.busy)}` : `avant la fermeture à ${hourLabel(day.close)}`;
  return `<p class="gym-warn" role="status">${room > 0 ? `Il te reste environ ${room} min ${why}, et ${left} min de séance. Garde les exercices les plus importants.` : `C’est l’heure de te changer ${why}.`}</p>`;
}

function gymSection() {
  const on = gymOn(), g = db.settings.gym;
  const time = (d, f, label) => `<label class="field"><span>${label}</span><input class="input num" type="time" data-gym="${d}.${f}" value="${esc(g[d][f])}"></label>`;
  return `<section class="stack" id="salle"><h2 class="h2">Ma salle</h2>
    <button type="button" class="switch-row" role="switch" aria-checked="${on}" data-action="gym-toggle"><span class="col"><span class="item-title">Conseiller une heure de départ</span><span class="item-sub">Selon les horaires, le trajet et la durée de tes séances.</span></span><span class="switch" aria-hidden="true"></span></button>
    ${on ? `${GYM_DAYS.map(([d, name]) => `<div class="card gym-day"><div class="between"><span class="item-title">${name}</span><label class="row gym-closed"><input type="checkbox" data-gym="${d}.closed" ${g[d].closed ? 'checked' : ''}> Fermée</label></div>
      ${g[d].closed ? '' : `<div class="gym-times">${time(d, 'open', 'Ouverture')}${time(d, 'close', 'Fermeture')}${time(d, 'busy', 'Travail à')}</div>`}</div>`).join('')}
    <div class="grid2"><label class="field"><span>Trajet (min)</span><input class="input num" inputmode="numeric" data-gym="travel" value="${esc(g.travel)}"></label>
      <label class="field"><span>Vestiaire (min)</span><input class="input num" inputmode="numeric" data-gym="change" value="${esc(g.change)}"></label></div>
    <p class="muted reco-note">« Travail à » : l’heure où tu dois être arrivé. Laisse vide les jours libres. Le même trajet est compté entre la salle et le travail. Pense à ajuster les jours fériés.</p>` : ''}
  </section>`;
}

// Saisie d'un réglage de la salle
function gymInput(t) {
  const g = db.settings.gym; if (!g) return;
  const [d, f] = t.dataset.gym.split('.');
  if (!f) g[d] = Math.max(0, Math.min(180, parseInt(t.value) || 0));
  else g[d][f] = f === 'closed' ? t.checked : t.value;
  save();
  if (f === 'closed') { const y = window.scrollY; render(); window.scrollTo(0, y); }
}
function gymAction(act) {
  if (act === 'gym-toggle') {
    const g = db.settings.gym;
    if (g) g.on = !g.on; else db.settings.gym = GYM_DEFAULT();
    save(); const y = window.scrollY; render(); window.scrollTo(0, y); return true;
  }
  if (act === 'gym-open') {
    if (!db.settings.gym) { db.settings.gym = GYM_DEFAULT(); save(); }
    go('profile'); $app.classList.remove('enter');
    requestAnimationFrame(() => document.getElementById('salle')?.scrollIntoView()); return true;
  }
  return false;
}
