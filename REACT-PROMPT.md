# 🎯 PROMPT: สร้างระบบประเมินบุคลากร (React + JavaScript) — เป้าหมาย 100 คะแนนเต็ม

> **วิธีใช้:** Copy ทั้งไฟล์นี้ไปวางเป็นข้อความแรกใน session ใหม่ของ Claude Code (เปิดในโฟลเดอร์ว่างใหม่)
> เอกสารนี้ standalone — มี context ครบ ไม่ต้องพึ่ง session เดิม

---

## 🧑‍💻 ภารกิจ
สร้างระบบ **"ประเมินบุคลากรด้วยเทคโนโลยีสารสนเทศ"** แบบ full-stack (Frontend + Backend) สำหรับ **การแข่งขันทักษะวิชาชีพ ปวช. สาขาคอมพิวเตอร์โปรแกรมเมอร์** เป้าหมาย **คะแนนเต็ม 100 + เกินเกณฑ์** ทำให้สมบูรณ์ที่สุด แล้ว**ตรวจทุกปุ่ม/ทุก action (add/edit/delete) ให้ทำงานถูกต้อง 100% ห้ามข้าม**

> ผมเคยทำเวอร์ชัน Vue + Vuetify สำเร็จมาแล้ว (เกินเกณฑ์ 100) — รอบนี้ขอเวอร์ชัน **React** ที่ดีพอกันหรือดีกว่า

---

## ⚙️ Stack ที่ต้องใช้ (สำคัญมาก — ห้ามผิด)
**Frontend:**
- React 18 + **JavaScript เท่านั้น (ห้าม TypeScript)** + Vite
- React Router (routing) + axios (HTTP) — 2 ตัวนี้ใช้ได้ (ไม่ใช่ UI lib)
- **❌ ห้ามใช้ UI component library ทุกชนิด** — ไม่ Ant Design, ไม่ MUI, ไม่ Chakra, ไม่ Bootstrap, ไม่ shadcn
- **✅ เขียน component เองทุกตัว**: Button, Input, Select, Textarea, Modal, Dialog, Table, Card, Tabs, Chip/Badge, Toast, Pagination, ProgressBar, FileInput, Switch, Avatar, Sidebar, Topbar
- Styling: **CSS เอง** (plain CSS หรือ CSS Modules) — เน้นสวย โมเดิร์น มี dark mode
- Font: **self-host offline** (`.woff2` ใน `public/fonts/` — ❌ ห้าม Google Fonts) · Icon: **เขียน SVG component เอง** (❌ ห้าม icon CDN)
- State: ใช้ **React Context + hooks เอง** (ห้าม Redux/Zustand ก็ได้ ใช้ Context พอ)
- Package manager: **npm เท่านั้น** (❌ ห้าม yarn)

**Backend:**
- Node.js + Express + MySQL (mysql2/promise) + JWT (httpOnly cookie)
- bcryptjs (hash password) + multer (upload) + pdfkit (PDF) + express-validator
- **ห้าม ORM** — ใช้ raw SQL + helper เอง

---

## 🚫 ข้อกำหนดบังคับ — npm + Docker + Offline 100% (สำคัญมาก ห้ามผิด)

### 1) Package Manager: ใช้ npm เท่านั้น (❌ ห้าม yarn / pnpm)
- ทุกคำสั่ง: `npm install` / `npm ci` / `npm run dev` / `npm run build` / `npm test`
- commit `package-lock.json` (ห้ามมี `yarn.lock`)

### 2) Docker — ต้องรันด้วย `docker compose up` ได้ทั้งระบบ
- `docker-compose.yml` มี **3 services**: `frontend`, `backend`, `db` (MySQL 8 official image)
- `Dockerfile` แยก frontend + backend + `.dockerignore` (ตัด node_modules)
- DB: ใช้ volume เก็บข้อมูล + **mount `schema.sql` + `seed` ไป `/docker-entrypoint-initdb.d`** ให้สร้างตาราง+seed อัตโนมัติตอน container ขึ้นครั้งแรก
- ตั้ง env ผ่าน compose: `DB_HOST=db` (ชื่อ service), เชื่อม network เดียวกัน
- `docker compose up` ครั้งเดียว → เปิดเว็บใช้งานได้ครบ

