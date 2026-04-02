const db = require('../config/db');

const SalaryConfig = {
  async get() {
    return db('salary_config').first();
  },

  async update(data) {
    const [config] = await db('salary_config')
      .where('id', 1)
      .update({ ...data, updated_at: db.fn.now() })
      .returning('*');
    return config;
  },
};

module.exports = SalaryConfig;
