// Fabrique les pages HTML à la racine du dossier. Usage : node _source/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { legal } from './juridique.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), read = f => readFileSync(join(root, f), 'utf8');
const K = new Function(`${read('js/data.js')}\n${read('js/modeles.js')}\nreturn { SHIP, PROMO, SIZES, COLORS, PRODUCTS, FAQ, SHIPMODES, eur, esc, P, img, dim, tone, swatches, card, model };`)();
const { SHIP, PRODUCTS, FAQ, SIZES, COLORS, eur, P, img, dim, tone, swatches, card, model } = K;
// L'empreinte du contenu dans l'adresse oblige le navigateur à reprendre le fichier dès qu'il change.
const v = f => `${f}?v=${createHash('sha256').update(readFileSync(join(root, f))).digest('hex').slice(0, 8)}`;
const bottles = PRODUCTS.filter(p => p.kind === 'gourde'), extras = PRODUCTS.filter(p => p.kind === 'accessoire');

const MARK = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="mark" viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#0B0F12"/><circle cx="32" cy="32" r="27.6" fill="none" stroke="#8594A3" stroke-width="2"/><path fill="#E4531F" d="M17 14c5 5 4 10 1 15-3 6-1 11 4 15 2 2 4 5 5 9-9-2-16-9-17-18-.6-9 7-12 7-21Z"/><path fill="#F28A1C" d="M23 10c7 5 8 11 4 18-4 6-2 11 3 16 3 3 3 7 1 11-3-1-5-4-6-8-6-6-8-12-4-19 3-6 4-11 2-18Z"/><path fill="#36B5E8" d="M36 12c7 5 8 11 4 17-2 3-2 5-2 8-5-5-5-10-2-15 2-4 2-7 0-10Z"/><path fill="#36B5E8" d="M46 32c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10Z"/><circle cx="49" cy="25" r="3.4" fill="#8594A3"/><circle cx="38" cy="49" r="4.4" fill="#8594A3"/><path fill="#36B5E8" d="M33.700 50a4.400 4.400 0 0 0 8.600 0Z"/><circle cx="45" cy="18" r="1.300" fill="#8594A3"/></symbol></svg>`;
const BRAND = (tag = 'a') => `<${tag} class="brand"${tag === 'a' ? ' href="index.html" aria-label="ChillFlare, accueil"' : ''}><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#mark"/></svg><span>ChillFlare</span></${tag}>`;
const CHEV = '<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1.500 1.500 6 6l4.500-4.500"/></svg>';
const LEGAL = legal(K), LEGAL_NAV = LEGAL.map(l => [l.file, l.nav]);