### 3) Offline 100% — ❌ ห้าม import จากอินเทอร์เน็ตทุกชนิด
- ❌ ห้าม Google Fonts, CDN font, `<link href="https://...">`, CDN script/css, external API
- ✅ **Font self-host** — วาง `.woff2`/`.ttf` ใน `public/fonts/` แล้ว `@font-face { src: url('/fonts/xxx.woff2') }` (path local)
- ✅ **ฟอนต์ไทยสำหรับ PDF (pdfkit)** — bundle `.ttf` ไทย (เช่น Sarabun) ใน `backend/assets/fonts/` แล้ว `doc.font('./assets/fonts/Sarabun.ttf')` — ห้ามพึ่งฟอนต์ระบบ/เน็ต
- ✅ **ไอคอน เขียน SVG เอง** — ทำ `<Icon name="..."/>` component ที่ฝัง SVG path (❌ ห้าม icon font จากเน็ต เช่น mdi/fontawesome CDN)
- ✅ ทุก dependency มาจาก npm (install ตอน build image — มีเน็ตแค่ตอน build); runtime ไม่เรียกเน็ตเลย
- ✅ รูป/asset ทุกอย่าง local — ปิดเน็ตแล้วเว็บต้องทำงานครบ 100%

---

## 🏆 เกณฑ์การให้คะแนน 100 (9 ส่วน) — ออกแบบให้ครบทุกข้อ
1. **ผังงาน Flow Diagram** (5) — login flow, HR flow, ผู้รับ flow, กรรมการ flow, system overview *(เอกสาร — ทำตอนแข่ง)*
2. **ER-Diagram + Database** (5) — ≥3 ตาราง, ความสัมพันธ์เหมาะสม, data type ถูก, naming convention
3. **Template หน้าจอ** (5) — login, dashboard, หน้าบุคลากร, หน้าผู้รับ, หน้ากรรมการ
4. **RESTful API design** (5) — method/endpoint สื่อความหมาย, response มี `{status, message, data}`, รองรับ error 401/404, JWT
5. **พัฒนาโปรแกรม (30)** — HR(14) / ผู้รับการประเมิน(8) / กรรมการ(8)
6. **Backend API (10)** — GET param, POST body, upload, JWT signing, exception handling, แยกไฟล์ router/async, ตรวจสิทธิ์
7. **ทดสอบโปรแกรม (10)** — unit test, login ถูก/ผิด, insert, update, validate, Service API ≥3, DevTools ไม่มี error, responsive
8. **โจทย์พิเศษ (20)** — แสดงข้อมูล(2), ตรวจสอบข้อมูล(2), **Upload(5)**, Backup/Restore(2), **Report(3)**, อื่นๆ(6)
9. **นำเสนอ (10)** — ตอบคำถาม, การทำงานร่วมกัน, บุคลิกภาพ, ใน 10 นาที

> เหรียญ: ทอง ≥80 · เงิน 70-79 · ทองแดง 60-69

---

## 👥 ความต้องการระบบ (3 บทบาท — ต้องครบทุก function)

### HR / ฝ่ายบุคลากร (14 คะแนน)
1. CRUD รอบประเมิน (period) + เปิด/ปิดรอบ (toggle)
2. CRUD หัวข้อการประเมิน (topic) ในแต่ละรอบ
3. CRUD ตัวชี้วัด (indicator): ชื่อ, รายละเอียด, น้ำหนัก, ประเภทหลักฐาน
4. กำหนดรูปแบบคะแนน: **มี/ไม่มี** (boolean) + **สเกล 1-4 พร้อมคำอธิบายระดับที่แก้ไขได้** (score_levels)
5. จัดการผู้ใช้ (users) — ผู้รับการประเมิน + กรรมการ
6. มอบหมายกรรมการให้ผู้รับแต่ละคน + กำหนดบทบาท (ประธาน/กรรมการร่วม)
7. ติดตามสถานะการประเมิน (กรรมการ + ผู้รับ)
8. รายงานผลรายบุคคล + สรุปสถิติ (ค่าเฉลี่ย) + กราฟ
9. ดูประวัติการใช้งาน (audit log) + สำรอง/กู้คืนข้อมูล (backup/restore)

