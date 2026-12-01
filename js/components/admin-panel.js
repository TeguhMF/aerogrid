import {
  getProducts,
  saveProducts,
  getOrders,
  saveOrders,
  resetStore,
  formatRupiah
} from '../data/store.js';

export function initAdminPanel() {
  setupNavigationTabs();
  setupProductFormModal();
  setupResetButton();
  renderAllAdminViews();
}

function renderAllAdminViews() {
  renderKPIs();
  renderOrdersTable();
  renderProductsTable();
}

function setupNavigationTabs() {
  const buttons = document.querySelectorAll('#admin-nav-menu [data-tab]');
  const tabOrders = document.getElementById('tab-orders');
  const tabProducts = document.getElementById('tab-products');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const target = btn.dataset.tab;
      if (target === 'orders') {
        tabOrders.classList.remove('d-none');
        tabProducts.classList.add('d-none');
      } else {
        tabOrders.classList.add('d-none');
        tabProducts.classList.remove('d-none');
      }
    });
  });
}

function renderKPIs() {
  const orders = getOrders();
  const products = getProducts();

  const totalRevenue = orders.reduce((sum, ord) => sum + Number(ord.total || 0), 0);
  const lowStockCount = products.filter((p) => Number(p.stock) < 3).length;

  document.getElementById('kpi-revenue').textContent = formatRupiah(totalRevenue);
  document.getElementById('kpi-orders').textContent = orders.length;
  document.getElementById('kpi-products').textContent = products.length;
  document.getElementById('kpi-low-stock').textContent = lowStockCount;

  document.getElementById('sidebar-order-badge').textContent = orders.length;
  document.getElementById('sidebar-product-badge').textContent = products.length;
}

function renderOrdersTable() {
  const tbody = document.getElementById('admin-orders-tbody');
  if (!tbody) return;

  const orders = getOrders();

  if (orders.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-5 text-muted">
          Belum ada pesanan masuk. Coba lakukan simulasi checkout di halaman toko terlebih dahulu.
        </td>
      </tr>
    `;
    return;
  }

  const statuses = [
    'Menunggu Konfirmasi',
    'Sedang Dirakit',
    'Dikirim Kargo',
    'Selesai'
  ];

  tbody.innerHTML = orders
    .map((order) => {
      const itemSummary = order.items
        .map((it) => `${it.name} (${it.qty}x)`)
        .join(', ');

      return `
        <tr>
          <td class="ps-4">
            <div class="fw-bold price-tabular" style="color: var(--navy-deep);">${order.id}</div>
            <div class="text-muted" style="font-size: 0.74rem;">${order.date}</div>
          </td>
          <td>
            <div class="fw-semibold">${order.customerName}</div>
            <div class="text-muted" style="font-size: 0.75rem;">${order.customerPhone} • ${order.customerAddress}</div>
          </td>
          <td>
            <div class="fw-medium">${itemSummary}</div>
            <span class="badge bg-light text-dark border mt-1">${order.assemblyOption}</span>
          </td>
          <td class="price-tabular fw-bold" style="color: var(--court-blue-bright);">
            ${formatRupiah(order.total)}
          </td>
          <td>
            <select class="form-select form-select-sm status-select" data-order-status="${order.id}">
              ${statuses
                .map(
                  (st) => `<option value="${st}" ${order.status === st ? 'selected' : ''}>${st}</option>`
                )
                .join('')}
            </select>
          </td>
          <td class="text-end pe-4">
            <button type="button" class="btn btn-outline-danger btn-sm rounded-pill px-3" data-delete-order="${order.id}">
              Hapus
            </button>
          </td>
        </tr>
      `;
    })
    .join('');

  // Event Ubah Status Pesanan
  tbody.querySelectorAll('[data-order-status]').forEach((select) => {
    select.addEventListener('change', () => {
      const allOrders = getOrders();
      const target = allOrders.find((o) => o.id === select.dataset.orderStatus);
      if (target) {
        target.status = select.value;
        saveOrders(allOrders);
      }
    });
  });

  // Event Hapus Pesanan
  tbody.querySelectorAll('[data-delete-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!confirm('Hapus riwayat pesanan ini?')) return;
      const filtered = getOrders().filter((o) => o.id !== btn.dataset.deleteOrder);
      saveOrders(filtered);
      renderAllAdminViews();
    });
  });
}

function renderProductsTable() {
  const tbody = document.getElementById('admin-products-tbody');
  if (!tbody) return;

  const products = getProducts();
  const fallbackImg = 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=400&q=80';

  tbody.innerHTML = products
    .map((prod) => {
      const isLow = Number(prod.stock) < 3;
      return `
        <tr>
          <td class="ps-4">
            <div class="d-flex align-items-center gap-3">
              <img
                src="${prod.image}"
                alt="${prod.name}"
                class="admin-prod-thumb"
                onerror="this.onerror=null; this.src='${fallbackImg}';"
              >
              <div>
                <div class="fw-bold" style="color: var(--navy-deep);">${prod.name}</div>
                <div class="text-muted" style="font-size: 0.74rem;">ID: ${prod.id}</div>
              </div>
            </div>
          </td>
          <td>
            <span class="badge rounded-pill px-3 py-1" style="background-color: var(--navy-deep); color: #fff;">
              ${prod.category}
            </span>
          </td>
          <td class="text-muted">${prod.spec}</td>
          <td class="price-tabular fw-bold">${formatRupiah(prod.price)}</td>
          <td>
            <span class="badge ${isLow ? 'bg-warning text-dark' : 'bg-light text-dark border'}">
              ${prod.stock} unit
            </span>
          </td>
          <td class="text-end pe-4">
            <div class="d-inline-flex gap-1">
              <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3" data-edit-prod="${prod.id}">
                Edit
              </button>
              <button type="button" class="btn btn-outline-danger btn-sm rounded-pill px-3" data-del-prod="${prod.id}">
                Hapus
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  // Event Edit Produk
  tbody.querySelectorAll('[data-edit-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = getProducts().find((p) => p.id === btn.dataset.editProd);
      if (prod) openProductModal(prod);
    });
  });

  // Event Hapus Produk
  tbody.querySelectorAll('[data-del-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!confirm('Hapus produk ini dari katalog toko?')) return;
      const updated = getProducts().filter((p) => p.id !== btn.dataset.delProd);
      saveProducts(updated);
      renderAllAdminViews();
    });
  });
}