const here = (file, f) => file === f ? ' aria-current="page"' : '';
const subItem = (p, file) => `<li><a href="${p.id}.html"${here(file, p.id + '.html')}><span class="mini" style="--tone:${tone(p.colors[0])}"><img src="${img(p, p.colors[0])}" ${dim(p)} alt="" loading="lazy"></span><b>${p.short || p.name}</b><small>${p.sizes ? 'dès ' : ''}${eur(p.price)}</small></a></li>`;
const sub = (name, href, L, all, file) => { const on = file === href || L.some(p => p.id + '.html' === file); return `<li class="has"><a href="${href}"${here(file, href)}${on ? ' class="on"' : ''}>${name}</a><button type="button" aria-expanded="false" aria-label="Voir le sous-menu ${name}">${CHEV}</button><div class="drop"><ul>${L.map(p => subItem(p, file)).join('')}</ul><a class="all" href="${href}">${all}</a></div></li>`; };
const DEMO = `<aside class="demo" aria-label="Avertissement">Boutique de démonstration : marque fictive, aucune vente réelle. <a href="demo.html">En savoir plus</a></aside>`;
const header = file => `<header class="top" id="top">
  ${BRAND()}
  <nav class="nav" aria-label="Navigation principale"><ul>
    <li><a href="boutique.html"${here(file, 'boutique.html')}>Boutique</a></li>
    ${sub('Gourdes', 'gourdes.html', bottles, 'Comparer les trois modèles', file)}
    ${sub('Accessoires', 'accessoires.html', extras, 'Voir tous les accessoires', file)}
    <li><a href="materiaux.html"${here(file, 'materiaux.html')}>Matériaux</a></li>
    <li><a href="aide.html"${here(file, 'aide.html')}>Aide</a></li>
  </ul></nav>
  <a class="cartbtn" id="cartbtn" href="panier.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l1 12.500H5L6 8Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></svg><span class="lbl">Panier</span><b id="count" aria-live="polite">0</b></a>
  <button class="burger" id="burger" type="button" aria-haspopup="dialog"><i></i><i></i><span>Menu</span></button>
</header>`;
const menu = file => `<dialog id="menu" aria-label="Menu"><div class="mtop">${BRAND()}<button class="x" type="button" data-close aria-label="Fermer le menu">×</button></div>
  <nav aria-label="Menu"><ul class="big">
    <li><a href="boutique.html"${here(file, 'boutique.html')}>Boutique</a></li>
    <li><a href="gourdes.html"${here(file, 'gourdes.html')}>Gourdes</a><ul class="mini3">${bottles.map(p => subItem(p, file)).join('')}</ul></li>
    <li><a href="accessoires.html"${here(file, 'accessoires.html')}>Accessoires</a></li>
    <li><a href="materiaux.html"${here(file, 'materiaux.html')}>Matériaux</a></li>
    <li><a href="aide.html"${here(file, 'aide.html')}>Aide</a></li>
  </ul><ul class="small"><li><a href="panier.html">Panier</a></li><li><a href="livraison-retours.html">Livraison et retours</a></li><li><a href="mentions-legales.html">Mentions légales</a></li></ul></nav></dialog>`;
const col = (t, L) => `<div><h2>${t}</h2><ul>${L.map(([h, n]) => `<li><a href="${h}">${n}</a></li>`).join('')}</ul></div>`;
const IDENT = 'ChillFlare SRL, Rue de l’Exemple 1, 7850 Enghien, Belgique. BCE et TVA : BE 0123.456.789, RPM Hainaut, division Mons.';
const footer = `<footer><div class="wrap">
  <p class="big">ChillFlare</p>
  <nav class="cols" aria-label="Pied de page">
    ${col('Boutique', [['boutique.html', 'Tous les articles'], ...bottles.map(p => [p.id + '.html', p.name]), ['accessoires.html', 'Accessoires'], ['materiaux.html', 'Matériaux et entretien']])}
    ${col('Aide', [['aide.html', 'Questions fréquentes'], ['aide.html#contact', 'Nous écrire'], ['livraison-retours.html', 'Livraison et retours'], ['garantie.html', 'Garantie de 2 ans'], ['retractation.html', 'Se rétracter du contrat ici']])}
    ${col('Informations légales', LEGAL_NAV.filter(([f]) => !['livraison-retours.html', 'garantie.html', 'retractation.html'].includes(f)))}
    <div><h2>Nous joindre</h2><p>Rue de l’Exemple 1<br>7850 Enghien, Belgique</p><p>bonjour@chillflare.example<br>02 000 00 00</p><p>Du lundi au vendredi,<br>de 9 h à 17 h</p></div>
  </nav>
  <ul class="pays" aria-label="Paiements acceptés"><li>Bancontact</li><li>Visa</li><li>Mastercard</li><li>American Express</li><li>Apple Pay</li></ul>
  <p class="by">© 2026 ${IDENT} Prix TVA comprise. Entreprise, adresse et numéros inventés pour l’exemple.</p>
  <p class="by">Boutique de démonstration conçue par <a href="https://vicinoai.com">Vicino AI</a>, à Enghien, d’après un projet de groupe à l’EPHEC. <a href="demo.html">À propos de cette démonstration</a></p>
</div></footer>`;
const slim = `<footer class="slim"><div class="wrap"><nav aria-label="Pied de page"><a href="conditions-generales.html">Conditions générales</a><a href="confidentialite.html">Confidentialité</a><a href="mentions-legales.html">Mentions légales</a></nav><p class="by">${IDENT} Entreprise fictive, paiement simulé.</p></div></footer>`;

