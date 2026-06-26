# ER-Diagram + ฐานข้อมูล — ส่วนที่ 2 (5 คะแนน)

ฐานข้อมูล MySQL `personnel_eval` — **12 ตาราง** (utf8mb4), ใช้ naming convention `snake_case`,
ความสัมพันธ์ผ่าน Foreign Key พร้อม `ON DELETE CASCADE / SET NULL` ตามความเหมาะสม

## ER Diagram

```mermaid
erDiagram
  users ||--o{ evaluation_periods : "created_by"
  users ||--o{ committee_assignments : "committee_id"
  users ||--o{ committee_assignments : "evaluatee_id"
  users ||--o{ self_assessments : "evaluatee_id"
  users ||--o{ uploaded_files : "user_id"
  users ||--o{ activity_logs : "user_id"
  users ||--o{ notifications : "user_id"
  users ||--o{ system_backups : "created_by"

  evaluation_periods ||--o{ evaluation_topics : "period_id"
  evaluation_periods ||--o{ committee_assignments : "period_id"
  evaluation_topics  ||--o{ indicators : "topic_id"

  indicators ||--o{ self_assessments : "indicator_id"
  indicators ||--o{ committee_scores : "indicator_id"

  committee_assignments ||--o{ committee_scores : "assignment_id"
  committee_assignments ||--|| evaluation_results : "assignment_id (UNIQUE)"

  users {
    int id PK
    varchar username UK
    varchar password
    varchar email
    varchar full_name
    enum role "hr|evaluatee|committee"
    varchar phone
    varchar department
    varchar position
    varchar profile_image
    timestamp created_at
    timestamp updated_at
  }
  evaluation_periods {
    int id PK
    varchar title
    text description
    date start_date
    date end_date
    boolean is_active
    int created_by FK
  }
  evaluation_topics {
    int id PK
    int period_id FK
    varchar title
    text description
    int sort_order
  }
  indicators {
    int id PK
    int topic_id FK
    varchar name
    text description
    decimal weight
    enum evidence_type "file|url|both"
    enum score_type "boolean|scale"
    text score_levels "JSON ระดับ 1-4"
    int sort_order
  }
  committee_assignments {
    int id PK
    int period_id FK
    int committee_id FK
    int evaluatee_id FK
    enum committee_role "chairman|member"
    enum status "pending|in_progress|completed"
  }
  self_assessments {
    int id PK
    int evaluatee_id FK
    int indicator_id FK
    int self_score
    text self_data
    varchar evidence_file
    varchar evidence_url
    enum status "draft|submitted"
  }
  committee_scores {
    int id PK
    int assignment_id FK
    int indicator_id FK
    int score
    text comment
  }
  evaluation_results {
    int id PK
    int assignment_id FK "UNIQUE"
    text overall_comment
    longtext signature_image
    decimal total_score
    boolean is_submitted
    timestamp submitted_at
  }
  uploaded_files {
    int id PK
    int user_id FK
    varchar original_name
    varchar file_path
    varchar file_type
    int file_size
  }
  system_backups {
    int id PK
    varchar backup_name
    longtext backup_data
    int created_by FK
  }
  activity_logs {
    int id PK
    int user_id FK
    varchar action
    varchar entity
    int entity_id
    text detail
    varchar ip
  }
  notifications {
    int id PK
    int user_id FK
    varchar title
    text message
    varchar link
    boolean is_read
  }
```

## หมายเหตุการออกแบบ (เหตุผลเชิงเทคนิค)

| ประเด็น | การออกแบบ |
|--------|-----------|
| Data type เหมาะสม | `weight DECIMAL(5,2)` (น้ำหนักทศนิยม), `total_score DECIMAL(8,2)`, `signature_image LONGTEXT` (base64 รูปลายเซ็น), `score_levels TEXT` (เก็บ JSON 4 ระดับ), `is_active/is_read/is_submitted BOOLEAN` |
| UNIQUE สำคัญ | `self_assessments(evaluatee_id, indicator_id)`, `committee_scores(assignment_id, indicator_id)`, `evaluation_results(assignment_id)`, `committee_assignments(period_id, committee_id, evaluatee_id)` — รองรับ `ON DUPLICATE KEY UPDATE` กันข้อมูลซ้ำตอน resubmit |
| ON DELETE | `CASCADE` สำหรับลูก (ลบรอบ → ลบหัวข้อ/ตัวชี้วัดต่อเนื่อง); `SET NULL` สำหรับ `created_by`, `activity_logs.user_id` (เก็บประวัติแม้ผู้ใช้ถูกลบ) |
| Charset | `utf8mb4_unicode_ci` รองรับภาษาไทยเต็มรูปแบบ |
| Naming convention | ตาราง = พหูพจน์ snake_case, FK = `<entity>_id`, boolean ขึ้นต้น `is_` |
