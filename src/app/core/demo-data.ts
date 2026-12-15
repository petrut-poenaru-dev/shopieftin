/**
 * CATALOG
 * -------
 * Generat din arhiva `produse_temu_partial.zip` (export parțial, 24.11.2026).
 * Proiectul nu are încă backend, așa că toate secțiunile citesc din acest
 * fișier prin `CatalogService`. Când apare un API, înlocuiește implementarea
 * din `catalog.service.ts`; componentele nu trebuie modificate.
 *
 * ATENȚIE – date completate manual, nu provin din arhivă:
 *  - prețurile și prețurile vechi (arhiva avea `price: null`);
 *  - stocul (necunoscut în arhivă);
 *  - fotografia și videoclipul pentru „Protecție magnetică pentru parbriz”
 *    au fost adăugate separat (arhiva nu avea imagini pentru el);
 *  - videoclipurile de prezentare (reclamele) pentru celelalte produse;
 *  - produsele p6–p9 (adăugate pe 07.12.2026, din capturi de ecran):
 *    prețuri orientative, stoc 25, descrieri scrise după titlu și poză;
 *  - produsul p10 (adăugat pe 15.12.2026, din capturi de ecran): preț real,
 *    stoc 25 orientativ, descriere scrisă după titlu și poze.
 * Evaluările și recenziile lipsesc din arhivă, așa că nu sunt afișate.
 */
import { Article, Category, Product } from './models';

const img = (file: string) => `assets/produse/${file}`;

export const IMAGES = {
  windshield: img('protectie-magnetica-parbriz.jpg'),
  charger: img('incarcator-auto-retractabil-120w.jpg'),
  cloths: img('rola-lavete-microfibra.jpg'),
  antiFog: img('spray-anti-aburire-auto.jpg'),
  ornament: img('decoratiune-auto-acrilica-clips.jpg'),
  freshBags: img('saculeti-prospetime-alimente-100-buc.jpg'),
  earrings: img('cercei-dama-cristale.jpg'),
  socks: img('sosete-groase-iarna.jpg'),
  watch: img('ceas-dama-cadran-verde-cristale.jpg'),
  oilBrush: img('perie-ulei-nutritiv.jpg'),
  oilBrush2: img('perie-ulei-nutritiv-2.jpg'),
  oilBrush3: img('perie-ulei-nutritiv-3.jpg'),
};

export const CATEGORIES: Category[] = [
  { id: 'c1', slug: 'protectie-auto', name: 'Protecție auto', icon: 'shield', image: IMAGES.windshield, blurb: 'Protecții pentru parbriz, în orice anotimp' },
  { id: 'c2', slug: 'incarcare-electronice', name: 'Încărcare & electronice', icon: 'bolt', image: IMAGES.charger, blurb: 'Încărcătoare și cabluri pentru mașină' },
  { id: 'c3', slug: 'curatare-intretinere', name: 'Curățare & întreținere', icon: 'drop', image: IMAGES.cloths, blurb: 'Lavete, spray-uri și soluții pentru geamuri' },
  { id: 'c4', slug: 'decoratiuni-auto', name: 'Decorațiuni auto', icon: 'sparkle', image: IMAGES.ornament, blurb: 'Accente pentru interiorul mașinii' },
  { id: 'c5', slug: 'casa-bucatarie', name: 'Casă & bucătărie', icon: 'leaf', image: IMAGES.freshBags, blurb: 'Lucruri practice pentru bucătărie și casă' },
  { id: 'c6', slug: 'moda-accesorii', name: 'Modă & accesorii', icon: 'star', image: IMAGES.watch, blurb: 'Bijuterii, ceasuri și haine pentru sezonul rece' },
];

/** The cards shown under "Categorii populare". */
export const POPULAR_CATEGORY_SLUGS = CATEGORIES.map(c => c.slug);

let seq = 0;
const v = (images: string[], price: number, stock: number, oldPrice?: number) => ({
  id: `v${++seq}`,
  sku: `SI-${String(seq).padStart(4, '0')}`,
  colorName: 'Standard',
  colorHex: '#9aa3ae',
  images,
  price,
  oldPrice,
  stock,
});

