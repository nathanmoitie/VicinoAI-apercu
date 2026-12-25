// Accueil : la gourde s'ouvre, se referme, se redresse et se remplit.
{ // anciens liens partagés (tout était sur une seule page)
  const h = location.hash.slice(1), to = { boutique: 'boutique.html', commande: 'commande.html', 'a-propos': 'demo.html' }[h] || (P(h) ? h + '.html' : ''); if (to) location.replace(to);
}
{
/* ---------- ouverture : la gourde se remplit ---------- */
const now = [0, 0], busy = [0, 0]; let auto = !calm, timers = [];
DRINKS.forEach((L, s) => { $('#p' + s).innerHTML = L.map((d, i) => `<label><input type="radio" name="d${s}" value="${i}" ${i ? '' : 'checked'}><i style="--d:${d.d}"></i><span>${d.n}</span></label>`).join(''); });
[1, 2, 3].forEach(i => { new Image().src = `img/hero-${i}.webp`; });
function pour(s, i) {
  const d = DRINKS[s][i], b = $('#b' + s), w = $('#w' + s), my = ++busy[s]; now[s] = i; $(`[name=d${s}][value="${i}"]`).checked = true;
  b.classList.remove('up'); w.classList.add('out');
  setTimeout(() => { if (my !== busy[s]) return; b.src = `img/hero-${d.s}.webp`; w.textContent = d.n; w.classList.remove('out'); document.documentElement.style.setProperty(s ? '--cold' : '--hot', d.c); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('up'))); }, calm ? 0 : 620);
}
let poured = false;
function opening() { // premier remplissage, puis un tour des boissons si personne ne touche à rien
  if (poured) return; poured = true; pour(0, 0); setTimeout(() => pour(1, 0), calm ? 0 : 350);
  if (!calm) [[4600, 0, 1], [5100, 1, 1], [8600, 0, 2], [9100, 1, 2], [12600, 0, 0], [13100, 1, 0]].forEach(([t, s, i]) => timers.push(setTimeout(() => auto && standing && pour(s, i), t)));
}

