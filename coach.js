'use strict';
/* ============ Coach : équilibre entre les muscles, abdos, conseils ============
   Repères (séries par muscle et par semaine, muscles secondaires comptés pour ½, comme dans l'historique) :
   environ 10 séries est une bonne cible ; en dessous de 7 le muscle est signalé, au-delà de 20 le gain devient faible.
   Ce sont des ordres de grandeur issus d'études sur des groupes, pas une prescription. */
const COACH_DAYS = 28, COACH_LOW = 7, COACH_GOAL = 10, ABS_START = 6;

// Exercices proposés par muscle (du plus accessible au plus exigeant) et séance type si aucun programme ne le travaille
const COACH = {
  Dos: { tpl: 'Dos', ex: ['Tirage vertical', 'Rowing haltère', 'Tirage horizontal', 'Tractions'], why: 'Il équilibre le travail des pecs et aide à garder les épaules en arrière.' },
  Quadriceps: { tpl: 'Jambes', ex: ['Presse à cuisses', 'Goblet squat', 'Leg extension', 'Squat'], why: 'Les cuisses font partie des plus gros muscles du corps : sans elles, le haut paraît vite disproportionné.' },
  Abdos: { tpl: 'Bras & abdos', ex: ['Crunch à la poulie', 'Relevé de jambes au sol', 'Gainage', 'Crunch inversé', 'Dead bug', 'Crunch'], why: 'Ils stabilisent le tronc dans presque tous les mouvements lourds.' },
  Ischios: { tpl: 'Jambes', ex: ['Leg curl', 'Soulevé de terre roumain haltères', 'Leg curl assis'], why: 'L’arrière des cuisses est peu sollicité par le squat et la presse : il lui faut ses propres exercices.' },
  Fessiers: { tpl: 'Jambes', ex: ['Hip thrust', 'Fentes marchées', 'Pont fessier'], why: 'Ils donnent la force de hanche utile au squat, au soulevé de terre et à la course.' },
  'Épaules': { tpl: 'Épaules', ex: ['Élévations latérales', 'Face pull', 'Développé haltères assis'], why: 'Le côté et l’arrière de l’épaule sont peu travaillés par les développés couchés.' },
  Pecs: { tpl: 'Pecs', ex: ['Développé couché haltères', 'Pompes', 'Chest press'], why: 'Ils assurent la poussée, avec les triceps et les épaules.' },
  Mollets: { tpl: 'Jambes', ex: ['Mollets debout', 'Mollets assis', 'Mollets debout machine'], why: 'Les autres exercices de jambes les sollicitent peu.' },
  Triceps: { tpl: 'Bras & abdos', ex: ['Extensions triceps poulie', 'Extension triceps à la corde'], why: 'Ils représentent une grande part du volume du bras.' },
  Biceps: { tpl: 'Bras & abdos', ex: ['Curl haltères', 'Curl marteau'], why: 'Ils aident dans tous les tirages.' },
};
const COACH_ORDER = Object.keys(COACH); // à niveau égal, l'ordre ci-dessus décide de la priorité

const plannedSets = (p, g) => p.exercises.reduce((n, e) => n + Number(e.sets || 0) * (muscleShare(e.name)[g] || 0), 0);
const hasDirect = (exercises, g) => exercises.some(e => muscleShare(e.name)[g] === 1);

// Moyenne hebdomadaire par muscle sur 4 semaines (ou depuis la première séance si l'historique est plus court)
function coachBalance(now = Date.now()) {
  const from = addDays(now, 1 - COACH_DAYS).getTime();
  const list = db.history.filter(s => s.start >= from && s.start <= now);
  const days = list.length ? dayDiff(now, Math.min(...list.map(s => s.start))) + 1 : 0;
  const weeks = Math.max(1, Math.min(4, days / 7)), tot = muscleSets(list), avg = {};
  MUSCLE_GROUPS.forEach(([g]) => { avg[g] = (tot[g] || 0) / weeks; });
  return { avg, weeks, list, enough: list.length >= 3 && days >= 7 };
}

