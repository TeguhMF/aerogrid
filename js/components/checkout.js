import {
  getCart,
  saveCart,
  getProducts,
  saveProducts,
  getOrders,
  saveOrders,
  formatRupiah
} from '../data/store.js';
import { getVisitorProfile } from './auth.js';

export function initCheckout(onOrderCompleted) {
  ensureCheckoutModal(onOrderCompleted);
}

export function openCheckoutModal() {
  const modalEl = document.getElementById('checkoutModal');
  if (!modalEl) return;

  resetCheckoutSteps();
  updateCheckoutSummary();

  const visitor = getVisitorProfile();
  if (visitor) {
    const nameInput = document.getElementById('co-name');
    const phoneInput = document.getElementById('co-phone');
    const addrInput = document.getElementById('co-address');
    if (nameInput && !nameInput.value) nameInput.value = visitor.name || '';
    if (phoneInput && !phoneInput.value) phoneInput.value = visitor.phone || '';
    if (addrInput && !addrInput.value && visitor.address) addrInput.value = visitor.address;
  }

  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

function ensureCheckoutModal(onOrderCompleted) {
  const container = document.getElementById('modal-container') || document.body;
  if (document.getElementById('checkoutModal')) return;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div class="modal fade" id="checkoutModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content border-0 rounded-4 overflow-hidden">
          <div class="modal-header bg-navy-deep text-white">
            <div>
              <h5 class="modal-title font-display fw-bold mb-0">CHECKOUT &amp; SIMULASI PEMBAYARAN</h5>
              <small class="text-white-50">AEROGRID Dummy Checkout System</small>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Tutup"></button>
          </div>

          <div class="modal-body p-4">
            <!-- STEP 1: FORM PENGIRIMAN & PERAKITAN -->
            <form id="checkout-step-1">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Nama Penerima</label>
                  <input type="text" id="co-name" class="form-control" placeholder="Contoh: Raka Pratama" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">No. WhatsApp</label>
                  <input type="tel" id="co-phone" class="form-control" placeholder="0812xxxxxxxx" required>
                </div>
                <div class="col-12">
                  <label class="form-label small fw-semibold">Alamat Lengkap Pengiriman</label>
                  <textarea id="co-address" class="form-control" rows="2" placeholder="Nama jalan, nomor rumah, kecamatan, kota" required></textarea>
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Opsi Perakitan Sepeda</label>
                  <select id="co-assembly" class="form-select">
                    <option value="Full Assembled (Siap Gowes)">Full Assembled (Siap Gowes - Gratis)</option>
                    <option value="In-Box 85% (Kardus Pabrik)">In-Box 85% (Kardus Pabrik)</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Kurir Kargo</label>
                  <select id="co-courier" class="form-select">
                    <option value="0">Ambil di Showroom AEROGRID (Gratis)</option>
                    <option value="150000">JNE Trucking Kargo Sepeda (+Rp 150.000)</option>
                    <option value="120000">SiCepat Gokil Kargo (+Rp 120.000)</option>
                  </select>
                </div>
                <div class="col-12">
                  <label class="form-label small fw-semibold">Metode Pembayaran Simulasi</label>
                  <select id="co-payment-method" class="form-select">
                    <option value="QRIS Instan AEROGRID">QRIS Instan (Semua E-Wallet &amp; M-Banking)</option>
                    <option value="BCA Virtual Account">BCA Virtual Account (880120269910)</option>
                    <option value="Mandiri Virtual Account">Mandiri Virtual Account (895082026441)</option>
                  </select>
                </div>
              </div>

              <div class="mt-4 p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center">
                <div>
                  <span class="small text-muted d-block">Total Tagihan (Termasuk Ongkir)</span>
                  <span id="co-step1-total" class="price-tabular fs-4" style="color: var(--navy-deep);">Rp 0</span>
                </div>
                <button type="submit" class="btn-pill-yellow">
                  LANJUT BAYAR <span>&rarr;</span>
                </button>
              </div>
            </form>

            <!-- STEP 2: SIMULASI PEMBAYARAN QRIS / VA -->
            <div id="checkout-step-2" class="d-none text-center">
              <span class="badge rounded-pill px-3 py-2 mb-2 fw-bold" style="background-color: var(--bright-yellow); color: var(--navy-deep);">
                MENUNGGU PEMBAYARAN DUMMY
              </span>
              <h5 id="co-pay-method-title" class="font-display fw-bold h4 mb-1">QRIS Instan AEROGRID</h5>
              <p class="small text-muted mb-3">Selesaikan simulasi pembayaran di bawah untuk menerbitkan invoice resmi.</p>

              <div class="payment-box mb-4 mx-auto" style="max-width: 380px;">
                <div id="co-qris-visual" class="qris-sim-grid mb-3"></div>
                <div id="co-va-number" class="fw-bold fs-5 price-tabular mb-2 d-none" style="color: var(--navy-deep);"></div>
                <div class="small text-muted">Total Nominal Transfer</div>
                <div id="co-step2-total" class="price-tabular fs-4 fw-bold" style="color: var(--court-blue-bright);">Rp 0</div>
              </div>

              <div class="d-flex justify-content-center gap-2 flex-wrap">
                <button type="button" id="btn-back-step1" class="btn btn-outline-secondary rounded-pill px-4">
                  Kembali
                </button>
                <button type="button" id="btn-confirm-paid" class="btn-pill-yellow">
                  KONFIRMASI SUDAH BAYAR <span>&rarr;</span>
                </button>
              </div>
            </div>

            <!-- STEP 3: INVOICE DIGITAL -->
            <div id="checkout-step-3" class="d-none">
              <div id="invoice-print-area" class="invoice-paper mb-3">
                <div class="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
                  <div>
                    <div class="font-display fw-bold fs-4" style="color: var(--navy-deep);">AEROGRID</div>
                    <small class="text-muted">Official Road Bike &amp; Fixie Store</small>
                  </div>
                  <div class="text-end">
                    <span class="badge bg-success mb-1">LUNAS / PAID</span>
                    <div id="inv-number" class="small fw-bold price-tabular">INV-0000</div>
                    <div id="inv-date" class="small text-muted">-</div>
                  </div>
                </div>

                <div class="row small mb-3">
                  <div class="col-sm-6">
                    <div class="text-muted">Penerima:</div>
                    <div id="inv-customer" class="fw-bold">-</div>
                    <div id="inv-address" class="text-muted">-</div>
                  </div>
                  <div class="col-sm-6 text-sm-end mt-2 mt-sm-0">
                    <div class="text-muted">Perakitan &amp; Metode Bayar:</div>
                    <div id="inv-assembly" class="fw-semibold">-</div>
                    <div id="inv-payment" class="text-muted">-</div>
                  </div>
                </div>

                <div class="table-responsive">
                  <table class="table table-sm small mb-2">
                    <thead class="table-light">
                      <tr>
                        <th>Produk</th>
                        <th class="text-center">Qty</th>
                        <th class="text-end">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody id="inv-items-body"></tbody>
                  </table>
                </div>

                <div class="border-top pt-2 d-flex justify-content-between align-items-center">
                  <span class="fw-bold">Total Pembayaran</span>
                  <span id="inv-grand-total" class="price-tabular fs-5 fw-bold" style="color: var(--navy-deep);">Rp 0</span>
                </div>
              </div>

              <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
                <button type="button" onclick="window.print()" class="btn btn-outline-dark rounded-pill px-4 btn-sm fw-semibold">
                  Cetak / Simpan PDF Invoice
                </button>
                <button type="button" class="btn-pill-yellow btn-pill-yellow-sm" data-bs-dismiss="modal">
                  SELESAI &amp; KEMBALI KE TOKO
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  container.appendChild(wrapper.firstElementChild);

  const qrisGrid = document.getElementById('co-qris-visual');
  const pattern = [1,1,1,0,1, 1,0,1,1,0, 1,1,1,0,1, 0,1,0,1,1, 1,0,1,1,1];
  qrisGrid.innerHTML = pattern
    .map((cell) => `<div class="qris-cell ${cell === 0 ? 'light' : ''}"></div>`)
    .join('');

  document.getElementById('co-courier').addEventListener('change', updateCheckoutSummary);

  document.getElementById('checkout-step-1').addEventListener('submit', (e) => {
    e.preventDefault();
    goToStep2();
  });

  document.getElementById('btn-back-step1').addEventListener('click', () => {
    document.getElementById('checkout-step-2').classList.add('d-none');
    document.getElementById('checkout-step-1').classList.remove('d-none');
  });

  document.getElementById('btn-confirm-paid').addEventListener('click', () => {
    finalizeOrder(onOrderCompleted);
  });
}

function getCartSubtotal() {
  return getCart().reduce((sum, item) => sum + item.price * item.qty, 0);
}

function updateCheckoutSummary() {
  const shipping = Number(document.getElementById('co-courier')?.value || 0);
  const grandTotal = getCartSubtotal() + shipping;
  const formatted = formatRupiah(grandTotal);

  const step1Total = document.getElementById('co-step1-total');
  const step2Total = document.getElementById('co-step2-total');
  if (step1Total) step1Total.textContent = formatted;
  if (step2Total) step2Total.textContent = formatted;
}

function resetCheckoutSteps() {
  document.getElementById('checkout-step-1')?.classList.remove('d-none');
  document.getElementById('checkout-step-2')?.classList.add('d-none');
  document.getElementById('checkout-step-3')?.classList.add('d-none');
}

function goToStep2() {
  updateCheckoutSummary();
  const method = document.getElementById('co-payment-method').value;
  document.getElementById('co-pay-method-title').textContent = method;

  const qrisBox = document.getElementById('co-qris-visual');
  const vaBox = document.getElementById('co-va-number');

  if (method.includes('QRIS')) {
    qrisBox.classList.remove('d-none');
    vaBox.classList.add('d-none');
  } else {
    qrisBox.classList.add('d-none');
    vaBox.classList.remove('d-none');
    vaBox.textContent = method.includes('BCA') ? '8801 2026 9910' : '8950 8202 6441';
  }

  document.getElementById('checkout-step-1').classList.add('d-none');
  document.getElementById('checkout-step-2').classList.remove('d-none');
}

function finalizeOrder(onOrderCompleted) {
  const cart = getCart();
  if (cart.length === 0) return;

  const customerName = document.getElementById('co-name').value.trim();
  const customerPhone = document.getElementById('co-phone').value.trim();
  const customerAddress = document.getElementById('co-address').value.trim();
  const assemblyOption = document.getElementById('co-assembly').value;
  const courierSelect = document.getElementById('co-courier');
  const shippingCost = Number(courierSelect.value || 0);
  const courierLabel = courierSelect.options[courierSelect.selectedIndex].text;
  const paymentMethod = document.getElementById('co-payment-method').value;

  const subtotal = getCartSubtotal();
  const grandTotal = subtotal + shippingCost;
  const now = new Date();
  const invoiceId = `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}-${Math.floor(100 + Math.random() * 900)}`;

  const newOrder = {
    id: invoiceId,
    date: now.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
    customerName,
    customerPhone,
    customerAddress,
    assemblyOption,
    courierLabel,
    shippingCost,
    paymentMethod,
    items: cart,
    total: grandTotal,
    status: 'Menunggu Konfirmasi'
  };

  const orders = getOrders();
  orders.unshift(newOrder);
  saveOrders(orders);

  const products = getProducts();
  cart.forEach((cartItem) => {
    const prod = products.find((p) => p.id === cartItem.id);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - cartItem.qty);
    }
  });
  saveProducts(products);

  saveCart([]);

  document.getElementById('inv-number').textContent = newOrder.id;
  document.getElementById('inv-date').textContent = newOrder.date;
  document.getElementById('inv-customer').textContent = `${newOrder.customerName} (${newOrder.customerPhone})`;
  document.getElementById('inv-address').textContent = newOrder.customerAddress;
  document.getElementById('inv-assembly').textContent = newOrder.assemblyOption;
  document.getElementById('inv-payment').textContent = newOrder.paymentMethod;
  document.getElementById('inv-grand-total').textContent = formatRupiah(newOrder.total);

  const itemsBody = document.getElementById('inv-items-body');
  itemsBody.innerHTML =
    newOrder.items
      .map(
        (it) => `
      <tr>
        <td>${it.name}</td>
        <td class="text-center">${it.qty}</td>
        <td class="text-end price-tabular">${formatRupiah(it.price * it.qty)}</td>
      </tr>
    `
      )
      .join('') +
    `
      <tr>
        <td colspan="2" class="text-muted">Ongkos Kirim (${newOrder.courierLabel})</td>
        <td class="text-end price-tabular">${formatRupiah(newOrder.shippingCost)}</td>
      </tr>
    `;

  document.getElementById('checkout-step-2').classList.add('d-none');
  document.getElementById('checkout-step-3').classList.remove('d-none');

  if (typeof onOrderCompleted === 'function') {
    onOrderCompleted();
  }
}