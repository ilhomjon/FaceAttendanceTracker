const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.get('/reports', requireRole('superadmin', 'manager'), reportController.showReports);
router.get('/api/reports/salary', requireRole('superadmin', 'manager'), reportController.getSalaryReport);
router.get('/api/reports/export/csv', requireRole('superadmin', 'manager'), reportController.exportCSV);

module.exports = router;
