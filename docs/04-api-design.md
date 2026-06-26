# RESTful API Design — ส่วนที่ 4 (5 คะแนน)

Base URL: `/api` · Auth: **JWT (Signing) เก็บใน httpOnly cookie** · ทุก response เป็น JSON รูปแบบเดียวกัน

## รูปแบบ Response (สอดคล้องกับ HTTP Status Code)

```jsonc
// สำเร็จ (200/201)
{ "status": "success", "message": "สำเร็จ", "data": { } }
// ผิดพลาด (400/401/403/404/500)
{ "status": "error", "message": "ไม่พบข้อมูล", "data": null }
```

| Status | ความหมาย | ตัวอย่าง |
|--------|----------|---------|
| 200 | OK | ดึง/แก้ไข/ลบสำเร็จ |
| 201 | Created | สร้างข้อมูลใหม่ |
| 400 | Bad Request | validation ไม่ผ่าน / ข้อมูลไม่ครบ |
| 401 | Unauthorized | ไม่มี/หมดอายุ token |
| 403 | Forbidden | role ไม่มีสิทธิ์ |
| 404 | Not Found | ไม่พบข้อมูล/route |
| 500 | Server Error | ข้อผิดพลาดภายใน |

## ตัวอย่างการเรียก

```http
POST /api/auth/login
Content-Type: application/json

{ "username": "admin", "password": "admin123" }
```
```jsonc
// 200 + Set-Cookie: token=<JWT>; HttpOnly; SameSite=Lax
{ "status": "success", "message": "เข้าสู่ระบบสำเร็จ",
  "data": { "id": 1, "username": "admin", "full_name": "ผู้ดูแลระบบ", "role": "hr" } }
```
```http
GET /api/evaluations            # ไม่มี cookie → 401
GET /api/users?role=committee&search=สมชาย   # query param
GET /api/reports/individual/4   # path param
```

## รายการ Endpoint ทั้งหมด (~61 เส้น)

### Auth (`/api/auth`)
| Method | Endpoint | สิทธิ์ | คำอธิบาย |
|--------|----------|-------|---------|
| POST | `/auth/register` | public | ลงทะเบียนผู้ใช้ |
| POST | `/auth/login` | public | เข้าสู่ระบบ (sign JWT → cookie) |
| POST | `/auth/logout` | auth | ออกจากระบบ (ล้าง cookie) |
| GET | `/auth/me` | auth | ข้อมูลผู้ใช้ปัจจุบัน |

### Users (`/api/users`)
| GET | `/users?role=&search=` | hr | รายชื่อผู้ใช้ (กรอง role/ค้นหา) |
| GET | `/users/:id` | auth | ผู้ใช้ตาม id |
| PUT | `/users/:id` | hr | แก้ไขผู้ใช้ |
| DELETE | `/users/:id` | hr | ลบผู้ใช้ |
| PUT | `/users/profile` | auth | แก้ไขโปรไฟล์ตนเอง |
| PUT | `/users/me/password` | auth | เปลี่ยนรหัสผ่านตนเอง (ตรวจรหัสเดิม) |
| PUT | `/users/:id/password` | hr | รีเซ็ตรหัสผ่านผู้ใช้ |

### Evaluations / Topics (`/api/evaluations`, `/api/topics`)
| GET/POST | `/evaluations` | auth / hr | รายการ / สร้างรอบ |
| GET/PUT/DELETE | `/evaluations/:id` | auth / hr | ดู / แก้ / ลบ |
| PATCH | `/evaluations/:id/toggle` | hr | เปิด-ปิดรอบ |
| GET/POST | `/evaluations/:periodId/topics` | auth / hr | หัวข้อในรอบ |
| PUT/DELETE | `/topics/:id` | hr | แก้ / ลบหัวข้อ |

### Indicators (`/api/topics/:topicId/indicators`, `/api/indicators`)
| GET/POST | `/topics/:topicId/indicators` | auth / hr | ตัวชี้วัดในหัวข้อ |
| GET/PUT/DELETE | `/indicators/:id` | auth / hr | ดู / แก้ / ลบ |
| GET | `/indicators/period/:periodId` | auth | ตัวชี้วัดทั้งรอบ (พร้อมชื่อหัวข้อ) |

