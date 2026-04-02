const AttendanceRecord = require('../models/AttendanceRecord');
const User = require('../models/User');

const dashboardController = {
  async index(req, res) {
    let stats = null;
    if (req.session.user) {
      const today = new Date().toISOString().split('T')[0];
      const [totalEmployees, presentToday, lateToday] = await Promise.all([
        User.count(),
        AttendanceRecord.countToday(today),
        AttendanceRecord.countTodayByStatus(today, 'late'),
      ]);
      stats = { totalEmployees, presentToday, lateToday, absentToday: totalEmployees - presentToday };
    }

    res.render('index', { title: 'Home', active: 'home', stats });
  },

  async show(req, res) {
    const users = await User.findAll();
    res.render('dashboard', { title: 'Dashboard', active: 'dashboard', users });
  },

  async getRecords(req, res) {
    const { user_id, department, start_date, end_date, status } = req.query;
    const records = await AttendanceRecord.findFiltered({
      userId: user_id,
      department,
      startDate: start_date,
      endDate: end_date,
      status,
    });
    res.json(records);
  },
};

module.exports = dashboardController;
