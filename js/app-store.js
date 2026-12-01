import { initStore, getProducts, getCart, saveCart } from './data/store.js';
import { initCatalog } from './components/catalog.js';

document.addEventListener('DOMContentLoaded', () => {
  initStore();
  updateHeroStockPill();
  updateCartBadge();

  initCatalog((productId) => {
    handleAddToCart(productId);
  });
});

function updateHeroStockPill() {
  const pillEl = document.getElementById('hero-stock-pill');
  if (!pillEl) return;

  const totalUnits = getProducts()
    .filter((p) => p.category !== 'Wheelset & Parts')
    .reduce((sum, p) => sum + Number(p.stock || 0), 0);

  pillEl.textContent = `Ready ${totalUnits} unit fullbike minggu ini`;
}

function updateCartBadge() {
  const badgeEl = document.getElementById('nav-cart-count');
  if (!badgeEl) return;

  const totalQty = getCart().reduce((sum, item) => sum + item.qty, 0);
  badgeEl.textContent = totalQty;
}

function handleAddToCart(productId) {
  const products = getProducts();
  const product = products.find((p) => p.id === productId);
  if (!product || product.stock <= 0) return;

  const cart = getCart();
  const existing = cart.find((c) => c.id === productId);

  if (existing) {
    if (existing.qty >= product.stock) {
      alert('Jumlah di keranjang sudah mencapai batas stok tersedia.');
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      image: product.image,
      qty: 1
    });
  }

  saveCart(cart);
  updateCartBadge();
}