// Commun à toutes les pages : menu, panier, cartes produit.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, PAGE = document.body.dataset.page;
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };

/* ---------- panier ---------- */
let S = { cart: [], promo: false };
{ const s = store.get('chillflare'); if (s && Array.isArray(s.cart)) S = { cart: s.cart.filter(l => P(l.id) && l.qty > 0), promo: !!s.promo }; }
const save = () => store.set('chillflare', S);
function totals(mode = 'home') {
  const sub = round(S.cart.reduce((t, l) => t + unit(l) * l.qty, 0)), bottle = S.cart.some(l => P(l.id).kind === 'gourde');
  const ship = !S.cart.length || sub >= SHIP.free ? 0 : SHIPMODES[mode][1], total = round(sub + ship);
  return { sub, ship, total, mode, vat: round(total - total / 1.21), gift: S.promo && bottle, n: S.cart.reduce((t, l) => t + l.qty, 0) };
}
function add(id, color, size, qty = 1) {
  const p = P(id); color = color || p.colors[0] || ''; size = size || (p.sizes ? '1L' : '');
  const l = S.cart.find(x => x.id === id && x.color === color && x.size === size);
  l ? l.qty = Math.min(20, l.qty + qty) : S.cart.push({ id, color, size, qty });
  save(); paint(true); if (PAGE !== 'panier') openCart();
}
const giftLine = () => `<div class="ln">${thumb(PROMO.gift, PROMO.giftColor)}<h3>${P(PROMO.gift).name}<small>${COLORS[PROMO.giftColor][0]}, offert avec votre gourde</small></h3><p class="p">0,00 €</p></div>`;
const lineHTML = (l, i) => `<div class="ln">${thumb(l.id, l.color)}<h3><a href="${l.id}.html">${P(l.id).name}</a><small>${variant(l)}</small></h3><p class="p">${eur(round(unit(l) * l.qty))}</p><div class="qty"><button type="button" data-q="${i},-1" aria-label="Retirer un exemplaire">−</button><output>${l.qty}</output><button type="button" data-q="${i},1" aria-label="Ajouter un exemplaire">+</button></div><button class="rm" type="button" data-q="${i},0">Supprimer</button></div>`;
const lineRead = l => `<div class="ln">${thumb(l.id, l.color)}<h3>${P(l.id).name}<small>${[variant(l), l.qty > 1 ? `${l.qty} exemplaires` : ''].filter(Boolean).join(', ')}</small></h3><p class="p">${eur(round(unit(l) * l.qty))}</p></div>`;
const sumHTML = t => `<dl class="sum"><div><dt>Sous-total</dt><dd>${eur(t.sub)}</dd></div>${t.gift ? '<div><dt>Sac de transport</dt><dd>Offert</dd></div>' : ''}<div><dt>${t.mode === 'home' ? 'Livraison à domicile' : SHIPMODES[t.mode][0]}</dt><dd>${t.ship ? eur(t.ship) : t.mode === 'shop' ? 'Gratuit' : 'Offerte'}</dd></div><div class="tot"><dt>Total <small>dont ${eur(t.vat)} de TVA</small></dt><dd>${eur(t.total)}</dd></div></dl>`;
const freeBar = t => { const left = round(SHIP.free - t.sub); return `<p class="free">${left > 0 ? `Plus que ${eur(left)} pour la livraison offerte` : 'La livraison est offerte'}<i style="--w:${Math.min(100, t.sub / SHIP.free * 100)}%"></i></p>`; };
const promoHTML = (t, msg) => `<form class="promo" data-promo><input type="text" aria-label="Code promo" placeholder="Code promo" autocomplete="off" value="${S.promo ? PROMO.code : ''}"><button class="btn dark" type="submit">Appliquer</button></form><p class="msg" role="status">${msg || (S.promo ? (t.gift ? 'Code actif : le sac est offert.' : 'Ajoutez une gourde pour recevoir le sac offert.') : '')}</p>`;
const tipHTML = () => { const id = ['bouchons', 'stickers'].find(x => !S.cart.some(l => l.id === x)); return id ? `<div class="tip"><img src="${img(P(id), P(id).colors[0])}" width="760" height="760" alt=""><p>${P(id).short}, ${eur(P(id).price)}</p><button class="btn dark" type="button" data-add="${id}">Ajouter</button></div>` : ''; };
const emptyHTML = `<div class="empty"><img src="img/hero-0.webp" width="640" height="1525" alt=""><p>Votre panier est aussi vide que cette gourde.</p><a class="btn dark" href="boutique.html">Voir la boutique</a></div>`;

