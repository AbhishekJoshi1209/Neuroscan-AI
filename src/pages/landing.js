import { t } from '../utils/i18n.js';

export function renderLanding(container) {
  container.innerHTML = `
    <div class="landing-hero fade-in">
      <h1>${t('landing.title')}</h1>
      <p class="subtitle">${t('landing.subtitle')}</p>
      <div class="landing-cta">
        <a href="#/auth" class="btn btn-primary btn-lg">${t('landing.cta')} →</a>
        <a href="#landing-features" class="btn btn-secondary btn-lg">${t('landing.learn')}</a>
      </div>
    </div>

    <section class="features-section" id="landing-features">
      <h2>${t('landing.how.title')}</h2>
      <div class="features-grid">
        <div class="feature-card glass-card slide-up">
          <div class="feature-icon">🧠</div>
          <h3>${t('landing.feat1.title')}</h3>
          <p>${t('landing.feat1.desc')}</p>
        </div>
        <div class="feature-card glass-card slide-up" style="animation-delay:0.1s">
          <div class="feature-icon">🎯</div>
          <h3>${t('landing.feat2.title')}</h3>
          <p>${t('landing.feat2.desc')}</p>
        </div>
        <div class="feature-card glass-card slide-up" style="animation-delay:0.2s">
          <div class="feature-icon">🗣️</div>
          <h3>${t('landing.feat3.title')}</h3>
          <p>${t('landing.feat3.desc')}</p>
        </div>
        <div class="feature-card glass-card slide-up" style="animation-delay:0.3s">
          <div class="feature-icon">📐</div>
          <h3>${t('landing.feat4.title')}</h3>
          <p>${t('landing.feat4.desc')}</p>
        </div>
      </div>
    </section>

    <section class="features-section">
      <h2>How It Works</h2>
      <div class="features-grid">
        <div class="feature-card glass-card">
          <div class="feature-icon" style="background:linear-gradient(135deg,rgba(6,214,160,0.2),rgba(76,201,240,0.1))">1</div>
          <h3>Create Account</h3>
          <p>${t('landing.how.step1')}</p>
        </div>
        <div class="feature-card glass-card">
          <div class="feature-icon" style="background:linear-gradient(135deg,rgba(76,201,240,0.2),rgba(123,97,255,0.1))">2</div>
          <h3>Take Assessments</h3>
          <p>${t('landing.how.step2')}</p>
        </div>
        <div class="feature-card glass-card">
          <div class="feature-icon" style="background:linear-gradient(135deg,rgba(123,97,255,0.2),rgba(247,37,133,0.1))">3</div>
          <h3>AI Analysis</h3>
          <p>${t('landing.how.step3')}</p>
        </div>
        <div class="feature-card glass-card">
          <div class="feature-icon" style="background:linear-gradient(135deg,rgba(247,37,133,0.2),rgba(6,214,160,0.1))">4</div>
          <h3>Get Results</h3>
          <p>${t('landing.how.step4')}</p>
        </div>
      </div>
    </section>

    <footer style="text-align:center;padding:40px;color:var(--text-muted);font-size:0.8rem;border-top:1px solid var(--border-glass)">
      <p>NeuroScan AI — Cognitive Screening Tool for Research & Education Purposes</p>
      <p style="margin-top:8px">This tool is not a medical diagnostic device. Consult a healthcare professional for clinical evaluation.</p>
    </footer>
  `;
}
