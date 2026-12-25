{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = n => new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR' }).format(n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const P = id => PRODUCTS.find(p => p.id === id), sizeOf = k => SIZES.find(s => s.k === k);
const img = (p, c) => `img/${p.id}-${c || 'lot'}.webp`, dim = p => p.kind === 'gourde' ? 'width="600" height="1524"' : 'width="900" height="900"';
const tone = c => c ? COLORS[c][2] : '#E3E7EB';
const round = n => Math.round(n * 100) / 100;

/* ---------- panier ---------- */
let S = { cart: [], promo: false };
try { const s = JSON.parse(localStorage.getItem('chillflare')); if (s && Array.isArray(s.cart)) S = { cart: s.cart.filter(l => P(l.id) && l.qty > 0), promo: !!s.promo }; } catch (e) {}
const save = () => { try { localStorage.setItem('chillflare', JSON.stringify(S)); } catch (e) {} };
const unit = l => round(P(l.id).price + (l.size ? sizeOf(l.size).add : 0));
let pickup = false;
function totals() {
  const sub = round(S.cart.reduce((t, l) => t + unit(l) * l.qty, 0)), bottle = S.cart.some(l => P(l.id).kind === 'gourde');
  const ship = !S.cart.length || pickup || sub >= SHIP.free ? 0 : SHIP.fee, total = round(sub + ship);
  return { sub, ship, total, vat: round(total - total / 1.21), gift: S.promo && bottle, bottle, n: S.cart.reduce((t, l) => t + l.qty, 0) };
}
function add(id, color, size, qty = 1) {
  const p = P(id); color = color || p.colors[0] || ''; size = size || (p.sizes ? '1L' : '');
  const l = S.cart.find(x => x.id === id && x.color === color && x.size === size);
  l ? l.qty = Math.min(20, l.qty + qty) : S.cart.push({ id, color, size, qty });
  save(); paint(true); openCart();
}
const variant = l => [l.color && COLORS[l.color][0], l.size && sizeOf(l.size).n].filter(Boolean).join(', ');
const thumb = (id, c) => `<div class="th" style="--tone:${tone(c)}"><img src="${img(P(id), c)}" ${dim(P(id))} alt=""></div>`;
const giftLine = () => `<div class="ln">${thumb(PROMO.gift, PROMO.giftColor)}<h3>${P(PROMO.gift).name}<small>${COLORS[PROMO.giftColor][0]}, offert avec votre gourde</small></h3><p class="p">0,00 €</p></div>`;
function sumHTML(t) {
  return `<dl class="sum"><div><dt>Sous-total</dt><dd>${eur(t.sub)}</dd></div>${t.gift ? `<div><dt>Sac de transport</dt><dd>Offert</dd></div>` : ''}<div><dt>${pickup ? 'Retrait en magasin' : 'Livraison'}</dt><dd>${t.ship ? eur(t.ship) : 'Offerte'}</dd></div><div class="tot"><dt>Total <small>dont ${eur(t.vat)} de TVA</small></dt><dd>${eur(t.total)}</dd></div></dl>`.replace(pickup ? 'Offerte' : '\u0000', 'Gratuit');
}
const dlg = $('#cart');
function openCart() { drawCart(); if (!dlg.open) dlg.showModal(); }
function drawCart(msg = '') {
  const t = totals(), b = $('#cartbody'), left = round(SHIP.free - t.sub);
  if (!S.cart.length) {
    b.innerHTML = `<header><h2 id="cart-t">Panier</h2><button class="x" type="button" data-close aria-label="Fermer le panier">×</button></header><div class="empty"><img src="img/hero-0.webp" width="720" height="1716" alt=""><p>Votre panier est aussi vide que cette gourde.</p><a class="btn dark" href="#boutique" data-close>Voir la boutique</a></div>`; return;
  }
  const tipId = !S.cart.some(l => l.id === 'bouchons') ? 'bouchons' : !S.cart.some(l => l.id === 'stickers') ? 'stickers' : '';
  b.innerHTML = `<header><h2 id="cart-t">Panier</h2><button class="x" type="button" data-close aria-label="Fermer le panier">×</button></header>
  <p class="free">${left > 0 ? `Plus que ${eur(left)} pour la livraison offerte` : 'La livraison est offerte'}<i style="--w:${Math.min(100, t.sub / SHIP.free * 100)}%"></i></p>
  ${S.cart.map((l, i) => `<div class="ln">${thumb(l.id, l.color)}<h3>${P(l.id).name}<small>${variant(l) || 'Deux planches'}</small></h3><p class="p">${eur(round(unit(l) * l.qty))}</p>
    <div class="qty"><button type="button" data-q="${i},-1" aria-label="Retirer un exemplaire">−</button><output>${l.qty}</output><button type="button" data-q="${i},1" aria-label="Ajouter un exemplaire">+</button></div><button class="rm" type="button" data-q="${i},0">Supprimer</button></div>`).join('')}${t.gift ? giftLine() : ''}
  ${tipId ? `<div class="tip"><img src="${img(P(tipId), P(tipId).colors[0])}" width="900" height="900" alt=""><p>${P(tipId).short}, ${eur(P(tipId).price)}</p><button class="btn dark" type="button" data-add="${tipId}">Ajouter</button></div>` : ''}
  <form class="promo" id="promo"><input id="pcode" type="text" aria-label="Code promo" placeholder="Code promo" autocomplete="off" value="${S.promo ? PROMO.code : ''}"><button class="btn dark" type="submit">Appliquer</button></form><p class="msg" role="status">${msg || (S.promo ? (t.gift ? 'Code actif : le sac est offert.' : 'Ajoutez une gourde pour recevoir le sac offert.') : '')}</p>
  <div class="push">${sumHTML(t)}<a class="btn dark" href="#commande" data-close style="margin-top:14px">Passer commande</a></div>`;
}
function paint(bump) {
  const t = totals(), c = $('#count'); c.textContent = t.n; $('#cartbtn').setAttribute('aria-label', `Panier, ${t.n} article${t.n > 1 ? 's' : ''}`);
  if (bump) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
  if (dlg.open) drawCart();
  if (view === 'commande') drawRecap();
}
let tt; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); };