const dlg = $('#cart');
function openCart() { if (!dlg) return; drawCart(); if (!dlg.open) dlg.showModal(); }
function drawCart(msg = '') {
  const t = totals(), head = '<header><h2 id="cart-t">Panier</h2><button class="x" type="button" data-close aria-label="Fermer le panier">×</button></header>';
  $('#cartbody').innerHTML = S.cart.length ? `${head}${freeBar(t)}${S.cart.map(lineHTML).join('')}${t.gift ? giftLine() : ''}${tipHTML()}${promoHTML(t, msg)}<div class="push">${sumHTML(t)}<a class="btn dark" href="commande.html">Passer commande</a><a class="btn edge" href="panier.html">Voir le panier</a></div>` : head + emptyHTML;
}
function drawPage(msg = '') { // page panier.html
  const b = $('#panier'); if (!b) return; const t = totals();
  b.innerHTML = S.cart.length ? `<div class="order"><div><h2 class="vh">Articles</h2>${freeBar(t)}${S.cart.map(lineHTML).join('')}${t.gift ? giftLine() : ''}${tipHTML()}</div><aside class="recap" aria-label="Total"><h2>Total</h2>${promoHTML(t, msg)}${sumHTML(t)}<a class="btn dark wide" href="commande.html">Passer commande</a><p class="fine">Bancontact, Visa, Amex ou Apple Pay. Vous pourrez choisir la livraison ou le retrait à l’étape suivante.</p></aside></div>` : emptyHTML;
}
function paint(bump) {
  const n = totals().n, c = $('#count'); if (!c) return; c.textContent = n; $('#cartbtn').setAttribute('aria-label', `Panier, ${n} article${n > 1 ? 's' : ''}`);
  if (bump) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
  if (dlg && dlg.open) drawCart(); drawPage();
}
let toastT; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); };

/* ---------- menu ---------- */
const menu = $('#menu'), subs = $$('.has');
const closeSubs = x => subs.forEach(l => { if (l !== x) { l.classList.remove('on-top'); $('button', l).setAttribute('aria-expanded', 'false'); } });
subs.forEach(l => {
  const b = $('button', l); let seen = 0; const set = o => { closeSubs(l); if (o && !l.classList.contains('on-top')) seen = Date.now(); l.classList.toggle('on-top', o); b.setAttribute('aria-expanded', o); }; let t;
  b.addEventListener('click', () => { if (Date.now() - seen > 400) set(!l.classList.contains('on-top')); });
  if (matchMedia('(hover:hover)').matches) { l.addEventListener('pointerenter', () => { clearTimeout(t); set(true); }); l.addEventListener('pointerleave', () => { t = setTimeout(() => set(false), 160); }); }
  l.addEventListener('focusout', e => { if (!l.contains(e.relatedTarget)) set(false); });
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeSubs(); });
const head = $('#top'); if (head) { const h = () => head.classList.toggle('low', scrollY > 30); addEventListener('scroll', h, { passive: true }); h(); }

