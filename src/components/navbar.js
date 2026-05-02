import { t, LANGUAGES, getCurrentLanguage, setLanguage } from '../utils/i18n.js';
import { api } from '../utils/api.js';

export function renderNavbar(container, user) {
  if (!user) { container.innerHTML = ''; return; }

  const initials = user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U';

  container.innerHTML = `
    <nav class="navbar" id="main-navbar">
      <a href="#/dashboard" class="navbar-logo">
        <div class="logo-icon">🧠</div>
        <span>NeuroScan</span>
      </a>
      <ul class="navbar-links">
        <li><a href="#/dashboard" data-page="dashboard">${t('nav.dashboard')}</a></li>
        <li><a href="#/tests" data-page="tests">${t('nav.tests')}</a></li>
        <li><a href="#/results" data-page="results">${t('nav.results')}</a></li>
      </ul>
      <div class="navbar-actions">
        <div class="lang-selector">
          <select id="lang-select" aria-label="Language">
            ${LANGUAGES.map(l => `<option value="${l.code}" ${l.code === getCurrentLanguage() ? 'selected' : ''}>${l.name}</option>`).join('')}
          </select>
        </div>
        <div class="navbar-user" id="navbar-user-btn">
          <div class="navbar-avatar">${initials}</div>
          <span style="font-size:0.85rem;color:var(--text-secondary)">${user.full_name?.split(' ')[0] || user.username}</span>
        </div>
        <button class="btn btn-sm btn-secondary" id="logout-btn">${t('nav.logout')}</button>
      </div>
    </nav>
  `;

  // Scroll effect
  window.addEventListener('scroll', () => {
    const nav = document.getElementById('main-navbar');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
  });

  // Active link
  const currentHash = window.location.hash.slice(2).split('/')[0] || 'dashboard';
  container.querySelectorAll('.navbar-links a').forEach(a => {
    if (a.dataset.page === currentHash) a.classList.add('active');
  });

  // Language
  document.getElementById('lang-select')?.addEventListener('change', async (e) => {
    setLanguage(e.target.value);
    try { await api.updateLanguage(e.target.value); } catch(err) { /* ignore */ }
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

  // Logout
  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    try { await api.logout(); } catch(e) { /* ignore */ }
    window.currentUser = null;
    window.location.hash = '#/';
  });
}
