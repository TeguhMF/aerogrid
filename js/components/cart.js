import { getCart, saveCart, getProducts, formatRupiah } from '../data/store.js';

export function initCart(onCheckoutClick, onCartUpdated) {
  ensureCartModal(onCheckoutClick);
  renderCartItems(onCartUpdated);
}

export function refreshCartUI(onCartUpdated) {
  renderCartItems(onCartUpdated);
}

function ensureCartModal(onCheckoutClick) {
  const container = document.getElementById('cart-offcanvas-container');
  if (!container || document.getElementById('cartModal')) return;

  container.innerHTML = `
    <div class="modal fade" id="cartModal" tabindex="-1" aria-labelledby="cartModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
          <div class="modal-header bg-navy-deep text-white py-3">
            <div>
              <h5 class="modal-title font-display fw-bold mb-0" id="cartModalLabel">KERANJANG BELANJA</h5>
              <small class="text-white-50">Periksa unit sepeda &amp; komponen pilihanmu sebelum checkout</small>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Tutup"></button>
          </div>

          <div class="modal-body p-4">
            <div id="cart-items-list" class="d-grid gap-3"></div>
          </div>

          <div class="modal-footer bg-light border-top d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 px-4 py-3">
            <div>
              <div class="text-muted small">
                Total Item: <span id="cart-total-qty" class="fw-semibold text-dark">0 unit</span>
              </div>
              <div class="d-flex align-items-baseline gap-2">
                <span class="fw-bold small">Subtotal:</span>
                <span id="cart-subtotal" class="price-tabular fs-4 fw-bold" style="color: var(--navy-deep);">Rp 0</span>
              </div>
            </div>

            <div class="d-flex gap-2 w-100 w-sm-auto justify-content-end">
              <button type="button" class="btn btn-outline-secondary rounded-pill px-4 btn-sm fw-semibold" data-bs-dismiss="modal">
                Lanjut Belanja
              </button>
              <button type="button" id="btn-proceed-checkout" class="btn-pill-yellow" disabled>
                LANJUT CHECKOUT <span>&rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const checkoutBtn = document.getElementById('btn-proceed-checkout');
  checkoutBtn.addEventListener('click', () => {
    const modalEl = document.getElementById('cartModal');
    const instance = bootstrap.Modal.getInstance(modalEl);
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
      <div class="text-center py-5">
        <p class="fw-bold mb-1 fs-5" style="color: var(--navy-deep);">Keranjang masih kosong</p>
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
        <div class="cart-item-row d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
          <div class="d-flex align-items-center gap-3 min-w-0">
            <img
              src="${item.image}"
              alt="${item.name}"
              class="cart-thumb"
              onerror="this.onerror=null; this.src='${fallbackImg}';"
            >
            <div class="min-w-0">
              <span class="badge bg-light text-dark border mb-1" style="font-size: 0.68rem;">${item.category}</span>
              <h6 class="fw-bold text-truncate mb-0" style="font-size: 0.95rem;">${item.name}</h6>
              <span class="price-tabular small" style="color: var(--court-blue-bright);">
                ${formatRupiah(item.price)} / unit
              </span>
            </div>
          </div>

          <div class="d-flex align-items-center justify-content-between justify-content-sm-end gap-4 border-top border-sm-0 pt-2 pt-sm-0">
            <div class="d-inline-flex align-items-center gap-2">
              <button type="button" class="btn btn-outline-secondary qty-control-btn" data-qty-minus="${item.id}">-</button>
              <span class="fw-bold small px-2">${item.qty}</span>
              <button type="button" class="btn btn-outline-secondary qty-control-btn" data-qty-plus="${item.id}">+</button>
            </div>

            <div class="text-end" style="min-width: 110px;">
              <div class="price-tabular fw-bold small" style="color: var(--navy-deep);">
                ${formatRupiah(item.price * item.qty)}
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