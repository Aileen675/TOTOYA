# ผังงาน (Flow Diagram) — ส่วนที่ 1 (5 คะแนน)

> เขียนด้วย Mermaid — เปิดดูได้ใน VS Code (Markdown Preview Mermaid) / GitHub / dbdiagram

## 1.1 ผังการเข้าสู่ระบบ (Login Flow)

```mermaid
flowchart TD
  A([เริ่ม]) --> B[เปิดหน้า Login]
  B --> C[กรอก username + password]
  C --> D[POST /api/auth/login]
  D --> E{ตรวจสอบ<br/>username/password}
  E -- ไม่ถูกต้อง --> F[แสดงข้อความผิดพลาด 401]
  F --> C
  E -- ถูกต้อง --> G[Sign JWT + set httpOnly cookie]
  G --> H[บันทึก user ใน localStorage]
  H --> I{ตรวจ role}
  I -- hr --> J[Dashboard ฝ่ายบุคลากร]
  I -- evaluatee --> K[Dashboard ผู้รับการประเมิน]
  I -- committee --> L[Dashboard กรรมการ]
  J & K & L --> M([จบ])
```

## 1.2 ผังกระบวนการของฝ่ายบุคลากร (HR Flow)

```mermaid
flowchart TD
  A([HR เข้าระบบ]) --> B[สร้างรอบการประเมิน]
  B --> C[เพิ่มหัวข้อ + ตัวชี้วัด<br/>กำหนดน้ำหนัก/รูปแบบคะแนน]
  C --> D[จัดการผู้ใช้<br/>กรรมการ + ผู้รับการประเมิน]
  D --> E[มอบหมายกรรมการ<br/>ให้ผู้รับแต่ละคน + บทบาท]
  E --> F[เปิดรอบการประเมิน is_active=true]
  F --> G[ติดตามสถานะ<br/>กรรมการ + ผู้รับ]
  G --> H{ครบกำหนด?}
  H -- ยัง --> G
  H -- ครบ --> I[ดูรายงานผล + สถิติ + กราฟ]
  I --> J[Export PDF / CSV]
  J --> K[สำรองข้อมูล / ดู Audit log]
  K --> L([จบ])
```

## 1.3 ผังกระบวนการของผู้รับการประเมิน (Evaluatee Flow)

```mermaid
flowchart TD
  A([ผู้รับการประเมินเข้าระบบ]) --> B[กรอกข้อมูลส่วนตัว / ลงทะเบียน]
  B --> C[เปิดหน้าประเมินตนเอง]
  C --> D[เลือกตัวชี้วัด]
  D --> E[ให้คะแนนตนเอง 1-4 หรือ มี/ไม่มี]
  E --> F[กรอกข้อมูล + แนบหลักฐาน<br/>ไฟล์ หรือ URL]
  F --> G{บันทึก?}
  G -- ฉบับร่าง --> H[status = draft]
  G -- ส่งผล --> I[status = submitted]
  H --> D
  I --> J[ดูความคืบหน้า + Export PDF]
  J --> K[ดูผล/ความเห็นจากกรรมการ]
  K --> L{ขอประเมินใหม่?}
  L -- ใช่ --> M[reopen: submitted → draft]
  M --> D
  L -- ไม่ --> N([จบ])
```

## 1.4 ผังกระบวนการของกรรมการผู้ประเมิน (Committee Flow)

```mermaid
flowchart TD
  A([กรรมการเข้าระบบ]) --> B[ดูรายชื่อผู้ที่ต้องประเมิน]
  B --> C[เลือกผู้รับการประเมิน]
  C --> D[ดูคะแนน/ข้อมูล/หลักฐาน<br/>ที่ผู้รับประเมินตนเอง]
  D --> E[ให้คะแนน + ความเห็นแต่ละตัวชี้วัด]
  E --> F[POST /api/scores บันทึกรายตัว]
  F --> G[สรุปความเห็นรวม + ลงลายเซ็น canvas]
  G --> H{ส่งผล?}
  H -- ใช่ --> I[POST /scores/submit<br/>คำนวณคะแนนถ่วงน้ำหนัก]
  I --> J[status = completed + แจ้งเตือนผู้รับ]
  J --> K{ต้องแก้?}
  K -- ใช่ --> L[unsubmit: ยกเลิกการลงนาม]
  L --> E
  K -- ไม่ --> M([จบ])
  H -- ยัง --> E
```

## 1.5 ผังภาพรวมระบบ (System Flow Overview)

```mermaid
flowchart LR
  subgraph Client[Frontend - React SPA]
    UI[หน้าจอตามบทบาท<br/>HR / ผู้รับ / กรรมการ]
  end
  subgraph Server[Backend - Express API]
    AUTH[Auth + JWT middleware]
    CTRL[Controllers + Validators]
    AUDIT[Audit log + Notify]
  end
  DB[(MySQL 12 ตาราง)]

  UI -- "axios + httpOnly cookie<br/>/api/*" --> AUTH
  AUTH --> CTRL
  CTRL --> DB
  CTRL --> AUDIT
  AUDIT --> DB
  DB --> CTRL
  CTRL -- "{ status, message, data }" --> UI
```

### ภาพรวมขั้นตอนการใช้งานทั้งระบบ

```mermaid
flowchart TD
  HR[HR: สร้างรอบ→หัวข้อ→ตัวชี้วัด→มอบหมายกรรมการ→เปิดรอบ]
  EV[ผู้รับ: ประเมินตนเอง + แนบหลักฐาน + ส่งผล]
  CM[กรรมการ: ให้คะแนน + ความเห็น + ลงลายเซ็น + ส่งผล]
  RP[ระบบคำนวณคะแนนถ่วงน้ำหนัก → รายงาน + สถิติ]
  HR --> EV
  HR --> CM
  EV --> CM
  CM --> RP
  RP --> HR
```
