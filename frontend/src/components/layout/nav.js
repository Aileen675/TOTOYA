// เมนู sidebar ตามบทบาท — { to, label, icon }
export const NAV = {
  common: [{ to: '/', label: 'หน้าหลัก', icon: 'dashboard' }],
  hr: [
    { section: 'การจัดการประเมิน' },
    { to: '/hr/evaluations', label: 'รอบการประเมิน', icon: 'calendar' },
    { to: '/hr/users', label: 'จัดการผู้ใช้', icon: 'users' },
    { to: '/hr/assignments', label: 'มอบหมายกรรมการ', icon: 'user-plus' },
    { section: 'รายงานและติดตาม' },
    { to: '/hr/tracking', label: 'ติดตามสถานะ', icon: 'clipboard-check' },
    { to: '/hr/reports', label: 'รายงานผล', icon: 'file-text' },
    { to: '/hr/statistics', label: 'สถิติและกราฟ', icon: 'bar-chart' },
    { section: 'ระบบ' },
    { to: '/hr/activity', label: 'ประวัติการใช้งาน', icon: 'history' },
    { to: '/hr/backup', label: 'สำรอง / กู้คืน', icon: 'database' }
  ],
  evaluatee: [
    { section: 'การประเมินตนเอง' },
    { to: '/evaluatee/assessment', label: 'ประเมินตนเอง', icon: 'clipboard' },
    { to: '/evaluatee/progress', label: 'ความคืบหน้า', icon: 'target' },
    { to: '/evaluatee/feedback', label: 'ผลจากกรรมการ', icon: 'award' }
  ],
  committee: [
    { section: 'งานประเมิน' },
    { to: '/committee/evaluations', label: 'รายการที่ต้องประเมิน', icon: 'clipboard' },
    { to: '/committee/results', label: 'ผลที่ส่งแล้ว', icon: 'check-circle' }
  ],
  footer: [{ to: '/profile', label: 'โปรไฟล์ของฉัน', icon: 'user' }]
}

export const navFor = (role) => [...NAV.common, ...(NAV[role] || []), { section: 'บัญชี' }, ...NAV.footer]
