exports.up = function (knex) {
  return knex.schema.alterTable('users', (table) => {
    table.enum('role', ['superadmin', 'manager', 'user']).defaultTo('user').notNullable();
    table.string('password_hash', 255);
  });
};

exports.down = function (knex) {
  return knex.schema.alterTable('users', (table) => {
    table.dropColumn('role');
    table.dropColumn('password_hash');
  });
};
