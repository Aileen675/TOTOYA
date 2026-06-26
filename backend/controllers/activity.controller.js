/**
 * Activity Controller — ประวัติการใช้งาน (audit log) สำหรับ HR
 */
const db = require('../config/db');
const wrap = require('../utils/handler');
const { ok } = require('../utils/response');

// GET /api/activity-logs?action=&entity=&limit= — รายการ log (ใหม่สุดก่อน)
exports.getAll = wrap(async (req, res) => {
  let sql = `SELECT al.*, u.full_name as user_name, u.username
             FROM activity_logs al
             LEFT JOIN users u ON al.user_id = u.id
             WHERE 1=1`;
  const params = [];
  if (req.query.action) { sql += ' AND al.action = ?'; params.push(req.query.action); }
  if (req.query.entity) { sql += ' AND al.entity = ?'; params.push(req.query.entity); }
  const limit = Math.min(parseInt(req.query.limit) || 200, 1000);
  sql += ` ORDER BY al.created_at DESC LIMIT ${limit}`;
  ok(res, await db.many(sql, params));
});
