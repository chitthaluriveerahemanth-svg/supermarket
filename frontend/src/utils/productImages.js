/**
 * Resolves high-resolution grocery product and category imagery for live backend products
 * without requiring schema changes on the existing MySQL products table.
 */

const PRODUCT_KEYWORD_IMAGES = [
  {
    keywords: ['basmati', 'rice', 'sona masoori'],
    url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['oil', 'sunflower', 'mustard', 'ghee', 'olive'],
    url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['sugar', 'jaggery', 'sweet'],
    url: 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['dal', 'toor', 'lentil', 'pulses', 'moong', 'chana'],
    url: 'https://images.unsplash.com/photo-1585996746496-9c25b8c8b6f3?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['atta', 'flour', 'wheat', 'maida', 'besan'],
    url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['salt', 'tata salt'],
    url: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['butter', 'milk', 'paneer', 'cheese', 'curd', 'yogurt', 'dairy'],
    url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['tea', 'chai', 'coffee', 'beverage', 'juice'],
    url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['turmeric', 'haldi', 'spice', 'masala', 'chilli', 'cumin', 'pepper'],
    url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['soap', 'dettol', 'shampoo', 'wash', 'sanitizer', 'personal'],
    url: 'https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['fruit', 'apple', 'banana', 'mango', 'orange', 'berry'],
    url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['vegetable', 'tomato', 'onion', 'potato', 'spinach', 'fresh'],
    url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80',
  },
  {
    keywords: ['biscuit', 'snack', 'chips', 'cookie', 'noodle', 'bread'],
    url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=80',
  },
];

const CATEGORY_IMAGES = {
  'grains & rice': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80',
  'oils & ghee': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80',
  'spices & staples': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=80',
  'pulses & dals': 'https://images.unsplash.com/photo-1585996746496-9c25b8c8b6f3?auto=format&fit=crop&w=900&q=80',
  'flours & grains': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
  dairy: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=900&q=80',
  beverages: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=900&q=80',
  'personal care': 'https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?auto=format&fit=crop&w=900&q=80',
  'fruits & vegetables': 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
  snacks: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=80',
};

const DEFAULT_GROCERY_IMAGE =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80';

// Editorial studio scenes matching the LEAF / STILL aesthetic
export const EDITORIAL_SCENES = {
  mill: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1400&q=85',
  stoneGround: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1400&q=85',
  pour: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1400&q=85',
  sipMacro: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=1500&q=85',
  bowlBackdrop: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1400&q=85',
};

export const HERO_GROCERY_IMAGE = EDITORIAL_SCENES.mill;
export const SECONDARY_BASKET_IMAGE =
  'https://images.unsplash.com/photo-1579113800032-c38bd7635818?auto=format&fit=crop&w=1000&q=80';

export const buildFallbackSvg = (label = 'Kirana Fresh') => {
  const safe = String(label || 'Grocery')
    .replace(/[<>&"']/g, '')
    .slice(0, 28);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f7f3ec"/>
        <stop offset="100%" stop-color="#e9efe4"/>
      </linearGradient>
    </defs>
    <rect width="600" height="450" fill="url(#g)"/>
    <circle cx="300" cy="195" r="64" fill="#dce7d4"/>
    <path d="M276 185h48l-6 34h-36z" fill="#4f6d3a"/>
    <path d="M286 185a14 14 0 0 1 28 0" fill="none" stroke="#1c1917" stroke-width="4"/>
    <text x="300" y="305" font-family="sans-serif" font-size="22" font-weight="600" fill="#1c1917" text-anchor="middle">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

export const getProductImage = (product) => {
  if (!product) return DEFAULT_GROCERY_IMAGE;
  const searchSpace = `${product.name || ''} ${product.category || ''}`.toLowerCase();

  for (const entry of PRODUCT_KEYWORD_IMAGES) {
    if (entry.keywords.some((kw) => searchSpace.includes(kw))) {
      return entry.url;
    }
  }

  const catKey = (product.category || '').toLowerCase().trim();
  if (CATEGORY_IMAGES[catKey]) {
    return CATEGORY_IMAGES[catKey];
  }
  return DEFAULT_GROCERY_IMAGE;
};

export const getCategoryImage = (category) => {
  const catKey = (category || '').toLowerCase().trim();
  if (CATEGORY_IMAGES[catKey]) {
    return CATEGORY_IMAGES[catKey];
  }
  for (const entry of PRODUCT_KEYWORD_IMAGES) {
    if (entry.keywords.some((kw) => catKey.includes(kw))) {
      return entry.url;
    }
  }
  return DEFAULT_GROCERY_IMAGE;
};