/* ---------- la scène d'ouverture ---------- */
// Unités : la gourde mesure 2,72 ; l'image cadre 2,86 de haut. Ouverte, elle va de -0,38 à 4,52.
const U = 2.86, MID = 2.07 - 1.36, SPAN = 4.9, M = 10;
const hero = $('#hero'), scene = $('#scene'), rig = $('#rig'), bot = $('#bottle'), lay = $$('#layers img'), turn = $('#turn'), tx = turn.getContext('2d'), parts = $('#parts'), openUI = $('#open'), mix = $('#mix');
const tn = [...Array(M)].map((_, i) => { const m = new Image(); m.src = `img/tn-${String(i).padStart(2, '0')}.webp`; m.onload = () => tick(); return m; });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), io = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 4, seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
// Même déroulé que le burger de The Ball : entière, ouverte au défilement, étiquettes, refermée. Puis elle se redresse et se remplit.
const cold = $('#cold'), intro = $('#intro'), DEG = Math.PI / 180;
let G = {}, goal = 0, at = 0, standing = false, raf = 0;
function measure() {
  const W = scene.clientWidth, H = scene.clientHeight, tall = innerWidth <= 820, bar = $('.demo').offsetHeight; let bh, S, A, B;
  scene.style.setProperty('--bar', bar + 'px'); const y0 = scene.getBoundingClientRect().top, box = e => { const r = e.getBoundingClientRect(); return [r.top - y0, r.bottom - y0]; };
  if (tall) { const up = Math.max(...$$('.side').map(e => box(e)[1])), lo = box($('#heroBuy'))[0]; bh = clamp(lo - up + 14, 250, 470); B = { x: W / 2, y: lo + 18 - bh / 2, r: 0, s: 1 }; }
  else { bh = Math.min(H * .87, 820); B = { x: W / 2, y: H - bh / 2 - 6, r: 0, s: 1 }; }
  const px = bh / U, r = tall ? 24 : 38, ey = 2.72 * Math.cos(r * DEG) + .9 * Math.sin(r * DEG), ex = 2.72 * Math.sin(r * DEG) + .9 * Math.cos(r * DEG);
  if (tall) {
    const a = box($('.say'))[1] + 10, z = box($('.mat'))[0] - 14; S = { x: W / 2, y: (a + z) / 2, r, s: Math.min((z - a) / (ey * px), W * .94 / (ex * px)) };
    const c = box($('#h-parts'))[1] + Math.min(40, H * .05), d = H - 22, s = (d - c) / (SPAN * px); A = { x: Math.max(20, W * .04) + .46 * px * s, y: (c + d) / 2 + MID * px * s, r: 0, s };
  } else {
    const h = H - bar; S = { x: W * .615, y: h / 2 + 2, r, s: Math.min(h * .9 / (ey * px), W * .5 / (ex * px)) };
    const s = Math.min(W * .9 / (SPAN * px), H * .34 / (.9 * px)); A = { x: W / 2 - MID * px * s, y: H * .455, r: 90, s };
  }
  G = { tall, px, S, A, B, L: 2 * (W + H) }; bot.style.setProperty('--bh', bh + 'px');
  $$('li', parts).forEach(li => { const d = (+li.dataset.z - 1.36) * px * A.s; li.style.setProperty('--x', (tall ? A.x + .5 * px * A.s : A.x + d) + 'px'); li.style.setProperty('--y', (tall ? A.y - d : A.y + .5 * px * A.s) + 'px'); });
}
const show = (e, o) => { e.style.opacity = o; e.style.visibility = o < .02 ? 'hidden' : ''; e.inert = o < .5; };
function pose(now_ = 0) {
  if (!G.px) return; const { S, A, B, L } = G, p = calm ? (at < .25 ? 0 : at < .6 ? .4 : 1) : at;
  const lie = io(seg(p, .05, .27)), op = seg(p, .1, .33), cl = io(seg(p, .5, .64)), up = io(seg(p, .54, .8)), mixP = k => lerp(lerp(S[k], A[k], lie), B[k], up);
  const x = mixP('x'), y = mixP('y'), deg = mixP('r') + (calm ? 0 : Math.sin(now_ / 1500) * 1.6 * (1 - seg(p, 0, .07))), u = Math.sin(deg * DEG), v = -Math.cos(deg * DEG);
  rig.style.transform = `translate3d(${x}px,${y}px,0) rotate(${deg}deg)`;
  // la frontière chaud / froid suit toujours l'axe de la gourde
  cold.style.clipPath = `polygon(${[[1, 0], [1, 1], [-1, 1], [-1, 0]].map(([m, n]) => `${(x + u * L * m - v * L * n).toFixed(1)}px ${(y + v * L * m + u * L * n).toFixed(1)}px`).join(',')})`;
  bot.style.transform = `translate(-50%,-50%) scale(${mixP('s')})`; bot.style.setProperty('--sh', seg(p, .72, .8));
  lay.forEach((e, i) => { const own = io(seg(op, [.12, 0, .22, 0, 0][i], [1, 1, 1, 1, .85][i])); e.style.transform = `translate3d(0,${-e.dataset.z * G.px * own * (1 - cl)}px,0)`; });
  const r = seg(p, .64, .795), ready = tn.every(m => m.complete && m.naturalWidth), showT = r > 0 && r < 1 && ready;
  $('#layers').style.visibility = r > 0 && (showT || r === 1) ? 'hidden' : ''; turn.style.visibility = showT ? '' : 'hidden'; $('#full').style.visibility = r === 1 ? '' : 'hidden';
  if (showT) { const f = r * (M - 1), i = Math.floor(f); tx.clearRect(0, 0, 480, 1144); tx.globalAlpha = 1; tx.drawImage(tn[i], 0, 0, 480, 1144); if (i < M - 1) { tx.globalAlpha = seg(f - i, .38, .62); tx.drawImage(tn[i + 1], 0, 0, 480, 1144); } }
  show(intro, 1 - seg(p, .03, .11)); show(openUI, seg(p, .26, .33) * (1 - seg(p, .48, .53)));
  standing = p > .8; show(mix, standing ? 1 : 0); if (standing) opening();
}
function loop(now_) {
  raf = 0; const d = goal - at; at = Math.abs(d) < .0006 || calm ? goal : at + d * .14; pose(now_);
  if (at !== goal || (!calm && at < .07)) raf = requestAnimationFrame(loop);
}
const tick = () => { if (!raf) raf = requestAnimationFrame(loop); };
function draw(jump) { const r = hero.getBoundingClientRect(), h = r.height - scene.clientHeight; goal = clamp(($('#top').offsetHeight - r.top) / h); if (jump) at = goal; tick(); }

document.addEventListener('change', e => { if (/^d[01]$/.test(e.target.name)) { auto = false; timers.forEach(clearTimeout); pour(+e.target.name[1], +e.target.value); } });
addEventListener('scroll', () => draw(), { passive: true }); addEventListener('resize', () => { measure(); draw(true); });
measure(); draw(true); if (document.fonts) document.fonts.ready.then(() => { measure(); tick(); });
}