export const PRODUCTS: Product[] = [
  {
    id: 'p1', slug: 'protectie-magnetica-parbriz', name: 'Protecție magnetică pentru parbriz', categoryId: 'c1',
    shortDescription: 'Pânză Oxford îngroșată, cu prindere magnetică, pentru toate anotimpurile.',
    description: 'Protecție magnetică pentru parbriz, din pânză Oxford îngroșată, pentru toate anotimpurile. Ferește parbrizul de brumă, gheață și zăpadă iarna și de soare vara, iar magneții o țin pe poziție fără să zgârie caroseria.',
    specs: [
      { label: 'Material', value: 'Pânză Oxford îngroșată' },
      { label: 'Prindere', value: 'Magnetică' },
      { label: 'Sezon', value: 'Toate anotimpurile' },
      { label: 'Culoare', value: 'Negru' },
    ],
    video: img('protectie-magnetica-parbriz.mp4'),
    tags: ['featured'], sold: 0, createdAt: '2026-11-24',
    variants: [{ ...v([IMAGES.windshield], 69, 25, 89), colorName: 'Negru', colorHex: '#1d1d1d' }],
  },
  {
    id: 'p2', slug: 'incarcator-auto-retractabil-120w', name: 'Încărcător auto retractabil 120W', categoryId: 'c2',
    shortDescription: 'Cabluri USB Type-C retractabile și putere declarată de 120 W.',
    description: 'Încărcător auto retractabil, cu cabluri USB Type-C și putere declarată de 120 W. Cablurile se trag doar cât ai nevoie și se retrag la loc, așa că nu mai rămân încurcate prin consolă.',
    specs: [
      { label: 'Putere declarată', value: '120 W' },
      { label: 'Cabluri', value: 'USB Type-C, retractabile' },
      { label: 'Alimentare', value: 'Priza auto (bricheta)' },
    ],
    video: img('incarcator-auto-retractabil-120w.mp4'),
    tags: ['featured'], sold: 0, createdAt: '2026-11-24',
    variants: [v([IMAGES.charger], 89, 25, 119)],
  },
  {
    id: 'p3', slug: 'rola-lavete-microfibra', name: 'Rolă lavete din microfibră, reutilizabile', categoryId: 'c3',
    shortDescription: 'Rolă extra-large de lavete din fibră ultrafină, ușor de desprins.',
    description: 'Rolă extra-large de lavete din fibră ultrafină, reutilizabile și ușor de desprins manual. Potrivite pentru bord, geamuri, oglinzi și caroserie; se spală și se refolosesc.',
    specs: [
      { label: 'Material', value: 'Microfibră (fibră ultrafină)' },
      { label: 'Format', value: 'Rolă extra-large, lavete detașabile manual' },
      { label: 'Reutilizabile', value: 'Da' },
    ],
    video: img('rola-lavete-microfibra.mp4'),
    tags: ['featured'], sold: 0, createdAt: '2026-11-24',
    variants: [v([IMAGES.cloths], 49, 25)],
  },
  {
    id: 'p4', slug: 'spray-anti-aburire-auto', name: 'Spray anti-aburire auto', categoryId: 'c3',
    shortDescription: 'Pentru sticlă, parbriz și oglinzi auto.',
    description: 'Spray anti-aburire pentru sticlă, parbriz și oglinzi auto. Se pulverizează pe suprafața curată și se șterge cu o lavetă uscată, pentru vizibilitate bună în zilele reci și umede.',
    specs: [
      { label: 'Utilizare', value: 'Sticlă, parbriz, oglinzi auto' },
      { label: 'Capacitate', value: '100 ml' },
    ],
    video: img('spray-anti-aburire-auto.mp4'),
    tags: [], sold: 0, createdAt: '2026-11-24',
    variants: [v([IMAGES.antiFog], 29, 25, 39)],
  },
  {
    id: 'p5', slug: 'decoratiune-auto-acrilica-clips', name: 'Decorațiune auto acrilică cu clips', categoryId: 'c4',
    shortDescription: 'Ornament acrilic plat 2D pentru grila de ventilație, fără parfum.',
    description: 'Ornament acrilic plat 2D pentru grila de ventilație, fără parfum, 1 bucată. Se prinde cu clips direct pe lamela gurii de aerisire, fără adezivi.',
    specs: [
      { label: 'Material', value: 'Acrilic, plat (2D)' },
      { label: 'Montaj', value: 'Clips pentru grila de ventilație' },
      { label: 'Parfum', value: 'Fără' },
      { label: 'Conținut', value: '1 bucată' },
    ],
    video: img('decoratiune-auto-acrilica-clips.mp4'),
    tags: ['new'], sold: 0, createdAt: '2026-11-24',
    variants: [v([IMAGES.ornament], 19, 25)],
  },
  {
    id: 'p6', slug: 'saculeti-prospetime-alimente-100-buc', name: 'Set 100 săculeți de prospețime pentru alimente', categoryId: 'c5',
    shortDescription: 'Capace elastice din folie, pentru boluri, farfurii și caserole.',
    description: 'Set de 100 de săculeți de prospețime cu margine elastică, care se întind peste boluri, farfurii și caserole ca un capac. Păstrează alimentele și preparatele proaspete în frigider, fără să mai tai folie alimentară de fiecare dată.',
    specs: [
      { label: 'Conținut', value: '100 bucăți' },
      { label: 'Material', value: 'Folie transparentă, cu margine elastică' },
      { label: 'Utilizare', value: 'Boluri, farfurii, caserole, fructe tăiate' },
    ],
    video: img('saculeti-prospetime-alimente-100-buc.mp4'),
    tags: ['new'], sold: 0, createdAt: '2026-12-07',
    variants: [v([IMAGES.freshBags], 49, 25, 100)],
  },
  {
    id: 'p7', slug: 'cercei-dama-cristale', name: 'Cercei de damă cu pietre de cristal', categoryId: 'c6',
    shortDescription: 'Pereche de cercei alungiți, cu șir de pietre de cristal.',
    description: 'Pereche de cercei de damă cu un șir de pietre de cristal care urcă de-a lungul urechii. Discreți, dar strălucitori, se potrivesc atât la o ținută de zi, cât și la o seară în oraș; o idee bună de cadou.',
    specs: [
      { label: 'Conținut', value: '1 pereche (2 cercei)' },
      { label: 'Pietre', value: 'Cristal' },
      { label: 'Culoare', value: 'Argintiu' },
    ],
    video: img('cercei-dama-cristale.mp4'),
    tags: ['new'], sold: 0, createdAt: '2026-12-07',
    variants: [{ ...v([IMAGES.earrings], 49, 25, 99), colorName: 'Argintiu', colorHex: '#c0c4c8' }],
  },
  {
    id: 'p8', slug: 'sosete-groase-iarna', name: 'Șosete groase pentru sezonul rece', categoryId: 'c6',
    shortDescription: 'Pereche de șosete groase și călduroase, pentru iarnă.',
    description: 'Pereche de șosete groase, tricotate, cu model în relief, care țin de cald în zilele reci. Comode prin casă, în papuci sau în ghete, pentru serile lungi de iarnă.',
    specs: [
      { label: 'Conținut', value: '1 pereche' },
      { label: 'Sezon', value: 'Toamnă – iarnă' },
      { label: 'Culoare', value: 'Crem' },
    ],
    video: img('sosete-groase-iarna.mp4'),
    tags: ['new'], sold: 0, createdAt: '2026-12-07',
    variants: [{ ...v([IMAGES.socks], 39, 25, 78), colorName: 'Crem', colorHex: '#efe6d6' }],
  },
  {
    id: 'p9', slug: 'ceas-dama-cadran-verde-cristale', name: 'Ceas de damă cu cadran verde și pietricele de cristal', categoryId: 'c6',
    shortDescription: 'Cadran verde în formă de trifoi, cu ramă de pietricele de cristal.',
    description: 'Ceas de damă cu cadran verde în formă de trifoi, încadrat de pietricele de cristal, pe o brățară aurie cu zale decorative asortate. Un accesoriu elegant, care atrage privirea și se potrivește perfect ca un cadou.',
    specs: [
      { label: 'Cadran', value: 'Verde, în formă de trifoi' },
      { label: 'Ramă', value: 'Pietricele de cristal' },
      { label: 'Brățară', value: 'Metalică, aurie' },
    ],
    video: img('ceas-dama-cadran-verde-cristale.mp4'),
    tags: ['new', 'featured'], sold: 0, createdAt: '2026-12-07',
    variants: [{ ...v([IMAGES.watch], 79, 25, 119), colorName: 'Auriu', colorHex: '#c9a45c' }],
  },
  {
    id: 'p10', slug: 'perie-ulei-nutritiv', name: 'Perie cu ulei nutritiv', categoryId: 'c6',
    shortDescription: 'Perie de păr transparentă, cu rezervor pentru ulei și vârfuri metalice rotunjite.',
    description: 'Perie de păr cu rezervor încorporat pentru ulei nutritiv. Scoți dopul, umpli rezervorul cu uleiul sau masca ta hidratantă și ești gata. Uleiul ajunge la cele 6 vârfuri metalice rotunjite și se aplică direct în timp ce te piepteni, fără să-ți mai ungi mâinile. Corpul transparent îți arată dintr-o privire cât ulei a mai rămas.',
    specs: [
      { label: 'Rezervor', value: 'Transparent, reîncărcabil, cu dop' },
      { label: 'Vârfuri', value: '6, metalice, rotunjite' },
      { label: 'Utilizare', value: 'Aplicarea uleiului pe păr și scalp' },
      { label: 'Culoare', value: 'Transparent' },
    ],
    video: img('perie-ulei-nutritiv.mp4'),
    tags: ['new', 'featured'], sold: 0, createdAt: '2026-12-15',
    variants: [{ ...v([IMAGES.oilBrush, IMAGES.oilBrush2, IMAGES.oilBrush3], 29, 25), colorName: 'Transparent', colorHex: '#e8ecef' }],
  },
];

