/* ============================================================
   SupportPro — Detailed Ticket Analytics (100% Dynamic Chart.js)
   ============================================================ */

(function () {
  let timeframe = 'monthly'; // 'daily' | 'weekly' | 'monthly'

  function chartColors() {
    const dark = window.Auth.getTheme() === 'dark';
    return {
      text: dark ? '#94A3B8' : '#64748B',
      grid: dark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.06)',
      surface: dark ? '#131C31' : '#FFFFFF'
    };
  }

  function buildTimeSeries(tickets, mode) {
    const now = new Date();
    const labels = [];
    const created = [];
    const resolved = [];

    if (mode === 'daily') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        labels.push(d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }));
        const key = d.toDateString();
        created.push(tickets.filter(t => new Date(t.createdAt).toDateString() === key).length);
        resolved.push(tickets.filter(t => t.resolvedAt && new Date(t.resolvedAt).toDateString() === key).length);
      }
    } else if (mode === 'weekly') {
      for (let i = 5; i >= 0; i--) {
        const end = new Date(now.getTime() - i * 7 * 86400000);
        const start = new Date(end.getTime() - 7 * 86400000);
        labels.push(`Wk -${i === 0 ? 'Now' : i}`);
        created.push(tickets.filter(t => {
          const dt = new Date(t.createdAt);
          return dt >= start && dt <= end;
        }).length);
        resolved.push(tickets.filter(t => {
          if (!t.resolvedAt) return false;
          const dt = new Date(t.resolvedAt);
          return dt >= start && dt <= end;
        }).length);
      }
    } else {
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        labels.push(d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
        const m = d.getMonth(), y = d.getFullYear();
        created.push(tickets.filter(t => {
          const dt = new Date(t.createdAt);
          return dt.getMonth() === m && dt.getFullYear() === y;
        }).length);
        resolved.push(tickets.filter(t => {
          if (!t.resolvedAt) return false;
          const dt = new Date(t.resolvedAt);
          return dt.getMonth() === m && dt.getFullYear() === y;
        }).length);
      }
    }
    return { labels, created, resolved };
  }

  function render(container) {
    const tickets = DB.state.tickets;
    const stats = DB.getDashboardStats(tickets);
    const series = buildTimeSeries(tickets, timeframe);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Ticket Analytics</h1>
          <p class="page-subtitle">Real-time operational insights calculated directly from your live dataset.</p>
        </div>
        <div class="page-actions">
          <div class="tabs" style="margin-bottom:0; border-bottom:none;">
            <button class="tab-btn ${timeframe === 'daily' ? 'active' : ''}" data-tf="daily">Daily</button>
            <button class="tab-btn ${timeframe === 'weekly' ? 'active' : ''}" data-tf="weekly">Weekly</button>
            <button class="tab-btn ${timeframe === 'monthly' ? 'active' : ''}" data-tf="monthly">Monthly</button>
          </div>
        </div>
      </div>

      <div class="kpi-grid-4">
        <div class="kpi-card">
          <div class="kpi-top">
            <div><div class="kpi-label">Resolution Rate</div><div class="kpi-value">${stats.total ? Math.round(((stats.resolved + stats.closed) / stats.total) * 100) : 0}%</div></div>
            <div class="kpi-icon green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg></div>
          </div>
          <div class="kpi-foot">${stats.resolved + stats.closed} of ${stats.total} tickets closed/resolved</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <div><div class="kpi-label">Avg. Response Time</div><div class="kpi-value">${DB.formatHours(stats.avgResponseHrs)}</div></div>
            <div class="kpi-icon purple"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg></div>
          </div>
          <div class="kpi-foot">First human agent reply</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <div><div class="kpi-label">Avg. Resolution Time</div><div class="kpi-value">${DB.formatHours(stats.avgResolutionHrs)}</div></div>
            <div class="kpi-icon blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
          </div>
          <div class="kpi-foot">End-to-end lifecycle duration</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <div><div class="kpi-label">Avg. CSAT Score</div><div class="kpi-value">${stats.avgSatisfaction ? stats.avgSatisfaction.toFixed(1) : '—'}<span class="text-sm text-muted">/5</span></div></div>
            <div class="kpi-icon amber"><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></div>
          </div>
          <div class="kpi-foot">${DB.state.feedback.length} customer ratings</div>
        </div>
      </div>

      <div class="grid-2-1">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Ticket Volume &amp; Resolution Trend (${timeframe[0].toUpperCase() + timeframe.slice(1)})</div>
              <div class="card-subtitle">Incoming vs. resolved ticket flow</div>
            </div>
          </div>
          <div class="card-body">
            <div class="chart-container"><canvas id="anTrendChart"></canvas></div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Priority Distribution</div>
              <div class="card-subtitle">Share of all tickets by urgency</div>
            </div>
          </div>
          <div class="card-body">
            <div class="chart-container"><canvas id="anPriorityChart"></canvas></div>
          </div>
        </div>
      </div>

      <div class="grid-1-1">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Category-Wise Distribution</div>
              <div class="card-subtitle">Issues grouped by technical domain</div>
            </div>
          </div>
          <div class="card-body">
            <div class="chart-container"><canvas id="anCategoryChart"></canvas></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Agent Performance Comparison</div>
              <div class="card-subtitle">Assigned vs. resolved tickets per agent</div>
            </div>
          </div>
          <div class="card-body">
            <div class="chart-container"><canvas id="anAgentChart"></canvas></div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Customer Satisfaction Trends</div>
            <div class="card-subtitle">Star ratings submitted over time (chronological)</div>
          </div>
        </div>
        <div class="card-body">
          <div class="chart-container-sm"><canvas id="anCsatChart"></canvas></div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-tf]').forEach(btn => {
      btn.addEventListener('click', () => {
        timeframe = btn.dataset.tf;
        render(container);
      });
    });

    if (!window.Chart) return;
    const c = chartColors();

    App.registerChart(new Chart(document.getElementById('anTrendChart'), {
      type: 'line',
      data: {
        labels: series.labels,
        datasets: [
          { label: 'Created', data: series.created, borderColor: '#DC2626', backgroundColor: 'rgba(220,38,38,0.1)', fill: true, tension: 0.35, borderWidth: 2.5 },
          { label: 'Resolved', data: series.resolved, borderColor: '#16A34A', backgroundColor: 'rgba(22,163,74,0.08)', fill: true, tension: 0.35, borderWidth: 2.5 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { color: c.text, usePointStyle: true } } },
        scales: {
          x: { ticks: { color: c.text }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { stepSize: 1, color: c.text }, grid: { color: c.grid } }
        }
      }
    }));

    App.registerChart(new Chart(document.getElementById('anPriorityChart'), {
      type: 'doughnut',
      data: {
        labels: DB.PRIORITIES,
        datasets: [{
          data: DB.PRIORITIES.map(p => stats.byPriority[p] || 0),
          backgroundColor: ['#DC2626', '#F97316', '#D97706', '#16A34A', '#2563EB'],
          borderColor: c.surface,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: { legend: { position: 'bottom', labels: { color: c.text, usePointStyle: true } } }
      }
    }));

    App.registerChart(new Chart(document.getElementById('anCategoryChart'), {
      type: 'bar',
      data: {
        labels: DB.CATEGORIES,
        datasets: [{
          label: 'Tickets',
          data: DB.CATEGORIES.map(k => stats.byCategory[k] || 0),
          backgroundColor: ['#DC2626', '#2563EB', '#F97316', '#7C3AED', '#16A34A', '#0891B2'],
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, ticks: { stepSize: 1, color: c.text }, grid: { color: c.grid } },
          y: { ticks: { color: c.text }, grid: { display: false } }
        }
      }
    }));

    const agents = DB.state.agents.map(a => ({ name: a.name.split(' ')[0], ...DB.getAgentStats(a.id) }));
    App.registerChart(new Chart(document.getElementById('anAgentChart'), {
      type: 'bar',
      data: {
        labels: agents.map(a => a.name),
        datasets: [
          { label: 'Assigned', data: agents.map(a => a.assignedCount), backgroundColor: '#64748B', borderRadius: 5 },
          { label: 'Resolved', data: agents.map(a => a.resolvedCount), backgroundColor: '#16A34A', borderRadius: 5 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { color: c.text, usePointStyle: true } } },
        scales: {
          x: { ticks: { color: c.text }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { stepSize: 1, color: c.text }, grid: { color: c.grid } }
        }
      }
    }));

    const orderedFb = [...DB.state.feedback].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    App.registerChart(new Chart(document.getElementById('anCsatChart'), {
      type: 'line',
      data: {
        labels: orderedFb.map(f => DB.formatDate(f.createdAt).replace(/,\s*\d+/, '')),
        datasets: [{
          label: 'Rating (1–5)',
          data: orderedFb.map(f => f.rating),
          borderColor: '#D97706',
          backgroundColor: 'rgba(217,119,6,0.12)',
          fill: true,
          tension: 0.3,
          borderWidth: 2.5,
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: c.text }, grid: { display: false } },
          y: { min: 0, max: 5, ticks: { stepSize: 1, color: c.text }, grid: { color: c.grid } }
        }
      }
    }));
  }

  window.AnalyticsModule = { render };
})();
