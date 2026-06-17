const API_URL = 'http://localhost:5000';
let token = localStorage.getItem('accessToken');
let user = JSON.parse(localStorage.getItem('user') || '{}');

let currentPage = 1;
let currentSearch = '';
let currentStatus = '';

// Setup Charts
let countryChart, churnChart, retentionChart, countryLtvChart, sessionChart;

document.addEventListener('DOMContentLoaded', () => {
  if (!token) {
    window.location.href = 'index.html';
    return;
  }
  
  // Set User Info
  document.getElementById('userName').textContent = user.name || 'Admin User';
  document.getElementById('userEmail').textContent = user.email || 'admin@example.com';
  document.getElementById('userInitial').textContent = (user.name || 'A').charAt(0).toUpperCase();

  initDashboard();
});

async function apiCall(endpoint, method = 'GET', body = null) {
  const options = {
    method,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };
  if (body) options.body = JSON.stringify(body);
  
  const res = await fetch(`${API_URL}${endpoint}`, options);
  if (res.status === 401) {
    logout();
    throw new Error('Session expired');
  }
  return res.json();
}

function showSection(sectionId) {
  // Update nav
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  event.currentTarget.classList.add('active');

  // Update content
  document.querySelectorAll('.content-section').forEach(el => el.style.display = 'none');
  document.getElementById(`sec-${sectionId}`).style.display = 'block';

  // Load specific data
  if (sectionId === 'dashboard') initDashboard();
  if (sectionId === 'customers') loadCustomers();
  if (sectionId === 'analytics') loadDeepAnalytics();
}

async function initDashboard() {
  try {
    const [countRes, avgLtvRes, avgAgeRes, topCountryRes] = await Promise.all([
      apiCall('/stats/customers/count'),
      apiCall('/stats/customers/average-lifetime'),
      apiCall('/stats/customers/average-age'),
      apiCall('/stats/customers/country-count')
    ]);

    document.getElementById('statTotalCustomers').textContent = countRes.count.toLocaleString();
    document.getElementById('statAvgLTV').textContent = `$${Math.round(avgLtvRes.averageLifetimeValue).toLocaleString()}`;
    document.getElementById('statAvgAge').textContent = Math.round(avgAgeRes.averageAge);
    
    if (topCountryRes.data && topCountryRes.data.length > 0) {
      document.getElementById('statTopCountry').textContent = topCountryRes.data[0]._id;
    }

    loadDashboardCharts(topCountryRes.data);
  } catch (err) {
    console.error('Error loading dashboard:', err);
  }
}

async function loadDashboardCharts(countryData) {
  // 1. Country Chart
  const ctxCountry = document.getElementById('countryChart').getContext('2d');
  const top5 = countryData.slice(0, 5);
  
  if (countryChart) countryChart.destroy();
  countryChart = new Chart(ctxCountry, {
    type: 'bar',
    data: {
      labels: top5.map(d => d._id),
      datasets: [{
        label: 'Customers',
        data: top5.map(d => d.count),
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
        x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
      }
    }
  });

  // 2. Churn Chart
  try {
    const churnRes = await apiCall('/analytics/customers/churn-analysis');
    const ctxChurn = document.getElementById('churnChart').getContext('2d');
    
    const labels = churnRes.data.map(d => d._id === 'Churned' ? 'Churned' : 'Active');
    const counts = churnRes.data.map(d => d.count);

    if (churnChart) churnChart.destroy();
    churnChart = new Chart(ctxChurn, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: counts,
          backgroundColor: ['rgba(16, 185, 129, 0.8)', 'rgba(239, 68, 68, 0.8)'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom', labels: { color: '#f1f5f9' } } }
      }
    });
  } catch(e) {}
}

async function loadCustomers() {
  try {
    currentStatus = document.getElementById('filterStatus').value;
    let url = `/customers?page=${currentPage}&limit=10`;
    
    if (currentSearch) {
      url = `/search/customers?q=${currentSearch}&page=${currentPage}&limit=10`;
    } else if (currentStatus) {
      url += `&churnStatus=${currentStatus}`;
    }

    const res = await apiCall(url);
    const tbody = document.getElementById('customersTableBody');
    tbody.innerHTML = '';

    if (!res.data || res.data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No customers found</td></tr>';
      return;
    }

    res.data.forEach(c => {
      const statusBadge = c.churnStatus === 'Churned' ? 'badge-churned' : 'badge-retained';
      tbody.innerHTML += `
        <tr>
          <td>${c.name}</td>
          <td>${c.country}</td>
          <td>${c.gender}</td>
          <td>${c.age}</td>
          <td>$${c.lifetimeValue}</td>
          <td>${c.totalPurchases}</td>
          <td><span class="badge ${statusBadge}">${c.churnStatus}</span></td>
        </tr>
      `;
    });

    document.getElementById('paginationInfo').textContent = `Showing page ${res.pagination.currentPage} of ${res.pagination.totalPages} (${res.pagination.totalItems} entries)`;
    document.getElementById('btnCurrentPage').textContent = currentPage;
    document.getElementById('btnPrev').disabled = currentPage === 1;
    document.getElementById('btnNext').disabled = currentPage === res.pagination.totalPages;

  } catch (err) {
    console.error('Error loading customers:', err);
  }
}

let searchTimeout;
function handleSearch(e) {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentSearch = e.target.value;
    currentPage = 1;
    loadCustomers();
  }, 500);
}

function changePage(dir) {
  currentPage += dir;
  loadCustomers();
}

async function loadDeepAnalytics() {
  try {
    const [retentionRes, countryRes] = await Promise.all([
      apiCall('/analytics/customers/retention'),
      apiCall('/analytics/customers/country-analysis')
    ]);

    // Retention Chart
    const ctxRet = document.getElementById('retentionChart').getContext('2d');
    if (retentionChart) retentionChart.destroy();
    retentionChart = new Chart(ctxRet, {
      type: 'bar',
      data: {
        labels: retentionRes.data.map(d => d._id || 'Unknown'),
        datasets: [{
          label: 'Retention Rate %',
          data: retentionRes.data.map(d => d.retentionRate),
          backgroundColor: 'rgba(6, 182, 212, 0.8)'
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });

    // Country LTV Chart
    const ctxCountryLtv = document.getElementById('countryLtvChart').getContext('2d');
    if (countryLtvChart) countryLtvChart.destroy();
    countryLtvChart = new Chart(ctxCountryLtv, {
      type: 'line',
      data: {
        labels: countryRes.data.slice(0, 10).map(d => d._id),
        datasets: [{
          label: 'Avg LTV',
          data: countryRes.data.slice(0, 10).map(d => d.avgLifetimeValue),
          borderColor: '#8b5cf6', tension: 0.4, fill: true,
          backgroundColor: 'rgba(139, 92, 246, 0.2)'
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });

    // Dummy Session Chart (as backend might not have this specifically yet based on README)
    const ctxSession = document.getElementById('sessionChart').getContext('2d');
    if (sessionChart) sessionChart.destroy();
    sessionChart = new Chart(ctxSession, {
      type: 'radar',
      data: {
        labels: ['Login', 'Browse', 'Cart', 'Checkout', 'Purchase'],
        datasets: [{
          label: 'Session Dropoff',
          data: [100, 80, 45, 20, 10],
          borderColor: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.2)'
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });

  } catch (error) {
    console.error("Deep analytics failed:", error);
  }
}

function logout() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}
