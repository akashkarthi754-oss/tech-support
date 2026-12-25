/* ============================================================
   SupportPro — Reports Module (Date Filter, CSV & PDF Export)
   ============================================================ */

(function () {
  let reportType = 'tickets'; // tickets | agents | customers | monthly
  let dateFrom = '';
  let dateTo = '';

  function filterByDate(items, field = 'createdAt') {
    return items.filter(item => {
      if (!item[field]) return true;
      const d = new Date(item[field]);
      if (dateFrom && d < new Date(dateFrom + 'T00:00:00')) return false;
      if (dateTo && d > new Date(dateTo + 'T23:59:59')) return false;
      return true;
    });
  }

  function buildReportData(type) {
    if (type === 'tickets') {
      const rows = filterByDate(DB.state.tickets, 'createdAt');
      return {
        title: 'Support Ticket Report',
        headers: ['ID', 'Title', 'Customer', 'Category', 'Priority', 'Status', 'Agent', 'SLA', 'Created'],
        rows: rows.map(t => [
          t.id,
          t.title,
          t.customerName,
          t.category,
          t.priority,
          t.status,
          DB.getAgentName(t.assignedAgentId),
          DB.getSLAStatus(t).label,
          DB.formatDate(t.createdAt)
        ])
      };
    }

    if (type === 'agents') {
      return {
        title: 'Agent Performance Report',
        headers: ['Agent ID', 'Name', 'Role', 'Status', 'Assigned', 'Resolved', 'Open', 'Avg Resolution', 'Rating'],
        rows: DB.state.agents.map(a => {
          const st = DB.getAgentStats(a.id);
          return [
            a.id, a.name, a.role, a.status,
            String(st.assignedCount), String(st.resolvedCount), String(st.openCount),
            DB.formatHours(st.avgResolutionHrs), `${st.rating} / 5`
          ];
        })
      };
    }

    if (type === 'customers') {
      return {
        title: 'Customer Activity Report',
        headers: ['Customer ID', 'Name', 'Company', 'Email', 'Status', 'Total Tickets', 'Open Tickets', 'Registered'],
        rows: DB.state.customers.map(c => {
          const tks = filterByDate(DB.state.tickets.filter(t => t.customerEmail.toLowerCase() === c.email.toLowerCase()));
          const open = tks.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').length;
          return [c.id, c.name, c.company, c.email, c.status, String(tks.length), String(open), DB.formatDate(c.registeredAt)];
        })
      };
    }

    // Monthly Summary
    const map = {};
    filterByDate(DB.state.tickets).forEach(t => {
      const d = new Date(t.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (!map[key]) map[key] = { label, created: 0, resolved: 0, critical: 0, escalated: 0 };
      map[key].created++;
      if (t.status === 'Resolved' || t.status === 'Closed') map[key].resolved++;
      if (t.priority === 'Critical') map[key].critical++;
      if (t.escalated) map[key].escalated++;
    });
    const keys = Object.keys(map).sort().reverse();
    return {
      title: 'Monthly Support Summary Report',
      headers: ['Month', 'Created', 'Resolved / Closed', 'Resolution Rate', 'Critical', 'Escalated'],
      rows: keys.map(k => {
        const m = map[k];
        const rate = m.created ? `${Math.round((m.resolved / m.created) * 100)}%` : '0%';
        return [m.label, String(m.created), String(m.resolved), rate, String(m.critical), String(m.escalated)];
      })
    };
  }

  function exportCSV(report) {
    const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [
      report.headers.map(csvEscape).join(','),
      ...report.rows.map(r => r.map(csvEscape).join(','))
    ];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SupportPro_${reportType}_report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    App.toast('CSV Exported', `${report.title} downloaded (${report.rows.length} rows).`, 'success');
  }

  function exportPDF(report) {
    if (window.jspdf && window.jspdf.jsPDF) {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: report.headers.length > 6 ? 'landscape' : 'portrait' });
      doc.setFillColor(220, 38, 38);
      doc.rect(0, 0, doc.internal.pageSize.getWidth(), 20, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.text(`SupportPro — ${report.title}`, 14, 13);

      doc.setTextColor(100, 116, 139);
      doc.setFontSize(9);
      const rangeText = dateFrom || dateTo ? `Date range: ${dateFrom || 'Start'} to ${dateTo || 'Present'}` : 'All recorded dates';
      doc.text(`Generated: ${new Date().toLocaleString()}   |   ${rangeText}   |   Rows: ${report.rows.length}`, 14, 28);

      if (typeof doc.autoTable === 'function') {
        doc.autoTable({
          head: [report.headers],
          body: report.rows,
          startY: 34,
          theme: 'grid',
          headStyles: { fillColor: [220, 38, 38], textColor: 255, fontSize: 8 },
          styles: { fontSize: 7.5, cellPadding: 2.5 }
        });
      }
      doc.save(`SupportPro_${reportType}_report_${new Date().toISOString().slice(0, 10)}.pdf`);
      App.toast('PDF Exported', `${report.title} saved as PDF.`, 'success');
    } else {
      App.toast('Print Preview Opened', 'Use Save as PDF in your browser print dialog.', 'info');
      window.print();
    }
  }

  function render(container) {
    const report = buildReportData(reportType);
    const cards = [
      { id: 'tickets', title: 'Ticket Report', desc: 'Full ticket ledger with priority, SLA & agent details.' },
      { id: 'agents', title: 'Agent Performance', desc: 'Workload, resolved totals, speed & CSAT ratings.' },
      { id: 'customers', title: 'Customer Activity', desc: 'Account-level ticket counts & status summary.' },
      { id: 'monthly', title: 'Monthly Summary', desc: 'Aggregated monthly volume & resolution rates.' }
    ];

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Reports &amp; Exports</h1>
          <p class="page-subtitle">Generate real-time reports from live application data and export to CSV or PDF.</p>
        </div>
        <div class="page-actions no-print">
          <button class="btn btn-secondary" id="exportCsvBtn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export CSV
          </button>
          <button class="btn btn-primary" id="exportPdfBtn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
            Export PDF
          </button>
        </div>
      </div>

      <div class="kpi-grid-4 no-print">
        ${cards.map(c => `
          <div class="report-card ${reportType === c.id ? 'active' : ''}" data-rpt="${c.id}">
            <div class="flex items-center justify-between">
              <strong class="text-sm">${c.title}</strong>
              ${reportType === c.id ? '<span class="badge badge-red">Active</span>' : ''}
            </div>
            <p class="text-xs text-muted">${c.desc}</p>
          </div>
        `).join('')}
      </div>

      <div class="card">
        <div class="toolbar no-print">
          <div class="toolbar-group">
            <label class="text-xs font-semibold text-muted">From:</label>
            <input type="date" id="rptFrom" class="form-control" value="${dateFrom}" />
            <label class="text-xs font-semibold text-muted">To:</label>
            <input type="date" id="rptTo" class="form-control" value="${dateTo}" />
            <button class="btn btn-ghost btn-sm" id="rptClearDate">Clear Dates</button>
          </div>
          <span class="badge badge-gray">${report.rows.length} rows</span>
        </div>
        <div class="card-header">
          <div>
            <div class="card-title">${report.title}</div>
            <div class="card-subtitle">Generated live on ${DB.formatDate(new Date().toISOString(), true)}</div>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>${report.headers.map(h => `<th>${DB.escapeHtml(h)}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${report.rows.length ? report.rows.map(r => `
                <tr>${r.map(cell => `<td class="text-sm">${DB.escapeHtml(cell)}</td>`).join('')}</tr>
              `).join('') : `<tr><td colspan="${report.headers.length}"><div class="empty-state"><h3>No data in selected range</h3><p>Try widening or clearing the date filter.</p></div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-rpt]').forEach(el => {
      el.addEventListener('click', () => {
        reportType = el.dataset.rpt;
        render(container);
      });
    });

    container.querySelector('#rptFrom').addEventListener('change', (e) => { dateFrom = e.target.value; render(container); });
    container.querySelector('#rptTo').addEventListener('change', (e) => { dateTo = e.target.value; render(container); });
    container.querySelector('#rptClearDate').addEventListener('click', () => { dateFrom = ''; dateTo = ''; render(container); });

    container.querySelector('#exportCsvBtn').addEventListener('click', () => exportCSV(report));
    container.querySelector('#exportPdfBtn').addEventListener('click', () => exportPDF(report));
  }

  window.ReportsModule = { render };
})();
