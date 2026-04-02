const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { requireAuth } = require('../middleware/auth');

router.get('/', dashboardController.index);
router.get('/dashboard', requireAuth, dashboardController.show);
router.get('/api/attendance', requireAuth, dashboardController.getRecords);

module.exports = router;
