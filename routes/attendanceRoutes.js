const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { requireAuth } = require('../middleware/auth');

router.get('/attendance', requireAuth, attendanceController.showAttendancePage);
router.post('/api/attendance/checkin', requireAuth, attendanceController.checkIn);
router.post('/api/attendance/checkout', requireAuth, attendanceController.checkOut);

module.exports = router;
