const salaryService = require('../services/salaryService');
const User = require('../models/User');
const { createObjectCsvStringifier } = require('csv-writer');

const reportController = {
  async showReports(req, res) {
    const users = await User.findAll();
    res.render('reports', { title: 'Reports', active: 'reports', users });
  },

  async getSalaryReport(req, res) {
    try {
      const { start_date, end_date, user_id } = req.query;
      if (!start_date || !end_date) {
        return res.status(400).json({ error: 'start_date and end_date are required' });
      }
      const report = await salaryService.calculateSalary(start_date, end_date, user_id);
      res.json(report);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async exportCSV(req, res) {
    try {
      const { start_date, end_date, user_id } = req.query;
      if (!start_date || !end_date) {
        return res.status(400).json({ error: 'start_date and end_date are required' });
      }
      const report = await salaryService.calculateSalary(start_date, end_date, user_id);

      const csvStringifier = createObjectCsvStringifier({
        header: [
          { id: 'employee_id', title: 'Employee ID' },
          { id: 'name', title: 'Name' },
          { id: 'department', title: 'Department' },
          { id: 'hourly_rate', title: 'Hourly Rate' },
          { id: 'total_days', title: 'Total Days' },
          { id: 'total_hours', title: 'Total Hours' },
          { id: 'regular_hours', title: 'Regular Hours' },
          { id: 'overtime_hours', title: 'Overtime Hours' },
          { id: 'regular_pay', title: 'Regular Pay' },
          { id: 'overtime_pay', title: 'Overtime Pay' },
          { id: 'gross_pay', title: 'Gross Pay' },
        ],
      });

      const csvString = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(report);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=salary_report_${start_date}_${end_date}.csv`);
      res.send(csvString);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = reportController;