// Quoi faire pour un muscle : refaire une séance qui le travaille déjà, compléter un programme, ou créer une séance
function coachPlan(g, bal, plan = recoveryPlan()) {
  const progs = plan.items.map(it => ({ it, p: it.p, sets: plannedSets(it.p, g), perWeek: bal.list.filter(s => s.programId === it.p.id || s.withId === it.p.id).length / bal.weeks }));
  // Un exercice absent du programme, et si possible de tous les autres, pour varier
  const inside = (p, e) => p.exercises.some(x => normName(x.name) === normName(e.name));
  const pick = p => { const l = COACH[g].ex.map(findExercise).filter(e => e && !inside(p, e)); return l.find(e => !db.programs.some(q => inside(q, e))) || l[0]; };
  // Pas avant que le muscle lui-même ait récupéré, même si la séance est possible plus tôt
  const m = plan.muscles[g], ready = m && !m.ready ? dayDiff(m.day, Date.now()) : 0;
  const addTo = x => { const ex = x && pick(x.p); return ex ? { kind: 'add', p: x.p, ex, ready } : null; };
  if (g === 'Abdos') {
    // Les abdos s'ajoutent à n'importe quelle séance : on vise deux programmes différents, donc deux passages
    const withAbs = progs.filter(x => hasDirect(x.p.exercises, g));
    if (withAbs.length < 2) { const a = addTo(progs.find(x => !withAbs.includes(x))); if (a) return { ...a, again: withAbs.length > 0 }; }
    if (withAbs[0]) return { kind: 'do', p: withAbs[0].p, sets: withAbs[0].sets, when: Math.max(ready, withAbs[0].it.inDays) };
  }
  const by = progs.filter(x => hasDirect(x.p.exercises, g)).sort((a, b) => b.sets - a.sets);
  const rare = by.find(x => x.sets >= 3 && x.perWeek < 1);
  if (rare) return { kind: 'do', p: rare.p, sets: rare.sets, when: Math.max(ready, rare.it.inDays) };
  return addTo(by[0]) || (by[0] ? { kind: 'more', p: by[0].p } : { kind: 'new', tpl: COACH[g].tpl });
}

function coachAdvice() {
  const bal = coachBalance();
  if (!bal.enough) return { bal, cards: [], low: [], high: [], strong: [] };
  const plan = recoveryPlan();
  const low = COACH_ORDER.filter(g => bal.avg[g] < COACH_LOW).sort((a, b) => Math.round(bal.avg[a]) - Math.round(bal.avg[b]));
  const cards = [];
  low.forEach(g => {
    const act = coachPlan(g, bal, plan), key = act.kind + (act.p ? act.p.id : act.tpl);
    // Une même séance règle souvent plusieurs muscles (jambes) : une seule carte
    const same = act.kind !== 'add' && cards.find(c => c.key === key);
    if (same) { same.groups.push(g); if (act.kind === 'do') same.act.when = Math.max(same.act.when, act.when); } else cards.push({ key, groups: [g], act });
  });
  return {
    bal, low, cards: cards.slice(0, 3),
    high: MUSCLE_GROUPS.map(([g]) => g).filter(g => bal.avg[g] > 20),
    strong: MUSCLE_GROUPS.map(([g]) => g).filter(g => bal.avg[g] >= COACH_LOW).sort((a, b) => bal.avg[b] - bal.avg[a]).slice(0, 3),
  };
}
const lowList = l => listFr(l.map(g => g.toLowerCase()));

function coachCard() {
  const a = coachAdvice(), top = a.cards.flatMap(c => c.groups.slice(0, 1));
  const title = !a.bal.enough ? 'Abdos, équilibre, conseils' : top.length ? `À renforcer : ${lowList(top)}` : 'Bon équilibre entre tes muscles';
  const sub = !a.bal.enough ? 'Quand travailler quoi, et combien.' : top.length ? 'Quoi faire, dans quelle séance et combien.' : 'Continue ainsi, et retrouve ici les conseils.';
  return `<button type="button" class="card reco-card" data-go="coach"><span class="between"><span class="label accent">Coach</span>${I.chev}</span>
    <span class="reco-title">${esc(title)}</span><span class="item-sub">${esc(sub)}</span></button>`;
}

