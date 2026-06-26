/**
 * Audit + Notify helpers
 * - logActivity: บันทึกประวัติการใช้งานลง activity_logs (LOGIN/CREATE/UPDATE/DELETE/SUBMIT)
 * - notify:      สร้างการแจ้งเตือนให้ผู้ใช้คนหนึ่ง (กระดิ่ง + badge)
 *
 * ⚠️ ทั้งคู่ "ห้าม throw" — ถ้าบันทึก log/แจ้งเตือนพลาด ต้องไม่ทำให้ request หลักล้ม
 */
const db = require('../config/db');

// ดึง IP ของ client (รองรับ proxy)
const getIp = (req) =>
  (req?.headers?.['x-forwarded-for']?.split(',')[0] || req?.socket?.remoteAddress || req?.ip || '')
    .toString()
    .replace('::ffff:', '')
    .slice(0, 64);

/**
 * logActivity(req, action, entity, entityId, detail)
 *   req    — express request (เอา user.id + ip) — ส่ง null ได้ถ้าไม่มี
 *   action — 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'SUBMIT' | ...
 */
const logActivity = async (req, action, entity = null, entityId = null, detail = null) => {
  try {
    await db.run(
      'INSERT INTO activity_logs (user_id, action, entity, entity_id, detail, ip) VALUES (?, ?, ?, ?, ?, ?)',
      [req?.user?.id || null, action, entity, entityId, detail, getIp(req)]
    );
  } catch (err) {
    console.error('logActivity failed (ignored):', err.message);
  }
};

/**
 * notify(userId, title, message, link)
 *   สร้าง notification 1 รายการให้ผู้ใช้ (ไว้โชว์ในกระดิ่ง)
 */
const notify = async (userId, title, message = null, link = null) => {
  if (!userId) return;
  try {
    await db.run(
      'INSERT INTO notifications (user_id, title, message, link) VALUES (?, ?, ?, ?)',
      [userId, title, message, link]
    );
  } catch (err) {
    console.error('notify failed (ignored):', err.message);
  }
};

module.exports = { logActivity, notify };