/* ---------- événements ---------- */
const okMail = v => /^\S+@\S+\.\S{2,}$/.test(v);
document.addEventListener('click', e => {
  const t = e.target, q = s => t.closest(s); let x;
  if (q('#burger')) menu.showModal();
  if (q('[data-close]') || t === dlg || t === menu) { const d = t.closest('dialog'); if (d) d.close(); }
  if ((x = q('[data-card] a[href]'))) { const c = x.closest('[data-card]').dataset.color; if (c && !x.hash) x.href = x.getAttribute('href').split('#')[0] + '#' + c; }
  if ((x = q('[data-add]'))) add(x.dataset.add);
  if ((x = q('[data-addcard]'))) { const c = x.closest('[data-card]'); add(c.dataset.card, c.dataset.color); }
  if ((x = q('[data-q]'))) { const [i, d] = x.dataset.q.split(',').map(Number), l = S.cart[i]; if (d) l.qty = Math.min(20, l.qty + d); if (!d || l.qty < 1) S.cart.splice(i, 1); save(); paint(true); }
  if (q('#cartbtn') && PAGE !== 'panier') { e.preventDefault(); openCart(); }
  if (q('#printpage')) window.print();
  if (q('#copycode')) { const no = () => toast(`Tapez ${PROMO.code} dans le panier`); try { navigator.clipboard.writeText(PROMO.code).then(() => toast(`Code ${PROMO.code} copié`), no); } catch (_) { no(); } }
  if (q('#wipe')) { ['chillflare', 'cf-commande', 'cf-form'].forEach(store.del); S = { cart: [], promo: false }; paint(); toast('Données effacées de ce navigateur'); }
});
document.addEventListener('change', e => {
  const t = e.target, sw = t.closest('[data-sw]'), c = t.closest('[data-card]'); if (!sw || !c) return;
  const a = $('.arch,.pic', c); c.dataset.color = t.value; a.style.setProperty('--tone', tone(t.value)); $('img', a).src = img(P(c.dataset.card), t.value);
  $$('a[href]', c).forEach(l => { l.href = l.getAttribute('href').split('#')[0] + '#' + t.value; });
});
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.matches('[data-promo]')) { const v = $('input', f).value.trim().toUpperCase(); S.promo = v === PROMO.code; save(); const m = S.promo || !v ? '' : `Ce code n’existe pas. Essayez ${PROMO.code}.`; f.closest('dialog') ? drawCart(m) : drawPage(m); }
  if (f.id === 'newsform') { const i = $('#news'), ok = okMail(i.value.trim()); $('.msg', f).textContent = ok ? 'C’est noté. Démonstration : aucun e-mail ne partira.' : 'Entrez une adresse complète, par exemple nora@exemple.be.'; if (ok) i.value = ''; }
  if (f.id === 'contact-form') { const bad = $$('[required]', f).find(i => !i.value.trim() || (i.type === 'email' && !okMail(i.value.trim()))); $('.msg', f).textContent = bad ? 'Complétez le champ indiqué pour envoyer votre message.' : 'Message prêt. Démonstration : il n’a pas été envoyé.'; if (bad) bad.focus(); else f.reset(); }
});
addEventListener('pageshow', e => { if (e.persisted) { const s = store.get('chillflare'); if (s) S = s; paint(); } });
paint(); if (self !== top) $$('#printpage').forEach(b => { b.hidden = true; }); // l'impression est bloquée dans un aperçu intégré

/* ---------- jours ouvrables belges ---------- */
function holiday(d) {
  const y = d.getFullYear(), k = `${d.getDate()}/${d.getMonth() + 1}`; if (['1/1', '1/5', '21/7', '15/8', '1/11', '11/11', '25/12'].includes(k)) return true;
  const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b / 4 | 0) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c / 4 | 0) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, q = h + l - 7 * m + 114;
  return [1, 39, 50].some(n => { const e = new Date(y, (q / 31 | 0) - 1, q % 31 + 1 + n); return `${e.getDate()}/${e.getMonth() + 1}` === k; });
}
function workdays(n, from) { const d = from ? new Date(from) : new Date(); while (n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !holiday(d)) n--; } return d; }
const day = d => new Date(d).toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' });
