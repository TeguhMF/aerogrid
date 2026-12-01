import { getProducts, formatRupiah } from '../data/store.js';

let activeCategory = 'all';
let searchQuery = '';

export function initCatalog(onAddToCart) {
  renderFilterButtons(onAddToCart);
  renderProductGrid(onAddToCart);
  setupSearchAndQuickLinks(onAddToCart);
}

export function refreshCatalog(onAddToCart) {
  renderProductGrid(onAddToCart);
}

function renderFilterButtons(onAddToCart) {
  const filterBar = document.getElementById('catalog-filter-bar');
  if (!filterBar) return;

  const categories = [
    { id: 'all', label: 'Semua' },
    { id: 'Road Bike', label: 'Road Bike' },
    { id: 'Fixie', label: 'Fixie' },
    { id: 'Wheelset & Parts', label: 'Wheelset & Parts' }
  ];

  filterBar.innerHTML = categories
    .map(
      (cat) => `
      <button
        type="button"
        class="btn btn-sm rounded-pill px-3 fw-semibold ${
          activeCategory === cat.id ? 'text-white' : 'btn-outline-secondary'
        }"
        style="${
          activeCategory === cat.id
            ? 'background-color: var(--navy-deep); border-color: var(--navy-deep);'
            : ''
        }"
        data-filter-cat="${cat.id}"
      >
        ${cat.label}
      </button>
    `
    )
    .join('');

  filterBar.querySelectorAll('[data-filter-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filterCat;
      renderFilterButtons(onAddToCart);
      renderProductGrid(onAddToCart);
    });
  });
}

function setupSearchAndQuickLinks(onAddToCart) {
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      renderProductGrid(onAddToCart);
    });
  }

  // Link kategori di Navbar Hero
  document.querySelectorAll('[data-quick-cat]').forEach((link) => {
    link.addEventListener('click', () => {
      activeCategory = link.dataset.quickCat;
      renderFilterButtons(onAddToCart);
      renderProductGrid(onAddToCart);
    });
  });
}

function renderProductGrid(onAddToCart) {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  const products = getProducts();
  const filtered = products.filter((item) => {
    const matchCat = activeCategory === 'all' || item.category === activeCategory;
    const matchSearch =
      item.name.toLowerCase().includes(searchQuery) ||
      item.spec.toLowerCase().includes(searchQuery) ||
      item.category.toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-12 text-center py-5">
        <p class="text-muted mb-0">Produk tidak ditemukan untuk filter atau kata kunci tersebut.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((product) => {
      const isOut = product.stock <= 0;
      const fallbackImg =
        'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80';

      return `
        <div class="col-md-6 col-lg-4">
          <article class="product-card h-100 d-flex flex-column">
            <div class="product-thumb-wrap">
              <img
                src="${product.image}"
                alt="${product.name}"
                onerror="this.onerror=null; this.src='${fallbackImg}';"
              >
              <span
                class="position-absolute top-0 start-0 m-3 badge rounded-pill px-3 py-2"
                style="background-color: var(--navy-deep); color: #fff; font-size: 0.72rem;"
              >
                ${product.category}
              </span>
            </div>

            <div class="p-4 d-flex flex-column flex-grow-1">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="small fw-semibold" style="color: var(--court-blue-bright);">
                  ${product.spec}
                </span>
                <span class="small ${isOut ? 'text-danger fw-bold' : 'text-muted'}">
                  ${isOut ? 'Stok Habis' : `Stok: ${product.stock}`}
                </span>
              </div>

              <h3 class="font-display fw-bold h4 mb-2">${product.name}</h3>
              <p class="small text-muted mb-4 flex-grow-1">${product.description}</p>

              <div class="d-flex justify-content-between align-items-center pt-3 border-top">
                <div>
                  <span class="d-block text-muted" style="font-size: 0.72rem;">Harga Unit</span>
                  <span class="price-tabular fs-5" style="color: var(--navy-deep);">
                    ${formatRupiah(product.price)}
                  </span>
                </div>

                <button
                  type="button"
                  class="btn-pill-yellow btn-pill-yellow-sm"
                  data-add-id="${product.id}"
                  ${isOut ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}
                >
                  ${isOut ? 'HABIS' : '+ KERANJANG'}
                </button>
              </div>
            </div>
          </article>
        </div>
      `;
    })
    .join('');

  // Event tombol + Keranjang
  grid.querySelectorAll('[data-add-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (typeof onAddToCart === 'function') {
        onAddToCart(btn.dataset.addId);
      }
    });
  });
}