function page({ file, title, desc, id, main, js = [], head = '', attr = '', bare = false }) {
  const scripts = ['data', 'modeles', 'site', ...js].map(s => `<script src="${v(`js/${s}.js`)}"></script>`).join('\n');
  writeFileSync(join(root, file), `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#1D2227">
<link rel="icon" href="img/icone.svg" type="image/svg+xml">
<link rel="preload" href="fonts/cormorant.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${v('css/site.css')}">
${head}</head>
<body data-page="${id}"${attr}>
<a class="skip" href="#contenu">Aller au contenu</a>
${MARK}
${DEMO}
${bare ? `<header class="top bare">${BRAND()}<a class="back" href="commande.html#paiement">Revenir à la commande</a></header>` : header(file)}
<main id="contenu" tabindex="-1">
${main}
</main>
${bare ? slim : footer}
${bare ? '' : menu(file) + '\n<dialog id="cart" aria-labelledby="cart-t"><div class="sheet" id="cartbody"></div></dialog>'}
<p class="toast" id="toast" role="status"></p>
<noscript><p class="nojs">Le panier et le paiement ont besoin de JavaScript.</p></noscript>
${scripts}
</body>
</html>
`);
  made.push(file);
}
const made = [];
const intro = (h1, p) => `<header class="intro-p"><div class="wrap"><h1>${h1}</h1><p>${p}</p></div></header>`;
const gift = `<div class="gift"><div><h2 id="h-acc">Une gourde achetée, le sac offert</h2><p>Entrez le code dans votre panier : le sac de transport en néoprène s’ajoute tout seul.</p><button class="code" id="copycode" type="button"><b>${K.PROMO.code}</b><span>Copier le code</span></button></div><a href="sac.html" aria-label="Voir le sac de transport"><img src="img/sac-sable.webp" width="900" height="900" alt="Sac de transport en néoprène couleur sable, avec une gourde à l’intérieur" loading="lazy"></a></div>`;
const news = `<section class="news" aria-labelledby="h-news"><div class="wrap"><h2 id="h-news">Les nouveautés, une fois par mois</h2><form id="newsform" novalidate><label for="news">Votre e-mail</label><div><input id="news" type="email" autocomplete="off" placeholder="prenom@exemple.be"><button class="btn dark" type="submit">S’inscrire</button></div><p class="msg" role="status"></p><p class="nb">Votre adresse ne sert qu’à cet envoi. <a href="confidentialite.html">Confidentialité</a></p></form></div></section>`;

