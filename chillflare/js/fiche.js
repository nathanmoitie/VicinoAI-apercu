// Fiche produit : couleur, contenance, photos, prix.
{
const p = P(document.body.dataset.product), h = location.hash.slice(1), cur = { id: p.id, color: p.colors.includes(h) ? h : p.colors[0] || '', size: p.sizes ? '1L' : '', qty: 1, shot: 0 };
const shots = () => [img(p, cur.color), ...p.more.map(m => `img/${m}.webp`)];
function drawShots() {
  const L = shots(), sq = p.kind !== 'gourde' || cur.shot > 0, s = $('#show'), t = $('#thumbs');
  s.className = 'show' + (sq ? ' sq' : ''); s.style.setProperty('--tone', tone(cur.shot ? p.colors[0] : cur.color)); t.style.setProperty('--tone', tone(cur.color));
  s.innerHTML = `<img class="in" src="${L[cur.shot]}" ${sq ? 'width="760" height="760"' : dim(p)} alt="${p.name}${cur.color ? ', ' + COLORS[cur.shot ? p.colors[0] : cur.color][0].toLowerCase() : ''}${cur.shot ? ', vue de détail' : ''}">`;
  t.innerHTML = L.length > 1 ? L.map((u, i) => `<button type="button" data-shot="${i}" aria-pressed="${i === cur.shot}" aria-label="Photo ${i + 1} sur ${L.length}"><img src="${u}" alt="" ${i ? 'width="760" height="760"' : dim(p)}></button>`).join('') : '';
}
function drawPrice() {
  const u = unit(cur), t = round(u * cur.qty); $('#price').textContent = eur(u); $('#n').textContent = cur.qty; $('#buy').textContent = `Ajouter au panier, ${eur(t)}`;
  $('#ship').textContent = t >= SHIP.free ? 'Livraison offerte sur cette commande.' : `Livraison à ${eur(SHIP.fee)}, offerte dès ${SHIP.free} €.`;
}
const pick = c => { cur.color = c; cur.shot = 0; const f = $('.info .sw'); if (f) { $(`input[value="${c}"]`, f).checked = true; $('legend span', f).textContent = COLORS[c][0]; } drawShots(); };
document.addEventListener('change', e => { if (e.target.name === 'size') { cur.size = e.target.value; drawPrice(); } if (e.target.name === 'f-' + p.id) pick(e.target.value); });
document.addEventListener('click', e => {
  let x; if ((x = e.target.closest('[data-n]'))) { cur.qty = Math.min(20, Math.max(1, cur.qty + +x.dataset.n)); drawPrice(); }
  if ((x = e.target.closest('[data-shot]'))) { cur.shot = +x.dataset.shot; drawShots(); $(`[data-shot="${cur.shot}"]`).focus(); }
  if (e.target.closest('#buy')) add(cur.id, cur.color, cur.size, cur.qty);
});
cur.color ? pick(cur.color) : drawShots(); drawPrice();
}
