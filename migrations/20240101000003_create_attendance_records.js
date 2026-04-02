exports.up = function (knex) {
  return knex.schema.createTable('attendance_records', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    table.date('date').notNullable().defaultTo(knex.fn.now());
    table.timestamp('check_in');
    table.timestamp('check_out');
    table.decimal('hours_worked', 5, 2);
    table.string('status', 20).defaultTo('present');
    table.text('notes');
    table.timestamps(true, true);
    table.unique(['user_id', 'date']);
    table.index(['user_id', 'date']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('attendance_records');
};
