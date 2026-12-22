/* ==========================================================================
   CASK & PROOF — Curated Sample Spirits Catalog (18 Bottles, 10 Categories)
   All ratings follow the 100-point rubric:
   Nose (25) + Palate (35) + Finish (25) + Balance (15) = 100
   ========================================================================== */

const SPIRIT_CATEGORIES = [
  { id: 'Bourbon', label: 'Bourbon', image: 'assets/bourbon.jpg', tone: '', blurb: 'Charred new American oak, toasted caramel, baking spice.' },
  { id: 'Scotch', label: 'Scotch', image: 'assets/scotch.jpg', tone: '', blurb: 'Single malts spanning Speyside honey to Islay peat smoke.' },
  { id: 'Japanese Whisky', label: 'Japanese Whisky', image: 'assets/scotch.jpg', tone: 'tone-japanese', blurb: 'Mizunara oak precision, orchard fruit, serene balance.' },
  { id: 'Rye', label: 'Rye', image: 'assets/bourbon.jpg', tone: 'tone-rye', blurb: 'Peppery grain tension, herbal rye lift, dark cocoa.' },
  { id: 'Tequila', label: 'Tequila', image: 'assets/agave.jpg', tone: '', blurb: 'Additive-free Highland and Valley cooked Blue Weber agave.' },
  { id: 'Mezcal', label: 'Mezcal', image: 'assets/agave.jpg', tone: 'tone-mezcal', blurb: 'Pit-roasted wild agave, wet slate, citrus peel, soft smoke.' },
  { id: 'Gin', label: 'Gin', image: 'assets/gin.jpg', tone: '', blurb: 'Piney juniper spines layered with coastal and alpine botanicals.' },
  { id: 'Rum', label: 'Rum', image: 'assets/cognac.jpg', tone: 'tone-rum', blurb: 'Pot-still esters, demerara molasses, tropical barrel depth.' },
  { id: 'Cognac', label: 'Cognac', image: 'assets/cognac.jpg', tone: '', blurb: 'Cru-driven eau-de-vie aged slowly in Limousin oak cellars.' },
  { id: 'Vodka', label: 'Vodka', image: 'assets/vodka.jpg', tone: '', blurb: 'Clean grain, potato, and grape distillate with mineral texture.' }
];

