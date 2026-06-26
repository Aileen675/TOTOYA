/**
 * Integration Test (ครบทุกบทบาท) — เกณฑ์ 7.1-7.6 + Service API หลายรายการ
 * ต้องมี backend + MySQL + seed ทำงานอยู่ (เช่น docker compose up) — ถ้าไม่พร้อมจะ skip ทั้งไฟล์
 * รัน: npm test   หรือ   node --test tests/integration.test.js
 */
const { test } = require('node:test');
const assert = require('node:assert');

const BASE = process.env.TEST_API || 'http://localhost:3000/api';
const ping = async () => { try { return (await fetch(`${BASE}/health`)).ok; } catch { return false; } };

const ck = {};
const call = (path, { method = 'GET', body, role } = {}) =>
  fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(role && ck[role] ? { Cookie: ck[role] } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
const login = async (role, username, password) => {
  const res = await call('/auth/login', { method: 'POST', body: { username, password } });
  ck[role] = (res.headers.get('set-cookie') || '').split(';')[0];
  return res;
};

test('Integration — ทุกบทบาททำงานครบ', async (t) => {
  if (!(await ping())) return t.skip('เซิร์ฟเวอร์ไม่พร้อม — ข้าม integration test');

  await login('hr', 'admin', 'admin123');
  await login('cm', 'committee1', 'test1234');
  await login('ev', 'evaluatee1', 'test1234');
  assert.ok(ck.hr.includes('token='), 'HR ต้องได้ cookie token');

  await t.test('7.1 Login ถูก/ผิด', async () => {
    const bad = await call('/auth/login', { method: 'POST', body: { username: 'admin', password: 'x' } });
    assert.strictEqual(bad.status, 401);
  });

  await t.test('7.2 Insert (HR สร้างรอบ) + 7.3 Update + Delete', async () => {
    const c = await call('/evaluations', { method: 'POST', role: 'hr', body: { title: 'รอบ integration', start_date: '2025-01-01', end_date: '2025-12-31' } });
    assert.strictEqual(c.status, 201);
    const id = (await c.json()).data.id;
    const u = await call(`/evaluations/${id}`, { method: 'PUT', role: 'hr', body: { title: 'แก้ไข', description: 'x', start_date: '2025-01-01', end_date: '2025-12-31', is_active: false } });
    assert.strictEqual(u.status, 200);
    const tog = await call(`/evaluations/${id}/toggle`, { method: 'PATCH', role: 'hr' });
    assert.strictEqual(tog.status, 200);
    const d = await call(`/evaluations/${id}`, { method: 'DELETE', role: 'hr' });
    assert.strictEqual(d.status, 200);
  });

  await t.test('7.4 Validate — สร้างรอบโดยไม่มี title ต้อง 400', async () => {
    const res = await call('/evaluations', { method: 'POST', role: 'hr', body: { start_date: '2025-01-01', end_date: '2025-12-31' } });
    assert.strictEqual(res.status, 400);
  });

  await t.test('7.6 Service API หลายรายการ (GET/POST)', async () => {
    assert.strictEqual((await call('/reports/statistics/1', { role: 'hr' })).status, 200);
    assert.strictEqual((await call('/reports/tracking/1', { role: 'hr' })).status, 200);
    assert.strictEqual((await call('/activity-logs', { role: 'hr' })).status, 200);
    // evaluatee insert self-assessment
    assert.strictEqual((await call('/self-assessments', { method: 'POST', role: 'ev', body: { indicator_id: 1, self_score: 3, self_data: 'ok', status: 'draft' } })).status, 200);
    // committee score
    assert.strictEqual((await call('/scores', { method: 'POST', role: 'cm', body: { assignment_id: 1, indicator_id: 1, score: 4, comment: 'ดี' } })).status, 200);
    // notifications
    assert.strictEqual((await call('/notifications', { role: 'ev' })).status, 200);
  });

  await t.test('RBAC — สิทธิ์ถูกตรวจ (401/403)', async () => {
    assert.strictEqual((await call('/evaluations')).status, 401);          // ไม่ล็อกอิน
    assert.strictEqual((await call('/users', { role: 'ev' })).status, 403); // evaluatee เข้า HR
  });
});