/* ---------- cartes produit ---------- */
const swatches = (p, sel, name) => p.colors.length ? `<fieldset class="sw" data-sw="${p.id}">${name.startsWith('f') ? `<legend>Couleur : <span>${COLORS[sel][0]}</span></legend>` : '<legend hidden>Couleur</legend>'}${p.colors.map(c => `<label title="${COLORS[c][0]}"><input type="radio" name="${name}-${p.id}" value="${c}" ${c === sel ? 'checked' : ''} aria-label="${COLORS[c][0]}"><i style="--c:${COLORS[c][1]}"></i></label>`).join('')}</fieldset>` : '<span></span>';
const card = (p, ctx, c = p.colors[0]) => `<article class="card" data-card="${p.id}" data-color="${c || ''}"><a class="pic ${p.kind === 'gourde' ? 'tall' : ''}" href="#${p.id}" style="--tone:${tone(c)}" tabindex="-1" aria-hidden="true"><img src="${img(p, c)}" ${dim(p)} alt="" loading="lazy"></a><h3><a href="#${p.id}">${p.name}</a></h3><p class="meta"><span>${p.line}</span><b>${eur(p.price)}</b></p><div class="foot">${swatches(p, c, ctx)}<button class="btn dark" type="button" data-addcard>Ajouter</button></div></article>`;
$('#trio').innerHTML = PRODUCTS.filter(p => p.kind === 'gourde').map(p => `<article class="model" data-card="${p.id}" data-color="${p.colors[0]}"><a class="arch" href="#${p.id}" style="--tone:${tone(p.colors[0])}" tabindex="-1" aria-hidden="true"><img src="${img(p, p.colors[0])}" ${dim(p)} alt=""></a><h3><a href="#${p.id}">${p.name}</a></h3><p class="row"><span>${p.line}</span><span>dès ${eur(p.price)}</span></p>${swatches(p, p.colors[0], 't')}<a class="btn" href="#${p.id}">${p.cta}</a></article>`).join('');
$('#duo').innerHTML = ['bouchons', 'stickers'].map(id => card(P(id), 'h')).join('');
$('#faq').innerHTML = FAQ.map(([q, a], i) => `<details ${i ? '' : 'open'}><summary>${q}</summary><p>${a}</p></details>`).join('');

