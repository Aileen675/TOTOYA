# Template หน้าจอ — ส่วนที่ 3 (5 คะแนน)

ระบบพัฒนา UI เป็น **React (เขียน component เอง 100% ไม่ใช้ UI library)** — เน้นโมเดิร์น glassmorphism /
gradient / rounded / soft shadow + **dark/light mode** + **responsive** (มือถือ: sidebar ยุบ, ตาราง→card stack)

> ทุกหน้าจอด้านล่าง = หน้าจริงที่ใช้งานได้ (ไม่ใช่แค่ mockup) เปิดดูได้ที่ `http://localhost:8080`

## 3.1 หน้าเข้าสู่ระบบ (Login Screen)
- การ์ด glassmorphism กลางจอ + โลโก้ gradient
- ช่อง username/password (มีไอคอน), ปุ่ม "เข้าสู่ระบบ"
- ลิงก์ไปลงทะเบียน + ปุ่มบัญชีทดสอบ (คลิกกรอกอัตโนมัติ)
- ตรวจสอบ error 401 แสดงข้อความสีแดง
- ไฟล์: `frontend/src/views/LoginView.jsx`

## 3.2 หน้าหลัก (Dashboard / Overview)
- แยกตามบทบาท (HR / ผู้รับ / กรรมการ)
- **HR:** stat card 4 ใบ (รอบทั้งหมด/เปิดอยู่/กรรมการ/ผู้รับ) + เมนูด่วน
- **ผู้รับ:** RingProgress ความคืบหน้า + stat card (ทั้งหมด/ส่งแล้ว/ร่าง/คงเหลือ) + เมนูด่วน
- **กรรมการ:** stat card (ต้องประเมิน/เสร็จ/กำลังทำ/รอ) + รายการล่าสุด
- Topbar: ปุ่ม dark mode + กระดิ่งแจ้งเตือน (badge) + เมนูโปรไฟล์/ออกจากระบบ
- ไฟล์: `frontend/src/views/DashboardView.jsx`

## 3.3 หน้าบุคลากร (ฝ่ายบุคลากร / HR)
ครอบคลุม 14 ฟังก์ชัน แยกเป็นหลายหน้า:
| หน้า | ไฟล์ | สิ่งที่ทำ |
|------|------|----------|
| รอบการประเมิน | `views/hr/EvaluationManageView.jsx` | CRUD รอบ + เปิด/ปิด (toggle) |
| หัวข้อ/ตัวชี้วัด | `views/hr/IndicatorManageView.jsx` | CRUD หัวข้อ+ตัวชี้วัด, สเกล 1-4 แก้คำอธิบายได้, น้ำหนัก, ประเภทหลักฐาน |
| จัดการผู้ใช้ | `views/hr/UserManageView.jsx` | CRUD ผู้ใช้ (แท็บกรรมการ/ผู้รับ) + รีเซ็ตรหัสผ่าน |
| มอบหมายกรรมการ | `views/hr/AssignCommitteeView.jsx` | มอบหมาย + บทบาท ประธาน/กรรมการร่วม |
| ติดตามสถานะ | `views/hr/TrackingView.jsx` | ความคืบหน้ากรรมการ + ผู้รับ (ProgressBar) |
| รายงานผล | `views/hr/ReportView.jsx` | รายงานรายบุคคล + PDF + CSV |
| สถิติและกราฟ | `views/hr/StatisticsView.jsx` | กราฟแท่ง (วาดเอง) รายคน/รายหัวข้อ |
| ประวัติการใช้งาน | `views/hr/ActivityLogView.jsx` | audit log + filter |
| สำรอง/กู้คืน | `views/hr/BackupView.jsx` | backup/restore |

## 3.4 หน้าผู้รับการประเมิน
| หน้า | ไฟล์ | สิ่งที่ทำ |
|------|------|----------|
| ประเมินตนเอง | `views/evaluatee/SelfAssessmentView.jsx` | ให้คะแนน 1-4/มีไม่มี + ข้อมูล + แนบหลักฐาน (ไฟล์/URL) + บันทึกร่าง/ส่งผล |
| ความคืบหน้า | `views/evaluatee/ProgressView.jsx` | RingProgress + ตารางสถานะ + PDF + ขอประเมินใหม่ |
| ผลจากกรรมการ | `views/evaluatee/FeedbackView.jsx` | การ์ดผลรายกรรมการ + ลายเซ็น |
| โปรไฟล์ | `views/ProfileView.jsx` | แก้ข้อมูล + เปลี่ยนรหัสผ่าน |

## 3.5 หน้ากรรมการผู้ประเมิน
| หน้า | ไฟล์ | สิ่งที่ทำ |
|------|------|----------|
| รายการที่ต้องประเมิน | `views/committee/AssignedListView.jsx` | การ์ดผู้รับ + สถานะ + ปุ่มเริ่มประเมิน |
| ฟอร์มให้คะแนน | `views/committee/ScoreFormView.jsx` | เห็นคะแนนที่ผู้รับประเมินตนเอง + ให้คะแนน+ความเห็น + ลงลายเซ็น (canvas) + ส่งผล + ยกเลิกการลงนาม |
| ผลที่ส่งแล้ว | `views/committee/ResultsView.jsx` | รายการที่เสร็จแล้ว (อ่านอย่างเดียว) |

## Component ที่เขียนเอง (ไม่ใช้ library)
`Button, Input, Select, Textarea, Switch, FileInput, Modal, ConfirmDialog, Table, Card, StatCard,
Tabs, Chip, StatusChip, Toast, Pagination, ProgressBar, RingProgress, Avatar, EmptyState, Spinner,
Sidebar, Topbar, NotificationBell, SignaturePad, Icon (SVG เอง)`

## หลักการ UI/UX
- ทุก action: **loading state + toast แจ้งผล + confirm ก่อน destructive**
- Form validation 2 ชั้น (frontend + backend)
- ฟอนต์ **Sarabun self-host** (.woff2 offline) + ไอคอน SVG เขียนเอง (ไม่มี CDN)
- CSS variables สำหรับ theme → สลับ dark/light ได้ (จำค่าใน localStorage)
