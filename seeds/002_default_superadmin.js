const bcrypt = require('bcryptjs');

exports.seed = async function (knex) {
  const existing = await knex('users').where('employee_id', 'ADMIN001').first();
  if (!existing) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    await knex('users').insert({
      employee_id: 'ADMIN001',
      name: 'Super Admin',
      email: 'admin@company.com',
      department: 'Administration',
      hourly_rate: 0,
      role: 'superadmin',
      password_hash: passwordHash,
      is_active: true,
    });
  }
};
