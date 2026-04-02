exports.up = function (knex) {
  return knex.schema.createTable('face_descriptors', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    table.specificType('descriptor', 'FLOAT8[]').notNullable();
    table.string('label', 100);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.index('user_id');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('face_descriptors');
};