export const ARTICLES: Article[] = [
  {
    slug: 'cum-scapi-de-geamurile-aburite', title: 'Cum scapi de geamurile aburite iarna',
    excerpt: 'De ce se aburesc geamurile și trei obiceiuri care te ajută să vezi bine de la primul kilometru.',
    image: IMAGES.antiFog, date: '2026-11-20', category: 'Sfaturi',
    body: [
      'Geamurile se aburesc când aerul cald și umed din habitaclu întâlnește sticla rece. Cu cât e mai multă umezeală în mașină, cu atât mai repede apare aburul.',
      'Pornește climatizarea pe parbriz și folosește aerul condiționat chiar și iarna: acesta usucă aerul. Evită recircularea aerului în primele minute.',
      'Un geam curat se aburește mai greu. Curăță interiorul parbrizului cu o lavetă din microfibră și aplică un strat subțire de soluție anti-aburire.',
    ],
  },
  {
    slug: 'protejeaza-parbrizul-de-inghet', title: 'Dimineți fără răzuit: protejează parbrizul de îngheț',
    excerpt: 'Cum economisești zece minute în fiecare dimineață de iarnă.',
    image: IMAGES.windshield, date: '2026-11-12', category: 'Ghiduri',
    body: [
      'O protecție pentru parbriz montată seara oprește bruma și zăpada să se lipească de sticlă. Dimineața o scoți, o scuturi și pornești.',
      'Variantele cu magneți se pun în câteva secunde. Asigură-te că parbrizul și caroseria sunt uscate și fără nisip, ca să nu zgârii vopseaua.',
      'Vara, aceeași protecție ține habitaclul mai răcoros și ferește bordul de soare.',
    ],
  },
  {
    slug: 'interior-curat-in-10-minute', title: 'Interior curat în 10 minute',
    excerpt: 'O rutină simplă pentru bord, geamuri și consolă, fără produse complicate.',
    image: IMAGES.cloths, date: '2026-11-03', category: 'Întreținere',
    body: [
      'Începe de sus în jos: plafonul și parasolarele, apoi bordul, consola și la final covorașele.',
      'Folosește lavete din microfibră separate pentru geamuri și pentru plastic, ca să nu muți praful și grăsimea de pe o suprafață pe alta.',
      'Încheie cu geamurile, pe interior, cu mișcări pe orizontală, iar pe exterior pe verticală. Așa vezi imediat pe ce parte a rămas o urmă.',
    ],
  },
];
