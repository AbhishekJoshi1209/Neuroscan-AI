import 'dotenv/config';
import bcrypt from 'bcrypt';
import db from './db.js';

console.log('🌱 Seeding database...');

const SALT_ROUNDS = 12;

async function seed() {
  // Create demo users
  const users = [
    { username: 'demo_user', email: 'demo@example.com', password: 'demo123', full_name: 'John Doe', age: 65, language_preference: 'en' },
    { username: 'priya_sharma', email: 'priya@example.com', password: 'priya123', full_name: 'Priya Sharma', age: 72, language_preference: 'hi' },
    { username: 'raj_kumar', email: 'raj@example.com', password: 'raj12345', full_name: 'Raj Kumar', age: 58, language_preference: 'en' }
  ];

  for (const u of users) {
    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(u.username);
    if (existing) { console.log(`  User ${u.username} already exists, skipping`); continue; }
    const hash = await bcrypt.hash(u.password, SALT_ROUNDS);
    db.prepare('INSERT INTO users (username, email, password_hash, full_name, age, language_preference) VALUES (?,?,?,?,?,?)').run(u.username, u.email, hash, u.full_name, u.age, u.language_preference);
    console.log(`  ✓ Created user: ${u.username}`);
  }

  const demoUser = db.prepare('SELECT id FROM users WHERE username = ?').get('demo_user');
  if (!demoUser) { console.log('Error: demo_user not found'); return; }
  const userId = demoUser.id;

  // Create sample sessions with results
  const sessions = [
    { daysAgo: 30, memory: 85, attention: 78, speech: 90, visuospatial: 82 },
    { daysAgo: 14, memory: 80, attention: 75, speech: 88, visuospatial: 79 },
    { daysAgo: 1, memory: 76, attention: 72, speech: 85, visuospatial: 77 }
  ];

  for (const s of sessions) {
    const date = new Date(Date.now() - s.daysAgo * 86400000).toISOString();
    const sess = db.prepare('INSERT INTO test_sessions (user_id, session_date, session_type, status, completed_at) VALUES (?,?,?,?,?)').run(userId, date, 'full', 'completed', date);
    const sid = sess.lastInsertRowid;

    const tests = [
      { type: 'memory', score: s.memory, max: 100, time: 45000 },
      { type: 'attention', score: s.attention, max: 100, time: 60000 },
      { type: 'speech', score: s.speech, max: 100, time: 70000 },
      { type: 'visuospatial', score: s.visuospatial, max: 100, time: 55000 }
    ];

    for (const t of tests) {
      db.prepare('INSERT INTO test_results (session_id, test_type, score, max_score, response_time_ms, created_at) VALUES (?,?,?,?,?,?)').run(sid, t.type, t.score, t.max, t.time, date);
    }

    // Calculate risk
    const avgPerf = (s.memory + s.attention + s.speech + s.visuospatial) / 4;
    const baseline = 78; // for age 65
    const risk = avgPerf >= baseline ? Math.max(0, (baseline - avgPerf + 20)) : Math.min(100, ((baseline - avgPerf) / baseline) * 150);
    const riskLevel = risk <= 20 ? 'low' : risk <= 45 ? 'moderate' : 'high';
    const domains = JSON.stringify({ memory: { performance: s.memory, risk: Math.max(0, 78 - s.memory) }, attention: { performance: s.attention, risk: Math.max(0, 82 - s.attention) }, speech: { performance: s.speech, risk: Math.max(0, 88 - s.speech) }, visuospatial: { performance: s.visuospatial, risk: Math.max(0, 78 - s.visuospatial) } });
    const rec = riskLevel === 'low' ? 'Performance within normal range.' : riskLevel === 'moderate' ? 'Mild deviations detected. Monitor regularly.' : 'Significant deviations. Consult a specialist.';

    db.prepare('INSERT INTO risk_scores (session_id, user_id, composite_score, risk_level, domain_scores, recommendation, created_at) VALUES (?,?,?,?,?,?,?)').run(sid, userId, Math.round(risk * 10) / 10, riskLevel, domains, rec, date);
    console.log(`  ✓ Session ${sid}: risk=${riskLevel} (${Math.round(risk)})`);
  }

  console.log('\n✅ Seeding complete!');
  console.log('Demo login: username=demo_user password=demo123');
}

seed().catch(console.error);
