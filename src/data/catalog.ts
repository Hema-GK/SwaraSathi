export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  size: string;
  unit: 'ml' | 'L' | 'g' | 'kg' | 'pcs';
  /** Normalized quantity in base unit (L, kg, or pcs) for per-unit comparison */
  baseQty: number;
  baseUnitLabel: 'litre' | 'kg' | 'piece';
  price: number;
  deliveryEta: '10 min' | 'Tomorrow';
}

export const CATALOG_CATEGORIES = [
  'All',
  'Dairy & Eggs',
  'Rice & Atta',
  'Dal & Pulses',
  'Oil, Ghee & Spices',
  'Tea, Coffee & Snacks',
  'Fruits & Veg',
  'Household & Care',
] as const;

export type CatalogCategory = (typeof CATALOG_CATEGORIES)[number];

export const CATALOG: Product[] = [
  // Dairy & Eggs
  {
    id: 'nandini-milk-500',
    name: 'Toned Milk',
    brand: 'Nandini',
    category: 'Dairy & Eggs',
    size: '500 ml',
    unit: 'ml',
    baseQty: 0.5,
    baseUnitLabel: 'litre',
    price: 24,
    deliveryEta: '10 min',
  },
  {
    id: 'amul-gold-1l',
    name: 'Gold Full Cream Milk',
    brand: 'Amul',
    category: 'Dairy & Eggs',
    size: '1 L',
    unit: 'L',
    baseQty: 1,
    baseUnitLabel: 'litre',
    price: 68,
    deliveryEta: '10 min',
  },
  {
    id: 'heritage-milk-1l',
    name: 'Fresh Toned Milk',
    brand: 'Heritage',
    category: 'Dairy & Eggs',
    size: '1 L',
    unit: 'L',
    baseQty: 1,
    baseUnitLabel: 'litre',
    price: 56,
    deliveryEta: 'Tomorrow',
  },
  {
    id: 'mother-dairy-500',
    name: 'Cow Milk',
    brand: 'Mother Dairy',
    category: 'Dairy & Eggs',
    size: '500 ml',
    unit: 'ml',
    baseQty: 0.5,
    baseUnitLabel: 'litre',
    price: 29,
    deliveryEta: '10 min',
  },
  {
    id: 'amul-butter-100g',
    name: 'Pasteurised Butter',
    brand: 'Amul',
    category: 'Dairy & Eggs',
    size: '100 g',
    unit: 'g',
    baseQty: 0.1,
    baseUnitLabel: 'kg',
    price: 60,
    deliveryEta: '10 min',
  },
  {
    id: 'mother-dairy-curd-400g',
    name: 'Classic Dahi Curd',
    brand: 'Mother Dairy',
    category: 'Dairy & Eggs',
    size: '400 g',
    unit: 'g',
    baseQty: 0.4,
    baseUnitLabel: 'kg',
    price: 42,
    deliveryEta: '10 min',
  },
  {
    id: 'amul-paneer-200g',
    name: 'Malai Fresh Paneer',
    brand: 'Amul',
    category: 'Dairy & Eggs',
    size: '200 g',
    unit: 'g',
    baseQty: 0.2,
    baseUnitLabel: 'kg',
    price: 92,
    deliveryEta: '10 min',
  },
  {
    id: 'eggoz-eggs-6',
    name: 'Farm Fresh Eggs',
    brand: 'Eggoz',
    category: 'Dairy & Eggs',
    size: '6 pcs',
    unit: 'pcs',
    baseQty: 6,
    baseUnitLabel: 'piece',
    price: 66,
    deliveryEta: '10 min',
  },
  {
    id: 'eggoz-eggs-12',
    name: 'Farm Fresh Eggs (Tray)',
    brand: 'Eggoz',
    category: 'Dairy & Eggs',
    size: '12 pcs',
    unit: 'pcs',
    baseQty: 12,
    baseUnitLabel: 'piece',
    price: 122,
    deliveryEta: '10 min',
  },

  // Rice & Atta
  {
    id: 'daawat-rice-5kg',
    name: 'Rozana Basmati Rice',
    brand: 'Daawat',
    category: 'Rice & Atta',
    size: '5 kg',
    unit: 'kg',
    baseQty: 5,
    baseUnitLabel: 'kg',
    price: 395,
    deliveryEta: 'Tomorrow',
  },
  {
    id: 'india-gate-rice-1kg',
    name: 'Classic Basmati Rice',
    brand: 'India Gate',
    category: 'Rice & Atta',
    size: '1 kg',
    unit: 'kg',
    baseQty: 1,
    baseUnitLabel: 'kg',
    price: 115,
    deliveryEta: '10 min',
  },
  {
    id: 'sona-masoori-rice-5kg',
    name: 'Sona Masoori Steam Rice',
    brand: '24 Mantra',
    category: 'Rice & Atta',
    size: '5 kg',
    unit: 'kg',
    baseQty: 5,
    baseUnitLabel: 'kg',
    price: 345,
    deliveryEta: 'Tomorrow',
  },
  {
    id: 'aashirvaad-atta-5kg',
    name: 'Whole Wheat Atta',
    brand: 'Aashirvaad',
    category: 'Rice & Atta',
    size: '5 kg',
    unit: 'kg',
    baseQty: 5,
    baseUnitLabel: 'kg',
    price: 265,
    deliveryEta: 'Tomorrow',
  },
  {
    id: 'fortune-atta-1kg',
    name: 'Chakki Fresh Atta',
    brand: 'Fortune',
    category: 'Rice & Atta',
    size: '1 kg',
    unit: 'kg',
    baseQty: 1,
    baseUnitLabel: 'kg',
    price: 58,
    deliveryEta: '10 min',
  },
  {
    id: 'rajdhani-besan-500g',
    name: 'Fine Chana Besan',
    brand: 'Rajdhani',
    category: 'Rice & Atta',
    size: '500 g',
    unit: 'g',
    baseQty: 0.5,
    baseUnitLabel: 'kg',
    price: 62,
    deliveryEta: '10 min',
  },
  {
    id: 'tata-poha-500g',
    name: 'Thick Flattened Poha',
    brand: 'Tata Sampann',
    category: 'Rice & Atta',
    size: '500 g',
    unit: 'g',
    baseQty: 0.5,
    baseUnitLabel: 'kg',
    price: 49,
    deliveryEta: '10 min',
  },

  // Dal & Pulses
  {
    id: 'tata-toor-dal-1kg',
    name: 'Unpolished Toor Dal',
    brand: 'Tata Sampann',
    category: 'Dal & Pulses',
    size: '1 kg',
    unit: 'kg',
    baseQty: 1,
    baseUnitLabel: 'kg',
    price: 175,
    deliveryEta: '10 min',
  },
  {
    id: 'organic-moong-dal-500g',
    name: 'Yellow Moong Dal',
    brand: 'Organic Tattva',
    category: 'Dal & Pulses',
    size: '500 g',
    unit: 'g',
    baseQty: 0.5,
    baseUnitLabel: 'kg',
    price: 98,
    deliveryEta: 'Tomorrow',
  },
  {
    id: 'tata-chana-dal-1kg',
    name: 'Unpolished Chana Dal',
    brand: 'Tata Sampann',
    category: 'Dal & Pulses',
    size: '1 kg',
    unit: 'kg',
    baseQty: 1,
    baseUnitLabel: 'kg',
    price: 118,
    deliveryEta: '10 min',
  },
  {
    id: 'tata-masoor-dal-500g',
    name: 'Red Masoor Dal',
    brand: 'Tata Sampann',
    category: 'Dal & Pulses',
    size: '500 g',
    unit: 'g',
    baseQty: 0.5,
    baseUnitLabel: 'kg',
    price: 74,
    deliveryEta: 'Tomorrow',
  },
  {
    id: 'rajma-chitra-500g',
    name: 'Chitra Rajma Beans',
    brand: 'Vedaka',
    category: 'Dal & Pulses',
    size: '500 g',
    unit: 'g',
    baseQty: 0.5,
    baseUnitLabel: 'kg',
    price: 89,
    deliveryEta: 'Tomorrow',
  },

  // Oil, Ghee & Spices
  {
    id: 'fortune-sunflower-oil-1l',
    name: 'Sunlite Sunflower Oil',
    brand: 'Fortune',
    category: 'Oil, Ghee & Spices',
    size: '1 L',
    unit: 'L',
    baseQty: 1,
    baseUnitLabel: 'litre',
    price: 148,
    deliveryEta: 'Tomorrow',
  },
  {
    id: 'dhara-mustard-oil-1l',
    name: 'Kachi Ghani Mustard Oil',
    brand: 'Dhara',
    category: 'Oil, Ghee & Spices',
    size: '1 L',
    unit: 'L',
    baseQty: 1,
    baseUnitLabel: 'litre',
    price: 172,
    deliveryEta: 'Tomorrow',
  },
  {
    id: 'amul-cow-ghee-500ml',
    name: 'Pure Cow Ghee',
    brand: 'Amul',
    category: 'Oil, Ghee & Spices',
    size: '500 ml',
    unit: 'ml',
    baseQty: 0.5,
    baseUnitLabel: 'litre',
    price: 335,
    deliveryEta: '10 min',
  },
  {
    id: 'tata-salt-1kg',
    name: 'Iodised Vacuum Salt',
    brand: 'Tata Salt',
    category: 'Oil, Ghee & Spices',
    size: '1 kg',
    unit: 'kg',
    baseQty: 1,
    baseUnitLabel: 'kg',
    price: 28,
    deliveryEta: '10 min',
  },
  {
    id: 'madhur-sugar-1kg',
    name: 'Pure Hygienic Sugar',
    brand: 'Madhur',
    category: 'Oil, Ghee & Spices',
    size: '1 kg',
    unit: 'kg',
    baseQty: 1,
    baseUnitLabel: 'kg',
    price: 54,
    deliveryEta: '10 min',
  },
  {
    id: 'everest-turmeric-200g',
    name: 'Haldi Turmeric Powder',
    brand: 'Everest',
    category: 'Oil, Ghee & Spices',
    size: '200 g',
    unit: 'g',
    baseQty: 0.2,
    baseUnitLabel: 'kg',
    price: 78,
    deliveryEta: '10 min',
  },
  {
    id: 'mdh-mirch-200g',
    name: 'Deggi Mirch Chilli Powder',
    brand: 'MDH',
    category: 'Oil, Ghee & Spices',
    size: '200 g',
    unit: 'g',
    baseQty: 0.2,
    baseUnitLabel: 'kg',
    price: 112,
    deliveryEta: 'Tomorrow',
  },

  // Tea, Coffee & Snacks
  {
    id: 'tata-tea-gold-500g',
    name: 'Gold Leaf Tea',
    brand: 'Tata Tea',
    category: 'Tea, Coffee & Snacks',
    size: '500 g',
    unit: 'g',
    baseQty: 0.5,
    baseUnitLabel: 'kg',
    price: 285,
    deliveryEta: '10 min',
  },
  {
    id: 'red-label-tea-250g',
    name: 'Red Label Tea',
    brand: 'Brooke Bond',
    category: 'Tea, Coffee & Snacks',
    size: '250 g',
    unit: 'g',
    baseQty: 0.25,
    baseUnitLabel: 'kg',
    price: 145,
    deliveryEta: 'Tomorrow',
  },
  {
    id: 'bru-coffee-100g',
    name: 'Instant Coffee Jar',
    brand: 'Bru',
    category: 'Tea, Coffee & Snacks',
    size: '100 g',
    unit: 'g',
    baseQty: 0.1,
    baseUnitLabel: 'kg',
    price: 195,
    deliveryEta: '10 min',
  },
  {
    id: 'harvest-bread-400g',
    name: 'Brown Bread',
    brand: 'Harvest Gold',
    category: 'Tea, Coffee & Snacks',
    size: '400 g',
    unit: 'g',
    baseQty: 0.4,
    baseUnitLabel: 'kg',
    price: 50,
    deliveryEta: '10 min',
  },
  {
    id: 'britannia-marie-250g',
    name: 'Marie Gold Biscuits',
    brand: 'Britannia',
    category: 'Tea, Coffee & Snacks',
    size: '250 g',
    unit: 'g',
    baseQty: 0.25,
    baseUnitLabel: 'kg',
    price: 40,
    deliveryEta: '10 min',
  },
  {
    id: 'parle-g-250g',
    name: 'Original Glucose Biscuits',
    brand: 'Parle-G',
    category: 'Tea, Coffee & Snacks',
    size: '250 g',
    unit: 'g',
    baseQty: 0.25,
    baseUnitLabel: 'kg',
    price: 28,
    deliveryEta: '10 min',
  },
  {
    id: 'quaker-oats-1kg',
    name: 'Rolled Breakfast Oats',
    brand: 'Quaker',
    category: 'Tea, Coffee & Snacks',
    size: '1 kg',
    unit: 'kg',
    baseQty: 1,
    baseUnitLabel: 'kg',
    price: 185,
    deliveryEta: 'Tomorrow',
  },

  // Fruits & Veg
  {
    id: 'fresh-onion-1kg',
    name: 'Red Onions',
    brand: 'Farm Fresh',
    category: 'Fruits & Veg',
    size: '1 kg',
    unit: 'kg',
    baseQty: 1,
    baseUnitLabel: 'kg',
    price: 44,
    deliveryEta: '10 min',
  },
  {
    id: 'fresh-potato-1kg',
    name: 'Jyoti Potatoes',
    brand: 'Farm Fresh',
    category: 'Fruits & Veg',
    size: '1 kg',
    unit: 'kg',
    baseQty: 1,
    baseUnitLabel: 'kg',
    price: 38,
    deliveryEta: '10 min',
  },
  {
    id: 'fresh-tomato-1kg',
    name: 'Desi Tomatoes',
    brand: 'Farm Fresh',
    category: 'Fruits & Veg',
    size: '1 kg',
    unit: 'kg',
    baseQty: 1,
    baseUnitLabel: 'kg',
    price: 48,
    deliveryEta: '10 min',
  },
  {
    id: 'yelakki-banana-6pcs',
    name: 'Yelakki Bananas',
    brand: 'Farm Fresh',
    category: 'Fruits & Veg',
    size: '6 pcs',
    unit: 'pcs',
    baseQty: 6,
    baseUnitLabel: 'piece',
    price: 45,
    deliveryEta: '10 min',
  },

  // Household & Care
  {
    id: 'dettol-soap-3pack',
    name: 'Original Bathing Soap (Pack of 3)',
    brand: 'Dettol',
    category: 'Household & Care',
    size: '225 g',
    unit: 'g',
    baseQty: 0.225,
    baseUnitLabel: 'kg',
    price: 115,
    deliveryEta: 'Tomorrow',
  },
  {
    id: 'colgate-strong-200g',
    name: 'Strong Teeth Toothpaste',
    brand: 'Colgate',
    category: 'Household & Care',
    size: '200 g',
    unit: 'g',
    baseQty: 0.2,
    baseUnitLabel: 'kg',
    price: 118,
    deliveryEta: '10 min',
  },
  {
    id: 'surf-excel-1kg',
    name: 'Easy Wash Detergent Powder',
    brand: 'Surf Excel',
    category: 'Household & Care',
    size: '1 kg',
    unit: 'kg',
    baseQty: 1,
    baseUnitLabel: 'kg',
    price: 142,
    deliveryEta: 'Tomorrow',
  },
  {
    id: 'vim-gel-500ml',
    name: 'Lemon Dishwash Gel',
    brand: 'Vim',
    category: 'Household & Care',
    size: '500 ml',
    unit: 'ml',
    baseQty: 0.5,
    baseUnitLabel: 'litre',
    price: 109,
    deliveryEta: '10 min',
  },
];

