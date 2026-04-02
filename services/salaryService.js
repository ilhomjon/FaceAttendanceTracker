const AttendanceRecord = require('../models/AttendanceRecord');
const SalaryConfig = require('../models/SalaryConfig');

const salaryService = {
  async calculateSalary(startDate, endDate, userId) {
    const config = await SalaryConfig.get();
    const data = await AttendanceRecord.getSalaryData(userId, startDate, endDate);

    return data.map((row) => {
      const totalHours = parseFloat(row.total_hours) || 0;
      const totalDays = parseInt(row.total_days) || 0;
      const hourlyRate = parseFloat(row.hourly_rate) || 0;
      const regularMaxHours = totalDays * parseFloat(config.standard_hours);
      const regularHours = Math.min(totalHours, regularMaxHours);
      const overtimeHours = Math.max(0, totalHours - regularMaxHours);
      const regularPay = regularHours * hourlyRate;
      const overtimePay = overtimeHours * hourlyRate * parseFloat(config.overtime_multiplier);
      const grossPay = regularPay + overtimePay;

      return {
        user_id: row.user_id,
        name: row.name,
        employee_id: row.employee_id,
        department: row.department,
        hourly_rate: hourlyRate,
        total_days: totalDays,
        total_hours: Math.round(totalHours * 100) / 100,
        regular_hours: Math.round(regularHours * 100) / 100,
        overtime_hours: Math.round(overtimeHours * 100) / 100,
        regular_pay: Math.round(regularPay * 100) / 100,
        overtime_pay: Math.round(overtimePay * 100) / 100,
        gross_pay: Math.round(grossPay * 100) / 100,
      };
    });
  },
};

module.exports = salaryService;
