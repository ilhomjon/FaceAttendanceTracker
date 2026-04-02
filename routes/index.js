const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const faceRoutes = require('./faceRoutes');
const attendanceRoutes = require('./attendanceRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const reportRoutes = require('./reportRoutes');

function mountRoutes(app) {
  app.use(authRoutes);
  app.use(dashboardRoutes);
  app.use(userRoutes);
  app.use(faceRoutes);
  app.use(attendanceRoutes);
  app.use(reportRoutes);
}

module.exports = mountRoutes;
