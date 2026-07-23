/**
 * ALDURR COSMETICS — PRODUCTS DATA
 * عدّل هذا الملف لإضافة أو تعديل المنتجات
 */

const PRODUCT_STORAGE_KEY = 'aldurr_custom_products';

const PRODUCTS = {
  lips: [
    {
      id: 'lip-001',
      name: 'ملمع شفاه لامع — درجة روز',
      category: 'lips',
      emoji: '💋',
      image: 'image/Lip Gloss.jpeg',
      bgColor: '#fce8ed',
      price: 420,
      oldPrice: 550,
      badge: 'sale',
      stars: 5,
      reviews: 128,
      swatches: ['#c87080', '#e89090', '#d85070', '#f0a0b0'],
      shade: '4 درجات متاحة'
    },
    {
      id: 'lip-002',
      name: 'أحمر شفاه كريمي — بيري',
      category: 'lips',
      emoji: '🫦',
      image: 'image/Lips Care.jpeg',
      bgColor: '#fce4e8',
      price: 480,
      oldPrice: null,
      badge: 'new',
      stars: 5,
      reviews: 64,
      swatches: ['#8b2252', '#c03060', '#e05080'],
      shade: '3 درجات متاحة'
    },
    {
      id: 'lip-003',
      name: 'محدد شفاه — طبيعي ناعم',
      category: 'lips',
      emoji: '✍️',
      image: 'image/Lip Gloss.jpeg',
      bgColor: '#f5ede0',
      price: 350,
      oldPrice: null,
      badge: null,
      stars: 4,
      reviews: 42,
      swatches: ['#c09070', '#a07050', '#805040'],
      shade: '3 درجات متاحة'
    },
    {
      id: 'lip-004',
      name: 'تاتو شفاه مطفي — بلم',
      category: 'lips',
      emoji: '🌹',
      image: 'image/Lips Care.jpeg',
      bgColor: '#fdeef2',
      price: 520,
      oldPrice: 600,
      badge: 'sale',
      stars: 5,
      reviews: 97,
      swatches: ['#d06080', '#b04060', '#e08090', '#904050'],
      shade: '4 درجات متاحة'
    }
  ],
  cheeks: [
    {
      id: 'che-001',
      name: 'هايلايتر — ليموني',
      category: 'cheeks',
      emoji: '✨',
      image: 'image/makeup.jpeg',
      bgColor: '#fff8e8',
      price: 550,
      oldPrice: 700,
      badge: 'sale',
      stars: 5,
      reviews: 213,
      swatches: ['#f0d070', '#e8b840', '#c89820'],
      shade: '3 درجات متاحة'
    },
    {
      id: 'che-002',
      name: 'أحمر خدود — بيتش رووز',
      category: 'cheeks',
      emoji: '🌸',
      image: 'image/makeup2.jpeg',
      bgColor: '#fce8f0',
      price: 450,
      oldPrice: null,
      badge: 'new',
      stars: 5,
      reviews: 88,
      swatches: ['#e87090', '#f090a0', '#d05070'],
      shade: '3 درجات متاحة'
    },
    {
      id: 'che-003',
      name: 'برونزر — صن كيسد',
      category: 'cheeks',
      emoji: '☀️',
      image: 'image/face care.jpeg',
      bgColor: '#f5ede0',
      price: 580,
      oldPrice: null,
      badge: null,
      stars: 4,
      reviews: 54,
      swatches: ['#c08050', '#a06030', '#805020'],
      shade: '3 درجات متاحة'
    },
    {
      id: 'che-004',
      name: 'كونتور — سكلبت',
      category: 'cheeks',
      emoji: '🎨',
      image: 'image/Tools & Accessories.jpeg',
      bgColor: '#eee8f0',
      price: 480,
      oldPrice: 580,
      badge: 'sale',
      stars: 4,
      reviews: 76,
      swatches: ['#907080', '#705060', '#503040'],
      shade: '3 درجات متاحة'
    }
  ]
};

function getCustomProducts() {
  try {
    return JSON.parse(localStorage.getItem(PRODUCT_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveCustomProducts(items) {
  try {
    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(items));
  } catch { }
}

function getProductsData() {
  const customProducts = getCustomProducts();
  return {
    lips: [...PRODUCTS.lips, ...customProducts.filter(product => product.category === 'lips')],
    cheeks: [...PRODUCTS.cheeks, ...customProducts.filter(product => product.category === 'cheeks')]
  };
}

const TESTIMONIALS = [
  {
    name: 'ماجده العنزي',
    initial: 'م',
    stars: 5,
    text: 'من أفضل الهيلايتر اللي جربته، الكل يسألني عنه! وعروضهم وأسعارهم رائعة جداً 💕',
    date: 'قبل 3 أيام'
  },
  {
    name: 'علية الغامدي',
    initial: 'ع',
    stars: 5,
    text: 'كل منتجاتكم رووووووعه، جودة عالية وألوان جميلة جداً ما شاء الله، سأعود للشراء حتماً!',
    date: 'قبل أسبوع'
  },
  {
    name: 'رقيه العطوي',
    initial: 'ر',
    stars: 5,
    text: 'ملمع الشفاه رهيب وريحته حلوة وثابت طول اليوم، بالتأكيد سأطلب مرة ثانية وثالثة 🌸',
    date: 'قبل أسبوعين'
  },
  {
    name: 'نجلاء الشاعر',
    initial: 'ن',
    stars: 5,
    text: 'أحمر الشفاه الكريمي من أجمل ما جربت، لون حيل وثبات ممتاز',
    date: 'قبل شهر'
  },
  {
    name: 'جوان حسن',
    initial: 'ج',
    stars: 5,
    text: 'التوصيل سريع والتغليف رهيب، شعرت إن الشنطة هدية بحد ذاتها 😍',
    date: 'قبل شهر'
  },
  {
    name: 'شروق أحمد',
    initial: 'ش',
    stars: 5,
    text: 'سعر مناسب وجودة عالية، أوصي جميع بنات يجربون منتجات سو كوزمتك',
    date: 'قبل شهرين'
  }
];
