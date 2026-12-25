/* ============================================================
   SupportPro — Main Dashboard Module
   ============================================================ */

(function () {
  function chartColors() {
    const dark = window.Auth.getTheme() === 'dark';
    return {
      text: dark ? '#94A3B8' : '#64748B',
      grid: dark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.06)',
      surface: dark ? '#131C31' : '#FFFFFF'
    };
  }

  function render(container) {
    const user = App.user;
    const tickets = window.Auth.getVisibleTickets(user);
    const stats = DB.getDashboardStats(tickets);

    const recentTickets = [...tickets]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);

    const recentNotifs = DB.state.notifications.slice(0, 5);
    const agents = DB.state.agents.map(a => ({ ...a, stats: DB.getAgentStats(a.id) }));

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Welcome back, ${DB.escapeHtml(user.name.split(' ')[0])}</h1>
          <p class="page-subtitle">Here is your live support snapshot across tickets, SLAs, and team performance.</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary" id="dashGoTicketsBtn">View All Tickets</button>
          <button class="btn btn-primary" id="dashNewTicketBtn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create Ticket
          </button>
        </div>
      </div>

      ${stats.overdueCount > 0 || stats.escalatedCount > 0 ? `
        <div class="card" style="margin-bottom:20px; border-left:4px solid var(--primary); background:var(--primary-soft);">
          <div class="card-body flex items-center justify-between flex-wrap gap-3" style="padding:14px 20px;">
            <div class="flex items-center gap-3">
              <div class="kpi-icon red" style="width:36px;height:36px;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
              </div>
              <div>
                <div class="font-bold text-sm" style="color:var(--primary);">Attention Required</div>
                <div class="text-xs text-muted">${stats.overdueCount} SLA overdue ticket(s) &bull; ${stats.escalatedCount} escalated ticket(s) currently active.</div>
              </div>
            </div>
            <button class="btn btn-soft btn-sm" id="dashReviewUrgentBtn">Review Queue</button>
          </div>
        </div>
      ` : ''}

      <!-- Primary KPI Grid (All 9 Requested Metrics) -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <div>
              <div class="kpi-label">Total Tickets</div>
              <div class="kpi-value">${stats.total}</div>
            </div>
            <div class="kpi-icon red">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>
            </div>
          </div>
          <div class="kpi-foot"><span class="badge badge-gray">${stats.openCount} active</span><span>${stats.escalatedCount} escalated</span></div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <div>
              <div class="kpi-label">New Tickets</div>
              <div class="kpi-value">${stats.newTickets}</div>
            </div>
            <div class="kpi-icon blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
            </div>
          </div>
          <div class="kpi-foot"><span>Awaiting initial triage</span></div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <div>
              <div class="kpi-label">In Progress</div>
              <div class="kpi-value">${stats.inProgress}</div>
            </div>
            <div class="kpi-icon orange">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
          </div>
          <div class="kpi-foot"><span>${stats.waiting} waiting on customer</span></div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <div>
              <div class="kpi-label">Resolved Tickets</div>
              <div class="kpi-value">${stats.resolved}</div>
            </div>
            <div class="kpi-icon green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
          </div>
          <div class="kpi-foot"><span class="text-success font-semibold">${stats.closed} closed</span><span>archived</span></div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <div>
              <div class="kpi-label">Avg. Response Time</div>
              <div class="kpi-value">${DB.formatHours(stats.avgResponseHrs)}</div>
            </div>
            <div class="kpi-icon purple">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            </div>
          </div>
          <div class="kpi-foot"><span>First agent response avg.</span></div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <div>
              <div class="kpi-label">Avg. Resolution Time</div>
              <div class="kpi-value">${DB.formatHours(stats.avgResolutionHrs)}</div>
            </div>
            <div class="kpi-icon blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
          </div>
          <div class="kpi-foot"><span>From open to resolved</span></div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <div>
              <div class="kpi-label">Customer Satisfaction</div>
              <div class="kpi-value">${stats.avgSatisfaction ? stats.avgSatisfaction.toFixed(1) : '—'}<span class="text-sm text-muted" style="font-weight:600;">/5</span></div>
            </div>
            <div class="kpi-icon amber">
              <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </div>
          </div>
          <div class="kpi-foot">${App.renderStars(stats.avgSatisfaction)} <span>(${DB.state.feedback.length} reviews)</span></div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <div>
              <div class="kpi-label">Active Support Agents</div>
              <div class="kpi-value">${stats.activeAgents}<span class="text-sm text-muted" style="font-weight:600;">/${stats.totalAgents}</span></div>
            </div>
            <div class="kpi-icon green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
          </div>
          <div class="kpi-foot"><span class="text-success font-semibold">Online &amp; Busy</span><span>right now</span></div>
        </div>
      </div>

      <!-- Charts Row 1 -->
      <div class="grid-2-1">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Monthly Ticket Trends</div>
              <div class="card-subtitle">Created vs. resolved volume over the last 6 months</div>
            </div>
            <span class="badge badge-red">Live Data</span>
          </div>
          <div class="card-body">
            <div class="chart-container"><canvas id="dashMonthlyChart"></canvas></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Tickets by Priority</div>
              <div class="card-subtitle">Current workload breakdown</div>
            </div>
          </div>
          <div class="card-body">
            <div class="chart-container"><canvas id="dashPriorityChart"></canvas></div>
          </div>
        </div>
      </div>

      <!-- Charts Row 2 + SLA Overview -->
      <div class="grid-1-1">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Tickets by Category</div>
              <div class="card-subtitle">Distribution across technical support domains</div>
            </div>
          </div>
          <div class="card-body">
            <div class="chart-container-sm"><canvas id="dashCategoryChart"></canvas></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">SLA Performance Overview</div>
              <div class="card-subtitle">Real-time deadline compliance tracking</div>
            </div>
            <span class="badge ${stats.slaCompliance >= 85 ? 'badge-green' : 'badge-orange'}">${stats.slaCompliance}% Compliance</span>
          </div>
          <div class="card-body">
            <div style="margin-bottom:18px;">
              <div class="flex justify-between text-sm font-semibold" style="margin-bottom:6px;">
                <span>Overall SLA Met Rate</span>
                <span>${stats.slaCompliance}%</span>
              </div>
              <div class="progress"><div class="progress-bar ${stats.slaCompliance >= 85 ? 'green' : 'orange'}" style="width:${stats.slaCompliance}%"></div></div>
            </div>
            <div class="kpi-grid-3" style="margin-bottom:0; gap:10px;">
              <div style="padding:12px; border-radius:10px; background:var(--success-light);">
                <div class="text-xs font-semibold" style="color:var(--success);">Resolved / Closed</div>
                <div class="font-bold text-lg" style="color:var(--success); margin-top:2px;">${stats.resolved + stats.closed}</div>
              </div>
              <div style="padding:12px; border-radius:10px; background:var(--primary-light);">
                <div class="text-xs font-semibold" style="color:var(--primary);">SLA Overdue</div>
                <div class="font-bold text-lg" style="color:var(--primary); margin-top:2px;">${stats.overdueCount}</div>
              </div>
              <div style="padding:12px; border-radius:10px; background:var(--warning-light);">
                <div class="text-xs font-semibold" style="color:var(--warning);">Escalated</div>
                <div class="font-bold text-lg" style="color:var(--warning); margin-top:2px;">${stats.escalatedCount}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Tickets Table -->
      <div class="card" style="margin-bottom:20px;">
        <div class="card-header">
          <div>
            <div class="card-title">Recent Support Tickets</div>
            <div class="card-subtitle">Click any row to view full details, notes, and status history</div>
          </div>
          <button class="btn btn-secondary btn-sm" id="dashViewAllTableBtn">Open Tickets</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Title &amp; Customer</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>SLA</th>
                <th>Agent</th>
              </tr>
            </thead>
            <tbody>
              ${recentTickets.length ? recentTickets.map(t => `
                <tr class="${t.escalated ? 'row-escalated' : ''}" data-open-ticket="${t.id}" style="cursor:pointer;">
                  <td><strong style="color:var(--primary);">${t.id}</strong> ${t.escalated ? '<span class="badge badge-solid-red" style="font-size:0.62rem;padding:2px 6px;">ESC</span>' : ''}</td>
                  <td>
                    <div class="font-semibold">${DB.escapeHtml(t.title)}</div>
                    <div class="text-xs text-muted">${DB.escapeHtml(t.customerName)} &bull; ${DB.timeAgo(t.createdAt)}</div>
                  </td>
                  <td><span class="text-sm">${DB.escapeHtml(t.category)}</span></td>
                  <td>${App.priorityBadge(t.priority)}</td>
                  <td>${App.statusBadge(t.status)}</td>
                  <td>${App.slaChip(t)}</td>
                  <td class="text-sm">${DB.escapeHtml(DB.getAgentName(t.assignedAgentId))}</td>
                </tr>
              `).join('') : `<tr><td colspan="7"><div class="empty-state"><h3>No tickets yet</h3><p>Create your first support ticket to see live metrics.</p></div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Bottom Split: Activities & Agent Performance -->
      <div class="grid-1-1">
        <div class="card">
          <div class="card-header">
            <div class="card-title">Recent Customer Activities</div>
          </div>
          <div class="card-body">
            <div class="activity-list">
              ${recentNotifs.map(n => `
                <div class="activity-item">
                  <div class="activity-dot" style="background:var(--primary-light); color:var(--primary);">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/></svg>
                  </div>
                  <div>
                    <div class="activity-text"><strong>${DB.escapeHtml(n.title)}</strong> — ${DB.escapeHtml(n.message)}</div>
                    <div class="activity-time">${DB.escapeHtml(n.time || DB.timeAgo(n.createdAt))}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">Agent Performance Overview</div>
            ${window.Auth.canAccess('agents', user.role) ? '<button class="btn btn-ghost btn-sm" id="dashGoAgentsBtn">Manage Agents</button>' : ''}
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Status</th>
                  <th>Assigned</th>
                  <th>Resolved</th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                ${agents.slice(0, 5).map(a => `
                  <tr>
                    <td>
                      <div class="flex items-center gap-2">
                        ${App.avatarHtml(a.name, a.color, 'avatar-sm', a.status)}
                        <div>
                          <div class="font-semibold text-sm">${DB.escapeHtml(a.name)}</div>
                          <div class="text-xs text-muted">${DB.escapeHtml(a.role)}</div>
                        </div>
                      </div>
                    </td>
                    <td><span class="badge ${a.status === 'Online' ? 'badge-green' : a.status === 'Busy' ? 'badge-red' : a.status === 'Away' ? 'badge-orange' : 'badge-gray'}">${a.status}</span></td>
                    <td class="font-semibold">${a.stats.assignedCount}</td>
                    <td class="font-semibold text-success">${a.stats.resolvedCount}</td>
                    <td><span class="font-semibold">&#9733; ${a.stats.rating}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    // Bind Buttons
    container.querySelector('#dashNewTicketBtn').addEventListener('click', () => window.TicketsModule.openCreateModal());
    container.querySelector('#dashGoTicketsBtn').addEventListener('click', () => App.navigate('tickets'));
    container.querySelector('#dashViewAllTableBtn').addEventListener('click', () => App.navigate('tickets'));
    const urgentBtn = container.querySelector('#dashReviewUrgentBtn');
    if (urgentBtn) urgentBtn.addEventListener('click', () => App.navigate('tickets'));
    const goAgents = container.querySelector('#dashGoAgentsBtn');
    if (goAgents) goAgents.addEventListener('click', () => App.navigate('agents'));

    container.querySelectorAll('[data-open-ticket]').forEach(row => {
      row.addEventListener('click', () => {
        const id = row.dataset.openTicket;
        window.TicketsModule.openDetail(id);
      });
    });

    renderCharts(tickets, stats);
  }

  function renderCharts(tickets, stats) {
    if (!window.Chart) return;
    const c = chartColors();

    // Monthly labels (last 6 months dynamically)
    const months = [];
    const createdData = [];
    const resolvedData = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(d.toLocaleDateString('en-US', { month: 'short' }));
      const m = d.getMonth();
      const y = d.getFullYear();
      createdData.push(tickets.filter(t => {
        const td = new Date(t.createdAt);
        return td.getMonth() === m && td.getFullYear() === y;
      }).length);
      resolvedData.push(tickets.filter(t => {
        if (!t.resolvedAt) return false;
        const rd = new Date(t.resolvedAt);
        return rd.getMonth() === m && rd.getFullYear() === y;
      }).length);
    }

    const monthlyCtx = document.getElementById('dashMonthlyChart');
    if (monthlyCtx) {
      App.registerChart(new Chart(monthlyCtx, {
        type: 'line',
        data: {
          labels: months,
          datasets: [
            {
              label: 'Created',
              data: createdData,
              borderColor: '#DC2626',
              backgroundColor: 'rgba(220, 38, 38, 0.12)',
              fill: true,
              tension: 0.38,
              borderWidth: 2.5,
              pointRadius: 4
            },
            {
              label: 'Resolved',
              data: resolvedData,
              borderColor: '#16A34A',
              backgroundColor: 'rgba(22, 163, 74, 0.08)',
              fill: true,
              tension: 0.38,
              borderWidth: 2.5,
              pointRadius: 4
            }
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
    }

    const priCtx = document.getElementById('dashPriorityChart');
    if (priCtx) {
      App.registerChart(new Chart(priCtx, {
        type: 'doughnut',
        data: {
          labels: DB.PRIORITIES,
          datasets: [{
            data: DB.PRIORITIES.map(p => stats.byPriority[p] || 0),
            backgroundColor: ['#DC2626', '#F97316', '#D97706', '#16A34A', '#2563EB'],
            borderWidth: 2,
            borderColor: c.surface
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '66%',
          plugins: {
            legend: { position: 'bottom', labels: { color: c.text, padding: 14, usePointStyle: true } }
          }
        }
      }));
    }

    const catCtx = document.getElementById('dashCategoryChart');
    if (catCtx) {
      App.registerChart(new Chart(catCtx, {
        type: 'bar',
        data: {
          labels: DB.CATEGORIES.map(k => k.replace(' Problem', '').replace(' Issue', '').replace(' Support', '')),
          datasets: [{
            label: 'Tickets',
            data: DB.CATEGORIES.map(k => stats.byCategory[k] || 0),
            backgroundColor: '#DC2626',
            borderRadius: 7,
            maxBarThickness: 36
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: c.text }, grid: { display: false } },
            y: { beginAtZero: true, ticks: { stepSize: 1, color: c.text }, grid: { color: c.grid } }
          }
        }
      }));
    }
  }

  window.DashboardModule = { render };
})();
