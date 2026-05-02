import { t } from '../../utils/i18n.js';

export function renderVisuospatialTest(container, onComplete) {
  let clockScore = 0;
  let startTime = Date.now();
  let drawing = false;
  let paths = [];
  let currentPath = [];

  function showClockTest() {
    container.innerHTML = `
      <div class="test-page fade-in">
        <div class="test-header"><h1>${t('test.visuospatial')}</h1><p>Clock Drawing Test</p></div>
        <div class="test-progress"><div class="step active"></div></div>
        <div class="test-card glass-card">
          <div class="test-instructions"><strong>${t('test.clock.instruction')}</strong><br>Draw the numbers 1-12 in correct positions and draw the hour and minute hands.</div>
          <canvas id="clock-canvas" class="clock-canvas" width="400" height="400"></canvas>
          <div style="display:flex;gap:12px;justify-content:center;margin-top:16px">
            <button class="btn btn-secondary btn-sm" id="clock-clear">Clear</button>
            <button class="btn btn-primary" id="clock-done">${t('test.clock.done')}</button>
          </div>
        </div>
      </div>`;

    const canvas = document.getElementById('clock-canvas');
    const ctx = canvas.getContext('2d');

    // Draw clock face outline
    function drawFace() {
      ctx.clearRect(0, 0, 400, 400);
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(200, 200, 180, 0, Math.PI * 2);
      ctx.stroke();
      // Center dot
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(200, 200, 4, 0, Math.PI * 2);
      ctx.fill();
      // Redraw user strokes
      paths.forEach(path => drawPath(ctx, path));
      if (currentPath.length > 0) drawPath(ctx, currentPath);
    }

    function drawPath(ctx, path) {
      if (path.length < 2) return;
      ctx.strokeStyle = '#4cc9f0';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
      ctx.stroke();
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const sx = 400 / rect.width;
      const sy = 400 / rect.height;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: (clientX - rect.left) * sx, y: (clientY - rect.top) * sy };
    }

    canvas.addEventListener('mousedown', (e) => { drawing = true; currentPath = [getPos(e)]; });
    canvas.addEventListener('mousemove', (e) => {
      if (!drawing) return;
      currentPath.push(getPos(e));
      drawFace();
    });
    canvas.addEventListener('mouseup', () => { drawing = false; if (currentPath.length > 1) paths.push([...currentPath]); currentPath = []; });

    // Touch support
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); drawing = true; currentPath = [getPos(e)]; });
    canvas.addEventListener('touchmove', (e) => { e.preventDefault(); if (!drawing) return; currentPath.push(getPos(e)); drawFace(); });
    canvas.addEventListener('touchend', (e) => { e.preventDefault(); drawing = false; if (currentPath.length > 1) paths.push([...currentPath]); currentPath = []; });

    drawFace();

    document.getElementById('clock-clear').addEventListener('click', () => {
      paths = []; currentPath = []; drawFace();
    });

    document.getElementById('clock-done').addEventListener('click', () => {
      clockScore = analyzeClockDrawing(paths);
      const elapsed = Date.now() - startTime;
      onComplete({
        score: clockScore, max_score: 100, response_time_ms: elapsed,
        raw_data: { stroke_count: paths.length, total_points: paths.reduce((s, p) => s + p.length, 0) }
      });
    });
  }

  function analyzeClockDrawing(paths) {
    // Heuristic scoring for clock drawing
    let score = 0;
    const totalStrokes = paths.length;
    const totalPoints = paths.reduce((s, p) => s + p.length, 0);

    // 1. Did they draw anything? (0-20 pts)
    if (totalStrokes > 0) score += 10;
    if (totalStrokes >= 3) score += 10;

    // 2. Coverage: check if drawing covers the clock area (0-30 pts)
    const allPoints = paths.flat();
    if (allPoints.length > 10) {
      const xs = allPoints.map(p => p.x);
      const ys = allPoints.map(p => p.y);
      const spread = (Math.max(...xs) - Math.min(...xs)) + (Math.max(...ys) - Math.min(...ys));
      if (spread > 200) score += 15;
      if (spread > 300) score += 15;
    }

    // 3. Number of strokes suggests number placement (0-20 pts)
    if (totalStrokes >= 10) score += 10;
    if (totalStrokes >= 12) score += 10;

    // 4. Presence of hands (long strokes from center) (0-20 pts)
    const center = { x: 200, y: 200 };
    const longStrokes = paths.filter(p => {
      if (p.length < 5) return false;
      const start = p[0];
      const end = p[p.length - 1];
      const distStart = Math.hypot(start.x - center.x, start.y - center.y);
      const distEnd = Math.hypot(end.x - center.x, end.y - center.y);
      return distStart < 60 || distEnd < 60;
    });
    if (longStrokes.length >= 1) score += 10;
    if (longStrokes.length >= 2) score += 10;

    // 5. Complexity bonus (0-10 pts)
    if (totalPoints > 100) score += 5;
    if (totalPoints > 200) score += 5;

    return Math.min(100, score);
  }

  showClockTest();
}