/* ---------- accueil ---------- */
const old = readFileSync(join(root, '_source/ouverture.html'), 'utf8');
page({ file: 'index.html', id: 'accueil', title: 'ChillFlare, la gourde 2 en 1', desc: 'ChillFlare, la gourde à deux compartiments : une boisson chaude et une boisson froide, ensemble. Boutique de démonstration réalisée par Vicino AI.', js: ['accueil'],
  head: `<meta name="claude:search" content="Boutique en ligne de démonstration pour ChillFlare, une marque fictive de gourdes à double compartiment, chaud et froid. Site de plusieurs pages : accueil avec une gourde qui se sépare en pièces, boutique, fiches produit, matériaux, aide, panier, commande, paiement simulé, confirmation et pages légales belges. Site e-commerce, boutique exemple, portfolio.">\n<link rel="preload" href="img/p-cap.webp" as="image"><link rel="preload" href="img/p-base.webp" as="image">\n`,
  main: `${old}
<section class="range" aria-labelledby="h-gammes"><div class="wrap"><h2 id="h-gammes">Trois modèles, chacun son caractère</h2><div class="trio">${bottles.map(model).join('')}</div></div></section>
<div class="fade" style="--a:var(--ardoise);--b:var(--givre)" aria-hidden="true"></div>
<section class="extras" aria-labelledby="h-acc"><div class="wrap">${gift}</div></section>
<section class="serv" aria-labelledby="h-serv"><div class="wrap"><h2 id="h-serv">Commander sans surprise</h2><ul>
  <li><b>Livraison offerte dès ${SHIP.free} €</b><span>En Belgique, en 3 à 5 jours ouvrables, chez vous ou en point relais.</span><a href="livraison-retours.html">Livraison et retours</a></li>
  <li><b>14 jours pour changer d’avis</b><span>La rétractation se fait en ligne, en deux clics.</span><a href="retractation.html">Se rétracter</a></li>
  <li><b>2 ans de garantie légale</b><span>Un défaut ? Nous réparons, remplaçons ou remboursons.</span><a href="garantie.html">Ce qu’elle couvre</a></li>
</ul></div></section>
${news}` });

/* ---------- boutique ---------- */
page({ file: 'boutique.html', id: 'boutique', title: 'La boutique, ChillFlare', desc: 'Toutes les gourdes et tous les accessoires ChillFlare.', js: ['boutique'],
  main: `<div class="wrap page"><h1>La boutique</h1>
<div class="tools"><fieldset class="seg"><legend class="vh">Type d’article</legend>${[['tout', 'Tout'], ['gourde', 'Gourdes'], ['accessoire', 'Accessoires']].map(([v, n], i) => `<label><input type="radio" name="kind" value="${v}"${i ? '' : ' checked'}>${n}</label>`).join('')}</fieldset>
<label class="sort">Couleur <select id="fcolor"><option value="">Toutes</option>${Object.entries(COLORS).map(([k, c]) => `<option value="${k}">${c[0]}</option>`).join('')}</select></label>
<label class="sort">Trier par <select id="fsort"><option value="nom">Sélection</option><option value="up">Prix croissant</option><option value="down">Prix décroissant</option></select></label>
<p id="nb" role="status">${PRODUCTS.length} articles</p></div>
<h2 class="vh">Articles</h2><div class="grid" id="grid">${PRODUCTS.map(p => card(p, 's')).join('')}</div></div>` });