const QUERY_SYNONYMS: Record<string, string> = {
  // Milk
  doodh: 'milk',
  dudh: 'milk',
  haalu: 'milk',
  halu: 'milk',
  paal: 'milk',
  paalu: 'milk',
  ಹಾಲು: 'milk',
  दूध: 'milk',
  பால்: 'milk',
  పాలు: 'milk',
  দুধ: 'milk',
  // Rice
  chawal: 'rice',
  akki: 'rice',
  arisi: 'rice',
  biyyam: 'rice',
  chaal: 'rice',
  tandul: 'rice',
  ಅಕ್ಕಿ: 'rice',
  चावल: 'rice',
  அரிசி: 'rice',
  బియ్యం: 'rice',
  // Atta / Flour
  gehu: 'atta',
  aata: 'atta',
  hittu: 'atta',
  godhi: 'atta',
  godhumai: 'atta',
  ಹಿಟ್ಟು: 'atta',
  ಗೋಧಿ: 'atta',
  आटा: 'atta',
  // Besan / Poha
  besan: 'besan',
  poha: 'poha',
  avalakki: 'poha',
  ಅವಲಕ್ಕಿ: 'poha',
  // Dal / Pulses
  daal: 'dal',
  bele: 'dal',
  paruppu: 'dal',
  pappu: 'dal',
  ಬೇಳೆ: 'dal',
  ತೊಗರಿಬೇಳೆ: 'dal',
  ದಾಲ್: 'dal',
  दाल: 'dal',
  rajma: 'rajma',
  ರಾಜ್ಮಾ: 'rajma',
  // Sugar & Salt
  cheeni: 'sugar',
  shakkar: 'sugar',
  sakkare: 'sugar',
  sakkarai: 'sugar',
  ಸಕ್ಕರೆ: 'sugar',
  चीनी: 'sugar',
  namak: 'salt',
  uppu: 'salt',
  ಉಪ್ಪು: 'salt',
  नमक: 'salt',
  // Tea & Coffee
  chai: 'tea',
  chaha: 'tea',
  ಚಹಾ: 'tea',
  ಟೀ: 'tea',
  चाय: 'tea',
  kapi: 'coffee',
  kaapi: 'coffee',
  ಕಾಫಿ: 'coffee',
  कॉफी: 'coffee',
  // Eggs
  egg: 'eggs',
  ande: 'eggs',
  anda: 'eggs',
  motte: 'eggs',
  mottai: 'eggs',
  muttai: 'eggs',
  gudlu: 'eggs',
  ಮೊಟ್ಟೆ: 'eggs',
  ಅಂಡೆ: 'eggs',
  अंडे: 'eggs',
  முட்டை: 'eggs',
  గుడ్లు: 'eggs',
  ডিম: 'eggs',
  // Dairy
  makkhan: 'butter',
  benne: 'butter',
  ಬೆಣ್ಣೆ: 'butter',
  मक्खन: 'butter',
  dahi: 'curd',
  mosaru: 'curd',
  mosru: 'curd',
  thayir: 'curd',
  perugu: 'curd',
  ಮೊಸರು: 'curd',
  दही: 'curd',
  paneer: 'paneer',
  ಪನೀರ್: 'paneer',
  पनीर: 'paneer',
  tuppa: 'ghee',
  thuppa: 'ghee',
  ತುಪ್ಪ: 'ghee',
  घी: 'ghee',
  // Oil & Spices
  tel: 'oil',
  enne: 'oil',
  ennai: 'oil',
  ಎಣ್ಣೆ: 'oil',
  तेल: 'oil',
  haldi: 'turmeric',
  arisina: 'turmeric',
  ಅರಿಶಿನ: 'turmeric',
  हल्दी: 'turmeric',
  mirch: 'chilli',
  ಮೆಣಸಿನಕಾಯಿ: 'chilli',
  ಖಾರ: 'chilli',
  मिर्च: 'chilli',
  // Bakery & Snacks
  biscuit: 'biscuits',
  bisket: 'biscuits',
  biskit: 'biscuits',
  biskut: 'biscuits',
  ಬಿಸ್ಕೆಟ್: 'biscuits',
  ಬಿಸ್ಕತ್ತು: 'biscuits',
  ಬಿಸ್ಕಟ್: 'biscuits',
  बिस्कुट: 'biscuits',
  बिस्किट: 'biscuits',
  ಬ್ರೆಡ್: 'bread',
  ब्रेड: 'bread',
  ಓಟ್ಸ್: 'oats',
  // Vegetables & Fruits
  pyaaz: 'onion',
  kanda: 'onion',
  eerulli: 'onion',
  irulli: 'onion',
  ಈರುಳ್ಳಿ: 'onion',
  प्याज: 'onion',
  aloo: 'potato',
  batata: 'potato',
  aalugadde: 'potato',
  alugadde: 'potato',
  ಆಲೂಗಡ್ಡೆ: 'potato',
  आलू: 'potato',
  tamatar: 'tomato',
  ಟೊಮೇಟೊ: 'tomato',
  टमाटर: 'tomato',
  kela: 'banana',
  balehannu: 'banana',
  ಬಾಳೆಹಣ್ಣು: 'banana',
  केला: 'banana',
  // Household
  sabun: 'soap',
  saabu: 'soap',
  sabu: 'soap',
  ಸಾಬೂನು: 'soap',
  साबुन: 'soap',
  paste: 'toothpaste',
  ಪೇಸ್ಟ್: 'toothpaste',
  surf: 'detergent',
  ಸರ್ಫ್: 'detergent',
  dishwash: 'dishwash',
};

