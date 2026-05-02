import { t } from '../utils/i18n.js';
import { api } from '../utils/api.js';
import { initNeuralNetwork, disposeNeuralNetwork } from '../three/neuralNetwork.js';

export async function renderResults(container, sessionId) {
  container.innerHTML = `<div class="results-page fade-in"><div class="spinner"></div></div>`;

  try {
    let session, results;

    if (sessionId) {
      const data = await api.getSessionDetail(sessionId);
      session = data.session;
      results = data.results;
    } else {
      const data = await api.getLatest();
      if (!data.latest) {
        container.innerHTML = `<div class="results-page fade-in"><div class="empty-state"><span class="empty-icon">📋</span><p>No completed assessments yet.</p><a href="#/tests" class="btn btn-primary" style="margin-top:16px">Take Assessment</a></div></div>`;
        return;
      }
      session = data.latest;
      results = data.results;
      sessionId = session.session_id;
    }

    const riskLevel = session.risk_level || 'low';
    const score = session.composite_score || 0;
    const domains = session.domain_scores || {};
    const riskColorVar = `var(--risk-${riskLevel})`;

    // Get history for trend
    const historyData = await api.getHistory();
    const completedSessions = (historyData.sessions || []).filter(s => s.composite_score !== null).reverse();

    container.innerHTML = `
      <div class="results-page fade-in">
        <div class="test-header">
          <h1>${t('results.title')}</h1>
          <p>Session #${sessionId} — ${new Date(session.session_date || session.completed_at).toLocaleDateString(undefined, { year:'numeric', month:'long', day:'numeric' })}</p>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:30px">
          <div class="glass-card" style="padding:30px;text-align:center">
            <div class="risk-gauge">
              <div class="risk-gauge-circle" style="border-color:${riskColorVar}">
                <div class="risk-gauge-value" style="color:${riskColorVar}">${score}</div>
                <div class="risk-gauge-label">${t(`results.${riskLevel}`)}</div>
              </div>
            </div>
            <p style="color:var(--text-secondary);font-size:0.85rem">${t('results.composite')}</p>
          </div>
          <div class="glass-card" style="padding:30px;position:relative;overflow:hidden;min-height:260px" id="neural-viz-container">
          </div>
        </div>

        <div class="glass-card" style="padding:30px;margin-bottom:24px">
          <h3 style="font-family:var(--font-display);margin-bottom:20px">${t('results.domains')}</h3>
          <div class="domain-bars">
            ${Object.entries(domains).map(([key, val]) => {
              const perf = val.performance || val;
              const label = key.charAt(0).toUpperCase() + key.slice(1);
              const barColor = perf >= 80 ? 'var(--risk-low)' : perf >= 60 ? 'var(--risk-moderate)' : 'var(--risk-high)';
              return `
                <div class="domain-bar-item">
                  <div class="domain-bar-label"><span>${label}</span><span>${typeof perf === 'number' ? perf + '%' : perf}</span></div>
                  <div class="domain-bar-track"><div class="domain-bar-fill" style="width:${perf}%;background:${barColor}"></div></div>
                </div>`;
            }).join('')}
          </div>
        </div>

        ${session.recommendation ? `
          <div class="recommendation-card glass-card">
            <h3>📋 ${t('results.recommendation')}</h3>
            <p>${session.recommendation}</p>
          </div>
        ` : ''}

        ${completedSessions.length > 1 ? `
          <div class="glass-card" style="padding:30px;margin-bottom:24px">
            <h3 style="font-family:var(--font-display);margin-bottom:20px">${t('results.trend')}</h3>
            <div class="trend-chart" id="trend-chart">
              <svg viewBox="0 0 ${completedSessions.length * 80} 200" preserveAspectRatio="none">
                <polyline
                  fill="none" stroke="url(#trendGrad)" stroke-width="2"
                  points="${completedSessions.map((s, i) => `${i * 80 + 40},${200 - s.composite_score * 2}`).join(' ')}"
                />
                <defs><linearGradient id="trendGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#06d6a0"/>
                  <stop offset="100%" stop-color="#7b61ff"/>
                </linearGradient></defs>
                ${completedSessions.map((s, i) => `
                  <circle cx="${i * 80 + 40}" cy="${200 - s.composite_score * 2}" r="4" fill="${s.risk_level === 'low' ? '#06d6a0' : s.risk_level === 'moderate' ? '#fbbf24' : '#ef4444'}"/>
                `).join('')}
              </svg>
            </div>
          </div>
        ` : ''}

        <div style="text-align:center;margin-top:30px">
          <a href="#/dashboard" class="btn btn-secondary">${t('back')} to Dashboard</a>
          <a href="#/tests" class="btn btn-primary" style="margin-left:12px">New Assessment</a>
        </div>
      </div>
    `;

    // Init neural network viz
    const vizContainer = document.getElementById('neural-viz-container');
    if (vizContainer) {
      setTimeout(() => initNeuralNetwork(vizContainer, riskLevel), 100);
    }

    // Animate domain bars
    setTimeout(() => {
      document.querySelectorAll('.domain-bar-fill').forEach(bar => {
        bar.style.width = bar.style.width; // trigger reflow
      });
    }, 200);

  } catch (err) {
    container.innerHTML = `<div class="results-page fade-in"><div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p><a href="#/dashboard" class="btn btn-secondary" style="margin-top:16px">${t('back')}</a></div></div>`;
  }
}

export function cleanupResults() {
  disposeNeuralNetwork();
}
