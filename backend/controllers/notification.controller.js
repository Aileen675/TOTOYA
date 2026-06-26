/**
 * Notification Controller — การแจ้งเตือนของผู้ใช้ (กระดิ่ง + badge)
 */
const db = require('../config/db');
const wrap = require('../utils/handler');
const { ok, notFound } = require('../utils/response');

// GET /api/notifications — การแจ้งเตือนของตนเอง + จำนวนที่ยังไม่อ่าน
exports.getMine = wrap(async (req, res) => {
  const items = await db.many(
    'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
    [req.user.id]
  );
  const unread = items.filter((n) => !n.is_read).length;
  ok(res, { items, unread });
});

// PATCH /api/notifications/read-all — ทำเครื่องหมายอ่านทั้งหมด
exports.markAllRead = wrap(async (req, res) => {
  await db.run('UPDATE notifications SET is_read = TRUE WHERE user_id = ?', [req.user.id]);
  ok(res, null, 'อ่านทั้งหมดแล้ว');
});

// PATCH /api/notifications/:id/read — ทำเครื่องหมายอ่าน 1 รายการ (เฉพาะของตนเอง)
exports.markRead = wrap(async (req, res) => {
  const result = await db.run(
    'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id]
  );
  if (!result.affectedRows) return notFound(res, 'ไม่พบการแจ้งเตือน');
  ok(res, null, 'อ่านแล้ว');
});