const SEARCH_STOPWORDS = new Set([
  'a',
  'an',
  'the',
  'is',
  'are',
  'there',
  'do',
  'you',
  'have',
  'any',
  'some',
  'please',
  'find',
  'search',
  'show',
  'give',
  'me',
  'buy',
  'want',
  'need',
  'check',
  'available',
  'for',
  'of',
  'with',
  'in',
  'on',
  'to',
  'item',
  'items',
  'product',
  'products',
  // Kanglish / Kannada / Hindi conversational words
  'odi',
  'nodu',
  'nodi',
  'ediya',
  'idiya',
  'ideya',
  'ide',
  'beku',
  'kodi',
  'haaku',
  'madu',
  'maadu',
  'togo',
  'togoli',
  'sigutta',
  'sigutte',
  'hai',
  'kya',
  'chahiye',
  'dikhao',
  'batao',
  'ಇದೆಯಾ',
  'ನೋಡು',
  'ನೋಡಿ',
  'ಬೇಕು',
  'ಕೊಡಿ',
  'ಕೊಡು',
  'ಹಾಕು',
  'ಇದೆ',
  'ಸಿಗುತ್ತಾ',
  'ಸಿಗುತ್ತೆ',
  'ಮಾಡು',
  'ಮಾಡಿ',
  'है',
  'क्या',
  'चाहिए',
  'दिखाओ',
]);

