exports.up = function (knex) {
  return knex.schema.createTable('salary_config', (table) => {
    table.increments('id').primary();
    table.time('work_start_time').defaultTo('09:00');
    table.integer('late_threshold_min').defaultTo(15);
    table.decimal('overtime_multiplier', 3, 2).defaultTo(1.5);
    table.decimal('standard_hours', 4, 2).defaultTo(8.0);
    table.timestamps(true, true);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('salary_config');
};