/* ---------- boutique ---------- */
const F = { kind: 'tout', color: '', sort: 'nom' }, V = n => $(`[data-view="${n}"]`);
function drawShop() {
  const cols = [...new Set(PRODUCTS.flatMap(p => p.colors))];
  V('boutique').innerHTML = `<div class="wrap page"><h1>La boutique</h1><div class="tools">
    <fieldset class="seg"><legend hidden>Type</legend>${[['tout', 'Tout'], ['gourde', 'Gourdes'], ['accessoire', 'Accessoires']].map(([k, n]) => `<label><input type="radio" name="kind" value="${k}" ${F.kind === k ? 'checked' : ''}>${n}</label>`).join('')}</fieldset>
    <label class="sort">Couleur <select id="fcolor"><option value="">Toutes</option>${cols.map(c => `<option value="${c}" ${F.color === c ? 'selected' : ''}>${COLORS[c][0]}</option>`).join('')}</select></label>
    <label class="sort" style="margin-left:0">Trier <select id="fsort"><option value="nom">Notre ordre</option><option value="up">Prix croissant</option><option value="down">Prix décroissant</option></select></label></div><h2 class="vh">Articles</h2><div class="grid" id="grid" aria-live="polite"></div></div>`;
  $('#fsort').value = F.sort; drawGrid();
}
function drawGrid() {
  let L = PRODUCTS.filter(p => (F.kind === 'tout' || p.kind === F.kind) && (!F.color || p.colors.includes(F.color)));
  if (F.sort !== 'nom') L = [...L].sort((a, b) => (a.price - b.price) * (F.sort === 'up' ? 1 : -1));
  $('#grid').innerHTML = L.length ? L.map(p => card(p, 's', F.color || p.colors[0])).join('') : `<p class="none">Aucun article dans cette couleur. <button class="fill" type="button" id="reset">Voir toutes les couleurs</button></p>`;
}