function setupProductFormModal() {
  const openAddBtn = document.getElementById('btn-open-add-product');
  const form = document.getElementById('product-crud-form');

  openAddBtn?.addEventListener('click', () => openProductModal(null));

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const idVal = document.getElementById('prod-id').value;
    const products = getProducts();

    const payload = {
      id: idVal || `PRD-${Date.now().toString().slice(-4)}`,
      name: document.getElementById('prod-name').value.trim(),
      category: document.getElementById('prod-category').value,
      spec: document.getElementById('prod-spec').value.trim(),
      price: Number(document.getElementById('prod-price').value),
      stock: Number(document.getElementById('prod-stock').value),
      image: document.getElementById('prod-image').value.trim(),
      video: '',
      description: document.getElementById('prod-desc').value.trim()
    };

    if (idVal) {
      const idx = products.findIndex((p) => p.id === idVal);
      if (idx !== -1) products[idx] = payload;
    } else {
      products.unshift(payload);
    }

    saveProducts(products);
    renderAllAdminViews();

    const modalEl = document.getElementById('productFormModal');
    bootstrap.Modal.getInstance(modalEl)?.hide();
  });
}

function openProductModal(product) {
  const modalEl = document.getElementById('productFormModal');
  const titleEl = document.getElementById('productFormTitle');

  if (product) {
    titleEl.textContent = `EDIT PRODUK — ${product.id}`;
    document.getElementById('prod-id').value = product.id;
    document.getElementById('prod-name').value = product.name;
    document.getElementById('prod-category').value = product.category;
    document.getElementById('prod-spec').value = product.spec;
    document.getElementById('prod-price').value = product.price;
    document.getElementById('prod-stock').value = product.stock;
    document.getElementById('prod-image').value = product.image;
    document.getElementById('prod-desc').value = product.description;
  } else {
    titleEl.textContent = 'TAMBAH PRODUK BARU';
    document.getElementById('product-crud-form').reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('prod-image').value = 'assets/img/roadbike-1.jpg';
  }

  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

function setupResetButton() {
  document.getElementById('btn-reset-demo')?.addEventListener('click', () => {
    if (!confirm('Kembalikan seluruh produk & riwayat transaksi ke data awal?')) return;
    resetStore();
    renderAllAdminViews();
  });
}