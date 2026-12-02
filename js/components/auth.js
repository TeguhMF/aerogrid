const USER_KEY = 'aerogrid_visitor_v1';
const ADMIN_SESSION_KEY = 'aerogrid_admin_auth_v1';

const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'aerogrid123'
};

export function getVisitorProfile() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) || null;
  } catch {
    return null;
  }
}

export function initAuth() {
  ensureAuthModal();
  updateNavbarProfileUI();
}

function updateNavbarProfileUI() {
  const labelEl = document.getElementById('nav-profile-label');
  if (!labelEl) return;

  const visitor = getVisitorProfile();
  if (visitor && visitor.name) {
    const firstName = visitor.name.trim().split(' ')[0];
    labelEl.textContent = firstName;
  } else {
    labelEl.textContent = 'Masuk';
  }
}

function ensureAuthModal() {
  const container = document.getElementById('modal-container') || document.body;
  if (document.getElementById('authModal')) return;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div class="modal fade" id="authModal" tabindex="-1" aria-labelledby="authModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
          <div class="modal-header bg-navy-deep text-white py-3">
            <div class="d-flex align-items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--bright-yellow)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="8" r="4"></circle>
                <path d="M20 21a8 8 0 0 0-16 0"></path>
              </svg>
              <div>
                <h5 class="modal-title font-display fw-bold mb-0" id="authModalLabel">AKUN AEROGRID</h5>
                <small class="text-white-50">Akses Member Pengunjung &amp; Pengelola Toko</small>
              </div>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Tutup"></button>
          </div>

          <div class="modal-body p-4">
            <ul class="nav nav-pills nav-fill bg-light p-1 rounded-pill mb-4" id="authTab" role="tablist">
              <li class="nav-item" role="presentation">
                <button class="nav-link active rounded-pill fw-semibold small" id="visitor-tab" data-bs-toggle="pill" data-bs-target="#visitor-pane" type="button" role="tab">
                  Pengunjung / Member
                </button>
              </li>
              <li class="nav-item" role="presentation">
                <button class="nav-link rounded-pill fw-semibold small" id="admin-tab" data-bs-toggle="pill" data-bs-target="#admin-pane" type="button" role="tab">
                  Admin Store
                </button>
              </li>
            </ul>

            <div class="tab-content" id="authTabContent">
              <!-- TAB 1: PENGUNJUNG -->
              <div class="tab-pane fade show active" id="visitor-pane" role="tabpanel">
                <div id="visitor-logged-in-box" class="d-none text-center py-2">
                  <div class="mx-auto mb-2 d-flex align-items-center justify-content-center rounded-circle" style="width: 54px; height: 54px; background: rgba(29, 78, 216, 0.1); color: var(--court-blue-bright);">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="8" r="4"></circle>
                      <path d="M20 21a8 8 0 0 0-16 0"></path>
                    </svg>
                  </div>
                  <h6 id="visitor-display-name" class="fw-bold mb-0">-</h6>
                  <small id="visitor-display-phone" class="text-muted d-block mb-3">-</small>
                  <p class="small text-muted bg-light p-2 rounded-3 mb-3">
                    Data profilmu otomatis terisi saat melakukan Checkout.
                  </p>
                  <button type="button" id="btn-visitor-logout" class="btn btn-outline-danger rounded-pill px-4 btn-sm fw-semibold">
                    Keluar Akun Pengunjung
                  </button>
                </div>

                <form id="visitor-login-form">
                  <div class="mb-3">
                    <label class="form-label small fw-semibold">Nama Lengkap</label>
                    <input type="text" id="vis-name" class="form-control" placeholder="Masukkan nama kamu" required>
                  </div>
                  <div class="mb-3">
                    <label class="form-label small fw-semibold">No. WhatsApp</label>
                    <input type="tel" id="vis-phone" class="form-control" placeholder="0812xxxxxxxx" required>
                  </div>
                  <div class="mb-3">
                    <label class="form-label small fw-semibold">Alamat Pengiriman (Opsional)</label>
                    <textarea id="vis-address" class="form-control" rows="2" placeholder="Simpan alamat untuk mempercepat checkout"></textarea>
                  </div>
                  <button type="submit" class="btn-pill-yellow w-100 justify-content-center">
                    MASUK SEBAGAI PENGUNJUNG <span>&rarr;</span>
                  </button>
                </form>
              </div>

              <!-- TAB 2: ADMIN -->
              <div class="tab-pane fade" id="admin-pane" role="tabpanel">
                <form id="admin-login-form">
                  <div id="admin-login-error" class="alert alert-danger py-2 small d-none" role="alert">
                    Username atau password admin salah.
                  </div>
                  <div class="mb-3">
                    <label class="form-label small fw-semibold">Username Admin</label>
                    <input type="text" id="adm-username" class="form-control" placeholder="Masukkan username" autocomplete="off" required>
                  </div>
                  <div class="mb-3">
                    <label class="form-label small fw-semibold">Password</label>
                    <input type="password" id="adm-password" class="form-control" placeholder="Masukkan password" required>
                  </div>
                  <button type="submit" class="btn btn-dark w-100 rounded-pill py-2 fw-bold" style="background-color: var(--navy-deep);">
                    MASUK KE DASHBOARD ADMIN &rarr;
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  container.appendChild(wrapper.firstElementChild);
  bindAuthEvents();
}

function bindAuthEvents() {
  const modalEl = document.getElementById('authModal');
  const visitorForm = document.getElementById('visitor-login-form');
  const loggedInBox = document.getElementById('visitor-logged-in-box');
  const logoutBtn = document.getElementById('btn-visitor-logout');
  const adminForm = document.getElementById('admin-login-form');
  const adminError = document.getElementById('admin-login-error');

  const syncVisitorPane = () => {
    const visitor = getVisitorProfile();
    if (visitor && visitor.name) {
      visitorForm.classList.add('d-none');
      loggedInBox.classList.remove('d-none');
      document.getElementById('visitor-display-name').textContent = visitor.name;
      document.getElementById('visitor-display-phone').textContent = visitor.phone || '-';
    } else {
      visitorForm.classList.remove('d-none');
      loggedInBox.classList.add('d-none');
    }
  };

  modalEl.addEventListener('show.bs.modal', () => {
    adminError.classList.add('d-none');
    syncVisitorPane();
  });

  visitorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const profile = {
      name: document.getElementById('vis-name').value.trim(),
      phone: document.getElementById('vis-phone').value.trim(),
      address: document.getElementById('vis-address').value.trim()
    };
    localStorage.setItem(USER_KEY, JSON.stringify(profile));
    updateNavbarProfileUI();
    syncVisitorPane();

    const instance = bootstrap.Modal.getInstance(modalEl);
    if (instance) instance.hide();
  });

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem(USER_KEY);
    visitorForm.reset();
    updateNavbarProfileUI();
    syncVisitorPane();
  });

  adminForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('adm-username').value.trim();
    const pass = document.getElementById('adm-password').value;

    if (user === ADMIN_CREDENTIALS.username && pass === ADMIN_CREDENTIALS.password) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      window.location.href = 'admin.html';
    } else {
      adminError.classList.remove('d-none');
    }
  });
}