const INITIAL_SPIRITS = [
  {
    id: 'william-larue-weller',
    name: 'George T. Stagg Barrel Proof',
    category: 'Bourbon',
    distillery: 'Buffalo Trace Distillery',
    origin: 'Frankfort, Kentucky',
    age: '15 Years',
    abv: 67.5,
    price: 150,
    cask: 'New Charred American Oak (#4)',
    criticScore: 97,
    criticSub: { nose: 24, palate: 34, finish: 24, balance: 15 },
    image: 'assets/bourbon.jpg',
    tone: '',
    notes: {
      nose: 'Demerara sugar, dark espresso bean, steeped black cherry, and deep toasted cedar.',
      palate: 'Unctuous viscous entry bursting with dark chocolate ganache, cinnamon bark, stewed plum, and charred oak.',
      finish: 'Endlessly warm and structured with lingering leather, burnt orange peel, and clove.'
    },
    tags: ['Dark Cherry', 'Espresso', 'Charred Oak', 'High Proof'],
    reviews: [
      { id: 'r1', author: 'Marcus H.', date: 'Nov 14, 2026', nose: 24, palate: 34, finish: 24, balance: 14, text: 'Remarkably poised for 135 proof. Two drops of water unlock layers of salted caramel and pipe tobacco.', isUser: false },
      { id: 'r2', author: 'Claire D.', date: 'Oct 29, 2026', nose: 24, palate: 35, finish: 24, balance: 14, text: 'Benchmark uncut bourbon. Thick mouthfeel that refuses to let go.', isUser: false }
    ]
  },
  {
    id: 'springbank-15',
    name: 'Springbank 15 Year Single Malt',
    category: 'Scotch',
    distillery: 'J. & A. Mitchell & Co.',
    origin: 'Campbeltown, Scotland',
    age: '15 Years',
    abv: 46.0,
    price: 145,
    cask: '100% Ex-Oloroso Sherry Casks',
    criticScore: 96,
    criticSub: { nose: 24, palate: 34, finish: 24, balance: 14 },
    image: 'assets/scotch.jpg',
    tone: '',
    notes: {
      nose: 'Sea-salted figs, oiled workshop leather, crushed walnuts, and delicate coastal hearth smoke.',
      palate: 'Velvety oloroso sweetness wrapped around dark cacao, candied ginger, and signature Campbeltown funk.',
      finish: 'Long, dry-sweet sherry echo fading into mineral brine and gentle ember smoke.'
    },
    tags: ['Oloroso Sherry', 'Coastal Brine', 'Dunnage Earth', 'Peat Whisper'],
    reviews: [
      { id: 'r3', author: 'David K.', date: 'Dec 02, 2026', nose: 24, palate: 33, finish: 24, balance: 15, text: 'Industrial charm balanced by lush dried fruit. My desert-island Scotch.', isUser: false },
      { id: 'r4', author: 'Sora T.', date: 'Nov 19, 2026', nose: 23, palate: 34, finish: 24, balance: 14, text: 'Every sip reveals a different note — leather, marzipan, then sea spray.', isUser: false }
    ]
  },
  {
    id: 'hibiki-21',
    name: 'Yamazaki 18 Year Mizunara',
    category: 'Japanese Whisky',
    distillery: 'Suntory Yamazaki',
    origin: 'Osaka Prefecture, Japan',
    age: '18 Years',
    abv: 48.0,
    price: 680,
    cask: 'Mizunara Oak & Sherry Butts',
    criticScore: 96,
    criticSub: { nose: 24, palate: 33, finish: 24, balance: 15 },
    image: 'assets/scotch.jpg',
    tone: 'tone-japanese',
    notes: {
      nose: 'Sandalwood incense, poached Asian pear, dried apricot, and delicate blossom honey.',
      palate: 'Silky, serene harmony of dark cherry jam, toasted nutmeg, roasted hazelnut, and cedar tea.',
      finish: 'Whispering spice and temple incense lingering with immaculate restraint.'
    },
    tags: ['Sandalwood', 'Dried Apricot', 'Mizunara Oak', 'Silky'],
    reviews: [
      { id: 'r5', author: 'Kenji N.', date: 'Nov 08, 2026', nose: 25, palate: 33, finish: 23, balance: 15, text: 'Unmatched aromatic elegance. Price is steep, yet the balance is transcendent.', isUser: false }
    ]
  },
  {
    id: 'fortaleza-winter-blend',
    name: 'Fortaleza Winter Blend Reposado',
    category: 'Tequila',
    distillery: 'Tequila Los Abuelos',
    origin: 'Tequila, Jalisco, Mexico',
    age: '10 Months',
    abv: 45.7,
    price: 165,
    cask: 'French, Hungarian & American Oak',
    criticScore: 95,
    criticSub: { nose: 24, palate: 33, finish: 23, balance: 15 },
    image: 'assets/agave.jpg',
    tone: '',
    notes: {
      nose: 'Roasted sweet agave, fresh olive brine, baking cinnamon, and toasted brioche.',
      palate: 'Oily, bright highland-valley tension of cooked agave heart, black pepper, caramel flan, and citrus oil.',
      finish: 'Long, clean mineral warmth with nutmeg, white pepper, and butterscotch.'
    },
    tags: ['Cooked Agave', 'Additive-Free', 'Olive Brine', 'Baking Spice'],
    reviews: [
      { id: 'r6', author: 'Mateo R.', date: 'Dec 05, 2026', nose: 24, palate: 33, finish: 24, balance: 14, text: 'A masterclass in oak restraint — agave remains unmistakably front and center.', isUser: false },
      { id: 'r7', author: 'Hannah L.', date: 'Nov 24, 2026', nose: 23, palate: 33, finish: 23, balance: 14, text: 'Velvety and lively with zero artificial sweetness.', isUser: false }
    ]
  },
  {
    id: 'foursquare-ecs',
    name: 'Foursquare Exceptional Cask 14 Yr',
    category: 'Rum',
    distillery: 'Foursquare Rum Distillery',
    origin: 'St. Philip, Barbados',
    age: '14 Years',
    abv: 59.0,
    price: 115,
    cask: 'Ex-Bourbon & Ex-Madeira',
    criticScore: 95,
    criticSub: { nose: 23, palate: 34, finish: 23, balance: 15 },
    image: 'assets/cognac.jpg',
    tone: 'tone-rum',
    notes: {
      nose: 'Caramelized plantain, roasted coconut husk, dark treacle, and dried fig.',
      palate: 'Full-bodied and unsweetened: toasted almond, espresso, bright dried cranberry, and clove spice.',
      finish: 'Warming cacao nibs, tobacco leaf, and lingering madeira nuttiness.'
    },
    tags: ['Unsweetened', 'Dark Treacle', 'Madeira Cask', 'Cask Strength'],
    reviews: [
      { id: 'r8', author: 'Julian P.', date: 'Nov 30, 2026', nose: 23, palate: 34, finish: 23, balance: 15, text: 'Convinces whiskey purists within a single pour. Exceptional value for 14-year tropical aging.', isUser: false }
    ]
  },
  {
    id: 'del-maguey-tobalas',
    name: 'Del Maguey Tobalá Single Village',
    category: 'Mezcal',
    distillery: 'Palenque Santa María Albarradas',
    origin: 'Oaxaca, Mexico',
    age: 'Unaged (Joven)',
    abv: 47.0,
    price: 135,
    cask: 'Glass Rested (Clay Pot Distilled)',
    criticScore: 94,
    criticSub: { nose: 24, palate: 32, finish: 23, balance: 15 },
    image: 'assets/agave.jpg',
    tone: 'tone-mezcal',
    notes: {
      nose: 'Wild mango skin, crushed limestone, crushed cilantro stem, and campfire cedar.',
      palate: 'Lifted, crystalline sweetness balancing tropical fruit, bright lime zest, and refined mineral smoke.',
      finish: 'Ethereal saline finish with dried chili flake and crisp herbal earth.'
    },
    tags: ['Wild Tobalá', 'Minerality', 'Tropical Fruit', 'Refined Smoke'],
    reviews: [
      { id: 'r9', author: 'Camila S.', date: 'Nov 16, 2026', nose: 24, palate: 32, finish: 23, balance: 15, text: 'Delicate, savory, and deeply expressive of Oaxacan terroir.', isUser: false }
    ]
  },
  {
    id: 'grosperrin-xo',
    name: 'Valle Tercinier XO Fine Champagne',
    category: 'Cognac',
    distillery: 'Maison Valle Tercinier',
    origin: 'Cognac, France',
    age: '25+ Years Blend',
    abv: 42.0,
    price: 195,
    cask: 'Aged Limousin Oak',
    criticScore: 94,
    criticSub: { nose: 24, palate: 32, finish: 24, balance: 14 },
    image: 'assets/cognac.jpg',
    tone: '',
    notes: {
      nose: 'Candied apricot, jasmine blossom, beeswax, nutmeg, and subtle rancio.',
      palate: 'Supple, rounded mid-palate with poached quince, roasted chestnut, golden raisin, and old library oak.',
      finish: 'Silken persistence leaving toasted vanilla bean and sweet walnut oil.'
    },
    tags: ['Rancio', 'Beeswax', 'Candied Apricot', 'Limousin Oak'],
    reviews: [
      { id: 'r10', author: 'Arthur B.', date: 'Oct 22, 2026', nose: 24, palate: 32, finish: 24, balance: 14, text: 'Far more honest and expressive than big-house XO bottlings at twice the price.', isUser: false }
    ]
  },
  {
    id: 'thomas-handy-rye',
    name: 'Thomas H. Handy Sazerac Rye',
    category: 'Rye',
    distillery: 'Buffalo Trace Distillery',
    origin: 'Frankfort, Kentucky',
    age: '6 Years',
    abv: 64.9,
    price: 125,
    cask: 'New Charred American Oak',
    criticScore: 94,
    criticSub: { nose: 23, palate: 34, finish: 23, balance: 14 },
    image: 'assets/bourbon.jpg',
    tone: 'tone-rye',
    notes: {
      nose: 'Fresh spearmint, orange marmalade, cracked black pepper, and toasted rye bread.',
      palate: 'Electric spice layered over dark toffee, clove-studded citrus, and lush milk chocolate.',
      finish: 'Long peppery crescent tapering into eucalyptus, baking spice, and caramel.'
    },
    tags: ['High Rye', 'Mint & Clove', 'Orange Zest', 'Uncut'],
    reviews: [
      { id: 'r11', author: 'Nolan W.', date: 'Nov 28, 2026', nose: 23, palate: 34, finish: 23, balance: 14, text: 'Loud, vibrant, and thrilling neat or in a reverent Sazerac.', isUser: false }
    ]
  },
  {
    id: 'monkey-47-gin',
    name: 'Monkey 47 Schwarzwald Dry Gin',
    category: 'Gin',
    distillery: 'Black Forest Distillers',
    origin: 'Loßburg, Germany',
    age: 'Rested in Earthenware',
    abv: 47.0,
    price: 54,
    cask: 'Earthenware Vessels (100 Days)',
    criticScore: 93,
    criticSub: { nose: 24, palate: 32, finish: 23, balance: 14 },
    image: 'assets/gin.jpg',
    tone: '',
    notes: {
      nose: 'Alpine pine needles, tart lingonberry, crushed juniper, Meyer lemon peel, and lavender.',
      palate: 'Astonishingly layered botanical weave — bright citrus oil, herbal sage, white pepper, and spruce tip.',
      finish: 'Crisp, aromatic, floral-resin persistence with dry woody elegance.'
    },
    tags: ['47 Botanicals', 'Lingonberry', 'Pine & Citrus', 'Complex'],
    reviews: [
      { id: 'r12', author: 'Sofia M.', date: 'Dec 08, 2026', nose: 24, palate: 32, finish: 22, balance: 14, text: 'Makes a dry martini sing with just a lemon twist.', isUser: false }
    ]
  },
  {
    id: 'elijah-craig-bp',
    name: 'Elijah Craig Barrel Proof (C926)',
    category: 'Bourbon',
    distillery: 'Heaven Hill Distillery',
    origin: 'Bardstown, Kentucky',
    age: '11 Years, 9 Months',
    abv: 63.4,
    price: 78,
    cask: 'New Charred American Oak (#3)',
    criticScore: 93,
    criticSub: { nose: 23, palate: 33, finish: 23, balance: 14 },
    image: 'assets/bourbon.jpg',
    tone: '',
    notes: {
      nose: 'Brown butter pecan, dark vanilla pod, baked apple crisp, and seasoned barrel stave.',
      palate: 'Rich chewy caramel, roasted peanut brittle, dark cocoa, and brisk cinnamon heat.',
      finish: 'Long oak-spiced crescendo with lingering burnt sugar and nutmeg.'
    },
    tags: ['Pecan', 'Burnt Sugar', 'Full-Bodied', 'Value Pick'],
    reviews: [
      { id: 'r13', author: 'Derek F.', date: 'Dec 01, 2026', nose: 23, palate: 33, finish: 22, balance: 14, text: 'Still the undisputed bang-for-the-buck champion of barrel-proof bourbon.', isUser: false }
    ]
  },
  {
    id: 'lagavulin-16',
    name: 'Lagavulin 16 Year Single Malt',
    category: 'Scotch',
    distillery: 'Lagavulin Distillery',
    origin: 'Islay, Scotland',
    age: '16 Years',
    abv: 43.0,
    price: 98,
    cask: 'Refill Bourbon & Sherry Casks',
    criticScore: 92,
    criticSub: { nose: 23, palate: 32, finish: 23, balance: 14 },
    image: 'assets/scotch.jpg',
    tone: '',
    notes: {
      nose: 'Bonfire peat smoke, lapsang souchong tea, sea kelp, and dark dried prune.',
      palate: 'Silky sweet malt enveloped in velvety campfire soot, dark figs, and savory brine.',
      finish: 'Deep, hypnotic smoke carrying salted dark chocolate and warm pepper.'
    },
    tags: ['Heavy Peat', 'Sea Salt', 'Dried Fig', 'Classic'],
    reviews: [
      { id: 'r14', author: 'Owen G.', date: 'Nov 11, 2026', nose: 24, palate: 32, finish: 23, balance: 13, text: 'The platonic ideal of a stormy-evening Islay pour.', isUser: false }
    ]
  },
  {
    id: 'g4-blanco',
    name: 'G4 Madera Blanco Tequila',
    category: 'Tequila',
    distillery: 'El Pandillo Distillery',
    origin: 'Jesús María, Jalisco',
    age: 'Unaged (Blanco)',
    abv: 45.0,
    price: 72,
    cask: 'Pinewood Fermentation Tanks',
    criticScore: 92,
    criticSub: { nose: 23, palate: 32, finish: 22, balance: 15 },
    image: 'assets/agave.jpg',
    tone: '',
    notes: {
      nose: 'Rainwater minerality, sweet roasted agave heart, crushed green peppercorn, and wet pine.',
      palate: 'Bright citrus vibrancy with rich cooked agave creaminess, eucalyptus, and subtle wood spice.',
      finish: 'Clean, sparkling mineral snap with lingering lime leaf and white pepper.'
    },
    tags: ['Wood Fermented', 'Highland Agave', 'Mineral', 'Crisp'],
    reviews: [
      { id: 'r15', author: 'Elena P.', date: 'Nov 03, 2026', nose: 23, palate: 32, finish: 22, balance: 14, text: 'Pure electric agave — completely changed how I judge blanco tequila.', isUser: false }
    ]
  },
  {
    id: 'nikka-coffey-malt',
    name: 'Nikka Yoichi Single Malt',
    category: 'Japanese Whisky',
    distillery: 'Yoichi Distillery',
    origin: 'Hokkaido, Japan',
    age: 'NAS',
    abv: 45.0,
    price: 92,
    cask: 'Bourbon, Sherry & New Oak',
    criticScore: 91,
    criticSub: { nose: 22, palate: 32, finish: 22, balance: 15 },
    image: 'assets/scotch.jpg',
    tone: 'tone-japanese',
    notes: {
      nose: 'Roasted orchard pear, salted butter, crisp heather smoke, and toasted barley.',
      palate: 'Robust direct-coal-fired malt body with caramelized apple, baking clove, and maritime peat.',
      finish: 'Balanced medium-long finish with cacao powder and gentle salty smoke.'
    },
    tags: ['Coal-Fired', 'Gentle Peat', 'Orchard Pear', 'Coastal'],
    reviews: [
      { id: 'r16', author: 'Taro K.', date: 'Oct 30, 2026', nose: 22, palate: 31, finish: 22, balance: 15, text: 'Rugged yet unmistakably Japanese in its precision.', isUser: false }
    ]
  },
  {
    id: 'michters-barrel-rye',
    name: 'Willett 4 Year Family Estate Rye',
    category: 'Rye',
    distillery: 'Willett Distillery',
    origin: 'Bardstown, Kentucky',
    age: '4 Years',
    abv: 54.6,
    price: 74,
    cask: 'Charred American White Oak',
    criticScore: 91,
    criticSub: { nose: 22, palate: 32, finish: 22, balance: 15 },
    image: 'assets/bourbon.jpg',
    tone: 'tone-rye',
    notes: {
      nose: 'Fresh dill frond, candied citrus peel, honeyed black tea, and warm cedar.',
      palate: 'Vibrant sweet-tart balance of rye spice, apricot preserve, green mint, and vanilla wafer.',
      finish: 'Sprightly baking spice fading into dark cocoa and clean herbal freshness.'
    },
    tags: ['Small Batch', 'Herbal Mint', 'Apricot', 'Cask Strength'],
    reviews: [
      { id: 'r17', author: 'Rachel J.', date: 'Nov 20, 2026', nose: 22, palate: 32, finish: 22, balance: 15, text: 'My go-to bottle for both sipping neat and elevated Old Fashioneds.', isUser: false }
    ]
  },
  {
    id: 'botanist-gin',
    name: 'Ki No Bi Kyoto Dry Gin',
    category: 'Gin',
    distillery: 'The Kyoto Distillery',
    origin: 'Kyoto, Japan',
    age: 'Unaged',
    abv: 45.7,
    price: 62,
    cask: 'Rice Spirit Base',
    criticScore: 91,
    criticSub: { nose: 23, palate: 31, finish: 22, balance: 15 },
    image: 'assets/gin.jpg',
    tone: '',
    notes: {
      nose: 'Fragrant yuzu zest, hinoki cypress, green shiso leaf, and soft juniper.',
      palate: 'Supple rice-spirit mouthfeel brightened by sansho pepper, gyokuro tea, and fresh ginger root.',
      finish: 'Luminous, serene citrus-pepper trail with immaculate dryness.'
    },
    tags: ['Yuzu', 'Hinoki Wood', 'Sansho Pepper', 'Rice Base'],
    reviews: [
      { id: 'r18', author: 'Mina C.', date: 'Dec 04, 2026', nose: 23, palate: 32, finish: 22, balance: 14, text: 'Astonishingly smooth texture and unmistakable Kyoto botanicals.', isUser: false }
    ]
  },
  {
    id: 'diplomatico-reserva',
    name: 'El Dorado 15 Year Special Reserve',
    category: 'Rum',
    distillery: 'Demerara Distillers',
    origin: 'Diamond, Guyana',
    age: '15 Years',
    abv: 43.0,
    price: 58,
    cask: 'Ex-Bourbon Oak Barrels',
    criticScore: 90,
    criticSub: { nose: 22, palate: 32, finish: 22, balance: 14 },
    image: 'assets/cognac.jpg',
    tone: 'tone-rum',
    notes: {
      nose: 'Burnt demerara sugar, stewed dark plum, almond marzipan, and warm nutmeg.',
      palate: 'Round, sumptuous mahogany palate of candied orange, leather, espresso, and toasted oak.',
      finish: 'Silky warming finish with dark toffee and dry woody spice.'
    },
    tags: ['Demerara', 'Marzipan', 'Dark Plum', 'Heritage Stills'],
    reviews: [
      { id: 'r19', author: 'Carlos V.', date: 'Oct 18, 2026', nose: 22, palate: 31, finish: 22, balance: 14, text: 'Plush and approachable with unmistakable wooden-still depth.', isUser: false }
    ]
  },
  {
    id: 'chopin-potato-vodka',
    name: 'Belvedere Single Estate Rye Lake',
    category: 'Vodka',
    distillery: 'Polmos Żyrardów',
    origin: 'Smogóry, Poland',
    age: 'Unaged',
    abv: 40.0,
    price: 44,
    cask: 'Dankowskie Diamond Rye',
    criticScore: 89,
    criticSub: { nose: 22, palate: 31, finish: 22, balance: 14 },
    image: 'assets/vodka.jpg',
    tone: '',
    notes: {
      nose: 'Subtle white pepper, sweet cream, freshly cut grass, and damp river stone.',
      palate: 'Noticeably creamy and structured with sweet rye bread, toasted almond, and mineral clarity.',
      finish: 'Crisp, clean, lightly peppered exit with zero harsh ethanol edge.'
    },
    tags: ['Single Estate', 'Creamy', 'Rye Grain', 'Mineral'],
    reviews: [
      { id: 'r20', author: 'Nadia B.', date: 'Nov 12, 2026', nose: 22, palate: 31, finish: 21, balance: 15, text: 'Proves vodka can have authentic terroir and texture when sipped chilled.', isUser: false }
    ]
  },
  {
    id: 'grey-goose-altius',
    name: 'Chopin Vintage Potato Reserve',
    category: 'Vodka',
    distillery: 'Chopin Distillery',
    origin: 'Podlasie, Poland',
    age: 'Unaged (18-Mo Rest)',
    abv: 40.0,
    price: 38,
    cask: 'Steel Rested',
    criticScore: 88,
    criticSub: { nose: 21, palate: 31, finish: 22, balance: 14 },
    image: 'assets/vodka.jpg',
    tone: '',
    notes: {
      nose: 'Soft vanilla cream, faint crisp apple, and clean chalky minerality.',
      palate: 'Plush, weighty potato texture delivering gentle sweet starch and subtle earthy warmth.',
      finish: 'Smooth, dry, briskly cooling finish built for bone-dry martinis.'
    },
    tags: ['Potato Spirit', 'Velvety', 'Crisp', 'Value Pick'],
    reviews: [
      { id: 'r21', author: 'Liam T.', date: 'Nov 09, 2026', nose: 21, palate: 30, finish: 22, balance: 14, text: 'Effortlessly smooth straight from the freezer. Terrific value.', isUser: false }
    ]
  }
];
