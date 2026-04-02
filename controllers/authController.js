const bcrypt = require('bcryptjs');
const User = require('../models/User');

const authController = {
  showLogin(req, res) {
    if (req.session.user) return res.redirect('/');
    res.render('login', { title: 'Login', active: '', error: null });
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.render('login', { title: 'Login', active: '', error: 'Email and password are required.' });
      }

      const user = await User.findByEmail(email);
      if (!user || !user.password_hash) {
        return res.render('login', { title: 'Login', active: '', error: 'Invalid email or password.' });
      }

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        return res.render('login', { title: 'Login', active: '', error: 'Invalid email or password.' });
      }

      req.session.user = {
        id: user.id,
        employee_id: user.employee_id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      };

      res.redirect(303, '/');
    } catch (err) {
      res.render('login', { title: 'Login', active: '', error: 'An error occurred. Please try again.' });
    }
  },

  logout(req, res) {
    req.session.destroy(() => {
      res.redirect('/login');
    });
  },
};

module.exports = authController;
