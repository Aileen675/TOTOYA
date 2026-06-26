/**
 * Report Controller — รายงาน, สถิติ, ติดตามสถานะ, PDF Export, Backup/Restore
 */
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const db = require('../config/db');
const wrap = require('../utils/handler');
const { ok, notFound } = require('../utils/response');
const { logActivity } = require('../utils/audit');

// ตารางที่ backup/restore (เรียงตาม foreign key: parent → child)
const BACKUP_TABLES = ['users', 'evaluation_periods', 'evaluation_topics', 'indicators',
  'committee_assignments', 'self_assessments', 'committee_scores', 'evaluation_results'];

// ค่าเฉลี่ย total_score จากผลของกรรมการหลายคน
const averageOf = (results) => results.length
  ? (results.reduce((s, r) => s + parseFloat(r.total_score || 0), 0) / results.length).toFixed(2)
  : 0;

// GET /api/reports/individual/:evaluateeId — รายงานรายบุคคล
exports.getIndividualReport = wrap(async (req, res) => {
  const id = req.params.evaluateeId;
  const user = await db.one('SELECT id, full_name, department, position, email FROM users WHERE id = ?', [id]);
  if (!user) return notFound(res, 'ไม่พบผู้รับการประเมิน');

  const self_scores = await db.many(
    `SELECT sa.*, i.name as indicator_name, i.weight, i.score_type, t.title as topic_title
     FROM self_assessments sa
     JOIN indicators i ON sa.indicator_id = i.id
     JOIN evaluation_topics t ON i.topic_id = t.id
     WHERE sa.evaluatee_id = ? ORDER BY t.sort_order, i.sort_order`, [id]);

  const committee_scores = await db.many(
    `SELECT cs.*, i.name as indicator_name, i.weight, i.score_type, t.title as topic_title,
      u.full_name as committee_name, ca.committee_role
     FROM committee_scores cs
     JOIN indicators i ON cs.indicator_id = i.id
     JOIN evaluation_topics t ON i.topic_id = t.id
     JOIN committee_assignments ca ON cs.assignment_id = ca.id
     JOIN users u ON ca.committee_id = u.id
     WHERE ca.evaluatee_id = ? ORDER BY t.sort_order, i.sort_order`, [id]);

  const results = await db.many(
    `SELECT er.*, u.full_name as committee_name, ca.committee_role
     FROM evaluation_results er
     JOIN committee_assignments ca ON er.assignment_id = ca.id
     JOIN users u ON ca.committee_id = u.id
     WHERE ca.evaluatee_id = ? AND er.is_submitted = TRUE`, [id]);

  ok(res, {
    user, self_scores, committee_scores, results,
    summary: { average_score: averageOf(results), total_committees: results.length }
  });
});

// GET /api/reports/summary/:periodId — สรุปภาพรวมรอบประเมิน
exports.getPeriodSummary = wrap(async (req, res) => {
  const id = req.params.periodId;
  const period = await db.one('SELECT * FROM evaluation_periods WHERE id = ?', [id]);
  if (!period) return notFound(res, 'ไม่พบรอบประเมิน');

  const evaluatees = await db.many('SELECT DISTINCT evaluatee_id FROM committee_assignments WHERE period_id = ?', [id]);
  const status_breakdown = await db.many(
    'SELECT status, COUNT(*) as count FROM committee_assignments WHERE period_id = ? GROUP BY status', [id]);
  const score_summary = await db.one(
    `SELECT AVG(er.total_score) as avg_score, MIN(er.total_score) as min_score, MAX(er.total_score) as max_score
     FROM evaluation_results er
     JOIN committee_assignments ca ON er.assignment_id = ca.id
     WHERE ca.period_id = ? AND er.is_submitted = TRUE`, [id]);

  ok(res, { period, total_evaluatees: evaluatees.length, status_breakdown, score_summary });
});

// GET /api/reports/statistics/:periodId — สถิติ (คะแนนรายคน + รายหัวข้อ)
exports.getStatistics = wrap(async (req, res) => {
  const id = req.params.periodId;
  const evaluatee_scores = await db.many(
    `SELECT u.full_name, u.department, AVG(er.total_score) as avg_score
     FROM evaluation_results er
     JOIN committee_assignments ca ON er.assignment_id = ca.id
     JOIN users u ON ca.evaluatee_id = u.id
     WHERE ca.period_id = ? AND er.is_submitted = TRUE
     GROUP BY ca.evaluatee_id ORDER BY avg_score DESC`, [id]);

  const topic_scores = await db.many(
    `SELECT t.title as topic_title, AVG(cs.score) as avg_score
     FROM committee_scores cs
     JOIN indicators i ON cs.indicator_id = i.id
     JOIN evaluation_topics t ON i.topic_id = t.id
     WHERE t.period_id = ? GROUP BY t.id ORDER BY t.sort_order`, [id]);

  ok(res, { evaluatee_scores, topic_scores });
});

