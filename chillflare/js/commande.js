// Commande, paiement simulé, confirmation, rétractation. Rien n'est envoyé : tout reste dans le navigateur.
{
const FIELDS = [['email', 'E-mail', 'email', 'nora@exemple.be', 'email', 1, 1], ['prenom', 'Prénom', 'text', 'Nora', 'given-name', 0, 1], ['nom', 'Nom', 'text', 'Exemple', 'family-name', 0, 1], ['tel', 'Téléphone (facultatif)', 'tel', '', 'tel', 1, 0], ['rue', 'Rue et numéro', 'text', 'Rue de l’Exemple 12', 'street-address', 1, 1], ['cp', 'Code postal', 'text', '7850', 'postal-code', 0, 1], ['ville', 'Commune', 'text', 'Enghien', 'address-level2', 0, 1]];
const PRO = [['societe', 'Société', 'text', '', 'organization', 0, 1], ['tva', 'Numéro de TVA', 'text', '', 'off', 0, 1]];
const RELAIS = [['centre', 'Relais Centre', 'Rue du Modèle 3, 7850 Enghien', 'Lundi au samedi, 9 h à 18 h'], ['gare', 'Relais Gare', 'Rue du Modèle 28, 7850 Enghien', 'Tous les jours, 6 h à 20 h'], ['silly', 'Relais Silly', 'Rue du Modèle 5, 7830 Silly', 'Mardi au samedi, 8 h à 17 h']];
const PAYS = [['bancontact', 'Bancontact', 'Avec l’application ou votre carte de banque'], ['carte', 'Carte de crédit', 'Visa, Mastercard ou American Express'], ['apple', 'Apple Pay', 'Depuis un iPhone, un iPad ou un Mac']];
const KEY = 'cf-commande', FKEY = 'cf-form', num = n => String(n).padStart(2, '0');
const load = () => { const o = store.get(KEY); return o && Array.isArray(o.cart) && o.cart.every(l => P(l.id)) ? o : null; };
const hm = d => new Date(d).toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }), full = d => `${day(d)} ${new Date(d).getFullYear()}, à ${hm(d)}`;
const payName = k => (PAYS.find(p => p[0] === k) || PAYS[0])[1], relais = k => RELAIS.find(r => r[0] === k) || RELAIS[0];
const place = f => f.ship === 'home' ? `${f.rue}, ${f.cp} ${f.ville}` : f.ship === 'relais' ? `${relais(f.relais)[1]}, ${relais(f.relais)[2]}` : 'ChillFlare, Rue de l’Exemple 1, 7850 Enghien';
const when = (f, from) => f.ship === 'shop' ? `Dès le ${day(workdays(1, from))}` : `Entre le ${day(workdays(3, from))} et le ${day(workdays(5, from))}`;
const none = (t, m) => `<h1>${t}</h1><p class="none">${m}</p><a class="btn dark" href="boutique.html">Voir la boutique</a>`;

