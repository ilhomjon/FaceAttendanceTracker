const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { requireAuth, requireRole } = require('../middleware/auth');

// Face registration page (requires login)
router.get('/register', requireAuth, userController.showRegisterForm);

// API endpoints (require login)
router.get('/api/users', requireAuth, userController.listUsers);
router.get('/api/users/:id', requireAuth, userController.getUser);
router.post('/api/users', requireAuth, userController.createUser);
router.put('/api/users/:id', requireAuth, userController.updateUser);

// User management pages (superadmin and manager only)
router.get('/users', requireRole('superadmin', 'manager'), userController.showUserManagement);
router.get('/users/create', requireRole('superadmin', 'manager'), userController.showCreateUser);
router.post('/users/create', requireRole('superadmin', 'manager'), userController.createManagedUser);
router.get('/users/:id/edit', requireRole('superadmin', 'manager'), userController.showEditUser);
router.post('/users/:id/edit', requireRole('superadmin', 'manager'), userController.updateManagedUser);
router.post('/users/:id/delete', requireRole('superadmin', 'manager'), userController.deleteManagedUser);

module.exports = router;