### Assignments (`/api/assignments`)
| GET/POST | `/assignments` | auth / hr | รายการ / มอบหมาย |
| PUT/DELETE | `/assignments/:id` | hr | แก้ / ลบ |
| GET | `/assignments/committee/:id?all=` | auth | งานของกรรมการ |
| GET | `/assignments/evaluatee/:id` | auth | กรรมการของผู้รับ |
| GET | `/assignments/committee/check/:id` | auth | ตรวจสถานะ assignment |

### Self-assessments (`/api/self-assessments`)
| GET | `/self-assessments/:evaluateeId` | auth | คำตอบของผู้รับ |
| GET | `/self-assessments/progress/:id` | auth | ความคืบหน้า |
| POST | `/self-assessments` | evaluatee | บันทึก (upsert) |
| POST | `/self-assessments/reopen` | evaluatee | ขอประเมินใหม่ (submitted→draft) |

### Scores (`/api/scores`)
| GET | `/scores/assignment/:id` | auth | คะแนน+self ของ assignment |
| POST | `/scores` | committee | บันทึกคะแนน (upsert) |
| POST | `/scores/submit/:id` | committee | ส่งผล (คำนวณถ่วงน้ำหนัก) |
| POST | `/scores/unsubmit/:id` | committee | ยกเลิกการลงนาม |
| GET | `/scores/result/:id` | auth | ผลที่ส่งแล้ว |
| GET | `/scores/feedback/:evaluateeId` | auth | ผลจากกรรมการ (ผู้รับดู) |

### Reports (`/api/reports`)
| GET | `/reports/individual/:id` | auth | รายงานรายบุคคล |
| GET | `/reports/summary/:periodId` | hr | สรุปภาพรวมรอบ |
| GET | `/reports/statistics/:periodId` | hr | สถิติ (รายคน/รายหัวข้อ) |
| GET | `/reports/tracking/:periodId` | hr | ติดตามสถานะ |
| GET | `/reports/pdf/:evaluateeId` | auth | Export PDF (ฟอนต์ไทย) |
| GET | `/reports/csv/:periodId` | hr | Export CSV (BOM) |
| POST | `/reports/backup` | hr | สำรองข้อมูล |
| POST | `/reports/restore` | hr | กู้คืนข้อมูล |
| GET | `/reports/backup/list` | hr | รายการ backup |

### Upload (`/api/upload`)
| POST | `/upload` | auth | อัปโหลดไฟล์เดียว (multipart) |
| POST | `/upload/multiple` | auth | อัปโหลดหลายไฟล์ |
| GET | `/upload/list?user_id=` | auth | รายการไฟล์ |
| DELETE | `/upload/:id` | auth | ลบไฟล์ |

### Activity / Notifications
| GET | `/activity-logs?action=&entity=&limit=` | hr | ประวัติการใช้งาน |
| GET | `/notifications` | auth | การแจ้งเตือน + จำนวนยังไม่อ่าน |
| PATCH | `/notifications/read-all` | auth | อ่านทั้งหมด |
| PATCH | `/notifications/:id/read` | auth | อ่าน 1 รายการ |

## ความปลอดภัย
- **JWT signing** ด้วย `JWT_SECRET`, เก็บใน **httpOnly cookie** (กัน XSS อ่าน token)
- Middleware `auth` ตรวจ token ทุก endpoint ที่ต้องล็อกอิน → 401 ถ้าไม่ผ่าน
- Middleware `authorize('hr'|...)` ตรวจ role → 403 ถ้าไม่มีสิทธิ์
- รหัสผ่าน hash ด้วย **bcrypt** (salt rounds 10)
- Validation 2 ชั้น: frontend rules + backend `express-validator`
- ทุก action สำคัญถูกบันทึกใน `activity_logs` (audit trail)