### ผู้รับการประเมิน (8 คะแนน)
1. ลงทะเบียน + กรอกข้อมูลเบื้องต้น
2. กรอกคะแนนประเมินตนเอง + ข้อมูล + แนบหลักฐาน (ไฟล์/URL) แต่ละตัวชี้วัด
3. ดูความคืบหน้า (progress) แต่ละหัวข้อ
4. Export ผลเป็นไฟล์ (PDF/print)
5. ดูความเห็น/ผลจากกรรมการ
6. **ขอรับการประเมินใหม่** (reopen — submitted กลับเป็น draft)
7. แก้ไขโปรไฟล์ + เปลี่ยนรหัสผ่าน

### กรรมการผู้ประเมิน (8 คะแนน)
1. ดูรายการผู้ที่ต้องประเมิน + รายละเอียด
2. เห็นคะแนนที่ผู้รับประเมินตนเอง (เทียบ)
3. ให้คะแนน + ความเห็นแต่ละตัวชี้วัด
4. สรุปความเห็นรวม + **ลงลายเซ็น (วาดบน canvas)**
5. ส่งผลการประเมิน (คำนวณคะแนนถ่วงน้ำหนัก)
6. **ยกเลิกการลงนาม** (unsubmit — กลับมาแก้ได้)
7. ดูผลที่ส่งแล้ว (read-only)

### Feature เสริมเก็บคะแนนเต็ม (ทำให้เกินเกณฑ์)
- 🔔 **Notification** (กระดิ่ง + badge) — มอบหมาย→แจ้งผู้รับ, ส่งผล→แจ้งผู้รับ
- 📜 **Audit log** — บันทึก LOGIN/CREATE/UPDATE/DELETE/SUBMIT
- 📊 **Excel/CSV export** (ใส่ BOM กันภาษาไทยเพี้ยน)
- 🌙 **Dark mode** toggle (จำค่าใน localStorage)
- 🔍 Search + Filter + **Pagination** ในหน้า list
- ✅ **Confirm dialog ทุก destructive action** (ลบ/ส่งผล/ยกเลิก/กู้คืน/เปิด-ปิด/logout)

---

## 🗄️ Database Schema (MySQL — 12 ตาราง)
```sql
users(id, username UNIQUE, password, email, full_name, role ENUM('hr','evaluatee','committee'), phone, department, position, profile_image, created_at, updated_at)
evaluation_periods(id, title, description, start_date, end_date, is_active, created_by→users, created_at, updated_at)
evaluation_topics(id, period_id→periods CASCADE, title, description, sort_order, created_at)
indicators(id, topic_id→topics CASCADE, name, description, weight DECIMAL(5,2), evidence_type ENUM('file','url','both'), score_type ENUM('boolean','scale'), score_levels TEXT[json 1-4], sort_order, created_at)
committee_assignments(id, period_id, committee_id→users, evaluatee_id→users, committee_role ENUM('chairman','member'), status ENUM('pending','in_progress','completed'), created_at, UNIQUE(period_id,committee_id,evaluatee_id))
self_assessments(id, evaluatee_id→users, indicator_id→indicators, self_score, self_data TEXT, evidence_file, evidence_url, status ENUM('draft','submitted'), UNIQUE(evaluatee_id,indicator_id), created_at, updated_at)
committee_scores(id, assignment_id→assignments CASCADE, indicator_id, score, comment, UNIQUE(assignment_id,indicator_id), created_at, updated_at)
evaluation_results(id, assignment_id→assignments CASCADE, overall_comment, signature_image LONGTEXT, total_score DECIMAL(8,2), is_submitted, submitted_at, created_at, UNIQUE(assignment_id))  -- ⚠️ ต้องมี UNIQUE เพราะใช้ ON DUPLICATE KEY UPDATE
uploaded_files(id, user_id→users, original_name, file_path, file_type, file_size, uploaded_at)
system_backups(id, backup_name, backup_path, backup_data LONGTEXT, created_by, created_at)
activity_logs(id, user_id→users SET NULL, action, entity, entity_id, detail TEXT, ip, created_at)
notifications(id, user_id→users CASCADE, title, message, link, is_read, created_at)
```
**กับดักที่ต้องระวัง:** `evaluation_results` และ `committee_scores`, `self_assessments` ต้องมี UNIQUE key ให้ตรงกับที่ `ON DUPLICATE KEY UPDATE` ใช้ ไม่งั้น resubmit จะสร้าง row ซ้ำ คะแนนเฉลี่ยเพี้ยน

