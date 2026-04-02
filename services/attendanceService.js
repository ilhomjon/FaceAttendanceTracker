const AttendanceRecord = require('../models/AttendanceRecord');
const SalaryConfig = require('../models/SalaryConfig');

const attendanceService = {
  async checkIn(userId) {
    const today = new Date().toISOString().split('T')[0];
    const existing = await AttendanceRecord.findByUserAndDate(userId, today);

    if (existing && existing.check_in && !existing.check_out) {
      throw new Error('Already checked in. Please check out first.');
    }
    if (existing && existing.check_out) {
      throw new Error('Already completed attendance for today.');
    }

    const now = new Date();
    const config = await SalaryConfig.get();

    const [startHour, startMin] = config.work_start_time.split(':').map(Number);
    const workStart = new Date(now);
    workStart.setHours(startHour, startMin, 0, 0);

    const lateThreshold = new Date(workStart.getTime() + config.late_threshold_min * 60000);
    const status = now > lateThreshold ? 'late' : 'present';

    const record = await AttendanceRecord.create({
      user_id: userId,
      date: today,
      check_in: now,
      status,
    });

    return record;
  },

  async checkOut(userId) {
    const today = new Date().toISOString().split('T')[0];
    const existing = await AttendanceRecord.findByUserAndDate(userId, today);

    if (!existing || !existing.check_in) {
      throw new Error('No check-in found for today. Please check in first.');
    }
    if (existing.check_out) {
      throw new Error('Already checked out for today.');
    }

    const now = new Date();
    const checkInTime = new Date(existing.check_in);
    const hoursWorked = (now - checkInTime) / (1000 * 60 * 60);

    const record = await AttendanceRecord.update(existing.id, {
      check_out: now,
      hours_worked: Math.round(hoursWorked * 100) / 100,
    });

    return record;
  },
};

module.exports = attendanceService;
