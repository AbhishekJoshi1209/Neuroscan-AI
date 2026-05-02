import { t } from '../utils/i18n.js';
import { api } from '../utils/api.js';

export async function renderDashboard(container, user) {
  container.innerHTML = `<div class="dashboard fade-in"><div class="spinner"></div></div>`;

  try {
    const [statsData, latestData, historyData] = await Promise.all([
      api.getStats(), api.getLatest(), api.getHistory()
    ]);

    const stats = statsData;
    const latest = latestData.latest;
    const sessions = historyData.sessions || [];

    const riskColor = latest ? `var(--risk-${latest.risk_level})` : 'var(--text-muted)';
    const riskVal = latest ? latest.composite_score : '—';
    const riskLabel = latest ? t(`results.${latest.risk_level}`) : 'N/A';

    container.innerHTML = `
      <div class="dashboard fade-in">
        <div class="dashboard-header">
          <div>
            <p class="greeting">${t('dash.welcome')},</p>
            <h1>${user.full_name || user.username} 👋</h1>
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-card glass-card">
            <div class="stat-icon">📊</div>
            <div class="stat-value">${stats.total_assessments}</div>
            <div class="stat-label">${t('dash.assessments')}</div>
          </div>
          <div class="stat-card glass-card">
            <div class="stat-icon">🎯</div>
            <div class="stat-value" style="color:${riskColor}">${riskVal}</div>
            <div class="stat-label">${t('dash.latest_risk')}</div>
          </div>
          <div class="stat-card glass-card">
            <div class="stat-icon">📈</div>
            <div class="stat-value">${riskLabel}</div>
            <div class="stat-label">Risk Level</div>
          </div>
        </div>

        <div class="start-assessment-card glass-card">
          <h2>🧠 ${t('dash.start')}</h2>
          <p>${t('dash.start.desc')}</p>
          <a href="#/tests" class="btn btn-primary btn-lg">${t('dash.start')} →</a>
        </div>

        <div class="history-section">
          <h2>${t('dash.history')}</h2>
          <div class="history-list">
            ${sessions.length === 0 ? `
              <div class="empty-state glass-card">
                <span class="empty-icon">📋</span>
                <p>${t('dash.no_history')}</p>
              </div>
            ` : sessions.map(s => `
              <div class="history-item glass-card">
                <div>
                  <strong>Assessment #${s.session_id}</strong>
                  <div class="session-date">${new Date(s.session_date).toLocaleDateString(undefined, { year:'numeric', month:'short', day:'numeric' })}</div>
                </div>
                <div style="display:flex;align-items:center;gap:16px">
                  ${s.composite_score !== null ? `
                    <span class="risk-badge ${s.risk_level}">${s.risk_level} — ${s.composite_score}</span>
                  ` : '<span class="risk-badge" style="background:rgba(100,116,139,0.2);color:var(--text-muted)">In Progress</span>'}
                  ${s.status === 'completed' ? `<a href="#/results/${s.session_id}" class="btn btn-sm btn-secondary">${t('results.view')}</a>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div class="dashboard fade-in"><div class="empty-state"><span class="empty-icon">⚠️</span><p>${err.message}</p></div></div>`;
  }
}
