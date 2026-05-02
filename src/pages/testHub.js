import { t } from '../utils/i18n.js';
import { api } from '../utils/api.js';
import { renderMemoryTest } from './tests/memoryTest.js';
import { renderAttentionTest } from './tests/attentionTest.js';
import { renderSpeechTest } from './tests/speechTest.js';
import { renderVisuospatialTest } from './tests/visuospatialTest.js';

let currentSessionId = null;
let completedTests = new Set();

export async function renderTestHub(container) {
  completedTests = new Set();
  currentSessionId = null;

  function renderHub() {
    container.innerHTML = `
      <div class="test-hub fade-in">
        <h1>🧠 ${t('test.hub.title')}</h1>
        <p class="hub-subtitle">${t('test.hub.subtitle')}</p>
        <div class="test-cards-grid">
          <div class="test-type-card glass-card ${completedTests.has('memory') ? 'completed' : ''}" data-test="memory">
            <span class="test-icon">🧩</span>
            <h3>${t('test.memory')}</h3>
            <p>${t('test.memory.desc')}</p>
          </div>
          <div class="test-type-card glass-card ${completedTests.has('attention') ? 'completed' : ''}" data-test="attention">
            <span class="test-icon">🎯</span>
            <h3>${t('test.attention')}</h3>
            <p>${t('test.attention.desc')}</p>
          </div>
          <div class="test-type-card glass-card ${completedTests.has('speech') ? 'completed' : ''}" data-test="speech">
            <span class="test-icon">🗣️</span>
            <h3>${t('test.speech')}</h3>
            <p>${t('test.speech.desc')}</p>
          </div>
          <div class="test-type-card glass-card ${completedTests.has('visuospatial') ? 'completed' : ''}" data-test="visuospatial">
            <span class="test-icon">📐</span>
            <h3>${t('test.visuospatial')}</h3>
            <p>${t('test.visuospatial.desc')}</p>
          </div>
        </div>
        <div style="text-align:center;margin-top:20px">
          <p style="color:var(--text-muted);margin-bottom:16px">${completedTests.size}/4 tests completed</p>
          ${completedTests.size === 4 ? `
            <button class="btn btn-primary btn-lg" id="finish-assessment">${t('test.finish')} →</button>
          ` : `
            <p style="color:var(--text-secondary);font-size:0.85rem">Click a test card to begin</p>
          `}
        </div>
      </div>`;

    container.querySelectorAll('.test-type-card').forEach(card => {
      card.addEventListener('click', async () => {
        const testType = card.dataset.test;
        if (completedTests.has(testType)) return;

        // Create session if not exists
        if (!currentSessionId) {
          try {
            const res = await api.createSession('full');
            currentSessionId = res.session_id;
          } catch (err) {
            alert('Failed to start session: ' + err.message);
            return;
          }
        }

        runTest(testType);
      });
    });

    document.getElementById('finish-assessment')?.addEventListener('click', async () => {
      try {
        const res = await api.completeSession(currentSessionId);
        window.location.hash = `#/results/${currentSessionId}`;
      } catch (err) {
        alert('Error: ' + err.message);
      }
    });
  }

  function runTest(type) {
    const onComplete = async (result) => {
      try {
        await api.submitTest({
          session_id: currentSessionId,
          test_type: type,
          ...result
        });
        completedTests.add(type);
      } catch (err) {
        alert('Failed to submit: ' + err.message);
      }
      renderHub();
    };

    switch (type) {
      case 'memory': renderMemoryTest(container, onComplete); break;
      case 'attention': renderAttentionTest(container, onComplete); break;
      case 'speech': renderSpeechTest(container, onComplete); break;
      case 'visuospatial': renderVisuospatialTest(container, onComplete); break;
    }
  }

  renderHub();
}