// GET /api/reports/tracking/:periodId — ติดตามสถานะการประเมิน
exports.getTracking = wrap(async (req, res) => {
  const id = req.params.periodId;
  const committee_tracking = await db.many(
    `SELECT u.full_name as committee_name, ca.committee_role,
      COUNT(CASE WHEN ca.status = 'completed' THEN 1 END) as completed, COUNT(*) as total
     FROM committee_assignments ca
     JOIN users u ON ca.committee_id = u.id
     WHERE ca.period_id = ? GROUP BY ca.committee_id, ca.committee_role, u.full_name`, [id]);

  const evaluatee_tracking = await db.many(
    `SELECT u.full_name as evaluatee_name, COUNT(sa.id) as self_filled,
      (SELECT COUNT(*) FROM indicators i JOIN evaluation_topics t ON i.topic_id = t.id WHERE t.period_id = ?) as total_indicators,
      COUNT(CASE WHEN sa.status = 'submitted' THEN 1 END) as self_submitted
     FROM users u
     LEFT JOIN self_assessments sa ON sa.evaluatee_id = u.id
     WHERE u.role = 'evaluatee' GROUP BY u.id`, [id]);

  ok(res, { committee_tracking, evaluatee_tracking });
});

// ===== CSV Export =====

// แปลง 1 ค่าให้ปลอดภัยใน CSV (ครอบ "..." + escape เมื่อมี , " หรือขึ้นบรรทัด)
const csvCell = (v) => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

// GET /api/reports/csv/:periodId — ส่งออกผลคะแนนรายบุคคลเป็น CSV (มี BOM กันภาษาไทยเพี้ยนใน Excel)
exports.exportCsv = wrap(async (req, res) => {
  const id = req.params.periodId;
  const period = await db.one('SELECT title FROM evaluation_periods WHERE id = ?', [id]);
  if (!period) return notFound(res, 'ไม่พบรอบประเมิน');

  const rows = await db.many(
    `SELECT u.full_name, u.department, u.position,
       ROUND(AVG(er.total_score), 2) as avg_score, COUNT(er.id) as committee_count
     FROM evaluation_results er
     JOIN committee_assignments ca ON er.assignment_id = ca.id
     JOIN users u ON ca.evaluatee_id = u.id
     WHERE ca.period_id = ? AND er.is_submitted = TRUE
     GROUP BY ca.evaluatee_id ORDER BY avg_score DESC`,
    [id]
  );

  const header = ['ลำดับ', 'ชื่อ-สกุล', 'หน่วยงาน', 'ตำแหน่ง', 'คะแนนเฉลี่ย', 'จำนวนกรรมการ'];
  const lines = [header.map(csvCell).join(',')];
  rows.forEach((r, i) => {
    lines.push([i + 1, r.full_name, r.department || '-', r.position || '-', r.avg_score ?? '-', r.committee_count]
      .map(csvCell).join(','));
  });

  await logActivity(req, 'EXPORT', 'report', id, `ส่งออก CSV รอบ "${period.title}"`);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="report_period_${id}.csv"`);
  res.send('﻿' + lines.join('\r\n')); // ﻿ = BOM
});

// ===== PDF Export =====

// ฟอนต์ไทยที่ bundle มากับโปรเจกต์ (offline 100% — ไม่พึ่งฟอนต์ระบบ/เน็ต)
const FONT_DIR = path.join(__dirname, '..', 'assets', 'fonts');
const REG = path.join(FONT_DIR, 'Sarabun-Regular.ttf');
const BOLD = path.join(FONT_DIR, 'Sarabun-Bold.ttf');
const exists = (p) => { try { return fs.existsSync(p); } catch { return false; } };

// แปลงคะแนน 0-4 เป็นระดับ (ใช้ในรายงาน)
const gradeLabel = (n) => {
  const v = Number(n);
  if (v >= 3.5) return 'ดีเยี่ยม';
  if (v >= 2.5) return 'ดี';
  if (v >= 1.5) return 'พอใช้';
  return 'ปรับปรุง';
};

// GET /api/reports/pdf/:evaluateeId — ออกรายงานรายบุคคลเป็นไฟล์ PDF
exports.exportPdf = wrap(async (req, res) => {
  const id = req.params.evaluateeId;
  const user = await db.one('SELECT id, full_name, department, position, email FROM users WHERE id = ?', [id]);
  if (!user) return notFound(res, 'ไม่พบผู้รับการประเมิน');

  const results = await db.many(
    `SELECT er.total_score, er.overall_comment, er.submitted_at, u.full_name as committee_name, ca.committee_role
     FROM evaluation_results er
     JOIN committee_assignments ca ON er.assignment_id = ca.id
     JOIN users u ON ca.committee_id = u.id
     WHERE ca.evaluatee_id = ? AND er.is_submitted = TRUE
     ORDER BY ca.committee_role ASC`, [id]);

  await logActivity(req, 'EXPORT', 'report', id, `ออก PDF รายงานของ ${user.full_name}`);

  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  if (exists(REG)) doc.registerFont('th', REG);
  if (exists(BOLD)) doc.registerFont('th-bold', BOLD);
  const F = exists(REG) ? 'th' : 'Helvetica';
  const FB = exists(BOLD) ? 'th-bold' : 'Helvetica-Bold';

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="report_${user.id}.pdf"`);
  doc.pipe(res);

  const avg = averageOf(results);

  // ---- Header ----
  doc.rect(50, 50, 495, 60).fill('#4f46e5');
  doc.fill('#ffffff').font(FB).fontSize(20).text('รายงานผลการประเมินบุคลากร', 50, 66, { width: 495, align: 'center' });
  doc.font(F).fontSize(11).text('ระบบประเมินบุคลากรด้วยเทคโนโลยีสารสนเทศ', 50, 90, { width: 495, align: 'center' });
  doc.fill('#000000');
  doc.moveDown(3);

  // ---- ข้อมูลผู้รับการประเมิน ----
  doc.font(FB).fontSize(14).text('ข้อมูลผู้รับการประเมิน', 50, 135);
  doc.font(F).fontSize(12)
    .text(`ชื่อ-สกุล:  ${user.full_name}`, 60)
    .text(`ตำแหน่ง:  ${user.position || '-'}`)
    .text(`หน่วยงาน:  ${user.department || '-'}`)
    .text(`อีเมล:  ${user.email || '-'}`);
  doc.moveDown();

  // ---- สรุปคะแนน ----
  doc.font(FB).fontSize(16).fill('#4f46e5')
    .text(`คะแนนเฉลี่ยรวม: ${avg} / 4.00  (ระดับ: ${gradeLabel(avg)})`, 60);
  doc.fill('#000000').moveDown();

  // ---- ผลรายกรรมการ ----
  doc.font(FB).fontSize(14).text('ผลการประเมินรายกรรมการ', 50);
  doc.moveDown(0.5);
  if (!results.length) {
    doc.font(F).fontSize(12).fill('#888').text('— ยังไม่มีผลการประเมินที่ส่งแล้ว —', 60);
  } else {
    results.forEach((r, i) => {
      doc.font(FB).fontSize(12).fill('#111')
        .text(`${i + 1}. ${r.committee_name}  (${r.committee_role === 'chairman' ? 'ประธานกรรมการ' : 'กรรมการร่วม'})  —  ${r.total_score} คะแนน`, 60);
      if (r.overall_comment) doc.font(F).fontSize(11).fill('#444').text(`ความเห็น: ${r.overall_comment}`, 75, doc.y, { width: 470 });
      doc.moveDown(0.5);
    });
  }

  // ---- Footer ----
  doc.fill('#000000').font(F).fontSize(9).fill('#888')
    .text(`ออกรายงานเมื่อ ${new Date().toLocaleString('th-TH')}`, 50, 790, { width: 495, align: 'center' });

  doc.end();
});

