/* ============================================================
   SupportPro — Agent Management Module (CRUD, Availability, Stats)
   ============================================================ */

(function () {
  function render(container) {
    const isAdmin = App.user.role === 'Admin';
    const agents = DB.state.agents.map(a => ({ ...a, stats: DB.getAgentStats(a.id) }));

    const onlineCount = agents.filter(a => a.status === 'Online').length;
    const busyCount = agents.filter(a => a.status === 'Busy').length;
    const totalResolved = agents.reduce((s, a) => s + a.stats.resolvedCount, 0);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Support Agents</h1>
          <p class="page-subtitle">Monitor team availability, ticket workload, and resolution performance.</p>
        </div>
        ${isAdmin ? `
          <div class="page-actions">
            <button class="btn btn-primary" id="addAgentBtn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Agent
            </button>
          </div>
        ` : ''}
      </div>

      <div class="kpi-grid-3">
        <div class="kpi-card">
          <div class="kpi-top">
            <div><div class="kpi-label">Online Agents</div><div class="kpi-value">${onlineCount}</div></div>
            <div class="kpi-icon green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg></div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <div><div class="kpi-label">Busy / On Escalation</div><div class="kpi-value">${busyCount}</div></div>
            <div class="kpi-icon orange"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg></div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <div><div class="kpi-label">Total Resolved by Team</div><div class="kpi-value">${totalResolved}</div></div>
            <div class="kpi-icon blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
          </div>
        </div>
      </div>

      <div class="agent-grid">
        ${agents.map(a => `
          <div class="agent-card">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3">
                ${App.avatarHtml(a.name, a.color, 'avatar-lg', a.status)}
                <div>
                  <div class="font-bold">${DB.escapeHtml(a.name)}</div>
                  <div class="text-xs text-muted">${DB.escapeHtml(a.role)}</div>
                  <div class="text-xs text-muted" style="margin-top:2px;">${a.id} &bull; ${DB.escapeHtml(a.department)}</div>
                </div>
              </div>
              <span class="badge ${a.status === 'Online' ? 'badge-green' : a.status === 'Busy' ? 'badge-red' : a.status === 'Away' ? 'badge-orange' : 'badge-gray'}">${a.status}</span>
            </div>

            <div class="text-xs text-muted">${DB.escapeHtml(a.email)}</div>

            <div class="agent-stats">
              <div><strong>${a.stats.assignedCount}</strong><span>Assigned</span></div>
              <div><strong class="text-success">${a.stats.resolvedCount}</strong><span>Resolved</span></div>
              <div><strong>&#9733; ${a.stats.rating}</strong><span>Rating</span></div>
            </div>

            <div class="flex justify-between items-center text-xs text-muted">
              <span>Avg. Resolution: <strong style="color:var(--text);">${DB.formatHours(a.stats.avgResolutionHrs)}</strong></span>
              <span>Open Queue: <strong style="color:var(--text);">${a.stats.openCount}</strong></span>
            </div>

            ${isAdmin ? `
              <div class="flex items-center gap-2" style="padding-top:10px; border-top:1px solid var(--border);">
                <select class="form-control" style="height:32px; font-size:0.78rem; flex:1;" data-agt-status="${a.id}">
                  ${['Online', 'Busy', 'Away', 'Offline'].map(s => `<option value="${s}" ${a.status === s ? 'selected' : ''}>Status: ${s}</option>`).join('')}
                </select>
                <button class="btn-icon" title="Edit agent" data-agt-edit="${a.id}" style="width:32px;height:32px;">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                </button>
                <button class="btn-icon danger" title="Remove agent" data-agt-del="${a.id}" style="width:32px;height:32px;">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                </button>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;

    const addBtn = container.querySelector('#addAgentBtn');
    if (addBtn) addBtn.addEventListener('click', () => openAgentForm());

    container.querySelectorAll('[data-agt-status]').forEach(sel => {
      sel.addEventListener('change', () => {
        DB.updateAgent(sel.dataset.agtStatus, { status: sel.value });
        App.toast('Availability Updated', `Agent is now ${sel.value}.`, 'info');
        render(container);
      });
    });
    container.querySelectorAll('[data-agt-edit]').forEach(btn => btn.addEventListener('click', () => openAgentForm(btn.dataset.agtEdit)));
    container.querySelectorAll('[data-agt-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.agtDel;
        App.confirmDialog({
          title: 'Remove Support Agent?',
          message: `Remove agent ${id}? Any tickets assigned to them will become Unassigned.`,
          confirmText: 'Remove Agent',
          onConfirm: () => {
            DB.deleteAgent(id);
            App.toast('Agent Removed', `${id} removed and tickets unassigned.`, 'info');
            render(container);
          }
        });
      });
    });
  }

  function openAgentForm(id = null) {
    const existing = id ? DB.state.agents.find(x => x.id === id) : null;
    App.openModal({
      title: existing ? `Edit Agent — ${existing.id}` : 'Add Support Agent',
      body: `
        <form id="agtForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Full Name <span class="req">*</span></label>
              <input type="text" name="name" class="form-control" value="${existing ? DB.escapeHtml(existing.name) : ''}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Email <span class="req">*</span></label>
              <input type="email" name="email" class="form-control" value="${existing ? DB.escapeHtml(existing.email) : ''}" required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Role / Specialty <span class="req">*</span></label>
              <input type="text" name="role" class="form-control" value="${existing ? DB.escapeHtml(existing.role) : ''}" placeholder="e.g., Network Specialist" required />
            </div>
            <div class="form-group">
              <label class="form-label">Department</label>
              <input type="text" name="department" class="form-control" value="${existing ? DB.escapeHtml(existing.department) : 'General Support'}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Availability Status</label>
            <select name="status" class="form-control">
              ${['Online', 'Busy', 'Away', 'Offline'].map(s => `<option value="${s}" ${existing && existing.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </form>
      `,
      footer: `
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn btn-primary" id="saveAgtBtn">${existing ? 'Save Changes' : 'Add Agent'}</button>
      `,
      onMount(wrap) {
        const f = wrap.querySelector('#agtForm');
        wrap.querySelector('#saveAgtBtn').addEventListener('click', () => {
          if (!f.name.value.trim() || !f.email.value.trim() || !f.role.value.trim()) {
            App.toast('Missing Fields', 'Name, email, and role are required.', 'error');
            return;
          }
          if (existing) {
            DB.updateAgent(existing.id, {
              name: f.name.value.trim(),
              email: f.email.value.trim(),
              role: f.role.value.trim(),
              department: f.department.value.trim(),
              status: f.status.value
            });
            App.toast('Agent Updated', `${existing.id} saved.`);
          } else {
            DB.createAgent({
              name: f.name.value,
              email: f.email.value,
              role: f.role.value,
              department: f.department.value,
              status: f.status.value
            });
            App.toast('Agent Added', 'New team member added.');
          }
          App.closeModal();
          App.refresh();
        });
      }
    });
  }

  window.AgentsModule = { render };
})();
