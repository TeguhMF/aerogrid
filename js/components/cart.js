import { getCart, saveCart, getProducts, formatRupiah } from '../data/store.js';

export function initCart(onCheckoutClick, onCartUpdated) {
  ensureCartOffcanvas(onCheckoutClick);
  renderCartItems(onCartUpdated);
}

export function refreshCartUI(onCartUpdated) {
  renderCartItems(onCartUpdated);
}

function ensureCartOffcanvas(onCheckoutClick) {
  const container = document.getElementById('cart-offcanvas-container');
  if (!container || document.getElementById('cartOffcanvas')) return;

  container.innerHTML = `
    <div class="offcanvas offcanvas-end border-0 shadow-lg" tabindex="-1" id="cartOffcanvas" aria-labelledby="cartOffcanvasLabel">
      <div class="offcanvas-header bg-navy-deep text-white py-3">
        <div>
          <h5 class="offcanvas-title font-display fw-bold mb-0" id="cartOffcanvasLabel">KERANJANG BELANJA</h5>
          <small class="text-white-50">Periksa unit sepeda &amp; komponen pilihanmu</small>
        </div>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
      </div>

      <div class="offcanvas-body d-flex flex-column">
        <div id="cart-items-list" class="d-grid gap-3 flex-grow-1 overflow-auto pe-1"></div>

        <div class="border-top pt-3 mt-3">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span class="text-muted small">Total Item</span>
            <span id="cart-total-qty" class="fw-semibold small">0 unit</span>
          </div>
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="fw-bold">Subtotal</span>
            <span id="cart-subtotal" class="price-tabular fs-5" style="color: var(--navy-deep);">Rp 0</span>
          </div>
          <button type="button" id="btn-proceed-checkout" class="btn-pill-yellow w-100 justify-content-center" disabled>
            LANJUT CHECKOUT <span>&rarr;</span>
          </button>
        </div>
      </div>
    </div>
  `;

  const checkoutBtn = document.getElementById('btn-proceed-checkout');
  checkoutBtn.addEventListener('click', () => {
    const offcanvasEl = document.getElementById('cartOffcanvas');
    const instance = bootstrap.Offcanvas.getInstance(offcanvasEl);
    if (instance) instance.hide();

    if (typeof onCheckoutClick === 'function') {
      onCheckoutClick();
    }
  });
}

function renderCartItems(onCartUpdated) {
  const listEl = document.getElementById('cart-items-list');
  const subtotalEl = document.getElementById('cart-subtotal');
  const qtyEl = document.getElementById('cart-total-qty');
  const checkoutBtn = document.getElementById('btn-proceed-checkout');
  if (!listEl) return;

  const cart = getCart();
  const products = getProducts();

  if (cart.length === 0) {
    listEl.innerHTML = `
      <div class="text-center my-auto py-5">
        <p class="fw-semibold mb-1" style="color: var(--navy-deep);">Keranjang masih kosong</p>
        <p class="small text-muted mb-0">Pilih Road Bike, Fixie, atau Wheelset di katalog untuk mulai merakit pesanan.</p>
      </div>
    `;
    subtotalEl.textContent = formatRupiah(0);
    qtyEl.textContent = '0 unit';
    checkoutBtn.disabled = true;
    checkoutBtn.style.opacity = '0.5';
    return;
  }

  let totalQty = 0;
  let subtotal = 0;
  const fallbackImg = 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=400&q=80';

  listEl.innerHTML = cart
    .map((item) => {
      totalQty += item.qty;
      subtotal += item.price * item.qty;

      return `
        <div class="cart-item-row d-flex align-items-center gap-3">
          <img
            src="${item.image}"
            alt="${item.name}"
            class="cart-thumb"
            onerror="this.onerror=null; this.src='${fallbackImg}';"
          >
          <div class="flex-grow-1 min-w-0">
            <h6 class="fw-bold text-truncate mb-0" style="font-size: 0.9rem;">${item.name}</h6>
            <span class="price-tabular small d-block mb-2" style="color: var(--court-blue-bright);">
              ${formatRupiah(item.price)}
            </span>

            <div class="d-flex align-items-center justify-content-between">
              <div class="d-inline-flex align-items-center gap-2">
                <button type="button" class="btn btn-outline-secondary qty-control-btn" data-qty-minus="${item.id}">-</button>
                <span class="fw-bold small px-1">${item.qty}</span>
                <button type="button" class="btn btn-outline-secondary qty-control-btn" data-qty-plus="${item.id}">+</button>
              </div>
              <button type="button" class="btn btn-link text-danger p-0 small text-decoration-none" data-remove-id="${item.id}">
                Hapus
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  subtotalEl.textContent = formatRupiah(subtotal);
  qtyEl.textContent = `${totalQty} unit`;
  checkoutBtn.disabled = false;
  checkoutBtn.style.opacity = '1';

  listEl.querySelectorAll('[data-qty-minus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateItemQty(btn.dataset.qtyMinus, -1, products, onCartUpdated);
    });
  });

  listEl.querySelectorAll('[data-qty-plus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateItemQty(btn.dataset.qtyPlus, 1, products, onCartUpdated);
    });
  });

  listEl.querySelectorAll('[data-remove-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const updated = getCart().filter((c) => c.id !== btn.dataset.removeId);
      saveCart(updated);
      renderCartItems(onCartUpdated);
      if (typeof onCartUpdated === 'function') onCartUpdated();
    });
  });
}

function updateItemQty(productId, delta, products, onCartUpdated) {
  const cart = getCart();
  const item = cart.find((c) => c.id === productId);
  const product = products.find((p) => p.id === productId);
  if (!item) return;

  const nextQty = item.qty + delta;
  if (nextQty <= 0) {
    saveCart(cart.filter((c) => c.id !== productId));
  } else if (product && nextQty > product.stock) {
    alert(`Maksimal stok tersedia untuk ${product.name} adalah ${product.stock} unit.`);
    return;
  } else {
    item.qty = nextQty;
    saveCart(cart);
  }

  renderCartItems(onCartUpdated);
  if (typeof onCartUpdated === 'function') onCartUpdated();
}