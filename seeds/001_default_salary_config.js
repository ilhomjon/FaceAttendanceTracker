exports.seed = async function (knex) {
  const existing = await knex('salary_config').first();
  if (!existing) {
    await knex('salary_config').insert({
      work_start_time: '09:00',
      late_threshold_min: 15,
      overtime_multiplier: 1.5,
      standard_hours: 8.0,
    });
  }
};