function singularizeWord(w: string): string {
  if (w.length > 4 && w.endsWith('oes')) return w.slice(0, -2); // tomatoes -> tomato
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

function normalizeQueryToken(raw: string): string {
  const lower = raw.toLowerCase();
  if (QUERY_SYNONYMS[lower]) return QUERY_SYNONYMS[lower];
  // Strip common Kannada plural/case suffixes (ಗಳು, ಗಳನ್ನು, ಗೆ, ದಲ್ಲಿ)
  const knStripped = lower.replace(/(ಗಳನ್ನು|ಗಳು|ಗೆ|ದಲ್ಲಿ|ನ)$/, '');
  if (knStripped !== lower && QUERY_SYNONYMS[knStripped]) {
    return QUERY_SYNONYMS[knStripped];
  }
  const singular = singularizeWord(lower);
  if (QUERY_SYNONYMS[singular]) return QUERY_SYNONYMS[singular];
  return lower;
}

export function getCatalogByCategory(category: string): Product[] {
  if (!category || category === 'All') return CATALOG;
  return CATALOG.filter((p) => p.category === category);
}

export function searchCatalog(rawQuery: string): Product[] {
  const cleaned = rawQuery
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ')
    .trim();
  if (!cleaned) return CATALOG.slice(0, 6);

  const tokens = cleaned
    .split(/\s+/)
    .filter((t) => t && !SEARCH_STOPWORDS.has(t))
    .map(normalizeQueryToken)
    .filter((t) => t && !SEARCH_STOPWORDS.has(t));

  if (tokens.length === 0) return [];

  const wordMatches = (productWord: string, queryWord: string): number => {
    const pNorm = singularizeWord(productWord);
    const qNorm = singularizeWord(queryWord);
    if (pNorm === qNorm) return 10;
    if (qNorm.length >= 4 && pNorm.startsWith(qNorm)) return 6;
    return 0;
  };

  const scored = CATALOG.map((p) => {
    const nameWords = p.name
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter(Boolean);
    const brandWords = p.brand
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter(Boolean);

    let totalScore = 0;
    let matchedCount = 0;

    for (const token of tokens) {
      let bestForToken = 0;
      for (const nw of nameWords) {
        bestForToken = Math.max(bestForToken, wordMatches(nw, token));
      }
      for (const bw of brandWords) {
        const brandScore = wordMatches(bw, token);
        if (brandScore > 0) {
          bestForToken = Math.max(bestForToken, brandScore - 2);
        }
      }
      if (bestForToken > 0) {
        matchedCount += 1;
        totalScore += bestForToken;
      }
    }

    // Require ALL meaningful query tokens to match so e.g. "eggs" never returns milk,
    // and "amul eggs" never returns Amul milk!
    if (matchedCount < tokens.length) {
      return { product: p, score: 0 };
    }

    return { product: p, score: totalScore };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price);

  return scored.slice(0, 6).map((s) => s.product);
}

const ONES = [
  '',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];

const TENS = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
];

function numberUnderThousand(n: number): string {
  if (n === 0) return '';
  if (n < 20) return ONES[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const o = n % 10;
    return o ? `${TENS[t]} ${ONES[o]}` : TENS[t];
  }
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return rem ? `${ONES[h]} hundred and ${numberUnderThousand(rem)}` : `${ONES[h]} hundred`;
}

export function numberToWords(n: number): string {
  const num = Math.round(n);
  if (num <= 0) return 'zero';
  if (num < 1000) return numberUnderThousand(num);
  const thousands = Math.floor(num / 1000);
  const rem = num % 1000;
  const thouStr = `${numberUnderThousand(thousands)} thousand`;
  if (!rem) return thouStr;
  return rem < 100
    ? `${thouStr} and ${numberUnderThousand(rem)}`
    : `${thouStr} ${numberUnderThousand(rem)}`;
}

const RUPEE_WORD_BY_LANG: Record<string, string> = {
  'hi-IN': 'रुपये',
  'kn-IN': 'ರೂಪಾಯಿ',
  'ta-IN': 'ரூபாய்',
  'te-IN': 'రూపాయలు',
  'bn-IN': 'টাকা',
  'mr-IN': 'रुपये',
};

export function formatRupeesForSpeech(amount: number, lang = 'en-IN'): string {
  const rounded = Math.round(amount);
  if (lang !== 'en-IN' && lang !== 'unknown' && RUPEE_WORD_BY_LANG[lang]) {
    return `${rounded} ${RUPEE_WORD_BY_LANG[lang]}`;
  }
  const words = numberToWords(rounded);
  return `${words} ${rounded === 1 ? 'rupee' : 'rupees'}`;
}

export interface ProductComparison {
  first: Product;
  second: Product;
  firstPerUnit: number;
  secondPerUnit: number;
  cheaperId: string | null;
  sameUnit: boolean;
}

export function compareCatalogProducts(a: Product, b: Product): ProductComparison {
  const firstPerUnit = Math.round((a.price / a.baseQty) * 100) / 100;
  const secondPerUnit = Math.round((b.price / b.baseQty) * 100) / 100;
  const sameUnit = a.baseUnitLabel === b.baseUnitLabel;

  let cheaperId: string | null = null;
  if (sameUnit) {
    cheaperId = firstPerUnit <= secondPerUnit ? a.id : b.id;
  } else {
    cheaperId = a.price <= b.price ? a.id : b.id;
  }

  return {
    first: a,
    second: b,
    firstPerUnit,
    secondPerUnit,
    cheaperId,
    sameUnit,
  };
}
