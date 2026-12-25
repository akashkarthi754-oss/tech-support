/* ============================================================
   SupportPro — Ticket Management Module (Full CRUD, SLA, Escalation)
   ============================================================ */

(function () {
  const filters = {
    search: '',
    category: 'All',
    priority: 'All',
    status: 'All',
    sort: 'newest',
    mineOnly: false
  };

  const PRIORITY_RANK = { Critical: 5, High: 4, Medium: 3, Low: 2, Informational: 1 };

  function getFilteredTickets() {
    const user = App.user;
    let list = [...window.Auth.getVisibleTickets(user)];

    if (filters.mineOnly && user.agentId) {
      list = list.filter(t => t.assignedAgentId === user.agentId);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(t =>
        t.id.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.customerEmail.toLowerCase().includes(q)
      );
    }
    if (filters.category !== 'All') list = list.filter(t => t.category === filters.category);
    if (filters.priority !== 'All') list = list.filter(t => t.priority === filters.priority);
    if (filters.status !== 'All') list = list.filter(t => t.status === filters.status);

    list.sort((a, b) => {
      if (filters.sort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (filters.sort === 'priority') return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
      if (filters.sort === 'sla') {
        return new Date(a.slaDeadline || 9e15) - new Date(b.slaDeadline || 9e15);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    return list;
  }

  function render(container) {
    const user = App.user;
    const isStaff = user.role === 'Admin' || user.role === 'Agent';
    const tickets = getFilteredTickets();

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${user.role === 'Customer' ? 'My Support Tickets' : 'Ticket Management'}</h1>
          <p class="page-subtitle">${tickets.length} ticket(s) matching your current filters.</p>
        </div>
        <div class="page-actions">
          ${isStaff && user.agentId ? `
            <button class="btn ${filters.mineOnly ? 'btn-soft' : 'btn-secondary'}" id="toggleMineBtn">
              ${filters.mineOnly ? 'Showing: My Tickets' : 'My Assigned Tickets'}
            </button>
          ` : ''}
          <button class="btn btn-primary" id="createTicketBtn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Ticket
          </button>
        </div>
      </div>

      <div class="card">
        <div class="toolbar">
          <div class="toolbar-group" style="flex:1;">
            <input type="text" id="tktSearch" class="form-control search-field" placeholder="Search by ID, title, or customer..." value="${DB.escapeHtml(filters.search)}" />
            <select id="tktCategory" class="form-control">
              <option value="All">All Categories</option>
              ${DB.CATEGORIES.map(c => `<option value="${c}" ${filters.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
            <select id="tktPriority" class="form-control">
              <option value="All">All Priorities</option>
              ${DB.PRIORITIES.map(p => `<option value="${p}" ${filters.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
            <select id="tktStatus" class="form-control">
              <option value="All">All Statuses</option>
              ${DB.STATUSES.map(s => `<option value="${s}" ${filters.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="toolbar-group">
            <select id="tktSort" class="form-control">
              <option value="newest" ${filters.sort === 'newest' ? 'selected' : ''}>Sort: Newest</option>
              <option value="oldest" ${filters.sort === 'oldest' ? 'selected' : ''}>Sort: Oldest</option>
              <option value="priority" ${filters.sort === 'priority' ? 'selected' : ''}>Sort: Priority</option>
              <option value="sla" ${filters.sort === 'sla' ? 'selected' : ''}>Sort: SLA Deadline</option>
            </select>
            <button class="btn btn-ghost btn-sm" id="tktClearFilters">Reset</button>
          </div>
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
                <th>Assigned Agent</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${tickets.length ? tickets.map(t => `
                <tr class="${t.escalated ? 'row-escalated' : ''}">
                  <td>
                    <button class="font-bold" style="color:var(--primary);" data-action="view" data-id="${t.id}">${t.id}</button>
                    ${t.escalated ? '<div style="margin-top:3px;"><span class="badge badge-solid-red" style="font-size:0.62rem;padding:1px 6px;">ESCALATED</span></div>' : ''}
                  </td>
                  <td>
                    <div class="font-semibold" style="cursor:pointer;" data-action="view" data-id="${t.id}">${DB.escapeHtml(t.title)}</div>
                    <div class="text-xs text-muted">${DB.escapeHtml(t.customerName)} &bull; ${DB.escapeHtml(t.customerEmail)}</div>
                  </td>
                  <td class="text-sm">${DB.escapeHtml(t.category)}</td>
                  <td>${App.priorityBadge(t.priority)}</td>
                  <td>${App.statusBadge(t.status)}</td>
                  <td>${App.slaChip(t)}</td>
                  <td class="text-sm">${DB.escapeHtml(DB.getAgentName(t.assignedAgentId))}</td>
                  <td class="text-right" style="white-space:nowrap;">
                    <button class="btn-icon" title="View details" data-action="view" data-id="${t.id}">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                    ${isStaff ? `
                      <button class="btn-icon" title="Edit ticket" data-action="edit" data-id="${t.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                      </button>
                    ` : ''}
                    ${user.role === 'Admin' ? `
                      <button class="btn-icon danger" title="Delete ticket" data-action="delete" data-id="${t.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                      </button>
                    ` : ''}
                  </td>
                </tr>
              `).join('') : `
                <tr><td colspan="8">
                  <div class="empty-state">
                    <div class="empty-state-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg></div>
                    <h3>No tickets found</h3>
                    <p>Try adjusting your search or filter criteria, or create a brand new support ticket.</p>
                    <button class="btn btn-primary btn-sm" id="emptyCreateBtn">Create Ticket</button>
                  </div>
                </td></tr>
              `}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Bind events
    container.querySelector('#createTicketBtn').addEventListener('click', () => openCreateModal());
    const emptyBtn = container.querySelector('#emptyCreateBtn');
    if (emptyBtn) emptyBtn.addEventListener('click', () => openCreateModal());

    const mineBtn = container.querySelector('#toggleMineBtn');
    if (mineBtn) {
      mineBtn.addEventListener('click', () => {
        filters.mineOnly = !filters.mineOnly;
        render(container);
      });
    }

    const searchEl = container.querySelector('#tktSearch');
    searchEl.addEventListener('input', () => {
      filters.search = searchEl.value;
      const pos = searchEl.selectionStart;
      render(container);
      const next = container.querySelector('#tktSearch');
      next.focus();
      next.setSelectionRange(pos, pos);
    });
    container.querySelector('#tktCategory').addEventListener('change', (e) => { filters.category = e.target.value; render(container); });
    container.querySelector('#tktPriority').addEventListener('change', (e) => { filters.priority = e.target.value; render(container); });
    container.querySelector('#tktStatus').addEventListener('change', (e) => { filters.status = e.target.value; render(container); });
    container.querySelector('#tktSort').addEventListener('change', (e) => { filters.sort = e.target.value; render(container); });
    container.querySelector('#tktClearFilters').addEventListener('click', () => {
      Object.assign(filters, { search: '', category: 'All', priority: 'All', status: 'All', sort: 'newest', mineOnly: false });
      render(container);
    });

    container.querySelectorAll('[data-action]').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.dataset.id;
        const action = el.dataset.action;
        if (action === 'view') openDetail(id);
        if (action === 'edit') openEditModal(id);
        if (action === 'delete') confirmDelete(id);
      });
    });
  }

  function openCreateModal() {
    const user = App.user;
    const isCustomer = user.role === 'Customer';

    App.openModal({
      title: 'Create New Support Ticket',
      size: 'modal-lg',
      body: `
        <form id="ticketCreateForm" novalidate>
          <div class="form-group">
            <label class="form-label">Ticket Title <span class="req">*</span></label>
            <input type="text" name="title" class="form-control" placeholder="e.g., Unable to connect to corporate VPN from macOS" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Customer Name <span class="req">*</span></label>
              <input type="text" name="customerName" class="form-control" value="${isCustomer ? DB.escapeHtml(user.name) : ''}" placeholder="Full name" required ${isCustomer ? 'readonly' : ''} />
            </div>
            <div class="form-group">
              <label class="form-label">Customer Email <span class="req">*</span></label>
              <input type="email" name="customerEmail" class="form-control" value="${isCustomer ? DB.escapeHtml(user.email) : ''}" placeholder="customer@company.com" required ${isCustomer ? 'readonly' : ''} />
            </div>
          </div>
          <div class="form-row-3">
            <div class="form-group">
              <label class="form-label">Category <span class="req">*</span></label>
              <select name="category" class="form-control">
                ${DB.CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Priority <span class="req">*</span></label>
              <select name="priority" class="form-control">
                ${DB.PRIORITIES.map(p => `<option value="${p}" ${p === 'Medium' ? 'selected' : ''}>${p}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Assign Agent</label>
              <select name="assignedAgentId" class="form-control" ${isCustomer ? 'disabled' : ''}>
                <option value="">Unassigned</option>
                ${DB.state.agents.map(a => `<option value="${a.id}">${DB.escapeHtml(a.name)} (${a.status})</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Description <span class="req">*</span></label>
            <textarea name="description" class="form-control" rows="4" placeholder="Describe the issue, steps to reproduce, and business impact..." required></textarea>
          </div>
          <div id="ticketCreateErr" class="form-error"></div>
        </form>
      `,
      footer: `
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn btn-primary" id="saveNewTicketBtn">Submit Ticket</button>
      `,
      onMount(wrap) {
        const form = wrap.querySelector('#ticketCreateForm');
        const err = wrap.querySelector('#ticketCreateErr');
        wrap.querySelector('#saveNewTicketBtn').addEventListener('click', () => {
          err.textContent = '';
          const data = {
            title: form.title.value,
            customerName: form.customerName.value,
            customerEmail: form.customerEmail.value,
            category: form.category.value,
            priority: form.priority.value,
            assignedAgentId: isCustomer ? '' : form.assignedAgentId.value,
            description: form.description.value
          };
          if (!data.title.trim() || !data.customerName.trim() || !data.customerEmail.trim() || !data.description.trim()) {
            err.textContent = 'Please fill in all required fields.';
            return;
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.customerEmail.trim())) {
            err.textContent = 'Please enter a valid customer email address.';
            return;
          }
          const created = DB.createTicket(data);
          App.closeModal();
          App.toast('Ticket Created', `${created.id} has been submitted and queued.`, 'success');
          if (App.currentPage === 'dashboard' || App.currentPage === 'tickets') {
            App.refresh();
          }
        });
      }
    });
  }

  function openEditModal(id) {
    const t = DB.state.tickets.find(x => x.id === id);
    if (!t) return;

    App.openModal({
      title: `Edit Ticket — ${t.id}`,
      size: 'modal-lg',
      body: `
        <form id="ticketEditForm">
          <div class="form-group">
            <label class="form-label">Ticket Title <span class="req">*</span></label>
            <input type="text" name="title" class="form-control" value="${DB.escapeHtml(t.title)}" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Customer Name</label>
              <input type="text" name="customerName" class="form-control" value="${DB.escapeHtml(t.customerName)}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Customer Email</label>
              <input type="email" name="customerEmail" class="form-control" value="${DB.escapeHtml(t.customerEmail)}" required />
            </div>
          </div>
          <div class="form-row-3">
            <div class="form-group">
              <label class="form-label">Category</label>
              <select name="category" class="form-control">
                ${DB.CATEGORIES.map(c => `<option value="${c}" ${t.category === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Priority</label>
              <select name="priority" class="form-control">
                ${DB.PRIORITIES.map(p => `<option value="${p}" ${t.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Status</label>
              <select name="status" class="form-control">
                ${DB.STATUSES.map(s => `<option value="${s}" ${t.status === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Assigned Agent</label>
            <select name="assignedAgentId" class="form-control">
              <option value="">Unassigned</option>
              ${DB.state.agents.map(a => `<option value="${a.id}" ${t.assignedAgentId === a.id ? 'selected' : ''}>${DB.escapeHtml(a.name)} (${a.status})</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea name="description" class="form-control" rows="4">${DB.escapeHtml(t.description)}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn btn-primary" id="saveEditTicketBtn">Save Changes</button>
      `,
      onMount(wrap) {
        const form = wrap.querySelector('#ticketEditForm');
        wrap.querySelector('#saveEditTicketBtn').addEventListener('click', () => {
          DB.updateTicket(id, {
            title: form.title.value.trim(),
            customerName: form.customerName.value.trim(),
            customerEmail: form.customerEmail.value.trim(),
            category: form.category.value,
            priority: form.priority.value,
            status: form.status.value,
            assignedAgentId: form.assignedAgentId.value,
            description: form.description.value.trim()
          }, App.user.name);
          App.closeModal();
          App.toast('Ticket Updated', `${id} changes saved successfully.`, 'success');
          App.refresh();
        });
      }
    });
  }

  function openDetail(id) {
    const t = DB.state.tickets.find(x => x.id === id);
    if (!t) return;
    const user = App.user;
    const isStaff = user.role === 'Admin' || user.role === 'Agent';
    const visibleComments = t.comments.filter(c => isStaff || !c.internal);

    App.openModal({
      title: `${t.id} — ${t.title}`,
      size: 'modal-xl',
      body: `
        <div class="ticket-detail-grid">
          <div>
            ${t.escalated ? `
              <div style="padding:12px 14px; border-radius:10px; background:var(--primary-light); border:1px solid var(--primary); margin-bottom:14px;">
                <div class="font-bold text-sm" style="color:var(--primary);">ESCALATED TICKET</div>
                <div class="text-xs" style="color:var(--text); margin-top:2px;">${DB.escapeHtml(t.escalationReason || 'Escalated for urgent management review.')}</div>
              </div>
            ` : ''}

            <div style="margin-bottom:18px;">
              <div class="text-xs font-bold text-muted" style="text-transform:uppercase; letter-spacing:0.06em; margin-bottom:6px;">Issue Description</div>
              <p class="text-sm" style="line-height:1.65; white-space:pre-line;">${DB.escapeHtml(t.description)}</p>
            </div>

            <div style="border-top:1px solid var(--border); padding-top:16px;">
              <div class="text-sm font-bold" style="margin-bottom:10px;">Comments &amp; Activity History (${visibleComments.length})</div>
              <div class="comment-list" id="detailCommentList">
                ${visibleComments.length ? visibleComments.map(c => `
                  <div class="comment-item ${c.internal ? 'internal' : c.system ? 'system' : ''}">
                    ${c.system
                      ? `<span><strong>${DB.timeAgo(c.createdAt)}</strong> &bull; ${DB.escapeHtml(c.text)}</span>`
                      : `
                        <div class="flex justify-between items-center" style="margin-bottom:5px;">
                          <div class="flex items-center gap-2">
                            <strong class="text-sm">${DB.escapeHtml(c.author)}</strong>
                            <span class="badge ${c.internal ? 'badge-amber' : 'badge-gray'}" style="font-size:0.65rem;">${c.internal ? 'Internal Note' : c.role}</span>
                          </div>
                          <span class="text-xs text-muted">${DB.timeAgo(c.createdAt)}</span>
                        </div>
                        <div class="text-sm" style="line-height:1.5;">${DB.escapeHtml(c.text)}</div>
                      `}
                  </div>
                `).join('') : '<p class="text-sm text-muted">No comments yet. Start the conversation below.</p>'}
              </div>

              <div style="margin-top:16px;">
                <textarea id="newCommentInput" class="form-control" rows="3" placeholder="Write a reply or update..."></textarea>
                <div class="flex items-center justify-between flex-wrap gap-2" style="margin-top:10px;">
                  ${isStaff ? `
                    <label class="flex items-center gap-2 text-xs font-semibold text-muted" style="cursor:pointer;">
                      <input type="checkbox" id="internalNoteCheck" />
                      Mark as internal agent note (hidden from customer)
                    </label>
                  ` : '<span></span>'}
                  <button class="btn btn-primary btn-sm" id="addCommentBtn">Post Update</button>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div class="ticket-meta-list" style="margin-bottom:16px;">
              <div class="ticket-meta-row"><span>Customer</span><strong>${DB.escapeHtml(t.customerName)}</strong></div>
              <div class="ticket-meta-row"><span>Email</span><span class="text-xs">${DB.escapeHtml(t.customerEmail)}</span></div>
              <div class="ticket-meta-row"><span>Category</span><span class="badge badge-gray">${DB.escapeHtml(t.category)}</span></div>
              <div class="ticket-meta-row"><span>Priority</span>${App.priorityBadge(t.priority)}</div>
              <div class="ticket-meta-row"><span>Status</span>${App.statusBadge(t.status)}</div>
              <div class="ticket-meta-row"><span>SLA Status</span>${App.slaChip(t)}</div>
              <div class="ticket-meta-row"><span>SLA Deadline</span><span class="text-xs">${DB.formatDate(t.slaDeadline, true)}</span></div>
              <div class="ticket-meta-row"><span>Created</span><span class="text-xs">${DB.formatDate(t.createdAt, true)}</span></div>
              <div class="ticket-meta-row"><span>Last Updated</span><span class="text-xs">${DB.timeAgo(t.updatedAt)}</span></div>
              <div class="ticket-meta-row"><span>Assigned Agent</span><strong>${DB.escapeHtml(DB.getAgentName(t.assignedAgentId))}</strong></div>
            </div>

            ${isStaff ? `
              <div class="card" style="padding:14px; margin-bottom:14px;">
                <div class="text-xs font-bold text-muted" style="text-transform:uppercase; margin-bottom:10px;">Quick Actions</div>
                <div class="form-group" style="margin-bottom:10px;">
                  <label class="form-label text-xs">Update Status</label>
                  <select id="quickStatusSelect" class="form-control">
                    ${DB.STATUSES.map(s => `<option value="${s}" ${t.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </div>
                <div class="form-group" style="margin-bottom:12px;">
                  <label class="form-label text-xs">Assign Agent</label>
                  <select id="quickAgentSelect" class="form-control">
                    <option value="">Unassigned</option>
                    ${DB.state.agents.map(a => `<option value="${a.id}" ${t.assignedAgentId === a.id ? 'selected' : ''}>${DB.escapeHtml(a.name)}</option>`).join('')}
                  </select>
                </div>
                <button class="btn ${t.escalated ? 'btn-secondary' : 'btn-danger'} btn-sm w-full" id="toggleEscalateBtn">
                  ${t.escalated ? 'Remove Escalation' : 'Escalate Ticket'}
                </button>
              </div>
            ` : (t.status === 'Resolved' || t.status === 'Closed') ? `
              <div class="card" style="padding:14px; text-align:center;">
                <div class="font-bold text-sm" style="margin-bottom:6px;">How was our support?</div>
                <p class="text-xs text-muted" style="margin-bottom:10px;">Share your rating to help us improve.</p>
                <button class="btn btn-primary btn-sm w-full" id="rateTicketBtn">Rate Support Experience</button>
              </div>
            ` : ''}
          </div>
        </div>
      `,
      footer: `
        ${isStaff ? `<button class="btn btn-secondary" id="detailEditBtn">Edit Full Ticket</button>` : ''}
        <button class="btn btn-primary" data-close-modal>Close</button>
      `,
      onMount(wrap) {
        const editBtn = wrap.querySelector('#detailEditBtn');
        if (editBtn) editBtn.addEventListener('click', () => openEditModal(id));

        const rateBtn = wrap.querySelector('#rateTicketBtn');
        if (rateBtn) {
          rateBtn.addEventListener('click', () => {
            App.closeModal();
            App.navigate('feedback');
          });
        }

        const qs = wrap.querySelector('#quickStatusSelect');
        if (qs) {
          qs.addEventListener('change', () => {
            DB.updateTicket(id, { status: qs.value }, user.name);
            App.toast('Status Updated', `${t.id} moved to ${qs.value}.`, 'success');
            App.refresh();
            openDetail(id);
          });
        }

        const qa = wrap.querySelector('#quickAgentSelect');
        if (qa) {
          qa.addEventListener('change', () => {
            DB.updateTicket(id, { assignedAgentId: qa.value }, user.name);
            App.toast('Ticket Assigned', `${t.id} assigned to ${DB.getAgentName(qa.value)}.`, 'info');
            App.refresh();
            openDetail(id);
          });
        }

        const escBtn = wrap.querySelector('#toggleEscalateBtn');
        if (escBtn) {
          escBtn.addEventListener('click', () => {
            const nextEsc = !t.escalated;
            DB.updateTicket(id, {
              escalated: nextEsc,
              priority: nextEsc ? 'Critical' : t.priority,
              escalationReason: nextEsc ? `Escalated by ${user.name} for immediate SLA attention.` : ''
            }, user.name);
            t.comments.push({
              id: `CMT-${Date.now()}-e`,
              author: 'System',
              role: 'System',
              text: nextEsc ? `${user.name} escalated this ticket to Critical priority.` : `${user.name} removed escalation flag.`,
              internal: false,
              system: true,
              createdAt: new Date().toISOString()
            });
            if (nextEsc) {
              DB.addNotification({
                type: 'escalation',
                title: `Escalated: ${t.id}`,
                message: `${user.name} escalated "${t.title}".`,
                ticketId: t.id
              });
            }
            DB.save();
            App.toast(nextEsc ? 'Ticket Escalated' : 'Escalation Cleared', `${t.id} status updated.`, nextEsc ? 'warning' : 'info');
            App.refresh();
            openDetail(id);
          });
        }

        wrap.querySelector('#addCommentBtn').addEventListener('click', () => {
          const input = wrap.querySelector('#newCommentInput');
          const text = input.value.trim();
          if (!text) return;
          const internalCheck = wrap.querySelector('#internalNoteCheck');
          const isInternal = internalCheck ? internalCheck.checked : false;
          t.comments.push({
            id: `CMT-${Date.now()}`,
            author: user.name,
            role: user.role,
            text,
            internal: isInternal,
            system: false,
            createdAt: new Date().toISOString()
          });
          if (!t.firstResponseAt && isStaff && !isInternal) {
            t.firstResponseAt = new Date().toISOString();
          }
          t.updatedAt = new Date().toISOString();
          DB.save();
          App.toast(isInternal ? 'Internal Note Added' : 'Reply Posted', `Updated ${t.id}.`, 'success');
          openDetail(id);
        });
      }
    });
  }

  function confirmDelete(id) {
    App.confirmDialog({
      title: `Delete ${id}?`,
      message: `This will permanently remove ticket ${id} and its activity history from your demo workspace.`,
      confirmText: 'Delete Ticket',
      danger: true,
      onConfirm: () => {
        DB.deleteTicket(id);
        App.toast('Ticket Deleted', `${id} was removed.`, 'info');
        App.refresh();
      }
    });
  }

  window.TicketsModule = {
    render,
    openCreateModal,
    openEditModal,
    openDetail
  };
})();
