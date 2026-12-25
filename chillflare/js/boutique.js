// Filtres et tri de la boutique.
{
const F = { kind: 'tout', color: '', sort: 'nom' }, grid = $('#grid'), count = $('#nb');
const draw = () => {
  let L = PRODUCTS.filter(p => (F.kind === 'tout' || p.kind === F.kind) && (!F.color || p.colors.includes(F.color)));
  if (F.sort !== 'nom') L = [...L].sort((a, b) => (a.price - b.price) * (F.sort === 'up' ? 1 : -1));
  count.textContent = `${L.length} article${L.length > 1 ? 's' : ''}`;
  grid.innerHTML = L.length ? L.map(p => card(p, 's', F.color || p.colors[0])).join('') : '<p class="none">Aucun article dans cette couleur. <button class="fill" type="button" id="reset">Voir toutes les couleurs</button></p>';
};
document.addEventListener('change', e => { const t = e.target; if (t.name === 'kind') F.kind = t.value; else if (t.id === 'fcolor') F.color = t.value; else if (t.id === 'fsort') F.sort = t.value; else return; draw(); });
grid.addEventListener('click', e => { if (e.target.id === 'reset') { F.color = ''; $('#fcolor').value = ''; draw(); } });
}