/* ---------- commande.html : trois étapes ---------- */
if (PAGE === 'commande') {
  const box = $('#commande'), STEPS = ['coordonnees', 'livraison', 'paiement'], NAMES = ['Coordonnées', 'Livraison', 'Paiement'];
  const form = { ship: 'home', relais: 'centre', pay: 'bancontact', pro: false, ...(store.get(FKEY) || {}) }; form.cgv = false; let step = 0;
  const keep = () => store.set(FKEY, { ...form, cgv: undefined });
  const vat = v => { const n = v.toUpperCase().replace(/[^0-9]/g, ''); return n.length === 10 && 97 - (+n.slice(0, 8) % 97) === +n.slice(8); };
  const RULE = { cp: v => /^[1-9]\d{3}$/.test(v) ? '' : 'Entrez un code postal belge à 4 chiffres.', email: v => okMail(v) ? '' : 'Entrez une adresse complète, par exemple nora@exemple.be.', tva: v => vat(v) ? '' : 'Ce numéro de TVA belge n’est pas valide (BE suivi de 10 chiffres).' };
  const list = () => form.pro ? [...FIELDS, ...PRO] : FIELDS;
  const errOf = ([k, n, , , , , req]) => { const v = (form[k] || '').trim(); return !v ? (req ? `Complétez ce champ : ${n.toLowerCase()}.` : '') : RULE[k] ? RULE[k](v) : ''; };
  const okStep = i => i === 0 ? list().every(f => !errOf(f)) : true;
  const field = f => { const [k, n, t, , ac, w] = f; return `<div class="${w ? 'w' : ''}"><label for="f-${k}">${n}</label><input id="f-${k}" data-f="${k}" type="${t}" autocomplete="${ac}"${k === 'cp' ? ' inputmode="numeric" maxlength="4"' : ''} value="${esc(form[k])}" aria-describedby="e-${k}"><p class="err" id="e-${k}"></p></div>`; };
  const opt = (name, v, label, small, right) => `<label><input type="radio" name="${name}" value="${v}" ${form[name] === v ? 'checked' : ''}><span>${label}<small>${small}</small></span>${right ? `<b>${right}</b>` : ''}</label>`;
  const fee = m => totals().sub >= SHIP.free && m !== 'shop' ? 'Offerte' : SHIPMODES[m][1] ? eur(SHIPMODES[m][1]) : 'Gratuit';
  const done = (i, html) => `<section class="step done"><h2>${NAMES[i]}</h2><p>${html}</p><a class="mod" href="#${STEPS[i]}">Modifier</a></section>`;
  const body = [
    () => `<form class="step" id="s0" novalidate><h2>Vos coordonnées</h2><button class="fill" type="button" id="fill">Remplir avec un exemple</button><div class="fg">${FIELDS.map(field).join('')}<div class="w"><label class="tick"><input type="checkbox" data-c="pro" ${form.pro ? 'checked' : ''}><span>Je commande pour une société</span></label></div>${form.pro ? PRO.map(field).join('') : ''}</div><button class="btn dark wide" type="submit">Choisir la livraison</button></form>`,
    () => `<form class="step opts" id="s1"><h2>Livraison</h2>${opt('ship', 'home', 'À domicile', `${esc(form.rue)}, ${esc(form.cp)} ${esc(form.ville)}. ${when({ ship: 'home' })}`, fee('home'))}${opt('ship', 'relais', 'En point relais', when({ ship: 'relais' }), fee('relais'))}${form.ship === 'relais' ? `<div class="sub">${RELAIS.map(r => opt('relais', r[0], r[1], `${r[2]}. ${r[3]}`)).join('')}</div>` : ''}${opt('ship', 'shop', 'Retrait en magasin', `Rue de l’Exemple 1, 7850 Enghien. ${when({ ship: 'shop' })}`, fee('shop'))}<button class="btn dark wide" type="submit">Choisir le paiement</button></form>`,
    () => { const t = totals(form.ship); return `<form class="step opts" id="s2" novalidate><h2>Paiement</h2>${PAYS.map(p => opt('pay', p[0], p[1], p[2])).join('')}
      <h3 class="last">Vérifiez avant de payer</h3><div class="check">${S.cart.map(lineRead).join('')}${t.gift ? giftLine() : ''}${sumHTML(t)}</div>
      <ul class="must"><li>Vous avez 14 jours après la réception pour changer d’avis. Le retour est à votre charge. <a href="retractation.html" target="_blank">Comment se rétracter</a></li><li>Chaque article est couvert par la garantie légale de 2 ans. <a href="garantie.html" target="_blank">Ce qu’elle couvre</a></li></ul>
      <label class="tick"><input type="checkbox" data-c="cgv" id="cgv" aria-describedby="e-cgv"><span>J’ai lu et j’accepte les <a href="conditions-generales.html" target="_blank">conditions générales de vente</a>.</span></label><p class="err" id="e-cgv"></p>
      <label class="tick"><input type="checkbox" data-c="news" ${form.news ? 'checked' : ''}><span>Je veux recevoir les nouveautés par e-mail, une fois par mois (facultatif).</span></label>
      <button class="btn dark wide" type="submit">Commander et payer ${eur(t.total)}</button><p class="fine">Démonstration : l’écran suivant simule le paiement. Aucun numéro de carte n’est demandé.</p></form>`; }];
  const sums = [() => `${esc(form.prenom)} ${esc(form.nom)}, ${esc(form.email)}<br>${esc(form.rue)}, ${esc(form.cp)} ${esc(form.ville)}${form.pro ? `<br>${esc(form.societe)}, ${esc(form.tva)}` : ''}`, () => `${SHIPMODES[form.ship][0]}, ${esc(place(form))}<br>${when(form)}`];
  const recap = () => { const t = totals(form.ship); $('#recap').innerHTML = `<h2>Votre panier</h2>${S.cart.map(lineRead).join('')}${t.gift ? giftLine() : ''}${sumHTML(t)}<a class="mod" href="panier.html">Modifier le panier</a>`; };
  const draw = focus => {
    if (!S.cart.length) { box.innerHTML = none('Votre commande', 'Le panier est vide. Ajoutez un article pour continuer.'); return; }
    box.innerHTML = `<h1>Votre commande</h1><ol class="stepper">${NAMES.map((n, i) => `<li class="${i < step ? 'ok' : i === step ? 'on' : ''}"${i === step ? ' aria-current="step"' : ''}>${i < step ? `<a href="#${STEPS[i]}">${n}</a>` : n}</li>`).join('')}</ol><div class="order"><div>${NAMES.map((n, i) => i < step ? done(i, sums[i]()) : i === step ? body[i]() : `<section class="step todo"><h2>${n}</h2></section>`).join('')}</div><aside class="recap" id="recap" aria-label="Récapitulatif"></aside></div>`;
    recap(); if (focus) { const h = $('form.step h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); $('.stepper').scrollIntoView({ block: 'start' }); }
  };
  const go = focus => { let i = Math.max(0, STEPS.indexOf(location.hash.slice(1))); while (i && !okStep(i - 1)) i--; if (i === 2 && !okStep(0)) i = 0; step = i; draw(focus); };
  const next = i => { if (location.hash === '#' + STEPS[i]) go(true); else location.hash = STEPS[i]; };
  addEventListener('hashchange', () => go(true));
  box.addEventListener('input', e => { const k = e.target.dataset.f; if (!k) return; form[k] = e.target.value; keep(); if (e.target.classList.contains('bad')) { e.target.classList.remove('bad'); e.target.removeAttribute('aria-invalid'); $('#e-' + k).textContent = ''; } });
  box.addEventListener('change', e => { const t = e.target; if (t.dataset.c) { form[t.dataset.c] = t.checked; keep(); if (t.dataset.c === 'pro') { draw(); $('[data-c=pro]').focus(); } if (t.dataset.c === 'cgv') $('#e-cgv').textContent = ''; } if (t.type === 'radio' && t.name in form) { form[t.name] = t.value; keep(); if (t.name === 'ship') { draw(); $(`[name=ship][value=${t.value}]`).focus(); } } });
  box.addEventListener('click', e => { if (e.target.id === 'fill') { FIELDS.forEach(f => { form[f[0]] = f[3]; }); keep(); draw(); $('#s0 [type=submit]').focus(); } });
  box.addEventListener('submit', e => {
    if (e.target.id === 's0') { let first; list().forEach(f => { const m = errOf(f), i = $('#f-' + f[0]); $('#e-' + f[0]).textContent = m; i.classList.toggle('bad', !!m); i.setAttribute('aria-invalid', !!m); if (m && !first) first = i; }); first ? first.focus() : next(1); }
    if (e.target.id === 's1') next(2);
    if (e.target.id === 's2') {
      if (!form.cgv) { $('#e-cgv').textContent = 'Cochez cette case pour commander.'; $('#cgv').focus(); return; }
      const d = new Date(), o = { no: `CF-${d.getFullYear()}-${num(d.getMonth() + 1)}${num(d.getDate())}-${1000 + Math.floor(Math.random() * 9000)}`, date: d.toISOString(), form: { ...form }, cart: S.cart, t: totals(form.ship), status: 'attente', step: 0 };
      store.set(KEY, o); location.href = 'paiement.html';
    }
  });
  go();
}

/* ---------- paiement.html : page de paiement simulée ---------- */
if (PAGE === 'paiement') {
  const box = $('#paiement'), o = load();
  if (!o || o.status !== 'attente') box.innerHTML = none('Paiement', o ? 'Cette commande est déjà payée.' : 'Aucune commande en attente de paiement.') + (o ? ' <a class="btn edge" href="confirmation.html">Voir la commande</a>' : '');
  else {
    let pay = o.form.pay, sc = 'ok'; const SC = [['ok', 'Paiement accepté'], ['bank', 'Accepté après validation par la banque'], ['no', 'Paiement refusé']];
    const qr = () => { let s = ''; const N = 21, eye = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7); let r = 7; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { r = (r * 1103515245 + 12345) % 2147483648; if (!eye(x, y) && r % 100 < 46) s += `<rect x="${x}" y="${y}" width="1" height="1"/>`; } [[0, 0], [14, 0], [0, 14]].forEach(([a, b]) => { s += `<path fill-rule="evenodd" d="M${a} ${b}h7v7h-7zM${a + 1} ${b + 1}v5h5v-5zM${a + 2} ${b + 2}h3v3h-3z"/>`; }); return `<svg class="qr" viewBox="-1 -1 23 23" role="img" aria-label="Faux code QR, pour l’exemple"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/>${s}</svg>`; };
    const VIEW = {
      bancontact: () => `<div class="scan">${qr()}<p>Dans une vraie boutique, le client scanne ce code avec son application Bancontact, puis tape son code secret sur son téléphone. Ici, le code est décoratif.</p></div>`,
      carte: () => `<div class="cardv" aria-hidden="true"><span>Carte de test</span><b>4242 4242 4242 4242</b><i>${esc(o.form.prenom)} ${esc(o.form.nom)}</i><i>12/30</i></div><dl class="ro"><div><dt>Numéro de carte</dt><dd>4242 4242 4242 4242</dd></div><div><dt>Expiration</dt><dd>12/30</dd></div><div><dt>Code</dt><dd>123</dd></div></dl><p class="fine">Numéro de test public, sans argent derrière. Ne tapez jamais votre vraie carte dans une démonstration.</p>`,
      apple: () => `<div class="sheeta"><dl><div><dt>Payer à</dt><dd>ChillFlare</dd></div><div><dt>Carte</dt><dd>Carte de test, 4242</dd></div><div><dt>Livraison</dt><dd>${esc(place(o.form))}</dd></div><div><dt>Total</dt><dd>${eur(o.t.total)}</dd></div></dl><p>Dans une vraie boutique, le client confirme avec son visage ou son empreinte.</p></div>` };
    const screen = () => { box.innerHTML = `<div class="paybox"><header><div><p>À payer à ChillFlare</p><h1>${eur(o.t.total)}</h1></div><p class="ref">Commande ${o.no}</p></header>
      <p class="sim">Simulation. Aucune donnée bancaire n’est demandée ni envoyée.</p>
      <fieldset class="seg"><legend class="vh">Moyen de paiement</legend>${PAYS.map(p => `<label><input type="radio" name="pm" value="${p[0]}" ${p[0] === pay ? 'checked' : ''}>${p[1].replace(' de crédit', '')}</label>`).join('')}</fieldset>
      <div class="pm" id="pm">${VIEW[pay]()}</div>
      <fieldset class="scen"><legend>Pour la démonstration, choisissez ce qui se passe</legend>${SC.map(s => `<label><input type="radio" name="sc" value="${s[0]}" ${s[0] === sc ? 'checked' : ''}><span>${s[1]}</span></label>`).join('')}</fieldset>
      <button class="btn dark wide" type="button" id="pay">Payer ${eur(o.t.total)}</button><a class="mod" href="commande.html#paiement">Annuler et revenir à la commande</a></div>`; };
    const focus = s => { const e = $(s); if (e) { e.tabIndex = -1; e.focus({ preventScroll: true }); } $('.demo').scrollIntoView(); };
    const wait = (title, then, ms = 2400) => { box.innerHTML = `<div class="paybox mid" role="status"><div class="fillb"><img src="img/hero-0.webp" width="640" height="1525" alt=""><img class="lv" src="img/hero-1.webp" width="640" height="1525" alt=""></div><h1>${title}</h1><p>Ne fermez pas cette page.</p></div>`; focus('h1'); requestAnimationFrame(() => requestAnimationFrame(() => $('.lv').classList.add('up'))); setTimeout(then, calm ? 700 : ms); };
    const ok = () => { o.status = 'payee'; o.form.pay = pay; o.paid = new Date().toISOString(); store.set(KEY, o); S = { cart: [], promo: false }; save(); store.del(FKEY); box.innerHTML = `<div class="paybox mid"><svg class="tickc" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M19 33l9 9 18-20"/></svg><h1>Paiement accepté</h1><p>Vous arrivez sur votre confirmation.</p><a class="btn dark" href="confirmation.html">Voir la confirmation</a></div>`; focus('h1'); setTimeout(() => location.replace('confirmation.html'), 1700); };
    const no = why => { box.innerHTML = `<div class="paybox mid"><svg class="tickc ko" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M22 22l20 20M42 22L22 42"/></svg><h1>Paiement refusé</h1><p>${why} Rien n’a été débité et votre panier est intact.</p><button class="btn dark" type="button" id="again">Réessayer</button><a class="mod" href="commande.html#paiement">Changer de moyen de paiement</a></div>`; sc = 'ok'; focus('h1'); };
    const bank = () => { box.innerHTML = `<div class="paybox mid bank"><p>Votre banque (exemple)</p><h1>Confirmez ce paiement</h1><dl><div><dt>Montant</dt><dd>${eur(o.t.total)}</dd></div><div><dt>À</dt><dd>ChillFlare</dd></div><div><dt>Date</dt><dd>${day(new Date())}, ${hm(new Date())}</dd></div></dl><button class="btn dark wide" type="button" id="bok">Confirmer</button><button class="btn edge wide" type="button" id="bno">Refuser</button></div>`; focus('h1'); };
    box.addEventListener('change', e => { if (e.target.name === 'pm') { pay = e.target.value; $('#pm').innerHTML = VIEW[pay](); } if (e.target.name === 'sc') sc = e.target.value; });
    box.addEventListener('click', e => { const i = e.target.id; if (i === 'pay') wait('Paiement en cours', { ok, bank, no: () => no('La banque a refusé ce paiement.') }[sc]); if (i === 'again') { screen(); focus('h1'); } if (i === 'bok') wait('Validation en cours', ok, 1500); if (i === 'bno') no('Vous avez refusé la demande de votre banque.'); });
    screen();
  }
}

/* ---------- confirmation.html ---------- */
if (PAGE === 'confirmation') {
  const box = $('#confirmation'), o = load();
  if (!o || o.status === 'attente') box.innerHTML = none('Confirmation', 'Aucune commande payée pour le moment.');
  else {
    const f = o.form, L = o.cart, items = L.map(l => `<li>${l.qty} × ${P(l.id).name}${variant(l) ? ', ' + variant(l).replace(/^./, c => c.toLowerCase()) : ''}</li>`).join('') + (o.t.gift ? '<li>1 × Sac de transport, sable, offert</li>' : '');
    const T = f.ship === 'shop' ? ['Commande payée', 'Préparation', 'Prête en magasin', 'Retirée'] : ['Commande payée', 'Préparation', 'Remise au transporteur', 'Livrée'];
    const info = [full(o.paid), `Le ${day(workdays(1, o.date))}`, f.ship === 'shop' ? when(f, o.date) : `Le ${day(workdays(2, o.date))}`, f.ship === 'shop' ? esc(place(f)) : `${when(f, o.date)}, ${esc(place(f))}`];
    const track = () => { $('#track').innerHTML = `<ol class="steps">${T.map((n, i) => `<li class="${i <= o.step ? 'done' : ''}"><b>${n}</b>${info[i]}</li>`).join('')}</ol>${o.step < 3 ? '<button class="btn edge" type="button" id="fwd">Simuler l’étape suivante</button>' : '<p class="ship">La commande est arrivée. Fin de la démonstration.</p>'}`; };
    box.innerHTML = `<div class="thanks"><div><h1>Merci ${esc(f.prenom)}, c’est commandé.</h1><p>Commande <b>${o.no}</b>, payée par ${payName(f.pay)} (simulation).</p><div id="track" aria-live="polite"></div></div>
      <aside class="recap" aria-label="Détail de la commande"><h2>Bon de commande</h2><p class="spec">Exemple, sans valeur comptable</p>${L.map(lineRead).join('')}${o.t.gift ? giftLine() : ''}${sumHTML(o.t)}<p class="addr"><b>${SHIPMODES[f.ship][0]}</b><br>${esc(f.prenom)} ${esc(f.nom)}${f.pro ? `<br>${esc(f.societe)}, ${esc(f.tva)}` : ''}<br>${esc(place(f))}</p><button class="btn edge wide" type="button" id="print">Imprimer</button></aside></div>
      <section class="both"><h2>Au même moment, deux messages partent</h2><div class="pair">
        <article class="mail"><header><b>ChillFlare</b><span>à ${esc(f.email)}</span><h3>Votre commande <span class="nw">${o.no}</span> est confirmée</h3></header><p>Bonjour ${esc(f.prenom)},</p><p>Nous avons bien reçu votre paiement de ${eur(o.t.total)}. Voici ce que nous préparons :</p><ul>${items}</ul><p>${SHIPMODES[f.ship][0]} : ${esc(place(f))}. ${when(f, o.date)}.</p><p>Vous avez 14 jours après la réception pour changer d’avis : <a href="retractation.html">se rétracter du contrat ici</a>. Vos <a href="conditions-generales.html">conditions générales</a> et votre <a href="garantie.html">garantie légale de 2 ans</a> sont jointes à cet e-mail.</p><p class="fine">Aperçu de l’e-mail du client. Il n’a pas été envoyé.</p></article>
        <article class="shopv"><h3>Chez le commerçant</h3><p>Il reçoit la commande sur son téléphone. Il n’a plus qu’à la préparer.</p><div class="note"><p><span>Nouvelle commande</span><span>${hm(o.paid)}</span></p><p>${esc(f.prenom)} ${esc(f.nom)}, ${eur(o.t.total)}</p><ul>${items}</ul></div></article></div></section>`;
    track(); if (self !== top) $('#print').hidden = true;
    box.addEventListener('click', e => { if (e.target.id === 'fwd') { o.step++; store.set(KEY, o); track(); const b = $('#fwd'); if (b) b.focus(); } if (e.target.id === 'print') window.print(); });
  }
}

/* ---------- retractation.html : fonction en deux temps ---------- */
if (PAGE === 'retractation') {
  const box = $('#retract'), o = load(), paid = o && o.status !== 'attente' ? o : null, v = { nom: paid ? `${paid.form.prenom} ${paid.form.nom}` : '', no: paid ? paid.no : '', mail: paid ? paid.form.email : '' };
  const start = () => { box.innerHTML = `<button class="btn dark" type="button" id="r1">Se rétracter du contrat ici</button>`; };
  const ask = () => { box.innerHTML = `<form id="rform" class="step" novalidate><h2>Votre rétractation</h2>${paid ? '<p>Nous avons repris votre dernière commande d’essai.</p>' : ''}<div class="fg"><div class="w"><label for="r-nom">Votre nom</label><input id="r-nom" type="text" autocomplete="name" value="${esc(v.nom)}"></div><div><label for="r-no">Numéro de commande</label><input id="r-no" type="text" placeholder="CF-2026-1225-1234" value="${esc(v.no)}"></div><div><label for="r-mail">E-mail pour l’accusé de réception</label><input id="r-mail" type="email" autocomplete="email" value="${esc(v.mail)}"></div></div>${paid && paid.cart.length > 1 ? `<fieldset class="which"><legend>Quels articles ?</legend>${paid.cart.map((l, i) => `<label class="tick"><input type="checkbox" value="${i}" checked><span>${l.qty} × ${P(l.id).name}, ${variant(l)}</span></label>`).join('')}</fieldset>` : ''}<p class="err" id="r-err"></p><button class="btn dark" type="submit">Confirmer la rétractation</button></form>`; $('#r-nom').focus(); };
  box.addEventListener('click', e => { if (e.target.id === 'r1') ask(); });
  box.addEventListener('submit', e => {
    if (e.target.id !== 'rform') return; const n = $('#r-nom').value.trim(), c = $('#r-no').value.trim(), m = $('#r-mail').value.trim(), w = $$('.which input').filter(i => i.checked).map(i => paid.cart[i.value]);
    const err = !n ? ['#r-nom', 'Entrez votre nom.'] : !c ? ['#r-no', 'Entrez le numéro de la commande.'] : !okMail(m) ? ['#r-mail', 'Entrez une adresse complète, par exemple nora@exemple.be.'] : $('.which') && !w.length ? ['.which input', 'Choisissez au moins un article.'] : null;
    if (err) { $('#r-err').textContent = err[1]; $(err[0]).focus(); return; }
    const what = w.length ? w : paid && paid.no === c ? paid.cart : [];
    box.innerHTML = `<div class="ack" role="status"><h2>Rétractation enregistrée</h2><p>${esc(n)}, votre demande pour la commande ${esc(c)} date du ${full(new Date())}.</p>${what.length ? `<ul>${what.map(l => `<li>${l.qty} × ${P(l.id).name}, ${variant(l)}</li>`).join('')}</ul>` : ''}<p>Renvoyez les articles sous 14 jours. Le remboursement suit dans les 14 jours après votre demande, dès que nous avons reçu le colis ou la preuve de son envoi.</p><p class="fine">Dans une vraie boutique, cet accusé de réception part aussitôt à ${esc(m)}. Ici, rien n’a été envoyé.</p></div>`; const a = $('.ack h2'); a.tabIndex = -1; a.focus({ preventScroll: true }); box.scrollIntoView({ block: 'start' });
  });
  start();
}
}
