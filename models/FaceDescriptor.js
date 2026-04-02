const db = require('../config/db');

const FaceDescriptor = {
  async findByUserId(userId) {
    return db('face_descriptors').where('user_id', userId);
  },

  async findAll() {
    return db('face_descriptors')
      .join('users', 'users.id', 'face_descriptors.user_id')
      .where('users.is_active', true)
      .select('face_descriptors.*', 'users.name', 'users.employee_id');
  },

  async create(userId, descriptor, label) {
    const [record] = await db('face_descriptors')
      .insert({
        user_id: userId,
        descriptor: `{${descriptor.join(',')}}`,
        label,
      })
      .returning('*');
    return record;
  },

  async deleteByUserId(userId) {
    return db('face_descriptors').where('user_id', userId).del();
  },
};

module.exports = FaceDescriptor;