function coachPriority({ groups, act }, bal) {
  const g = groups[0], n = act.ex ? act.ex.sets : 0;
  const text = {
    do: () => `Fais « ${act.p.name} » chaque semaine : cette séance contient déjà ce qu’il faut. Prochain bon moment : ${whenLabel(act.when)}.`,
    add: () => `Ajoute ${act.ex.name} (${n} séries) ${g === 'Abdos' ? `à la fin de « ${act.p.name} »${act.again ? ', pour un deuxième passage dans la semaine' : ''}` : `à « ${act.p.name} »`}.${act.ready ? ` À faire à partir de ${whenLabel(act.ready)}, le temps de récupérer.` : ''}`,
    more: () => `Ajoute une série à chacun de ses exercices dans « ${act.p.name} ».`,
    new: () => 'Aucun de tes programmes ne le travaille directement. Prévois une séance dédiée par semaine.' + (activeSplit() ? ' Place-la ensuite dans ton split.' : ''),
  }[act.kind]();
  const btn = {
    do: () => `<button type="button" class="btn small" data-action="start" data-id="${act.p.id}">${I.play} Démarrer ${esc(act.p.name)}</button>`,
    add: () => `<button type="button" class="btn small" data-action="coach-add" data-id="${act.p.id}" data-ex="${esc(act.ex.id)}">${I.plus} Ajouter à ${esc(act.p.name)}</button>`,
    more: () => `<button type="button" class="btn small" data-action="edit-program" data-id="${act.p.id}">Modifier ${esc(act.p.name)}</button>`,
    new: () => `<button type="button" class="btn small" data-action="coach-new" data-t="${esc(act.tpl)}">${I.plus} Créer une séance ${esc(act.tpl)}</button>`,
  }[act.kind]();
  return `<section class="card coach-card">
    ${groups.map(x => `<div class="between"><span class="item-title">${x}</span><span class="muted num" style="font-size:13px">${fmtSets(bal.avg[x])} / ${COACH_GOAL} séries par sem.</span></div>`).join('')}
    <p class="coach-text">${esc(text)}</p>
    <p class="muted reco-note">${esc(COACH[g].why)}</p>
    ${btn}
    ${act.ex ? `<button type="button" class="text-btn" data-action="open-ex" data-id="${esc(act.ex.id)}">Voir l’exercice ›</button>` : ''}
  </section>`;
}

const coachQ = (q, html, open) => `<details class="coach-q" ${open ? 'open' : ''}><summary>${q}${I.dn}</summary><div>${html}</div></details>`;

function absSection() {
  const done = muscleSets(weekSessions(0)).Abdos || 0;
  const plan = recoveryPlan(), rec = plan.muscles.Abdos;
  const left = Math.max(0, ABS_START - done), act = coachPlan('Abdos', coachBalance(), plan);
  const next = plan.best && pairShort(plan.best.p, plan.best.inDays);
  const resting = rec && !rec.ready ? whenLabel(dayDiff(rec.day, Date.now())) : '';
  const status = !left && resting ? `Ta dose de départ est faite cette semaine. Laisse-les récupérer : pas avant ${resting}.`
    : !left ? 'Ta dose de départ est faite cette semaine. Tu peux monter vers 10 séries si tu récupères bien.'
    : resting ? `Laisse-les récupérer : prochain passage à partir de ${resting}, à la fin de ta séance.`
    : `Encore ${fmtSets(left)} série${left > 1 ? 's' : ''} cette semaine. Le bon moment : à la fin de ta prochaine séance${next ? ` (${next.p.name}, ${whenLabel(next.inDays)})` : ''}.`;
  return `<section class="stack" id="abdos"><h2 class="h2">Tes abdos</h2>
    <div class="card coach-card">
      <div class="between"><span class="item-title">Cette semaine</span><span class="muted num" style="font-size:13px">${fmtSets(done)} / ${ABS_START} séries</span></div>
      <div class="wgoal-bar" role="progressbar" aria-label="Séries d’abdos cette semaine" aria-valuemin="0" aria-valuemax="${ABS_START}" aria-valuenow="${Math.min(ABS_START, done)}"><i style="width:${Math.min(1, done / ABS_START) * 100}%"></i></div>
      <p class="coach-text">${esc(status)}</p>
      ${act.kind === 'add' ? `<button type="button" class="btn small" data-action="coach-add" data-id="${act.p.id}" data-ex="${esc(act.ex.id)}">${I.plus} ${esc(act.ex.name)} dans ${esc(act.p.name)}</button>` : ''}
      <button type="button" class="btn secondary small" data-action="coach-lib" data-g="Abdos">Voir les ${EXERCISES.filter(e => e.group === 'Abdos').length} exercices d’abdos</button>
    </div>
    ${coachQ('Faut-il en faire beaucoup ?', '<p>Non. Commence par <b>2 passages de 3 séries par semaine</b>, soit une dizaine de minutes en tout. Monte ensuite vers 10 séries si tu récupères bien. En faire tous les jours n’est pas nécessaire.</p><p>L’effort compte plus que le nombre : arrête chaque série quand il te reste 1 à 3 répétitions propres.</p>', true)}
    ${coachQ('Quand les faire ?', '<p><b>En fin de séance</b>, avec au moins un jour entre deux passages. Évite de les fatiguer juste avant un squat ou un soulevé de terre lourd : ils tiennent ton dos.</p><p>Si c’est ta priorité, tu peux les mettre au début d’une séance sans gros exercice de jambes ou de dos.</p>')}
    ${coachQ('Quand verrai-je des résultats ?', '<p>Tu gagneras souvent en force et en tenue dès les premières semaines. Pour un changement visible, compte plutôt <b>2 à 3 mois réguliers</b>.</p><p>Les voir dépend aussi de la graisse qui les recouvre : les exercices d’abdos développent le muscle mais font peu fondre le ventre. C’est surtout l’alimentation qui joue.</p>')}
    ${coachQ('Comment progresser ?', '<p>Comme pour les autres muscles : ajoute quelques répétitions, puis de la charge ou une variante plus dure. L’app augmente tes objectifs d’une séance à l’autre.</p><p>Varie : un <b>enroulement</b> (crunch), un <b>relevé de jambes</b> et un <b>gainage</b> couvrent l’essentiel.</p>')}
  </section>`;
}

