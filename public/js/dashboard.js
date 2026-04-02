const filterForm = document.getElementById('filterForm');
const tableBody = document.getElementById('attendanceTable');
const totalRecords = document.getElementById('totalRecords');

filterForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  await loadRecords();
});

document.getElementById('resetFilters').addEventListener('click', () => {
  filterForm.reset();
  loadRecords();
});

async function loadRecords() {
  const params = new URLSearchParams();
  const userId = document.getElementById('filterUser').value;
  const department = document.getElementById('filterDepartment').value;
  const startDate = document.getElementById('filterStartDate').value;
  const endDate = document.getElementById('filterEndDate').value;
  const status = document.getElementById('filterStatus').value;

  if (userId) params.set('user_id', userId);
  if (department) params.set('department', department);
  if (startDate) params.set('start_date', startDate);
  if (endDate) params.set('end_date', endDate);
  if (status) params.set('status', status);

  try {
    const res = await fetch('/api/attendance?' + params.toString());
    const records = await res.json();

    totalRecords.textContent = records.length;
    tableBody.innerHTML = '';

    if (records.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="7" class="no-data">No records found</td></tr>';
      return;
    }

    records.forEach((r) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${r.name}</td>
        <td>${r.employee_id}</td>
        <td>${new Date(r.date).toLocaleDateString()}</td>
        <td>${r.check_in ? new Date(r.check_in).toLocaleTimeString() : '-'}</td>
        <td>${r.check_out ? new Date(r.check_out).toLocaleTimeString() : '-'}</td>
        <td>${r.hours_worked ? r.hours_worked + 'h' : '-'}</td>
        <td><span class="status-badge status-${r.status}">${r.status}</span></td>
      `;
      tableBody.appendChild(row);
    });
  } catch (err) {
    console.error('Error loading records:', err);
  }
}

// Load today's records on page load
document.getElementById('filterStartDate').value = new Date().toISOString().split('T')[0];
document.getElementById('filterEndDate').value = new Date().toISOString().split('T')[0];
loadRecords();