// ===== Backup / Restore =====

// POST /api/backup — สำรองข้อมูล (ดึงทุกตารางเป็น JSON เก็บใน system_backups)
exports.createBackup = wrap(async (req, res) => {
  const backupData = {};
  for (const table of BACKUP_TABLES) backupData[table] = await db.many(`SELECT * FROM ${table}`);

  const backupName = `backup_${new Date().toISOString().replace(/[:.]/g, '-')}`;
  await db.run('INSERT INTO system_backups (backup_name, backup_data, created_by) VALUES (?, ?, ?)',
    [backupName, JSON.stringify(backupData), req.user.id]);
  await logActivity(req, 'CREATE', 'backup', null, `สำรองข้อมูล ${backupName}`);
  ok(res, { backup_name: backupName, tables: BACKUP_TABLES.length }, 'สำรองข้อมูลสำเร็จ');
});

// POST /api/restore — กู้คืนข้อมูลจริงจาก backup (transaction + ปิด FK ชั่วคราว, rollback ถ้าพลาด)
exports.restoreBackup = wrap(async (req, res) => {
  const backup = await db.one('SELECT * FROM system_backups WHERE id = ?', [req.body.backup_id]);
  if (!backup) return notFound(res, 'ไม่พบข้อมูลสำรอง');

  const data = typeof backup.backup_data === 'string' ? JSON.parse(backup.backup_data) : backup.backup_data;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const table of [...BACKUP_TABLES].reverse()) await conn.query(`DELETE FROM ${table}`);
    for (const table of BACKUP_TABLES) {
      for (const row of data[table] || []) {
        const cols = Object.keys(row);
        if (!cols.length) continue;
        await conn.query(
          `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
          cols.map((c) => row[c])
        );
      }
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    await conn.commit();
    const record_counts = Object.fromEntries(BACKUP_TABLES.map((t) => [t, (data[t] || []).length]));
    await logActivity(req, 'RESTORE', 'backup', req.body.backup_id, `กู้คืนข้อมูลจาก ${backup.backup_name}`);
    ok(res, { tables: BACKUP_TABLES, record_counts }, 'กู้คืนข้อมูลสำเร็จ');
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
});

// GET /api/backup/list — รายการ backups
exports.getBackups = wrap(async (req, res) => {
  ok(res, await db.many('SELECT id, backup_name, created_by, created_at FROM system_backups ORDER BY created_at DESC'));
});