function viewCoach() {
  const a = coachAdvice(), { bal } = a, tr = weightTrend();
  const heads = a.cards.map(c => c.groups[0]), rest = a.low.filter(g => !a.cards.some(c => c.groups.includes(g)));
  const unknown = [...new Set(bal.list.flatMap(s => s.exercises.map(e => e.name)).filter(n => !findExercise(n)))];
  const verdict = !bal.enough ? ['Je manque encore de recul', 'Il me faut au moins 3 séances sur une semaine pour repérer les muscles que tu délaisses. Les conseils ci-dessous valent déjà.']
    : heads.length ? [`À renforcer : ${lowList(heads)}`, a.strong.length ? `Tu travailles surtout ${lowList(a.strong)}. Garde ce rythme et ajoute le reste petit à petit.` : 'Ton volume est encore léger partout : ajoute des séries petit à petit.']
    : ['Bon équilibre entre tes muscles', 'Aucun muscle n’est délaissé en ce moment.'];
  const prot = tr ? ` Pour toi, cela fait autour de ${Math.round(tr.last.avg * 1.6 / 5) * 5} g.` : '';
  return `<main class="screen with-nav">
    <div class="between"><button type="button" class="icon-btn" aria-label="Retour à l’accueil" data-go="home">${I.back}</button><span class="item-title">Coach</span><div style="width:44px"></div></div>
    <section class="card reco-card"><span class="label accent">Bilan</span><span class="reco-title">${esc(verdict[0])}</span><span class="item-sub" style="line-height:1.5">${esc(verdict[1])}</span></section>
    ${a.cards.length ? `<section class="stack"><h2 class="h2">Tes priorités</h2>${a.cards.map(c => coachPriority(c, bal)).join('')}
      ${rest.length ? `<p class="muted reco-note">Ensuite : ${esc(lowList(rest))}. Avance par étapes, inutile de tout ajouter d’un coup.</p>` : ''}</section>` : ''}
    ${a.high.length ? `<p class="muted reco-note">Plus de 20 séries par semaine pour ${esc(lowList(a.high))} : tu peux en retirer quelques-unes et donner ce temps aux muscles en retard.</p>` : ''}
    ${absSection()}
    ${bal.list.length ? `<section class="card" style="gap:14px"><h2 class="h2">Moyenne par semaine</h2>${muscleBars(bal.avg, false)}
      <p class="muted reco-note">Séries par muscle sur les 4 dernières semaines, ou depuis ta première séance. Zone claire : 10 à 20 séries. Un muscle secondaire compte pour ½ série.</p>
      ${unknown.length ? `<p class="muted reco-note">Non comptés, car absents de la bibliothèque : ${esc(listFr(unknown))}.</p>` : ''}</section>` : ''}
    <section class="stack"><h2 class="h2">Les bases pour progresser</h2>
      ${coachQ('Combien de séries par muscle ?', '<p>Vise environ <b>10 séries par semaine</b>, réparties sur deux séances si possible. Moins fait déjà progresser, surtout au début. Au-delà, chaque série ajoutée rapporte de moins en moins.</p>')}
      ${coachQ('Comment rattraper un muscle en retard ?', '<p>Place-le <b>au début de la séance</b>, quand tu as le plus d’énergie, et ajoute 2 à 4 séries par semaine. Pendant ce temps, tes points forts se maintiennent avec un peu moins de travail.</p>')}
      ${coachQ('À quel point faut-il forcer ?', '<p>Termine tes séries avec 1 à 3 répétitions en réserve. Si tu pouvais en faire 5 de plus, augmente la charge ou les répétitions.</p>')}
      ${coachQ('Et en dehors de la salle ?', `<p>Dors assez et mange suffisamment de protéines : un repère courant est 1,6 g par kilo de poids de corps et par jour.${prot} En cas de maladie, notamment rénale, demande d’abord à ton médecin.</p>`)}
    </section>
    <p class="muted reco-note">Repères généraux, à adapter à tes sensations. Une douleur vive ou qui dure n’est pas une courbature : arrête l’exercice et consulte.</p>
  </main>${nav('home')}`;
}

