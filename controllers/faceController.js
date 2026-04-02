const FaceDescriptor = require('../models/FaceDescriptor');

const faceController = {
  async storeDescriptor(req, res) {
    try {
      const { descriptor, label } = req.body;
      if (!descriptor || !Array.isArray(descriptor) || descriptor.length !== 128) {
        return res.status(400).json({ error: 'Descriptor must be an array of 128 floats' });
      }
      const record = await FaceDescriptor.create(req.params.id, descriptor, label);
      res.status(201).json(record);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getDescriptors(req, res) {
    const descriptors = await FaceDescriptor.findByUserId(req.params.id);
    res.json(descriptors);
  },

  async getAllDescriptors(req, res) {
    const descriptors = await FaceDescriptor.findAll();
    const grouped = {};
    for (const d of descriptors) {
      if (!grouped[d.user_id]) {
        grouped[d.user_id] = {
          user_id: d.user_id,
          name: d.name,
          employee_id: d.employee_id,
          descriptors: [],
        };
      }
      grouped[d.user_id].descriptors.push(d.descriptor);
    }
    res.json(Object.values(grouped));
  },
};

module.exports = faceController;
