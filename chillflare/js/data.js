// Catalogue de démonstration. Prix et arguments repris du projet ChillFlare ; frais de port donnés en exemple.
const SHIP = { free: 60, fee: 4.95 };
const PROMO = { code: 'SACCADEAU', gift: 'sac', giftColor: 'sable' };
const SIZES = [{ k: '1L', n: '1 L', add: 0 }, { k: '15L', n: '1,5 L', add: 9.99 }, { k: '2L', n: '2 L', add: 14.99 }];
const COLORS = {
  ardoise: ['Ardoise', '#7D9AB2', '#DCE4EA'], braise: ['Braise', '#E95A30', '#F4DCD0'], nuit: ['Nuit', '#30363C', '#D3D8DC'],
  prune: ['Prune', '#4A4553', '#DEDBE5'], glacier: ['Glacier', '#9CD3EE', '#D8E9F0'], petrole: ['Pétrole', '#2F4450', '#CFDAE0'],
  ivoire: ['Ivoire', '#E6DFD2', '#BAC5CE'], sable: ['Sable', '#D8D2C6', '#A9B4BE']
};
const PRODUCTS = [
  { id: 'chillday', name: 'ChillDay', kind: 'gourde', price: 49.99, colors: ['ardoise', 'braise', 'nuit'], sizes: true, line: 'Le compagnon du quotidien', cta: 'Je choisis la praticité',
    text: 'Moderne, légère et pratique : elle passe du bureau aux cours, puis à la ville. Son corps en verre borosilicate montre les deux boissons, sa paroi en inox 18/10 les sépare.',
    facts: ['Verre borosilicate', 'Paroi en inox 18/10', 'Base en silicone antichoc', 'Compacte et légère'], more: ['chillday-d1', 'chillday-d2'] },
  { id: 'chillsport', name: 'ChillSport', kind: 'gourde', price: 59.99, colors: ['prune', 'glacier', 'braise'], sizes: true, line: 'Conçue pour bouger avec vous', cta: 'Je choisis la robustesse',
    text: 'Verre borosilicate épais, base en silicone renforcé et poignée qui se glisse sur deux doigts. Robuste, étanche, elle suit tous vos défis.',
    facts: ['Verre borosilicate épais', 'Paroi en inox 18/10', 'Base antichoc, grip antidérapant', 'Bouchon sport avec poignée'], more: ['chillsport-d1', 'chillsport-d2'] },
  { id: 'chillelegance', name: 'ChillElegance', kind: 'gourde', price: 79.99, colors: ['petrole', 'ivoire', 'nuit'], sizes: true, line: 'Pour des pauses raffinées', cta: 'Je choisis l’élégance',
    text: 'Bouchon en bambou massif, col en inox 18/10 et deux fenêtres en verre borosilicate. Elle se pose sur la table du salon autant qu’elle s’offre.',
    facts: ['Bambou massif', 'Col et paroi en inox 18/10', 'Verre borosilicate', 'Idéale comme cadeau'], more: ['chillelegance-d1', 'chillelegance-d2'] },
  { id: 'sac', name: 'Sac de transport', kind: 'accessoire', price: 34.99, colors: ['nuit', 'braise', 'sable'], line: 'Votre ChillFlare partout, sans effort',
    text: 'Une pochette en néoprène avec anse, taillée pour les trois gourdes. La poche avant prend une clé, un en-cas ou un deuxième bouchon.',
    facts: ['Néoprène souple', 'Anse renforcée', 'Poche avant', 'Compatible avec les trois gourdes'], more: [] },
  { id: 'bouchons', name: 'Bouchons interchangeables', short: 'Bouchons', kind: 'accessoire', price: 9.99, colors: ['ardoise', 'prune', 'braise'], line: 'Changez de style, gardez la gourde',
    text: 'Poignée, bambou ou bec : trois façons de fermer la même gourde. Le lot de trois se visse sur ChillDay, ChillSport et ChillElegance.',
    facts: ['Lot de trois', 'Poignée, bambou et bec', 'Même pas de vis partout'], more: [] },
  { id: 'stickers', name: 'Stickers waterproof', short: 'Stickers', kind: 'accessoire', price: 9.99, colors: [], line: 'Une gourde qui vous ressemble',
    text: 'Deux planches de stickers résistants à l’eau, dessinés pour la gourde : flamme, goutte, agrume, montagne et quelques mots.',
    facts: ['Deux planches', 'Résistants à l’eau', 'Se décollent sans trace'], more: [] }
];
const DRINKS = [
  [{ n: 'Café', c: '#C4481D', d: '#6B3418', s: 1 }, { n: 'Thé', c: '#A95E14', d: '#E98A1F', s: 2 }, { n: 'Chocolat', c: '#83392A', d: '#A56A48', s: 3 }],
  [{ n: 'Eau fraîche', c: '#43769B', d: '#BFE4F4', s: 1 }, { n: 'Orange', c: '#3F7890', d: '#FFB52E', s: 2 }, { n: 'Fruits rouges', c: '#34506F', d: '#E23A5E', s: 3 }]
];
const FAQ = [
  ['Quelle est la différence entre ChillDay, ChillSport et ChillElegance ?', 'Le principe est le même : deux boissons séparées dans une gourde. ChillDay va partout au quotidien, ChillSport encaisse les chocs, ChillElegance soigne la table et les cadeaux.'],
  ['Les gourdes gardent-elles bien la température ?', 'Oui. La paroi centrale est en inox 18/10 à double épaisseur, avec du vide entre les deux : le chaud ne réchauffe donc pas le froid. Pour de meilleurs résultats, passez chaque côté à l’eau chaude ou à l’eau froide avant de le remplir.'],
  ['Puis-je les mettre au lave-vaisselle ?', 'Le corps en verre et la paroi en inox, oui. La base en silicone et les bouchons se lavent à la main, à l’eau tiède. Séchez le bambou tout de suite.'],
  ['Est-ce étanche ?', 'Oui, une fois le bouchon vissé jusqu’au bout. Chaque compartiment a son propre joint en silicone alimentaire : rien ne passe d’un côté à l’autre.'],
  ['Livrez-vous à l’étranger ?', 'Nous livrons en Belgique, sous 3 à 5 jours ouvrables. Pour une autre destination, écrivez-nous avant de commander.']
];
