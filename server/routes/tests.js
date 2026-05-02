import { Router } from 'express';
import db from '../db.js';
import { authenticateToken } from '../middleware/auth.js';
import { calculateRiskScore } from '../services/riskEngine.js';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Create new test session
router.post('/session', (req, res) => {
  try {
    const { session_type } = req.body;
    const result = db.prepare(
      'INSERT INTO test_sessions (user_id, session_type) VALUES (?, ?)'
    ).run(req.user.userId, session_type || 'full');

    res.status(201).json({
      session_id: result.lastInsertRowid,
      message: 'Test session created'
    });
  } catch (err) {
    console.error('Session creation error:', err);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Submit individual test result
router.post('/submit', (req, res) => {
  try {
    const { session_id, test_type, score, max_score, response_time_ms, raw_data } = req.body;

    if (!session_id || !test_type || score === undefined || !max_score) {
      return res.status(400).json({ error: 'session_id, test_type, score, and max_score are required' });
    }

    const validTypes = ['memory', 'attention', 'speech', 'visuospatial'];
    if (!validTypes.includes(test_type)) {
      return res.status(400).json({ error: 'Invalid test type' });
    }

    // Verify session belongs to user
    const session = db.prepare('SELECT * FROM test_sessions WHERE id = ? AND user_id = ?').get(session_id, req.user.userId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const result = db.prepare(
      'INSERT INTO test_results (session_id, test_type, score, max_score, response_time_ms, raw_data) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(session_id, test_type, score, max_score, response_time_ms || null, raw_data ? JSON.stringify(raw_data) : null);

    res.status(201).json({
      result_id: result.lastInsertRowid,
      message: 'Test result submitted'
    });
  } catch (err) {
    console.error('Submit error:', err);
    res.status(500).json({ error: 'Failed to submit result' });
  }
});

// Complete session and calculate risk
router.put('/session/:id/complete', (req, res) => {
  try {
    const sessionId = parseInt(req.params.id);

    // Verify session
    const session = db.prepare('SELECT * FROM test_sessions WHERE id = ? AND user_id = ?').get(sessionId, req.user.userId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Get all test results for this session
    const results = db.prepare('SELECT * FROM test_results WHERE session_id = ?').all(sessionId);
    if (results.length === 0) {
      return res.status(400).json({ error: 'No test results found for this session' });
    }

    // Get user age for age-adjusted scoring
    const user = db.prepare('SELECT age FROM users WHERE id = ?').get(req.user.userId);

    // Calculate risk score
    const riskResult = calculateRiskScore(results, user?.age);

    // Save risk score
    db.prepare(
      'INSERT INTO risk_scores (session_id, user_id, composite_score, risk_level, domain_scores, recommendation) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(
      sessionId,
      req.user.userId,
      riskResult.compositeScore,
      riskResult.riskLevel,
      JSON.stringify(riskResult.domainScores),
      riskResult.recommendation
    );

    // Mark session complete
    db.prepare('UPDATE test_sessions SET status = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?').run('completed', sessionId);

    res.json({
      message: 'Session completed',
      risk: riskResult
    });
  } catch (err) {
    console.error('Complete session error:', err);
    res.status(500).json({ error: 'Failed to complete session' });
  }
});

// Get current session status
router.get('/session/:id', (req, res) => {
  try {
    const session = db.prepare('SELECT * FROM test_sessions WHERE id = ? AND user_id = ?').get(parseInt(req.params.id), req.user.userId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const results = db.prepare('SELECT test_type, score, max_score, response_time_ms FROM test_results WHERE session_id = ?').all(session.id);

    res.json({ session, results });
  } catch (err) {
    console.error('Get session error:', err);
    res.status(500).json({ error: 'Failed to get session' });
  }
});

export default router;