/* ---------- gourdes ---------- */
const COMP = [['Pour', 'Le bureau, les études, la ville', 'Le sport et les longues sorties', 'La maison, ou un cadeau'], ['Matériaux', 'Verre borosilicate, inox 18/10, silicone mat', 'Verre borosilicate épais, inox 18/10, silicone renforcé', 'Verre borosilicate, inox 18/10, bambou massif'], ['Bouchon', 'Lisse, à visser', 'Sport, avec poignée', 'Bambou'], ['Volume', ...Array(3).fill('1&nbsp;L, 1,5&nbsp;L ou 2&nbsp;L')]];
page({ file: 'gourdes.html', id: 'gourdes', title: 'Les gourdes ChillDay, ChillSport et ChillElegance', desc: 'Trois gourdes à deux compartiments, comparées point par point.',
  main: `${intro('Trois gourdes, deux boissons dans chacune', 'Le principe ne change pas : une paroi sous vide sépare le chaud du froid. Ce qui change, c’est l’endroit où vous l’emportez.')}
<section class="range up" aria-labelledby="h-trois"><div class="wrap"><h2 class="vh" id="h-trois">Les trois modèles</h2><div class="trio">${bottles.map(model).join('')}</div></div></section>
<div class="fade" style="--a:var(--ardoise);--b:var(--givre)" aria-hidden="true"></div>
<section class="compare" aria-labelledby="h-comp"><div class="wrap"><h2 id="h-comp">Laquelle est faite pour vous ?</h2><div class="scroll" tabindex="0" role="region" aria-label="Tableau comparatif"><table>
<thead><tr><td></td>${bottles.map(p => `<th scope="col"><a href="${p.id}.html">${p.name}</a></th>`).join('')}</tr></thead>
<tbody>${COMP.map(([h, ...c]) => `<tr><th scope="row">${h}</th>${c.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}<tr class="px"><th scope="row">Dès</th>${bottles.map(p => `<td>${eur(p.price)}</td>`).join('')}</tr></tbody></table></div></div></section>` });

/* ---------- accessoires ---------- */
page({ file: 'accessoires.html', id: 'accessoires', title: 'Les accessoires ChillFlare', desc: 'Sac de transport, bouchons interchangeables et stickers pour votre gourde ChillFlare.',
  main: `${intro('Les accessoires', 'Un sac pour l’emporter, des bouchons pour changer d’usage, des stickers pour la reconnaître entre toutes.')}
<section class="extras" aria-labelledby="h-acc"><div class="wrap">${gift}<h2 class="vh">Tous les accessoires</h2><div class="grid acc">${extras.map(p => card(p, 'a')).join('')}</div></div></section>` });

/* ---------- matériaux ---------- */
const MATS = [
  ['Verre borosilicate', 'chillday-d2', 'ardoise', 'ChillDay, vue du corps en verre avec du café d’un côté et du thé de l’autre', 'C’est le verre des ustensiles de laboratoire et des plats à four. Il supporte l’eau bouillante, et ne garde ni le goût du café ni l’odeur du thé.', 'Lave-vaisselle, sans son bouchon ni sa base. Évitez de passer d’un coup du congélateur à l’eau bouillante.'],
  ['Inox 18/10 sous vide', 'chillelegance-d2', 'petrole', 'ChillElegance, vue de la paroi qui sépare une boisson orange d’une boisson bleue', 'La paroi centrale est faite de deux feuilles d’inox avec du vide entre elles. La chaleur ne traverse presque pas : votre café ne réchauffe pas votre eau.', 'Lave-vaisselle, ou éponge douce. Pas d’eau de Javel ni de laine d’acier, qui abîment l’inox.'],
  ['Silicone alimentaire', 'chillsport-d2', 'prune', 'ChillSport, vue de la base en silicone nervuré', 'La base amortit les chocs et ne glisse pas. Les joints du bouchon sont faits de la même matière, un pour chaque compartiment.', 'À la main, à l’eau tiède. Retirez le joint une fois par mois pour nettoyer dessous.'],
  ['Bambou massif', 'chillelegance-d1', 'petrole', 'ChillElegance, vue du bouchon en bambou', 'Le bouchon de ChillElegance est tourné dans la masse. Chaque pièce a son veinage, et se patine avec le temps.', 'Un coup d’éponge, puis un torchon sec. Une goutte d’huile alimentaire deux fois par an le nourrit.']];
page({ file: 'materiaux.html', id: 'materiaux', title: 'Matériaux et entretien, ChillFlare', desc: 'Verre borosilicate, inox 18/10, silicone alimentaire et bambou : ce qui compose une gourde ChillFlare et comment l’entretenir.',
  main: `${intro('Des matériaux qui durent', 'Quatre matières au contact de vos boissons, choisies pour ne rien leur ajouter : ni goût, ni odeur.')}
<div class="mats">${MATS.map(([n, im, c, alt, t, care]) => `<section style="--tone:${COLORS[c][2]}"><div class="wrap"><div class="ph"><img src="img/${im}.webp" width="760" height="760" alt="${alt}" loading="lazy"></div><div><h2>${n}</h2><p>${t}</p><h3>Entretien</h3><p>${care}</p></div></div></section>`).join('')}</div>
<section class="wrap page end"><h2>Trouvez la vôtre</h2><p>Les trois modèles partagent le même verre et la même paroi. Le bouchon et la base changent.</p><p><a class="btn dark" href="gourdes.html">Comparer les gourdes</a></p></section>` });

/* ---------- fiches produit ---------- */
const WARN = { gourde: 'Une boisson chaude peut brûler : vérifiez sa température avant de boire. Ne fermez pas une boisson gazeuse chaude. Cessez d’utiliser la gourde si le verre est fêlé.', sac: 'L’anse peut s’accrocher : ne laissez pas un jeune enfant jouer avec le sac.', bouchons: 'Le joint est une petite pièce : gardez-le hors de portée des enfants de moins de 3 ans.', stickers: 'Petites pièces : gardez-les hors de portée des enfants de moins de 3 ans.' };
const CLEAN = { gourde: 'Le corps en verre et la paroi en inox passent au lave-vaisselle. La base et le bouchon se lavent à la main, à l’eau tiède.', sac: 'Lavage à la main, à l’eau froide. Séchage à plat, loin d’un radiateur.', bouchons: 'Lavage à la main, à l’eau tiède. Séchez le bambou tout de suite.', stickers: 'Collez-les sur une gourde propre et sèche, puis attendez une journée avant le premier lavage.' };
PRODUCTS.forEach(p => {
  const all = p.kind === 'gourde' ? ['Les gourdes', 'gourdes.html'] : ['Les accessoires', 'accessoires.html'], k = p.kind === 'gourde' ? 'gourde' : p.id, other = PRODUCTS.filter(x => x !== p && (p.kind === 'gourde' ? x.kind === 'gourde' || x.id === 'bouchons' : x.kind === 'accessoire' || x.id === 'chillday')).slice(0, 3);
  page({ file: p.id + '.html', id: 'fiche', attr: ` data-product="${p.id}"`, title: `${p.name}, ChillFlare`, desc: `${p.name} : ${p.line.toLowerCase()}. ${eur(p.price)}.`, js: ['fiche'],
    main: `<div class="wrap page"><nav class="crumb" aria-label="Fil d’Ariane"><a href="boutique.html">Boutique</a> / <a href="${all[1]}">${all[0]}</a> / <span aria-current="page">${p.name}</span></nav>
<div class="sheetp"><div class="gal"><div class="show${p.kind === 'gourde' ? '' : ' sq'}" id="show" style="--tone:${tone(p.colors[0])}"><img src="${img(p, p.colors[0])}" ${dim(p)} alt="${p.name}"></div><div class="thumbs" id="thumbs"></div></div>
<div class="info"><h1>${p.name}</h1><p class="line">${p.line}</p><p class="price"><span id="price">${eur(p.price)}</span><small>TVA comprise</small></p><p class="txt">${p.text}</p>
${p.colors.length ? `<div class="opt">${swatches(p, p.colors[0], 'f', true)}</div>` : ''}${p.sizes ? `<div class="opt"><fieldset class="seg"><legend>Contenance totale</legend>${SIZES.map((s, i) => `<label><input type="radio" name="size" value="${s.k}"${i ? '' : ' checked'}>${s.n}</label>`).join('')}</fieldset></div>` : ''}
<div class="add"><div class="qty"><button type="button" data-n="-1" aria-label="Diminuer la quantité">−</button><output id="n">1</output><button type="button" data-n="1" aria-label="Augmenter la quantité">+</button></div><button class="btn dark" type="button" id="buy">Ajouter au panier</button></div>
<p class="ship" id="ship"></p><p class="rights"><a href="retractation.html">14 jours pour changer d’avis</a>, retour à votre charge. <a href="garantie.html">Garantie légale de 2 ans</a>.</p>
<ul class="facts">${p.facts.map(f => `<li>${f}</li>`).join('')}</ul>
<details><summary>Entretien</summary><p>${CLEAN[k]}</p></details>
<details><summary>Sécurité et fabricant</summary><p>${WARN[k]}</p><p>Fabricant : ChillFlare SRL, Rue de l’Exemple 1, 7850 Enghien, Belgique, bonjour@chillflare.example. Référence : CF-${p.id.toUpperCase()}. Entreprise fictive.</p></details>
</div></div>
<section class="also" aria-labelledby="h-also"><h2 id="h-also">À voir aussi</h2><div class="grid">${other.map(x => card(x, 'x')).join('')}</div></section></div>` });
});

/* ---------- aide ---------- */
const ASK = [['La commande', [
  ['Comment puis-je payer ?', 'Par Bancontact, Visa, Mastercard, American Express ou Apple Pay. Le paiement se fait sur une page sécurisée : la boutique ne voit jamais votre numéro de carte.'],
  ['Puis-je modifier ma commande ?', 'Oui, tant qu’elle n’est pas remise au transporteur. Écrivez-nous avec votre numéro de commande.'],
  ['Où est mon colis ?', 'Dès le départ du colis, vous recevez un e-mail avec le lien de suivi. Comptez 3 à 5 jours ouvrables à partir de la commande.'],
  ['Comment renvoyer un article ?', 'Vous avez 14 jours après la réception. Faites votre demande sur la page <a href="retractation.html">Se rétracter</a>, puis renvoyez l’article sous 14 jours.']]], ['Les gourdes', FAQ]];
page({ file: 'aide.html', id: 'aide', title: 'Aide et contact, ChillFlare', desc: 'Réponses aux questions fréquentes sur la commande, la livraison et les gourdes ChillFlare.',
  main: `${intro('On vous aide', 'Les réponses aux questions les plus courantes. Il en manque une ? Écrivez-nous.')}
<div class="faq"><div class="wrap">${ASK.map(([t, L], j) => `<section class="two"><h2>${t}</h2><div>${L.map(([q, a], i) => `<details${i || j ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`).join('')}</div></div>
<section class="wrap page contact" id="contact"><div><h2>Nous écrire</h2><p>Nous répondons sous un jour ouvrable.</p><p>bonjour@chillflare.example<br>02 000 00 00, du lundi au vendredi, de 9 h à 17 h</p><p>ChillFlare SRL<br>Rue de l’Exemple 1, 7850 Enghien</p><p class="fine">Coordonnées inventées pour l’exemple.</p></div>
<form id="contact-form" novalidate><div class="fg"><div><label for="c-nom">Nom</label><input id="c-nom" type="text" autocomplete="name" required></div><div><label for="c-mail">E-mail</label><input id="c-mail" type="email" autocomplete="email" required></div><div class="w"><label for="c-no">Numéro de commande (facultatif)</label><input id="c-no" type="text" autocomplete="off"></div><div class="w"><label for="c-msg">Votre message</label><textarea id="c-msg" rows="5" required></textarea></div></div><button class="btn dark" type="submit">Envoyer le message</button><p class="msg" role="status"></p></form></section>` });

/* ---------- panier, commande, paiement, confirmation ---------- */
const WAIT = '<p class="none">Chargement du panier.</p>';
page({ file: 'panier.html', id: 'panier', title: 'Votre panier, ChillFlare', desc: 'Votre panier ChillFlare.', main: `<div class="wrap page"><h1>Votre panier</h1><div id="panier">${WAIT}</div></div>` });
page({ file: 'commande.html', id: 'commande', title: 'Commander, ChillFlare', desc: 'Commande simulée en trois étapes.', js: ['commande'], main: `<div class="wrap page" id="commande"><h1>Votre commande</h1>${WAIT}</div>` });
page({ file: 'paiement.html', id: 'paiement', title: 'Paiement simulé, ChillFlare', desc: 'Paiement simulé, sans donnée bancaire.', js: ['commande'], bare: true, main: `<div class="wrap page" id="paiement"><h1>Paiement</h1>${WAIT}</div>` });
page({ file: 'confirmation.html', id: 'confirmation', title: 'Commande confirmée, ChillFlare', desc: 'Confirmation de la commande simulée.', js: ['commande'], main: `<div class="wrap page" id="confirmation"><h1>Confirmation</h1>${WAIT}</div>` });

/* ---------- à propos de la démonstration ---------- */
page({ file: 'demo.html', id: 'demo', title: 'À propos de cette démonstration, ChillFlare', desc: 'Pourquoi cette boutique existe et ce qui y est fictif.',
  main: `<article class="wrap prose"><h1>À propos de cette boutique</h1><p>ChillFlare est une marque fictive. L’idée, les trois gourdes et leurs prix viennent d’un projet de groupe réalisé à l’EPHEC, à Bruxelles. Cette boutique en est une nouvelle version, conçue et développée par <a href="https://vicinoai.com">Vicino AI</a>, à Enghien, pour montrer ce que peut être une boutique en ligne.</p>
<h2>Rien n’est vendu ici</h2><p>Vous pouvez remplir le panier, passer commande et aller jusqu’au bout du paiement. Tout est simulé : aucun numéro de carte n’est demandé, aucun colis ne part et aucun e-mail n’est envoyé.</p>
<h2>L’entreprise n’existe pas</h2><p>L’adresse, le numéro d’entreprise, le téléphone et l’e-mail sont inventés. Les pages légales suivent les règles belges de la vente en ligne telles qu’elles étaient fin 2026. Elles servent d’exemple et doivent être adaptées et relues par un professionnel avant tout usage réel.</p>
<h2>Vos données</h2><p>Ce que vous tapez reste dans votre navigateur. Le panier, les coordonnées de la commande et la dernière commande d’essai y sont gardés pour passer d’une page à l’autre. <button class="fill" type="button" id="wipe">Tout effacer maintenant</button></p>
<h2>Les images</h2><p>Les gourdes n’existent pas encore : elles ont été modélisées en 3D pour cette démonstration. Les matériaux, les caractéristiques et les frais de livraison sont donnés à titre d’exemple.</p>
<p><a class="btn dark" href="boutique.html">Voir la boutique</a></p></article>` });

/* ---------- pages légales ---------- */
LEGAL.forEach(l => page({ file: l.file, id: l.id || 'legal', title: `${l.title}, ChillFlare`, desc: l.desc, js: l.js || [],
  main: `<div class="wrap legal"><nav aria-label="Pages légales"><ul>${LEGAL_NAV.map(([f, n]) => `<li><a href="${f}"${here(l.file, f)}>${n}</a></li>`).join('')}</ul></nav><article><h1>${l.title}</h1><p class="ex">Page d’exemple. ChillFlare n’existe pas : l’entreprise, l’adresse et les numéros sont inventés.</p>${l.html}<p class="upd">Version du 25 décembre 2026. <button class="fill" type="button" id="printpage">Imprimer ou enregistrer en PDF</button></p></article></div>` }));

/* ---------- vérifications : liens et ancres ---------- */
const ids = {}, bad = []; made.forEach(f => { ids[f] = new Set([...read(f).matchAll(/ id="([^"]+)"/g)].map(m => m[1])); });
made.forEach(f => [...read(f).matchAll(/href="([^"]+)"/g)].forEach(([, h]) => { if (/^(https?:|mailto:|css|img|fonts)/.test(h)) return; const [p, a] = h.split('#'), t = p || f; if (!ids[t]) bad.push(`${f} -> ${h}`); else if (a && !ids[t].has(a) && !['mark', 'paiement'].includes(a)) bad.push(`${f} -> ${h}`); }));
console.log(`${made.length} pages`, bad.length ? `LIENS CASSÉS : ${[...new Set(bad)].join(', ')}` : 'liens internes corrects');
