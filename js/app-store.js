import { initStore, getProducts, getCart, saveCart } from './data/store.js';
import { initCatalog, refreshCatalog } from './components/catalog.js';
import { initCart, refreshCartUI } from './components/cart.js';
import { initCheckout, openCheckoutModal } from './components/checkout.js';
import { initAuth } from './components/auth.js';

document.addEventListener('DOMContentLoaded', () => {
  initStore();
  initAuth();
  updateHeroStockPill();
  updateCartBadge();

  const syncAllStoreViews = () => {
    updateHeroStockPill();
    updateCartBadge();
    refreshCartUI(updateCartBadge);
    refreshCatalog(handleAddToCart);
  };

  initCatalog((productId) => {
    handleAddToCart(productId);
  });

  initCart(
    () => openCheckoutModal(),
    () => updateCartBadge()
  );

  initCheckout(() => {
    syncAllStoreViews();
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
  refreshCartUI(updateCartBadge);

  const modalEl = document.getElementById('cartModal');
  if (modalEl) {
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }
}