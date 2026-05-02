import { Router } from 'express';
import db from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();
router.use(authenticateToken);

// Get assessment history
router.get('/history', (req, res) => {
  try {
    const sessions = db.prepare(`
      SELECT 
        ts.id as session_id,
        ts.session_date,
        ts.session_type,
        ts.status,
        ts.completed_at,
        rs.composite_score,
        rs.risk_level,
        rs.domain_scores
      FROM test_sessions ts
      LEFT JOIN risk_scores rs ON rs.session_id = ts.id
      WHERE ts.user_id = ?
      ORDER BY ts.session_date DESC
      LIMIT 20
    `).all(req.user.userId);

    // Parse domain_scores JSON
    const parsed = sessions.map(s => ({
      ...s,
      domain_scores: s.domain_scores ? JSON.parse(s.domain_scores) : null
    }));

    res.json({ sessions: parsed });
  } catch (err) {
    console.error('History error:', err);
    res.status(500).json({ error: 'Failed to get history' });
  }
});

// Get detailed session results
router.get('/session/:id', (req, res) => {
  try {
    const sessionId = parseInt(req.params.id);

    const session = db.prepare(`
      SELECT ts.*, rs.composite_score, rs.risk_level, rs.domain_scores, rs.recommendation
      FROM test_sessions ts
      LEFT JOIN risk_scores rs ON rs.session_id = ts.id
      WHERE ts.id = ? AND ts.user_id = ?
    `).get(sessionId, req.user.userId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const results = db.prepare('SELECT * FROM test_results WHERE session_id = ? ORDER BY created_at ASC').all(sessionId);

    // Parse JSON fields
    session.domain_scores = session.domain_scores ? JSON.parse(session.domain_scores) : null;
    results.forEach(r => {
      r.raw_data = r.raw_data ? JSON.parse(r.raw_data) : null;
    });

    res.json({ session, results });
  } catch (err) {
    console.error('Session detail error:', err);
    res.status(500).json({ error: 'Failed to get session details' });
  }
});

// Get latest assessment
router.get('/latest', (req, res) => {
  try {
    const latest = db.prepare(`
      SELECT 
        ts.id as session_id,
        ts.session_date,
        ts.status,
        rs.composite_score,
        rs.risk_level,
        rs.domain_scores,
        rs.recommendation
      FROM test_sessions ts
      LEFT JOIN risk_scores rs ON rs.session_id = ts.id
      WHERE ts.user_id = ? AND ts.status = 'completed'
      ORDER BY ts.session_date DESC
      LIMIT 1
    `).get(req.user.userId);

    if (!latest) {
      return res.json({ latest: null });
    }

    latest.domain_scores = latest.domain_scores ? JSON.parse(latest.domain_scores) : null;

    const results = db.prepare('SELECT test_type, score, max_score, response_time_ms FROM test_results WHERE session_id = ?').all(latest.session_id);

    res.json({ latest, results });
  } catch (err) {
    console.error('Latest result error:', err);
    res.status(500).json({ error: 'Failed to get latest result' });
  }
});

// Get stats summary
router.get('/stats', (req, res) => {
  try {
    const totalSessions = db.prepare('SELECT COUNT(*) as count FROM test_sessions WHERE user_id = ? AND status = ?').get(req.user.userId, 'completed');

    const latestRisk = db.prepare(`
      SELECT composite_score, risk_level FROM risk_scores 
      WHERE user_id = ? ORDER BY created_at DESC LIMIT 1
    `).get(req.user.userId);

    const recentScores = db.prepare(`
      SELECT composite_score, created_at FROM risk_scores 
      WHERE user_id = ? ORDER BY created_at DESC LIMIT 10
    `).all(req.user.userId);

    res.json({
      total_assessments: totalSessions?.count || 0,
      latest_risk: latestRisk || null,
      score_trend: recentScores.reverse()
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Failed to get stats' });
  }
});

export default router;
