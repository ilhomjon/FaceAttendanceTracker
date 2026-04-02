const attendanceService = require('../services/attendanceService');

const attendanceController = {
  async showAttendancePage(req, res) {
    res.render('attendance', { title: 'Mark Attendance', active: 'attendance' });
  },

  async checkIn(req, res) {
    try {
      const { user_id } = req.body;
      if (!user_id) return res.status(400).json({ error: 'user_id is required' });
      const record = await attendanceService.checkIn(user_id);
      res.status(201).json(record);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },

  async checkOut(req, res) {
    try {
      const { user_id } = req.body;
      if (!user_id) return res.status(400).json({ error: 'user_id is required' });
      const record = await attendanceService.checkOut(user_id);
      res.json(record);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
};

module.exports = attendanceController;
