const db = require('../config/db');

const User = {
  async findAll() {
    return db('users').where('is_active', true).orderBy('name');
  },

  async findById(id) {
    return db('users').where('id', id).first();
  },

  async findByEmployeeId(employeeId) {
    return db('users').where('employee_id', employeeId).first();
  },

  async findByEmail(email) {
    return db('users').where('email', email).where('is_active', true).first();
  },

  async create(data) {
    const [user] = await db('users').insert(data).returning('*');
    return user;
  },

  async update(id, data) {
    const [user] = await db('users').where('id', id).update({ ...data, updated_at: db.fn.now() }).returning('*');
    return user;
  },

  async delete(id) {
    return db('users').where('id', id).update({ is_active: false, updated_at: db.fn.now() });
  },

  async count() {
    const [{ count }] = await db('users').where('is_active', true).count('id');
    return parseInt(count);
  },
};

module.exports = User;