---

## 🔌 API Endpoints (~61 เส้น — RESTful)
```
auth:    POST /auth/register · POST /auth/login · POST /auth/logout · GET /auth/me
users:   GET /users(?role=&search=) · GET/PUT/DELETE /users/:id · PUT /users/profile · PUT /users/me/password · PUT /users/:id/password
eval:    GET/POST /evaluations · GET/PUT/DELETE /evaluations/:id · PATCH /evaluations/:id/toggle
topics:  GET/POST /evaluations/:periodId/topics · PUT/DELETE /topics/:id
indic:   GET/POST /topics/:topicId/indicators · GET/PUT/DELETE /indicators/:id · GET /indicators/period/:periodId
assign:  GET/POST /assignments · PUT/DELETE /assignments/:id · GET /assignments/committee/:id(?all=) · GET /assignments/evaluatee/:id · GET /assignments/committee/check/:id
self:    GET /self-assessments/:evaluateeId · GET /self-assessments/progress/:id · POST /self-assessments · POST /self-assessments/reopen
scores:  GET /scores/assignment/:id · POST /scores · POST /scores/submit/:id · POST /scores/unsubmit/:id · GET /scores/result/:id · GET /scores/feedback/:evaluateeId
reports: GET /reports/individual/:id · /summary/:periodId · /statistics/:periodId · /tracking/:periodId · /pdf/:evaluateeId · /csv/:periodId · POST /reports/backup · POST /reports/restore · GET /reports/backup/list
upload:  POST /upload · POST /upload/multiple · GET /upload/list · DELETE /upload/:id
activity: GET /activity-logs(?action=&entity=)   notifications: GET /notifications · PATCH /notifications/read-all · PATCH /notifications/:id/read
```

---

## 🧩 Pattern คุณภาพ (ใช้ตามนี้ — ลด code, จำง่าย, สม่ำเสมอ)

### Backend
```js
// utils/response.js — ใช้แทน res.json ทุกที่
const ok = (res, data=null, message='สำเร็จ') => res.json({ status:'success', message, data })
const created = (res, data, message='สร้างสำเร็จ') => res.status(201).json({ status:'success', message, data })
const fail = (res, code=500, message='เกิดข้อผิดพลาด') => res.status(code).json({ status:'error', message, data:null })
const notFound = (res, message='ไม่พบข้อมูล') => fail(res, 404, message)

// utils/handler.js — wrap ตัด try/catch (error เด้งไป global handler)
module.exports = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next)

// config/db.js — helper query
db.one = async (sql,p) => (await pool.query(sql,p))[0][0] || null   // 1 แถว/null
db.many = async (sql,p) => (await pool.query(sql,p))[0]             // array
db.run = async (sql,p) => (await pool.query(sql,p))[0]             // insertId/affectedRows
db.update = async (table,data,where,wp) => {...}                    // partial update เฉพาะ field ที่ส่ง

// controller ทุกตัวหน้าตาเดียวกัน:
exports.getById = wrap(async (req,res) => {
  const row = await db.one('SELECT * FROM x WHERE id=?', [req.params.id])
  if (!row) return notFound(res,'ไม่พบ'); ok(res,row)
})

// middleware: auth (อ่าน JWT จาก cookie) + authorize('hr') (ตรวจ role)
// คำนวณคะแนน: แยกเป็น utils/score.js calcWeightedAverage([{score,weight}]) → Σ(s*w)/Σw .toFixed(2) — เพื่อ test ได้
// audit: utils/audit.js logActivity(req,action,entity,id,detail) + notify(userId,title,msg,link) — ห้าม throw
```

### Frontend (React)
```jsx
// lib/api.js — axios instance + interceptor 401 → redirect login
export const api = axios.create({ baseURL:'/api', withCredentials:true })

// context/NotifyContext + context/ConfirmContext — แทน provide/inject ของ Vue
const { success, error } = useNotify()        // toast
const confirm = useConfirm()                  // คืน Promise<boolean>: if (await confirm('ลบ?')) {...}

// context/AuthContext — เก็บ user, login(), logout(), เขียนเอง (useReducer/useState)

// hooks/useCrud.js — รวม pattern list+modal+form+save+delete (เทียบ useCrud ของ Vue)
const { items, loading, saving, open, form, isEdit, load, openCreate, openEdit, save, remove } = useCrud('/evaluations', blankForm)
// remove(id, { message }) → ถามยืนยันก่อนลบอัตโนมัติ

// component เอง: <Modal> <Table> <Button> <Input> <Select> <Toast> <ConfirmDialog> <Pagination> <Tabs> <Chip>
```

