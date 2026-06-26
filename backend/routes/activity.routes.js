const router = require('express').Router();
const ctrl = require('../controllers/activity.controller');
const auth = require('../middleware/auth');
const authorize = require('../middleware/role');

/** GET /api/activity-logs?action=&entity=&limit= — ประวัติการใช้งาน (HR) */
router.get('/', auth, authorize('hr'), ctrl.getAll);

module.exports = router;
