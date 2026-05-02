import { t } from '../../utils/i18n.js';

export function renderAttentionTest(container, onComplete) {
  let phase = 'trail';
  let trailScore = 0;
  let digitScore = 0;
  let startTime = Date.now();

  function showTrailTest() {
    const NODES = 10;
    const positions = [];
    // Generate non-overlapping positions
    for (let i = 0; i < NODES; i++) {
      let x, y, valid;
      do {
        x = 40 + Math.random() * 320;
        y = 40 + Math.random() * 320;
        valid = positions.every(p => Math.hypot(p.x - x, p.y - y) > 55);
      } while (!valid);
      positions.push({ x, y, num: i + 1 });
    }

    container.innerHTML = `
      <div class="test-page fade-in">
        <div class="test-header"><h1>${t('test.attention')}</h1><p>Part 1: Trail Making</p></div>
        <div class="test-progress"><div class="step active"></div><div class="step"></div></div>
        <div class="test-card glass-card">
          <div class="test-instructions"><strong>${t('test.trail.instruction')}</strong></div>
          <div class="trail-canvas-container" style="max-width:400px;margin:0 auto">
            <canvas id="trail-canvas" width="400" height="400"></canvas>
          </div>
          <div style="text-align:center;margin-top:12px;color:var(--text-muted)" id="trail-status">Click number 1 to start</div>
        </div>
      </div>`;

    const canvas = document.getElementById('trail-canvas');
    const ctx = canvas.getContext('2d');
    let currentTarget = 1;
    let connected = [];
    let trailStartTime = Date.now();

    function drawNodes() {
      ctx.clearRect(0, 0, 400, 400);
      // Draw connections
      ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 2;
      for (let i = 1; i < connected.length; i++) {
        ctx.beginPath();
        ctx.moveTo(connected[i-1].x, connected[i-1].y);
        ctx.lineTo(connected[i].x, connected[i].y);
        ctx.stroke();
      }
      // Draw nodes
      positions.forEach(p => {
        const isDone = p.num < currentTarget;
        const isCurrent = p.num === currentTarget;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 20, 0, Math.PI * 2);
        ctx.fillStyle = isDone ? '#06d6a0' : isCurrent ? '#4cc9f0' : 'rgba(255,255,255,0.1)';
        ctx.fill();
        ctx.strokeStyle = isCurrent ? '#4cc9f0' : 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = isDone ? '#0a0e1a' : '#f0f4ff';
        ctx.font = 'bold 14px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(p.num, p.x, p.y);
      });
    }

    drawNodes();

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = 400 / rect.width; const sy = 400 / rect.height;
      const cx = (e.clientX - rect.left) * sx;
      const cy = (e.clientY - rect.top) * sy;

      const target = positions.find(p => p.num === currentTarget);
      if (target && Math.hypot(cx - target.x, cy - target.y) < 25) {
        connected.push(target);
        currentTarget++;
        document.getElementById('trail-status').textContent = currentTarget <= NODES ? `Click number ${currentTarget}` : 'Complete!';
        drawNodes();
        if (currentTarget > NODES) {
          const elapsed = Date.now() - trailStartTime;
          trailScore = Math.max(0, Math.min(100, Math.round(100 - (elapsed / 300))));
          setTimeout(showDigitSpan, 800);
        }
      }
    });
  }

  function showDigitSpan() {
    phase = 'digit';
    let level = 3;
    let digitCorrect = 0;
    let totalAttempts = 0;
    const MAX_LEVEL = 8;

    function runLevel() {
      if (level > MAX_LEVEL || totalAttempts >= 5) {
        digitScore = Math.round((digitCorrect / totalAttempts) * 100);
        const totalScore = Math.round(trailScore * 0.5 + digitScore * 0.5);
        const elapsed = Date.now() - startTime;
        onComplete({ score: totalScore, max_score: 100, response_time_ms: elapsed, raw_data: { trail_score: trailScore, digit_score: digitScore } });
        return;
      }

      const digits = Array.from({ length: level }, () => Math.floor(Math.random() * 9) + 1);
      let showIndex = 0;

      container.innerHTML = `
        <div class="test-page fade-in">
          <div class="test-header"><h1>${t('test.attention')}</h1><p>Part 2: Digit Span (Level ${level - 2})</p></div>
          <div class="test-progress"><div class="step done"></div><div class="step active"></div></div>
          <div class="test-card glass-card">
            <div class="test-instructions"><strong>${t('test.digit.instruction')}</strong></div>
            <div class="digit-display" id="digit-display">${digits[0]}</div>
          </div>
        </div>`;

      const interval = setInterval(() => {
        showIndex++;
        if (showIndex >= digits.length) {
          clearInterval(interval);
          setTimeout(() => showDigitInput(digits), 500);
          return;
        }
        document.getElementById('digit-display').textContent = digits[showIndex];
      }, 1000);
    }

    function showDigitInput(digits) {
      container.innerHTML = `
        <div class="test-page fade-in">
          <div class="test-header"><h1>${t('test.attention')}</h1><p>Type the digits in order</p></div>
          <div class="test-progress"><div class="step done"></div><div class="step active"></div></div>
          <div class="test-card glass-card">
            <div class="form-group">
              <input type="text" id="digit-input" class="form-input" placeholder="Enter digits..." autofocus style="text-align:center;font-size:1.5rem;letter-spacing:8px">
            </div>
            <button class="btn btn-primary btn-block" id="digit-submit">${t('test.submit')}</button>
          </div>
        </div>`;

      document.getElementById('digit-submit').addEventListener('click', () => {
        const entered = document.getElementById('digit-input').value.trim();
        const correct = digits.join('');
        totalAttempts++;
        if (entered === correct) { digitCorrect++; level++; }
        runLevel();
      });
      document.getElementById('digit-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') document.getElementById('digit-submit').click();
      });
    }

    runLevel();
  }

  showTrailTest();
}