/* ---------- fiche produit ---------- */
let cur = null;
function drawProduct(id, keep) {
  const p = P(id); cur = { id, color: (keep && keep.color) || p.colors[0] || '', size: p.sizes ? '1L' : '', qty: 1, shot: 0 };
  V('produit').innerHTML = `<div class="wrap page"><p class="crumb"><a href="#boutique">Boutique</a> / ${p.name}</p><div class="sheetp">
    <div class="gal"><div class="show" id="show"></div><div class="thumbs" id="thumbs"></div></div>
    <div class="info"><h1>${p.name}</h1><p class="line">${p.line}</p><p class="price"><span id="price"></span><small>TVA comprise</small></p><p class="txt">${p.text}</p>
      ${p.colors.length ? `<div class="opt">${swatches(p, cur.color, 'f')}</div>` : ''}
      ${p.sizes ? `<div class="opt"><fieldset class="seg"><legend>Contenance</legend>${SIZES.map(s => `<label><input type="radio" name="size" value="${s.k}" ${s.k === '1L' ? 'checked' : ''}>${s.n}</label>`).join('')}</fieldset></div>` : ''}
      <div class="add"><div class="qty"><button type="button" data-n="-1" aria-label="Un de moins">−</button><output id="n">1</output><button type="button" data-n="1" aria-label="Un de plus">+</button></div><button class="btn dark" type="button" id="buy"></button></div>
      <p class="ship" id="ship"></p>
      <ul class="facts">${p.facts.map(f => `<li>${f}</li>`).join('')}</ul>
      <details><summary>Livraison et retours</summary><p>Livraison en Belgique sous 3 à 5 jours ouvrables, à ${eur(SHIP.fee)} ou offerte dès ${SHIP.free} €. Vous avez 14 jours pour changer d’avis, tant que l’article n’a pas servi et reste dans son emballage. Le remboursement suit sous 14 jours.</p></details>
      <details><summary>Entretien</summary><p>${p.kind === 'gourde' ? FAQ[2][1] : p.id === 'sac' ? 'Lavage à la main, à l’eau tiède. Séchage à l’air libre, sac ouvert.' : p.id === 'bouchons' ? 'Lavage à la main, à l’eau tiède. Séchez le bambou tout de suite.' : 'Collez-les sur une surface propre et sèche, puis attendez une journée avant le premier lavage.'}</p></details>
    </div></div>
    <section class="also"><h2>${p.kind === 'gourde' ? 'Pour aller avec' : 'Pour quelle gourde ?'}</h2><div class="grid">${PRODUCTS.filter(x => x.kind !== p.kind).map(x => card(x, 'a')).join('')}</div></section></div>`;
  drawShots(); drawPrice();
}
const shots = () => { const p = P(cur.id); return [img(p, cur.color), ...p.more.map(m => `img/${m}.webp`)]; };
function drawShots() {
  const p = P(cur.id), L = shots(), sq = p.kind !== 'gourde' || cur.shot > 0, s = $('#show'), t = $('#thumbs');
  s.className = 'show' + (sq ? ' sq' : ''); s.style.setProperty('--tone', tone(cur.shot ? p.colors[0] : cur.color)); t.style.setProperty('--tone', tone(cur.color));
  s.innerHTML = `<img class="in" src="${L[cur.shot]}" ${sq ? 'width="900" height="900"' : dim(p)} alt="${p.name}${cur.color ? ', ' + COLORS[cur.shot ? p.colors[0] : cur.color][0].toLowerCase() : ''}${cur.shot ? ', vue de détail' : ''}">`;
  t.innerHTML = L.length > 1 ? L.map((u, i) => `<button type="button" data-shot="${i}" aria-pressed="${i === cur.shot}" aria-label="Photo ${i + 1} sur ${L.length}"><img src="${u}" alt="" ${i ? 'width="900" height="900"' : dim(p)}></button>`).join('') : '';
}
function drawPrice() {
  const u = unit(cur), t = round(u * cur.qty); $('#price').textContent = eur(u); $('#n').textContent = cur.qty; $('#buy').textContent = `Ajouter au panier, ${eur(t)}`;
  $('#ship').textContent = t >= SHIP.free ? 'Livraison offerte sur cette commande.' : `Livraison offerte dès ${SHIP.free} €.`;
}

