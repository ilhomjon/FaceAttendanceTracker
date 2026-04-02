const reportForm = document.getElementById('reportForm');
const reportTable = document.getElementById('reportTable');
const exportBtn = document.getElementById('exportBtn');
const grandTotalEl = document.getElementById('grandTotal');

reportForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  await loadReport();
});

async function loadReport() {
  const startDate = document.getElementById('reportStartDate').value;
  const endDate = document.getElementById('reportEndDate').value;
  const userId = document.getElementById('reportUser').value;

  if (!startDate || !endDate) {
    alert('Please select start and end dates.');
    return;
  }

  const params = new URLSearchParams({ start_date: startDate, end_date: endDate });
  if (userId) params.set('user_id', userId);

  try {
    const res = await fetch('/api/reports/salary?' + params.toString());
    const report = await res.json();

    reportTable.innerHTML = '';
    let grandTotal = 0;

    if (report.length === 0) {
      reportTable.innerHTML = '<tr><td colspan="11" class="no-data">No data found</td></tr>';
      grandTotalEl.textContent = '0.00';
      return;
    }

    report.forEach((r) => {
      grandTotal += r.gross_pay;
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${r.employee_id}</td>
        <td>${r.name}</td>
        <td>${r.department || '-'}</td>
        <td>$${r.hourly_rate.toFixed(2)}</td>
        <td>${r.total_days}</td>
        <td>${r.total_hours}</td>
        <td>${r.regular_hours}</td>
        <td>${r.overtime_hours}</td>
        <td>$${r.regular_pay.toFixed(2)}</td>
        <td>$${r.overtime_pay.toFixed(2)}</td>
        <td><strong>$${r.gross_pay.toFixed(2)}</strong></td>
      `;
      reportTable.appendChild(row);
    });

    grandTotalEl.textContent = grandTotal.toFixed(2);
    exportBtn.disabled = false;
  } catch (err) {
    console.error('Error loading report:', err);
  }
}

exportBtn.addEventListener('click', () => {
  const startDate = document.getElementById('reportStartDate').value;
  const endDate = document.getElementById('reportEndDate').value;
  const userId = document.getElementById('reportUser').value;

  const params = new URLSearchParams({ start_date: startDate, end_date: endDate });
  if (userId) params.set('user_id', userId);

  window.location.href = '/api/reports/export/csv?' + params.toString();
});
