exports.up = function (knex) {
  return knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('employee_id', 50).unique().notNullable();
    table.string('name', 255).notNullable();
    table.string('email', 255).unique();
    table.string('department', 100);
    table.decimal('hourly_rate', 10, 2).defaultTo(0);
    table.string('photo_url', 500);
    table.boolean('is_active').defaultTo(true);
    table.timestamps(true, true);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('users');
};
