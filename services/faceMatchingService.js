const FaceDescriptor = require('../models/FaceDescriptor');

const MATCH_THRESHOLD = 0.6;

function euclideanDistance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }
  return Math.sqrt(sum);
}

const faceMatchingService = {
  async matchDescriptor(inputDescriptor) {
    const allDescriptors = await FaceDescriptor.findAll();

    let bestMatch = null;
    let bestDistance = Infinity;

    for (const record of allDescriptors) {
      const stored = record.descriptor;
      const distance = euclideanDistance(inputDescriptor, stored);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestMatch = record;
      }
    }

    if (bestMatch && bestDistance < MATCH_THRESHOLD) {
      return {
        matched: true,
        user_id: bestMatch.user_id,
        name: bestMatch.name,
        employee_id: bestMatch.employee_id,
        distance: bestDistance,
      };
    }

    return { matched: false, distance: bestDistance };
  },
};

module.exports = faceMatchingService;
