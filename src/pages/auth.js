import { t, LANGUAGES } from '../utils/i18n.js';
import { api } from '../utils/api.js';

export function renderAuth(container) {
  let isLogin = true;

  function render() {
    container.innerHTML = `
      <div class="auth-page">
        <div class="auth-card glass-card fade-in">
          <h2>${isLogin ? t('auth.login') : t('auth.register')}</h2>
          <p class="auth-subtitle">${isLogin ? t('auth.login.subtitle') : t('auth.register.subtitle')}</p>
          <form id="auth-form">
            ${!isLogin ? `
              <div class="form-group">
                <label for="fullname">${t('auth.fullname')}</label>
                <input type="text" id="fullname" class="form-input" placeholder="John Doe" required>
              </div>
              <div class="form-group">
                <label for="email">${t('auth.email')}</label>
                <input type="email" id="email" class="form-input" placeholder="you@example.com" required>
              </div>
            ` : ''}
            <div class="form-group">
              <label for="username">${t('auth.username')}</label>
              <input type="text" id="username" class="form-input" placeholder="username" required>
            </div>
            <div class="form-group">
              <label for="password">${t('auth.password')}</label>
              <input type="password" id="password" class="form-input" placeholder="••••••••" required minlength="6">
            </div>
            ${!isLogin ? `
              <div style="display:flex;gap:12px">
                <div class="form-group" style="flex:1">
                  <label for="age">${t('auth.age')}</label>
                  <input type="number" id="age" class="form-input" placeholder="65" min="18" max="120">
                </div>
                <div class="form-group" style="flex:2">
                  <label for="language_pref">${t('auth.language')}</label>
                  <select id="language_pref" class="form-select">
                    ${LANGUAGES.map(l => `<option value="${l.code}">${l.name}</option>`).join('')}
                  </select>
                </div>
              </div>
            ` : ''}
            <div id="auth-error" class="form-error" style="margin-bottom:12px;display:none"></div>
            <button type="submit" class="btn btn-primary btn-block btn-lg" id="auth-submit-btn">
              ${isLogin ? t('auth.login') : t('auth.register')}
            </button>
          </form>
          <div class="auth-toggle">
            ${isLogin ? t('auth.no_account') : t('auth.has_account')}
            <a href="#" id="auth-toggle-link"> ${isLogin ? t('auth.register') : t('auth.login')}</a>
          </div>
        </div>
      </div>
    `;

    document.getElementById('auth-toggle-link')?.addEventListener('click', (e) => {
      e.preventDefault();
      isLogin = !isLogin;
      render();
    });

    document.getElementById('auth-form')?.addEventListener('submit', handleSubmit);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errEl = document.getElementById('auth-error');
    const btn = document.getElementById('auth-submit-btn');
    errEl.style.display = 'none';
    btn.disabled = true;
    btn.textContent = t('loading');

    try {
      let data;
      if (isLogin) {
        data = await api.login({
          username: document.getElementById('username').value.trim(),
          password: document.getElementById('password').value,
        });
      } else {
        data = await api.register({
          username: document.getElementById('username').value.trim(),
          email: document.getElementById('email').value.trim(),
          password: document.getElementById('password').value,
          full_name: document.getElementById('fullname').value.trim(),
          age: parseInt(document.getElementById('age')?.value) || null,
          language_preference: document.getElementById('language_pref')?.value || 'en',
        });
      }
      window.currentUser = data.user;
      window.location.hash = '#/dashboard';
    } catch (err) {
      errEl.textContent = err.message;
      errEl.style.display = 'block';
      btn.disabled = false;
      btn.textContent = isLogin ? t('auth.login') : t('auth.register');
    }
  }

  render();
}
