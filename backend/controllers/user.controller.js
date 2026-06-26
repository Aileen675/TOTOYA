/**
 * User Controller — จัดการข้อมูลผู้ใช้ (สำหรับ HR) + แก้ไขโปรไฟล์ตนเอง
 */
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const wrap = require('../utils/handler');
const { ok, fail, notFound } = require('../utils/response');
const { logActivity } = require('../utils/audit');

const USER_COLS = 'id, username, email, full_name, role, phone, department, position, profile_image, created_at';

// GET /api/users — ดึงรายชื่อผู้ใช้ (?role=evaluatee&search=keyword)
exports.getAll = wrap(async (req, res) => {
  let sql = `SELECT ${USER_COLS} FROM users WHERE 1=1`;
  const params = [];
  if (req.query.role) { sql += ' AND role = ?'; params.push(req.query.role); }
  if (req.query.search) {
    sql += ' AND (full_name LIKE ? OR username LIKE ? OR email LIKE ?)';
    const kw = `%${req.query.search}%`;
    params.push(kw, kw, kw);
  }
  sql += ' ORDER BY created_at DESC';
  ok(res, await db.many(sql, params));
});

// GET /api/users/:id — ดึงข้อมูลผู้ใช้ตาม ID
exports.getById = wrap(async (req, res) => {
  const user = await db.one(`SELECT ${USER_COLS} FROM users WHERE id = ?`, [req.params.id]);
  if (!user) return notFound(res, 'ไม่พบผู้ใช้');
  ok(res, user);
});

// PUT /api/users/:id — แก้ไขข้อมูลผู้ใช้ (อัปเดตเฉพาะฟิลด์ที่ส่งมา)
exports.update = wrap(async (req, res) => {
  const { email, full_name, phone, department, position, role } = req.body;
  const result = await db.update('users', { email, full_name, phone, department, position, role }, 'id=?', [req.params.id]);
  if (result.noFields) return fail(res, 400, 'ไม่มีข้อมูลที่ต้องแก้ไข');
  if (!result.affectedRows) return notFound(res, 'ไม่พบผู้ใช้');
  await logActivity(req, 'UPDATE', 'user', req.params.id, `แก้ไขผู้ใช้ #${req.params.id}`);
  ok(res, { id: req.params.id }, 'แก้ไขสำเร็จ');
});

// PUT /api/users/:id/password — เปลี่ยนรหัสผ่าน (HR เปลี่ยนให้คนอื่น)
exports.changePassword = wrap(async (req, res) => {
  if (!req.body.new_password || req.body.new_password.length < 6) {
    return fail(res, 400, 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
  }
  const hashed = await bcrypt.hash(req.body.new_password, 10);
  const result = await db.run('UPDATE users SET password=? WHERE id=?', [hashed, req.params.id]);
  if (!result.affectedRows) return notFound(res, 'ไม่พบผู้ใช้');
  await logActivity(req, 'UPDATE', 'user', req.params.id, `เปลี่ยนรหัสผ่านผู้ใช้ #${req.params.id}`);
  ok(res, null, 'เปลี่ยนรหัสผ่านสำเร็จ');
});

// PUT /api/users/me/password — เปลี่ยนรหัสผ่านของตนเอง (ตรวจรหัสเดิมก่อน)
exports.changeOwnPassword = wrap(async (req, res) => {
  const { current_password, new_password } = req.body;
  if (!new_password || new_password.length < 6) {
    return fail(res, 400, 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
  }
  const user = await db.one('SELECT password FROM users WHERE id = ?', [req.user.id]);
  if (!user) return notFound(res, 'ไม่พบผู้ใช้');
  if (!(await bcrypt.compare(current_password || '', user.password))) {
    return fail(res, 400, 'รหัสผ่านเดิมไม่ถูกต้อง');
  }
  const hashed = await bcrypt.hash(new_password, 10);
  await db.run('UPDATE users SET password=? WHERE id=?', [hashed, req.user.id]);
  await logActivity(req, 'UPDATE', 'user', req.user.id, 'เปลี่ยนรหัสผ่านของตนเอง');
  ok(res, null, 'เปลี่ยนรหัสผ่านสำเร็จ');
});

// DELETE /api/users/:id — ลบผู้ใช้
exports.remove = wrap(async (req, res) => {
  if (Number(req.params.id) === req.user.id) return fail(res, 400, 'ไม่สามารถลบบัญชีของตนเองได้');
  const result = await db.run('DELETE FROM users WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return notFound(res, 'ไม่พบผู้ใช้');
  await logActivity(req, 'DELETE', 'user', req.params.id, `ลบผู้ใช้ #${req.params.id}`);
  ok(res, null, 'ลบสำเร็จ');
});

// PUT /api/users/profile — แก้ไขข้อมูลตนเอง (ทุก role)
exports.updateProfile = wrap(async (req, res) => {
  const { email, full_name, phone, department, position } = req.body;
  await db.run(
    'UPDATE users SET email=?, full_name=?, phone=?, department=?, position=? WHERE id=?',
    [email, full_name, phone, department, position, req.user.id]
  );
  await logActivity(req, 'UPDATE', 'user', req.user.id, 'แก้ไขข้อมูลส่วนตัว');
  ok(res, null, 'แก้ไขข้อมูลส่วนตัวสำเร็จ');
});
