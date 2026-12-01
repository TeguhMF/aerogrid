const KEYS = {
  PRODUCTS: 'aerogrid_products_v1',
  CART: 'aerogrid_cart_v1',
  ORDERS: 'aerogrid_orders_v1',
  HERO: 'aerogrid_hero_v1'
};

export const DEFAULT_HERO = {
  badge: 'CRITERIUM & PELOTON SERIES 2026',
  title: 'Rakit Kecepatan Tanpa Batas di Setiap Kayuhan.',
  subtitle: 'Kurasi fullbike Road Bike aero, Track Fixie presisi, dan komponen performa tinggi untuk lintasan maupun jalan raya.',
  videoUrl: 'assets/video/hero-peloton.mp4',
  posterUrl: 'assets/img/roadbike-1.jpg'
};

export const DEFAULT_PRODUCTS = [
  {
    id: 'PRD-01',
    name: 'AEROGRID Viper R1 Carbon',
    category: 'Road Bike',
    price: 18500000,
    stock: 5,
    spec: 'Carbon T800 • 105 R7100',
    image: 'assets/img/katalog 1.png',
    video: 'assets/video/review-demo.mp4',
    description: 'Frameset aero full carbon dengan internal cable routing dan groupset 2x12 speed untuk sprint datar maupun tanjakan.'
  },
  {
    id: 'PRD-02',
    name: 'AEROGRID CritPro Track 49T',
    category: 'Fixie',
    price: 6850000,
    stock: 8,
    spec: 'Alloy 6061 • 49T/17T',
    image: 'assets/img/katalog 2.png',
    video: 'assets/video/review-demo.mp4',
    description: 'Geometri agresif khas balap criterium dengan fork carbon ringan dan crankset CNC 49T untuk akselerasi instan.'
  },
  {
    id: 'PRD-03',
    name: 'AEROGRID Strada Endurance Disc',
    category: 'Road Bike',
    price: 14200000,
    stock: 4,
    spec: 'Hydro Disc • 700x28c',
    image: 'assets/img/roadbike-3.jpg',
    video: '',
    description: 'Road bike endurance dengan pengereman hydraulic disc brake stabil untuk jarak jauh dan kondisi jalan bervariasi.'
  },
  {
    id: 'PRD-04',
    name: 'AEROGRID NightShift Fixed',
    category: 'Fixie',
    price: 5400000,
    stock: 10,
    spec: 'Chromoly 4130 • Flip-Flop Hub',
    image: 'assets/img/katalog 4.png',
    video: 'assets/video/review-demo.mp4',
    description: 'Rangka chromoly klasik ramping dengan hub flip-flop (bisa mode fixed gear maupun single speed freewheel).'
  },
  {
    id: 'PRD-05',
    name: 'Wheelset Carbon Deep 50mm',
    category: 'Wheelset & Parts',
    price: 7900000,
    stock: 2,
    spec: 'Clincher/Tubeless • Ratchet Hub',
    image: 'assets/img/katalog 5.png',
    video: 'assets/video/review-demo.mp4',
    description: 'Profil rim 50mm membelah angin dengan suara ratchet hub nyaring dan bearing keramik minim hambatan.'
  },
  {
    id: 'PRD-06',
    name: 'Dropbar Integrated Aero Cockpit',
    category: 'Wheelset & Parts',
    price: 2350000,
    stock: 6,
    spec: '400mm x 100mm • Full Carbon',
    image: 'assets/img/katalog 6.png',
    video: '',
    description: 'Kokpit terintegrasi stem dan dropbar berbahan serat karbon dengan dudukan komputer sepeda bawaan.'
  }
];

export function initStore() {
  if (!localStorage.getItem(KEYS.PRODUCTS)) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
  }
  if (!localStorage.getItem(KEYS.HERO)) {
    localStorage.setItem(KEYS.HERO, JSON.stringify(DEFAULT_HERO));
  }
  if (!localStorage.getItem(KEYS.CART)) {
    localStorage.setItem(KEYS.CART, JSON.stringify([]));
  }
  if (!localStorage.getItem(KEYS.ORDERS)) {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify([]));
  }
}

export function getProducts() {
  initStore();
  return JSON.parse(localStorage.getItem(KEYS.PRODUCTS)) || [];
}

export function saveProducts(products) {
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
}

export function getHeroConfig() {
  initStore();
  return JSON.parse(localStorage.getItem(KEYS.HERO)) || DEFAULT_HERO;
}

export function saveHeroConfig(config) {
  localStorage.setItem(KEYS.HERO, JSON.stringify(config));
}

export function getCart() {
  initStore();
  return JSON.parse(localStorage.getItem(KEYS.CART)) || [];
}

export function saveCart(cart) {
  localStorage.setItem(KEYS.CART, JSON.stringify(cart));
}

export function getOrders() {
  initStore();
  return JSON.parse(localStorage.getItem(KEYS.ORDERS)) || [];
}

export function saveOrders(orders) {
  localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
}

export function resetStore() {
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
  localStorage.setItem(KEYS.HERO, JSON.stringify(DEFAULT_HERO));
  localStorage.setItem(KEYS.CART, JSON.stringify([]));
  localStorage.setItem(KEYS.ORDERS, JSON.stringify([]));
}

export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(amount);
}