---

## 🎨 UI/UX (เขียน component เอง — เน้นสวย)
- ดีไซน์โมเดิร์น: glassmorphism / gradient / rounded / shadow นุ่ม ๆ + **dark mode**
- Sidebar ตามบทบาท + Topbar (โปรไฟล์ + กระดิ่งแจ้งเตือน + ปุ่ม dark mode + logout)
- **Responsive** (mobile: sidebar ยุบ, table → card stack)
- ทุก action มี: **loading state** + **toast แจ้งผล** + **confirm ก่อน destructive**
- Form validation 2 ชั้น (frontend rules + backend express-validator)
- เขียน CSS variables สำหรับ theme (สี/spacing/radius) ให้ dark/light สลับได้

---

## 🧠 SKILLS ที่ประยุกต์ได้ (จาก rivierafarms-skills — เอา "แนวคิด" มาใช้ stack ต่างกันได้)
> ⚠️ skills เหล่านี้เขียนสำหรับ Next.js+antd+Supabase+TS — **เอาแนวคิด/หลักการมาประยุกต์** อย่าลอก stack ตรง ๆ

| Skill | เอาแนวคิดอะไรมาใช้ |
|-------|--------------------|
| `list-page-canonical` | หน้า list: search + date filter ภายนอก, ที่เหลือ filter ในคอลัมน์, pagination client-side |
| `inline-edit-on-detail` / `detail-page-shell` | หน้า detail แก้ไข inline ด้วย editingAll boolean เดียว, create แยก route |
| `forms-pickers-multirow` | form: autocomplete-create-on-enter, multi-row editor, picker modal |
| `validation-schemas` | validation รวมศูนย์ mirror frontend+backend, `.superRefine` สำหรับ if-X-then-Y |
| `roles-permissions-templates` | RBAC: ทุก action gate ด้วย (module, action), role bag permissions |
| `audit-log-coverage` | ทุกตาราง CRUD ต้องมี audit; admin page filter ตาม action/entity |
| `total-kpi-card-pattern` / `charts-analytics` | KPI card คลิกได้เป็น quick-filter; chart แสดงค่าบนจุด, ไม่เอา chart ใน KPI card |
| `toasts-alerts-pdf` | toast/confirm pattern; PDF jsPDF ระวังฟอนต์ (ใช้ฟอนต์ไทย) |
| `pdf-report-kit` | โครงสร้าง PDF report |
| `security-helpers-and-audit` | requireAuth → requirePermission → validate UUID → zod → service; rate-limit public endpoint |
| `api-route-recipe` | ลำดับ API: auth → permission → validate param → parse body → zod → service → response helper |
| `every-table-needs-rls` | แนวคิด: ทุกตารางต้องมีการคุมสิทธิ์เข้าถึง (เราใช้ middleware authorize แทน RLS) |
| `systematic-debugging` | เจอ bug → หา root cause ก่อนแก้ |
| `verification-before-completion` | verify ทุกอย่างก่อนบอกว่าเสร็จ |
| `test-driven-development` | เขียน test ครอบ logic สำคัญ (คำนวณคะแนน) |
| `frontend-design` / `accessibility` / `performance-defaults` | UI สวย + a11y + performance |

> **ข้าม** skills ที่ผูก stack เฉพาะ (antd-*, supabase-*, nextjs16-*, react19-*, amplify-*) เพราะ project นี้เป็น React+JS+Express+MySQL

---