/* ---------- commande ---------- */
const FIELDS = [['prenom', 'Prénom', 'text', 'Nora'], ['nom', 'Nom', 'text', 'Exemple'], ['email', 'E-mail', 'email', 'nora@exemple.be', 1], ['rue', 'Rue et numéro', 'text', 'Grand-Place 1', 1], ['cp', 'Code postal', 'text', '7850'], ['ville', 'Commune', 'text', 'Enghien']];
let form = { ship: 'home', pay: 'Bancontact' }, last = null;
function drawOrder() {
  if (!S.cart.length) { V('commande').innerHTML = `<div class="wrap page"><h1>Votre commande</h1><p class="none">Le panier est vide. Ajoutez un article pour continuer.</p><a class="btn dark" href="#boutique">Voir la boutique</a></div>`; return; }
  V('commande').innerHTML = `<div class="wrap page"><h1>Votre commande</h1><div class="order"><form id="oform" novalidate>
    <button class="fill" type="button" id="fill">Remplir avec un exemple</button>
    <fieldset><legend>Vos coordonnées</legend><div class="fg">${FIELDS.map(([k, n, t, , w]) => `<div class="${w ? 'w' : ''}"><label for="f-${k}">${n}</label><input id="f-${k}" type="${t}" autocomplete="off" ${k === 'cp' ? 'inputmode="numeric" maxlength="4"' : ''} value="${esc(form[k] || '')}" aria-describedby="e-${k}"><p class="err" id="e-${k}"></p></div>`).join('')}</div></fieldset>
    <fieldset class="opts"><legend>Livraison</legend><label><input type="radio" name="ship" value="home" ${form.ship === 'home' ? 'checked' : ''}><span>À domicile<small>3 à 5 jours ouvrables</small></span><b id="shipfee"></b></label><label><input type="radio" name="ship" value="shop" ${form.ship === 'shop' ? 'checked' : ''}><span>Retrait en magasin<small>Prêt le lendemain</small></span><b>Gratuit</b></label></fieldset>
    <fieldset class="opts"><legend>Paiement</legend><p class="sim">Démonstration : aucun numéro de carte n’est demandé et rien n’est débité.</p>${['Bancontact', 'Carte Visa ou Amex', 'Apple Pay'].map(m => `<label><input type="radio" name="pay" value="${m}" ${form.pay === m ? 'checked' : ''}><span>${m}</span></label>`).join('')}</fieldset>
    <button class="btn dark" type="submit" id="pay" style="width:100%"></button></form><aside class="recap" aria-label="Récapitulatif" id="recap"></aside></div></div>`;
  drawRecap();
}
function drawRecap() {
  if (!$('#recap')) return; if (!S.cart.length) return drawOrder();
  pickup = form.ship === 'shop'; const t = totals();
  $('#recap').innerHTML = `<h2>Dans le colis</h2>${S.cart.map(l => `<div class="ln">${thumb(l.id, l.color)}<h3>${P(l.id).name}<small>${[variant(l), l.qty > 1 ? `${l.qty} exemplaires` : ''].filter(Boolean).join(', ') || 'Deux planches'}</small></h3><p class="p">${eur(round(unit(l) * l.qty))}</p></div>`).join('')}${t.gift ? giftLine() : ''}${sumHTML(t)}`;
  $('#shipfee').textContent = t.sub >= SHIP.free ? 'Offerte' : eur(SHIP.fee); $('#pay').textContent = `Payer ${eur(t.total)} (simulation)`;
}
function holiday(d) { // jours fériés légaux belges, fixes puis calés sur Pâques
  const y = d.getFullYear(), k = `${d.getDate()}/${d.getMonth() + 1}`; if (['1/1', '1/5', '21/7', '15/8', '1/11', '11/11', '25/12'].includes(k)) return true;
  const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b / 4 | 0) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c / 4 | 0) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, q = h + l - 7 * m + 114;
  return [1, 39, 50].some(n => { const e = new Date(y, (q / 31 | 0) - 1, q % 31 + 1 + n); return `${e.getDate()}/${e.getMonth() + 1}` === k; });
}
function workdays(n) { const d = new Date(); while (n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !holiday(d)) n--; } return d; }
const day = d => d.toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' });
function check() {
  let first; const bad = { cp: v => /^[1-9]\d{3}$/.test(v) ? '' : 'Entrez un code postal belge à 4 chiffres.', email: v => /^\S+@\S+\.\S{2,}$/.test(v) ? '' : 'Entrez une adresse complète, par exemple nora@exemple.be.' };
  for (const [k, n] of FIELDS) { const e = $('#f-' + k), v = e.value.trim(), m = bad[k] ? bad[k](v) : v ? '' : `Complétez ce champ : ${n.toLowerCase()}.`; $('#e-' + k).textContent = m; e.classList.toggle('bad', !!m); e.setAttribute('aria-invalid', !!m); if (m && !first) first = e; }
  if (first) first.focus(); return !first;
}
function drawThanks() {
  if (!last) { location.hash = '#boutique'; return; }
  const o = last, home = o.ship === 'home';
  V('merci').innerHTML = `<div class="wrap page"><div class="thanks"><div><h1>Merci ${esc(o.prenom)}, c’est commandé.</h1><p>Commande ${o.no}, ${eur(o.t.total)}, payée par ${esc(o.pay)} (simulation).</p>
    <ol class="steps"><li class="done"><b>Commande reçue</b>Aujourd’hui, à ${o.time}</li><li><b>Préparation</b>Le ${day(workdays(1))}</li><li><b>${home ? 'Livraison' : 'Retrait en magasin'}</b>${home ? `Entre le ${day(workdays(3))} et le ${day(workdays(5))}, à ${esc(o.ville)}` : `Dès le ${day(workdays(1))}`}</li></ol><a class="btn dark" href="#boutique">Retour à la boutique</a></div>
    <aside class="shop"><h2>Et chez le commerçant ?</h2><p>Au même moment, il reçoit la commande sur son téléphone. Il n’a plus qu’à la préparer.</p><div class="note"><p><span>Nouvelle commande</span><span>${o.time}</span></p><p>${esc(o.prenom)} ${esc(o.nom)}, ${eur(o.t.total)}</p><ul>${o.cart.map(l => `<li>${l.qty} × ${P(l.id).name}${variant(l) ? ', ' + variant(l).toLowerCase().replace(' l', ' L') : ''}</li>`).join('')}${o.t.gift ? '<li>1 × Sac de transport, sable, offert</li>' : ''}</ul></div></aside></div></div>`;
}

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
  if (!calm) [[4600, 0, 1], [5100, 1, 1], [8600, 0, 2], [9100, 1, 2], [12600, 0, 0], [13100, 1, 0]].forEach(([t, s, i]) => timers.push(setTimeout(() => auto && view === 'accueil' && standing && pour(s, i), t)));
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
  if (view !== 'accueil') return; const W = scene.clientWidth, H = scene.clientHeight, tall = innerWidth <= 820, bar = $('.demo').offsetHeight; let bh, S, A, B;
  scene.style.setProperty('--bar', bar + 'px'); const y0 = scene.getBoundingClientRect().top, box = e => { const r = e.getBoundingClientRect(); return [r.top - y0, r.bottom - y0]; };
  if (tall) { const up = Math.max(...$$('.side').map(e => box(e)[1])), lo = box($('#heroBuy'))[0]; bh = clamp(lo - up + 14, 250, 470); B = { x: W / 2, y: lo + 18 - bh / 2, r: 0, s: 1 }; }
  else { bh = Math.min(H * .8, 820); B = { x: W / 2, y: H - bh / 2 - 8, r: 0, s: 1 }; }
  const px = bh / U, r = tall ? 24 : 38, ey = 2.72 * Math.cos(r * DEG) + .9 * Math.sin(r * DEG), ex = 2.72 * Math.sin(r * DEG) + .9 * Math.cos(r * DEG);
  if (tall) {
    const a = box($('.say'))[1] + 10, z = box($('.mat'))[0] - 14; S = { x: W / 2, y: (a + z) / 2, r, s: Math.min((z - a) / (ey * px), W * .94 / (ex * px)) };
    const c = box($('#h-parts'))[1] + Math.min(40, H * .05), d = H - 22, s = (d - c) / (SPAN * px); A = { x: Math.max(20, W * .04) + .46 * px * s, y: (c + d) / 2 + MID * px * s, r: 0, s };
  } else {
    const h = H - bar; S = { x: W * .615, y: h / 2 + 34, r, s: Math.min(h * .82 / (ey * px), W * .5 / (ex * px)) };
    const s = Math.min(W * .9 / (SPAN * px), H * .34 / (.9 * px)); A = { x: W / 2 - MID * px * s, y: H * .47, r: 90, s };
  }
  G = { tall, px, S, A, B, L: 2 * (W + H) }; bot.style.setProperty('--bh', bh + 'px');
  $$('li', parts).forEach(li => { const d = (+li.dataset.z - 1.36) * px * A.s; li.style.setProperty('--x', (tall ? A.x + .5 * px * A.s : A.x + d) + 'px'); li.style.setProperty('--y', (tall ? A.y - d : A.y + .5 * px * A.s) + 'px'); });
}
const show = (e, o) => { e.style.opacity = o; e.style.visibility = o < .02 ? 'hidden' : ''; e.inert = o < .5; };
function pose(now_ = 0) {
  if (view !== 'accueil' || !G.px) return; const { S, A, B, L } = G, p = calm ? (at < .25 ? 0 : at < .6 ? .4 : 1) : at;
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
  raf = 0; if (view !== 'accueil') return; const d = goal - at; at = Math.abs(d) < .0006 || calm ? goal : at + d * .14; pose(now_);
  if (at !== goal || (!calm && at < .07)) raf = requestAnimationFrame(loop);
}
const tick = () => { if (!raf) raf = requestAnimationFrame(loop); };
function draw(jump) { if (view !== 'accueil') return; const r = hero.getBoundingClientRect(), h = r.height - scene.clientHeight; goal = clamp(-r.top / h); if (jump) at = goal; tick(); }

