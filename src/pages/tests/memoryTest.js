import { t } from '../../utils/i18n.js';

const WORD_LISTS = {
  en: ['apple', 'river', 'silver', 'table', 'garden', 'mountain', 'pencil', 'window', 'bridge', 'forest'],
  hi: ['सेब', 'नदी', 'चांदी', 'मेज़', 'बगीचा', 'पहाड़', 'पेंसिल', 'खिड़की', 'पुल', 'जंगल'],
};

export function renderMemoryTest(container, onComplete) {
  const lang = localStorage.getItem('lang') || 'en';
  const words = (WORD_LISTS[lang] || WORD_LISTS.en).sort(() => Math.random() - 0.5).slice(0, 8);
  let phase = 'memorize'; // memorize -> recall -> pattern_show -> pattern_recall
  let wordScore = 0;
  let patternScore = 0;
  let startTime = Date.now();
  let patternGrid = [];
  let userGrid = [];
  const GRID_SIZE = 4;
  const PATTERN_COUNT = 6;

  function showMemorize() {
    let wordIndex = 0;
    container.innerHTML = `
      <div class="test-page fade-in">
        <div class="test-header"><h1>${t('test.memory')}</h1><p>Part 1: ${t('test.memorize')}</p></div>
        <div class="test-progress"><div class="step active"></div><div class="step"></div><div class="step"></div><div class="step"></div></div>
        <div class="test-card glass-card">
          <div class="test-instructions"><strong>${t('test.memorize')}</strong> — Each word will appear for 2 seconds.</div>
          <div class="word-display" id="word-display">${words[0]}</div>
          <div style="text-align:center;color:var(--text-muted)" id="word-counter">1 / ${words.length}</div>
        </div>
      </div>`;

    const interval = setInterval(() => {
      wordIndex++;
      if (wordIndex >= words.length) {
        clearInterval(interval);
        setTimeout(showRecall, 500);
        return;
      }
      document.getElementById('word-display').textContent = words[wordIndex];
      document.getElementById('word-counter').textContent = `${wordIndex + 1} / ${words.length}`;
    }, 2000);
  }

  function showRecall() {
    phase = 'recall';
    container.innerHTML = `
      <div class="test-page fade-in">
        <div class="test-header"><h1>${t('test.memory')}</h1><p>Part 1: ${t('test.recall')}</p></div>
        <div class="test-progress"><div class="step done"></div><div class="step active"></div><div class="step"></div><div class="step"></div></div>
        <div class="test-card glass-card">
          <div class="test-instructions"><strong>${t('test.recall')}</strong> — Type each word you remember and press Enter.</div>
          <div id="recalled-words" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:20px"></div>
          <div class="form-group">
            <input type="text" id="recall-input" class="form-input" placeholder="Type a word..." autofocus>
          </div>
          <button class="btn btn-primary btn-block" id="recall-done">${t('test.next')} — Pattern Test →</button>
        </div>
      </div>`;

    const recalledWords = new Set();
    const input = document.getElementById('recall-input');
    const wordsDiv = document.getElementById('recalled-words');

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && input.value.trim()) {
        const word = input.value.trim().toLowerCase();
        if (!recalledWords.has(word)) {
          recalledWords.add(word);
          wordsDiv.innerHTML += `<span style="padding:6px 14px;background:rgba(6,214,160,0.15);border-radius:20px;font-size:0.85rem;color:var(--accent-cyan)">${word}</span>`;
        }
        input.value = '';
      }
    });

    document.getElementById('recall-done').addEventListener('click', () => {
      const lowWords = words.map(w => w.toLowerCase());
      recalledWords.forEach(w => { if (lowWords.includes(w)) wordScore++; });
      showPatternMemoize();
    });
  }

  function generatePattern() {
    patternGrid = Array(GRID_SIZE * GRID_SIZE).fill(false);
    const indices = [];
    while (indices.length < PATTERN_COUNT) {
      const i = Math.floor(Math.random() * GRID_SIZE * GRID_SIZE);
      if (!indices.includes(i)) indices.push(i);
    }
    indices.forEach(i => patternGrid[i] = true);
  }

  function renderGrid(cells, interactive = false) {
    return `<div class="pattern-grid" style="grid-template-columns:repeat(${GRID_SIZE},1fr);max-width:250px">
      ${cells.map((active, i) => `<div class="pattern-cell ${active ? 'active' : ''}" data-idx="${i}" style="width:55px;height:55px"></div>`).join('')}
    </div>`;
  }

  function showPatternMemoize() {
    generatePattern();
    container.innerHTML = `
      <div class="test-page fade-in">
        <div class="test-header"><h1>${t('test.memory')}</h1><p>Part 2: ${t('test.pattern.memorize')}</p></div>
        <div class="test-progress"><div class="step done"></div><div class="step done"></div><div class="step active"></div><div class="step"></div></div>
        <div class="test-card glass-card">
          <div class="test-instructions"><strong>${t('test.pattern.memorize')}</strong> — Remember the highlighted cells. You have 5 seconds.</div>
          ${renderGrid(patternGrid)}
          <div class="timer-display" id="pattern-timer">5</div>
        </div>
      </div>`;

    let countdown = 5;
    const timer = setInterval(() => {
      countdown--;
      const el = document.getElementById('pattern-timer');
      if (el) el.textContent = countdown;
      if (countdown <= 0) { clearInterval(timer); showPatternRecall(); }
    }, 1000);
  }

  function showPatternRecall() {
    userGrid = Array(GRID_SIZE * GRID_SIZE).fill(false);
    container.innerHTML = `
      <div class="test-page fade-in">
        <div class="test-header"><h1>${t('test.memory')}</h1><p>Part 2: ${t('test.pattern.reproduce')}</p></div>
        <div class="test-progress"><div class="step done"></div><div class="step done"></div><div class="step done"></div><div class="step active"></div></div>
        <div class="test-card glass-card">
          <div class="test-instructions"><strong>${t('test.pattern.reproduce')}</strong> — Click the cells that were highlighted.</div>
          ${renderGrid(userGrid, true)}
          <button class="btn btn-primary btn-block" id="pattern-done" style="margin-top:20px">${t('test.submit')}</button>
        </div>
      </div>`;

    container.querySelectorAll('.pattern-cell').forEach(cell => {
      cell.addEventListener('click', () => {
        const idx = parseInt(cell.dataset.idx);
        userGrid[idx] = !userGrid[idx];
        cell.classList.toggle('active');
      });
    });

    document.getElementById('pattern-done').addEventListener('click', () => {
      let correct = 0;
      for (let i = 0; i < patternGrid.length; i++) {
        if (patternGrid[i] === userGrid[i]) correct++;
      }
      patternScore = Math.round((correct / patternGrid.length) * 100);
      const totalScore = Math.round(((wordScore / words.length) * 50) + (patternScore * 0.5));
      const elapsed = Date.now() - startTime;
      onComplete({ score: totalScore, max_score: 100, response_time_ms: elapsed, raw_data: { word_score: wordScore, word_total: words.length, pattern_score: patternScore } });
    });
  }

  showMemorize();
}