## 📋 ขั้นตอนการทำงาน (ทำตามลำดับ + verify ทุกเฟส)
1. **Setup** — โครง backend (server, db, utils) + frontend (vite, router, context, api)
2. **DB** — schema.sql 12 ตาราง + seed (admin/committee1/evaluatee1 + ตัวอย่างรอบ/หัวข้อ/ตัวชี้วัด)
3. **Backend** — middleware (auth/role) + controllers ทุกตัว (ใช้ wrap+ok/fail+db helper) + routes + validators + audit/notify integrate
4. **Frontend core** — AuthContext, NotifyContext, ConfirmContext, api, useCrud, component พื้นฐาน (Button/Input/Modal/Table/Toast/...)
5. **Frontend views** — login/register/dashboard + HR(7หน้า) + ผู้รับ(4) + กรรมการ(3) + audit + backup
6. **โจทย์พิเศษ + feature เสริม** — upload, backup/restore, PDF, Excel, notification, dark mode, pagination
7. **Test** — `node --test` (unit: คำนวณคะแนน, response; integration: login/insert/update — skip ถ้า DB ไม่พร้อม)
8. **Docker** — `Dockerfile` (frontend+backend) + `docker-compose.yml` (frontend+backend+mysql) + mount `schema.sql`/seed ไป MySQL initdb + ทดสอบ `docker compose up` รันได้ทั้งระบบ
9. **Offline assets** — ดาวน์โหลด/วาง font (.woff2 + ฟอนต์ไทย .ttf) ลงโปรเจกต์ + ทำ Icon SVG component (ทำตั้งแต่ต้น ห้ามค้างไว้)

---

## ✅ VERIFY (ห้ามข้าม — ตรวจทุกปุ่ม/ทุก action 100%)
หลังทำเสร็จ **ต้องตรวจทั้งหมดนี้**:
1. `npm run build` (frontend) ผ่าน ไม่มี error
2. `node --check` ทุกไฟล์ backend ผ่าน + require chain โหลดได้
3. `npm test` (`node --test`) ผ่าน
4. **start server จริง + ยิงทุก endpoint** ดู status code ถูก (200/201/401/404)
5. **ไล่ทุกปุ่มในทุกหน้า**: add/edit/delete/submit/toggle/upload/export/restore/login/logout ทำงานถูก
6. **ทุกปุ่มลบ + destructive action → ต้องมี confirm dialog** (ไม่มีปุ่มไหนทำงานทันทีโดยไม่ถาม)
7. **ทุก action มี loading + toast** แจ้งผล
8. add/edit/delete ของทุก entity (รอบ/หัวข้อ/ตัวชี้วัด/ผู้ใช้/มอบหมาย) ทำงานครบ ไม่มีตกหล่น
9. DevTools Console/Network ไม่มี error
10. Responsive (มือถือ + desktop)
11. ทำ **code review เชิงลึก** (อาจ spawn subagents): หา missing import, SQL ผิด, route↔controller mismatch, reactivity bug, confirm coverage
12. **`docker compose up`** รันทั้งระบบ (frontend+backend+mysql) สำเร็จ ไม่ error — เข้าเว็บใช้งานได้จริง
13. **Offline check** — DevTools → Network ต้องไม่มี request ออกเน็ตภายนอก (ไม่มี `fonts.googleapis`/CDN ใด ๆ); ปิดเน็ตแล้วเว็บยังทำงานครบ + PDF ภาษาไทยออกถูก
14. ยืนยันใช้ **npm** (มี `package-lock.json`, ไม่มี `yarn.lock`)
15. สรุปรายงานว่า **เหลืออะไรไหม** — ถ้าไม่มีถึงถือว่าเสร็จ

---

## 🎁 Deliverables
- Frontend (React+JS) + Backend (Express) ทำงานครบ
- **Dockerfile (frontend + backend) + docker-compose.yml + .dockerignore** — รันด้วย `docker compose up`
- schema.sql + seed + migrations (mount เข้า MySQL initdb อัตโนมัติ)
- **Font self-host** (.woff2 UI + .ttf ฟอนต์ไทยสำหรับ PDF) + **Icon SVG component เอง** — offline 100%
- unit/integration tests
- README วิธีรัน (ทั้งแบบ `npm` และ `docker compose`)
- ใช้ **npm** (`package-lock.json`, ❌ ไม่มี `yarn.lock`)
- ตรวจผ่านทุกข้อใน VERIFY (รวม offline check + `docker compose up`)

> **สไตล์การสื่อสาร:** ทำงานเป็นเฟส, verify ทุกขั้น, รายงานสิ่งที่เจอตรงไปตรงมา (ถ้า test fail บอกเลย), ห้ามบอกว่าเสร็จถ้ายังไม่ได้ตรวจจริง
