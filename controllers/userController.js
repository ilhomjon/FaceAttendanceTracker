const bcrypt = require('bcryptjs');
const User = require('../models/User');

const ROLE_HIERARCHY = { superadmin: 3, manager: 2, user: 1 };

function canManageRole(currentRole, targetRole) {
  if (currentRole === 'superadmin') return true;
  if (currentRole === 'manager' && targetRole === 'user') return true;
  return false;
}

function getAllowedRoles(currentRole) {
  if (currentRole === 'superadmin') return ['manager', 'user'];
  if (currentRole === 'manager') return ['user'];
  return [];
}

const userController = {
  // Face registration page (separate from user management)
  async showRegisterForm(req, res) {
    const users = await User.findAll();
    res.render('register', { title: 'Register Employee', active: 'register', users });
  },

  // API endpoints
  async listUsers(req, res) {
    const users = await User.findAll();
    res.json(users);
  },

  async createUser(req, res) {
    try {
      const { employee_id, name, email, department, hourly_rate } = req.body;
      const user = await User.create({ employee_id, name, email, department, hourly_rate });
      res.status(201).json(user);
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ error: 'Employee ID or email already exists' });
      }
      res.status(500).json({ error: err.message });
    }
  },

  async updateUser(req, res) {
    try {
      const user = await User.update(req.params.id, req.body);
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.json(user);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getUser(req, res) {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  },

  // User management pages (admin panel)
  async showUserManagement(req, res) {
    const currentUser = req.session.user;
    let users;
    if (currentUser.role === 'superadmin') {
      users = await User.findAll();
    } else {
      // Managers only see users they can manage (role = 'user')
      users = (await User.findAll()).filter((u) => u.role === 'user' || u.id === currentUser.id);
    }
    res.render('users', {
      title: 'User Management',
      active: 'users',
      users,
      allowedRoles: getAllowedRoles(currentUser.role),
    });
  },

  async showCreateUser(req, res) {
    const currentUser = req.session.user;
    res.render('user-form', {
      title: 'Create User',
      active: 'users',
      editUser: null,
      allowedRoles: getAllowedRoles(currentUser.role),
      error: null,
    });
  },

  async showEditUser(req, res) {
    const currentUser = req.session.user;
    const editUser = await User.findById(req.params.id);
    if (!editUser) return res.status(404).render('error', { error: { status: 404, message: 'User not found' }, active: '' });

    // Can't edit users with higher or equal role (except yourself)
    if (editUser.id !== currentUser.id && !canManageRole(currentUser.role, editUser.role)) {
      return res.status(403).render('error', { error: { status: 403, message: 'Cannot edit this user.' }, active: '' });
    }

    res.render('user-form', {
      title: 'Edit User',
      active: 'users',
      editUser,
      allowedRoles: getAllowedRoles(currentUser.role),
      error: null,
    });
  },

  async createManagedUser(req, res) {
    const currentUser = req.session.user;
    const { employee_id, name, email, department, hourly_rate, role, password } = req.body;
    const allowedRoles = getAllowedRoles(currentUser.role);

    if (!allowedRoles.includes(role)) {
      return res.render('user-form', {
        title: 'Create User',
        active: 'users',
        editUser: null,
        allowedRoles,
        error: 'You cannot create users with that role.',
      });
    }

    try {
      const passwordHash = password ? await bcrypt.hash(password, 10) : null;
      await User.create({
        employee_id,
        name,
        email,
        department,
        hourly_rate: parseFloat(hourly_rate) || 0,
        role,
        password_hash: passwordHash,
      });
      res.redirect('/users');
    } catch (err) {
      const errorMsg = err.code === '23505' ? 'Employee ID or email already exists.' : err.message;
      res.render('user-form', {
        title: 'Create User',
        active: 'users',
        editUser: null,
        allowedRoles,
        error: errorMsg,
      });
    }
  },

  async updateManagedUser(req, res) {
    const currentUser = req.session.user;
    const editUser = await User.findById(req.params.id);
    if (!editUser) return res.status(404).render('error', { error: { status: 404, message: 'User not found' }, active: '' });

    const allowedRoles = getAllowedRoles(currentUser.role);

    if (editUser.id !== currentUser.id && !canManageRole(currentUser.role, editUser.role)) {
      return res.status(403).render('error', { error: { status: 403, message: 'Cannot edit this user.' }, active: '' });
    }

    const { name, email, department, hourly_rate, role, password } = req.body;
    const updateData = { name, email, department, hourly_rate: parseFloat(hourly_rate) || 0 };

    // Only allow role change if permitted
    if (role && allowedRoles.includes(role) && editUser.id !== currentUser.id) {
      updateData.role = role;
    }

    if (password) {
      updateData.password_hash = await bcrypt.hash(password, 10);
    }

    try {
      await User.update(req.params.id, updateData);
      res.redirect('/users');
    } catch (err) {
      const errorMsg = err.code === '23505' ? 'Email already exists.' : err.message;
      res.render('user-form', {
        title: 'Edit User',
        active: 'users',
        editUser: { ...editUser, ...req.body },
        allowedRoles,
        error: errorMsg,
      });
    }
  },

  async deleteManagedUser(req, res) {
    const currentUser = req.session.user;
    const target = await User.findById(req.params.id);

    if (!target) return res.status(404).json({ error: 'User not found' });
    if (target.id === currentUser.id) return res.status(400).json({ error: 'Cannot delete yourself.' });
    if (!canManageRole(currentUser.role, target.role)) {
      return res.status(403).json({ error: 'Cannot delete this user.' });
    }

    await User.delete(req.params.id);
    res.json({ success: true });
  },
};

module.exports = userController;