/* Pendant la séance : au dernier exercice, proposer de finir par les abdos s'ils sont en retard et reposés */
function absFinisher() {
  const a = db.active;
  if (!a || hasDirect(a.exercises, 'Abdos') || (muscleSets(weekSessions(0)).Abdos || 0) >= ABS_START) return null;
  const rec = muscleRecovery().Abdos;
  if (rec && !rec.ready) return null;
  // Le moins récemment fait d'abord, pour varier ; sans matériel, donc possible partout
  const last = n => db.history.findLastIndex(s => s.exercises.some(e => e.name === n));
  return ['Relevé de jambes au sol', 'Gainage', 'Crunch inversé', 'Dead bug'].map(findExercise).sort((x, y) => last(x.name) - last(y.name))[0];
}
const absFinisherBtn = () => {
  const e = absFinisher();
  return e ? `<button type="button" class="resume" data-action="abs-finish" data-ex="${esc(e.id)}"><span class="grow"><span class="label accent">Le bon moment pour les abdos</span><br><span class="item-title">Finir par ${e.sets} × ${esc(e.name)}</span></span>${I.plus}</button>
    <button type="button" class="link-btn" data-action="abs-choose">Choisir un autre exercice d’abdos</button>` : '';
};

// Actions de l'écran ; renvoie true si l'action a été traitée
function coachAction(act, d) {
  if (act === 'coach-add') {
    const p = db.programs.find(x => x.id === d.id), e = findExercise(d.ex);
    if (!p || !e) return true;
    p.exercises.push(exEntry(e)); save();
    const y = window.scrollY; render(); window.scrollTo(0, y);
    toast(`${e.name} ajouté à ${p.name}`); return true;
  }
  if (act === 'coach-new') {
    const def = TEMPLATE_PROGRAMS[d.t]; if (!def) return true;
    openEditor(null);
    Object.assign(ui.draft, { name: d.t, tags: def.tags.join(', '), color: def.color, exercises: def.ex.map(findExercise).filter(Boolean).map(e => ({ ...exEntry(e), ...((def.ss || []).includes(e.name) ? { ss: true } : {}) })) });
    render(); toast('Vérifie la séance, puis enregistre'); return true;
  }
  if (act === 'coach-lib') { ui.lib = { group: d.g, q: '', pick: false }; go('library'); return true; }
  if (act === 'abs-finish') {
    const a = db.active, e = findExercise(d.ex); if (!a || !e) return true;
    a.exercises.push(sessionExercise(exEntry(e))); a.idx = a.exercises.length - 1;
    save(); go('session'); return true;
  }
  return false;
}
