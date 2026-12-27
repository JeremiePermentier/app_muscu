'use strict';
/* ============ Effets : particules, sons, compteurs ============
   Décoratif uniquement : tout est posé dans un calque au-dessus de l'app, sans bloquer les touches.
   Avec « Réduire les animations » (réglage du téléphone), seuls les sons restent. */

const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const rand = (a, b) => a + Math.random() * (b - a);

// iOS n'applique :active au toucher que si la page écoute touchstart
document.addEventListener('touchstart', () => {}, { passive: true });

function fxLayer() {
  let l = document.querySelector('.fx-layer');
  if (!l) { l = document.createElement('div'); l.className = 'fx-layer'; l.setAttribute('aria-hidden', 'true'); document.body.appendChild(l); }
  return l;
}
function fxPiece(cls, x, y, color) {
  const p = document.createElement('i');
  p.className = cls; p.style.left = x + 'px'; p.style.top = y + 'px';
  if (color) p.style.background = color;
  fxLayer().appendChild(p);
  return p;
}
function fxPlay(el, frames, opts) {
  const an = el.animate(frames, { fill: 'both', ...opts });
  an.onfinish = an.oncancel = () => el.remove();
}
const fxColors = () => ['--accent', '--accent', '--text', '--gold', '--pc-blue-fg', '--pc-pink-fg'].map(cssVar);

// Éclat autour d'un point (série validée)
function burst(x, y, n = 14) {
  if (REDUCED_MOTION) return;
  const colors = [cssVar('--accent'), cssVar('--accent'), cssVar('--text')];
  fxPlay(fxPiece('fx-wave', x, y), [{ transform: 'scale(.3)', opacity: .9 }, { transform: 'scale(2.6)', opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.2,.8,.3,1)' });
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * Math.PI + rand(-.2, .2), d = rand(38, 88);
    fxPlay(fxPiece('fx-bit', x, y, colors[i % colors.length]), [
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 16}px) scale(0)`, opacity: 1 },
    ], { duration: rand(420, 720), easing: 'cubic-bezier(.1,.8,.3,1)' });
  }
}
// Texte qui s'envole (« +640 kg »)
function floatText(x, y, text) {
  if (REDUCED_MOTION) return;
  const el = fxPiece('fx-float', Math.min(x, innerWidth - 70), Math.max(y, 90));
  el.textContent = text;
  fxPlay(el, [
    { transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 },
    { transform: 'translate(-50%,-110%) scale(1.15)', opacity: 1, offset: .2 },
    { transform: 'translate(-50%,-130%) scale(1)', opacity: 1, offset: .65 },
    { transform: 'translate(-50%,-220%) scale(.95)', opacity: 0 },
  ], { duration: 1100, easing: 'ease-out' });
}
// Pluie de confettis (record, fin de séance)
function confetti(n = 70) {
  if (REDUCED_MOTION) return;
  const colors = fxColors(), W = innerWidth, H = innerHeight;
  for (let i = 0; i < n; i++) {
    const left = i % 2 === 0, dx = rand(.1, .95) * W * (left ? 1 : -1), up = rand(.35, .8) * H, r = rand(-720, 720);
    fxPlay(fxPiece('fx-conf', left ? -10 : W + 10, H * .72, colors[i % colors.length]), [
      { transform: 'translate(0,0) rotate(0)', opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' },
      { transform: `translate(${dx * .75}px,${-up}px) rotate(${r / 2}deg)`, opacity: 1, offset: .35, easing: 'cubic-bezier(.5,0,.8,.6)' },
      { transform: `translate(${dx}px,${H * .4}px) rotate(${r}deg) rotateX(${r}deg)`, opacity: 1 },
    ], { duration: rand(1700, 2700), delay: rand(0, 180) });
  }
}
// Grand mot au centre (« GO ! » à la fin du repos)
function bigWord(text) {
  if (REDUCED_MOTION) return;
  const el = fxPiece('fx-word', innerWidth / 2, innerHeight * .42);
  el.textContent = text;
  fxPlay(el, [
    { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 },
    { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 1, offset: .25 },
    { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .65 },
    { transform: 'translate(-50%,-50%) scale(1.7)', opacity: 0 },
  ], { duration: 850, easing: 'ease-out' });
}
// Bandeau de record, annoncé aussi aux lecteurs d'écran
let recordTimer;
function recordBanner(name, kg) {
  document.querySelector('.record-pop')?.remove();
  const b = document.createElement('div');
  b.className = 'record-pop'; b.setAttribute('role', 'status');
  b.innerHTML = `${I.trophy}<span><b>Nouveau record !</b><br>${esc(name)} · ${fmtKg(kg)} kg</span>`;
  document.body.appendChild(b);
  clearTimeout(recordTimer); recordTimer = setTimeout(() => b.remove(), 3000);
}
// Rejoue une animation CSS ponctuelle sur un élément
function fxClass(el, cls) {
  if (!el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
}
// Compteur de 0 à la valeur affichée ; le texte d'origine est toujours rétabli à la fin
function countUp(root) {
  if (REDUCED_MOTION) return;
  root.querySelectorAll('.stats b').forEach(el => {
    const full = el.textContent, m = full.match(/^(\d+)(?:,(\d+))?(\D*)$/);
    if (!m) return;
    const to = parseFloat(m[1] + '.' + (m[2] || 0)), dec = (m[2] || '').length, t0 = performance.now();
    if (!to) return;
    const step = t => {
      if (!el.isConnected) return;
      const k = Math.min(1, Math.max(0, (t - t0) / 900));
      el.textContent = k === 1 ? full : (to * (1 - Math.pow(1 - k, 3))).toFixed(dec).replace('.', ',') + m[3];
      if (k < 1) requestAnimationFrame(step);
    };
    step(t0);
  });
}

/* Sons d'effet : courts et discrets, désactivables dans Profil (le signal de fin de repos reste) */
function note(freq, at = 0, len = .12, vol = .12, type = 'triangle') {
  if (!db.settings.sfx) return;
  unlockAudio();
  if (!actx) return;
  const t = actx.currentTime + at, o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + .01);
  g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + len + .02);
}
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const sfx = {
  set: n => { const i = Math.min(n, SCALE.length - 2); note(SCALE[i]); note(SCALE[i + 1], .07, .16); }, // plus aigu à chaque série
  tick: () => note(660, 0, .07, .08),
  record: () => [784, 988, 1175, 1568].forEach((f, i) => note(f, i * .09, .22, .14)),
  finish: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .12, i === 3 ? .5 : .2, .14)),
};
const buzz = p => { if (navigator.vibrate) navigator.vibrate(p); };

// Série validée : `from` est la position du bouton, relevée avant que l'écran change
function celebrateSet(from, s, setNo, record, exName) {
  const x = from ? from.left + from.width / 2 : innerWidth / 2, y = from ? from.top + from.height / 2 : innerHeight / 2;
  burst(x, y, record ? 24 : 14);
  floatText(x - 40, y - 10, s.kg > 0 ? `+${fmtKg(Math.round(s.kg * s.reps))} kg` : `+${s.reps} ${(findExercise(exName) || {}).sec ? 's' : 'reps'}`);
  if (record) { recordBanner(exName, s.kg); confetti(50); sfx.record(); buzz([30, 40, 30, 40, 80]); }
  else { sfx.set(setNo); buzz(18); }
}