/* ---------- navigation ---------- */
let view = '', first = true;
const top_ = $('#top'), nav = $('#nav'), burger = $('#burger');
const menu = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu'); };
function head() { top_.classList.toggle('clear', view === 'accueil' && hero.getBoundingClientRect().bottom > 100); }
function route(goto) {
  let h = decodeURIComponent(location.hash.slice(1)) || 'accueil', id = '';
  if (P(h)) { id = h; h = 'produit'; } if (!V(h)) h = 'accueil';
  view = h; $$('[data-view]').forEach(v => v.hidden = v.dataset.view !== h); menu(false);
  if (h === 'boutique') drawShop(); if (h === 'produit') drawProduct(id, want_); if (h === 'commande') drawOrder(); else pickup = false; if (h === 'merci') drawThanks(); want_ = null;
  document.title = (h === 'produit' ? P(id).name + ', ChillFlare' : { boutique: 'La boutique ChillFlare', commande: 'Votre commande, ChillFlare', merci: 'Commande reçue, ChillFlare', 'a-propos': 'À propos, ChillFlare' }[h]) || 'ChillFlare, la gourde 2 en 1';
  $$('#nav a').forEach(a => a.toggleAttribute('aria-current', !a.dataset.go && (h === 'boutique' || h === 'produit') && a.hash === '#boutique'));
  if (goto) document.getElementById(goto).scrollIntoView(); else scrollTo(0, 0);
  if (!first && !goto) $('#contenu').focus({ preventScroll: true }); first = false; head(); measure(); draw(true);
}
let want_ = null, goTo = '';
addEventListener('hashchange', () => { const g = goTo; goTo = ''; route(g); });
addEventListener('scroll', () => { head(); draw(); }, { passive: true }); addEventListener('resize', () => { head(); measure(); draw(true); });

