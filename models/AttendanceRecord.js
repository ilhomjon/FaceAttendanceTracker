const db = require('../config/db');

const AttendanceRecord = {
  async findByUserAndDate(userId, date) {
    return db('attendance_records')
      .where('user_id', userId)
      .where('date', date)
      .first();
  },

  async findFiltered({ userId, department, startDate, endDate, status }) {
    let query = db('attendance_records')
      .join('users', 'users.id', 'attendance_records.user_id')
      .select(
        'attendance_records.*',
        'users.name',
        'users.employee_id',
        'users.department'
      );

    if (userId) query = query.where('attendance_records.user_id', userId);
    if (department) query = query.where('users.department', department);
    if (startDate) query = query.where('attendance_records.date', '>=', startDate);
    if (endDate) query = query.where('attendance_records.date', '<=', endDate);
    if (status) query = query.where('attendance_records.status', status);

    return query.orderBy('attendance_records.date', 'desc').orderBy('users.name');
  },

  async create(data) {
    const [record] = await db('attendance_records').insert(data).returning('*');
    return record;
  },

  async update(id, data) {
    const [record] = await db('attendance_records')
      .where('id', id)
      .update({ ...data, updated_at: db.fn.now() })
      .returning('*');
    return record;
  },

  async countTodayByStatus(date, status) {
    const [{ count }] = await db('attendance_records')
      .where('date', date)
      .where('status', status)
      .count('id');
    return parseInt(count);
  },

  async countToday(date) {
    const [{ count }] = await db('attendance_records')
      .where('date', date)
      .count('id');
    return parseInt(count);
  },

  async getSalaryData(userId, startDate, endDate) {
    return db('attendance_records')
      .join('users', 'users.id', 'attendance_records.user_id')
      .where('attendance_records.date', '>=', startDate)
      .where('attendance_records.date', '<=', endDate)
      .modify((qb) => {
        if (userId) qb.where('attendance_records.user_id', userId);
      })
      .select(
        'users.id as user_id',
        'users.name',
        'users.employee_id',
        'users.department',
        'users.hourly_rate'
      )
      .sum('attendance_records.hours_worked as total_hours')
      .count('attendance_records.id as total_days')
      .groupBy('users.id', 'users.name', 'users.employee_id', 'users.department', 'users.hourly_rate');
  },
};

module.exports = AttendanceRecord;
