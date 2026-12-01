import { initStore } from './data/store.js';
import { initAdminPanel } from './components/admin-panel.js';

document.addEventListener('DOMContentLoaded', () => {
  initStore();
  initAdminPanel();
});