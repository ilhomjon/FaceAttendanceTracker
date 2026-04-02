const express = require('express');
const router = express.Router();
const faceController = require('../controllers/faceController');
const { requireAuth } = require('../middleware/auth');

router.post('/api/users/:id/descriptors', requireAuth, faceController.storeDescriptor);
router.get('/api/users/:id/descriptors', requireAuth, faceController.getDescriptors);
router.get('/api/descriptors/all', requireAuth, faceController.getAllDescriptors);

module.exports = router;