/* ---------- événements ---------- */
document.addEventListener('click', e => {
  const t = e.target, q = s => t.closest(s); let x;
  if ((x = q('[data-go]'))) { e.preventDefault(); menu(false); if (view === 'accueil') document.getElementById(x.dataset.go).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); else { goTo = x.dataset.go; location.hash = '#accueil'; } return; }
  if (q('.skip')) { e.preventDefault(); $('#contenu').focus(); return; }
  if ((x = q('[data-card] a[href]'))) want_ = { color: x.closest('[data-card]').dataset.color };
  if (q('[data-close]') || t === dlg) dlg.close();
  if ((x = q('[data-add]'))) add(x.dataset.add);
  if ((x = q('[data-addcard]'))) { const c = x.closest('[data-card]'); add(c.dataset.card, c.dataset.color); }
  if ((x = q('[data-q]'))) { const [i, d] = x.dataset.q.split(',').map(Number), l = S.cart[i]; if (d) l.qty = Math.min(20, l.qty + d); if (!d || l.qty < 1) S.cart.splice(i, 1); save(); paint(true); }
  if ((x = q('[data-n]'))) { cur.qty = Math.min(20, Math.max(1, cur.qty + +x.dataset.n)); drawPrice(); }
  if ((x = q('[data-shot]'))) { cur.shot = +x.dataset.shot; drawShots(); $(`[data-shot="${cur.shot}"]`).focus(); }
  if (q('#buy')) add(cur.id, cur.color, cur.size, cur.qty);
  if (q('#cartbtn')) openCart(); if (q('#burger')) menu(!nav.classList.contains('open'));
  if (q('#reset')) { F.color = ''; drawShop(); }
  if (q('#fill')) { FIELDS.forEach(([k, , , v]) => { form[k] = v; $('#f-' + k).value = v; }); check(); }
  if (q('#copycode')) { const done = () => toast('Code SACCADEAU copié'); try { navigator.clipboard.writeText(PROMO.code).then(done, () => toast('Tapez SACCADEAU dans le panier')); } catch (_) { toast('Tapez SACCADEAU dans le panier'); } }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (/^d[01]$/.test(t.name)) { auto = false; timers.forEach(clearTimeout); pour(+t.name[1], +t.value); }
  if (t.name === 'kind') { F.kind = t.value; drawGrid(); } if (t.id === 'fcolor') { F.color = t.value; drawGrid(); } if (t.id === 'fsort') { F.sort = t.value; drawGrid(); }
  if (t.name === 'size') { cur.size = t.value; drawPrice(); } if (t.name === 'pay') form.pay = t.value; if (t.name === 'ship') { form.ship = t.value; drawRecap(); }
  const sw = t.closest('[data-sw]'); if (!sw) return;
  if (t.name.startsWith('f-')) { cur.color = t.value; cur.shot = 0; $('legend span', sw).textContent = COLORS[t.value][0]; drawShots(); return; }
  const c = t.closest('[data-card]'), a = $('.arch,.pic', c); c.dataset.color = t.value; a.style.setProperty('--tone', tone(t.value)); $('img', a).src = img(P(c.dataset.card), t.value);
});
document.addEventListener('input', e => { if (e.target.id.startsWith('f-')) { form[e.target.id.slice(2)] = e.target.value; if (e.target.classList.contains('bad')) { e.target.classList.remove('bad'); $('#e-' + e.target.id.slice(2)).textContent = ''; } } });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'promo') { const v = $('#pcode').value.trim().toUpperCase(); S.promo = v === PROMO.code; save(); drawCart(S.promo || !v ? '' : 'Ce code n’existe pas. Essayez SACCADEAU.'); }
  if (e.target.id === 'newsform') { const i = $('#news'), ok = /^\S+@\S+\.\S{2,}$/.test(i.value.trim()); $('#newsform .msg').textContent = ok ? 'C’est noté. Démonstration : aucun e-mail ne partira.' : 'Entrez une adresse complète, par exemple nora@exemple.be.'; if (ok) i.value = ''; }
  if (e.target.id === 'oform' && check()) { const d = new Date(); last = { ...form, cart: S.cart, t: totals(), no: 'CF-' + d.getFullYear() + '-' + String(1000 + Math.floor(Math.random() * 9000)), time: d.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }) }; S = { cart: [], promo: false }; save(); location.hash = '#merci'; paint(); }
});

/* ---------- départ ---------- */
const start = d => { if (d && d.form) form = { ...form, ...d.form }; paint(); route(); if (document.fonts) document.fonts.ready.then(() => { measure(); tick(); }); };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ form })); if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
