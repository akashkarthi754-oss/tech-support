/* ============================================================
   SupportPro — Customer Management Module (CRUD + Support History)
   ============================================================ */

(function () {
  let search = '';
  let statusFilter = 'All';

  function getCustomerStats(email, name) {
    const tickets = DB.state.tickets.filter(t => t.customerEmail.toLowerCase() === email.toLowerCase());
    const fb = DB.state.feedback.filter(f => f.customerName.toLowerCase() === name.toLowerCase());
    const avgRating = fb.length ? fb.reduce((s, f) => s + Number(f.rating), 0) / fb.length : 0;
    return { tickets, total: tickets.length, avgRating };
  }

  function render(container) {
    const isAdmin = App.user.role === 'Admin';
    let list = [...DB.state.customers];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'All') list = list.filter(c => c.status === statusFilter);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Customers</h1>
          <p class="page-subtitle">Manage customer directory, ticket volume, and satisfaction history.</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary" id="addCustomerBtn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Customer
          </button>
        </div>
      </div>

      <div class="card">
        <div class="toolbar">
          <div class="toolbar-group" style="flex:1;">
            <input type="text" id="custSearch" class="form-control search-field" placeholder="Search name, email, or company..." value="${DB.escapeHtml(search)}" />
            <select id="custStatus" class="form-control">
              <option value="All">All Statuses</option>
              <option value="Active" ${statusFilter === 'Active' ? 'selected' : ''}>Active</option>
              <option value="VIP" ${statusFilter === 'VIP' ? 'selected' : ''}>VIP</option>
              <option value="Inactive" ${statusFilter === 'Inactive' ? 'selected' : ''}>Inactive</option>
            </select>
          </div>
          <span class="text-xs text-muted font-semibold">${list.length} customer(s)</span>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Company</th>
                <th>Phone</th>
                <th>Total Tickets</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Registered</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list.length ? list.map(c => {
                const st = getCustomerStats(c.email, c.name);
                return `
                  <tr>
                    <td>
                      <div class="flex items-center gap-3" style="cursor:pointer;" data-cus-view="${c.id}">
                        ${App.avatarHtml(c.name, c.color, 'avatar-sm')}
                        <div>
                          <div class="font-semibold">${DB.escapeHtml(c.name)}</div>
                          <div class="text-xs text-muted">${c.id} &bull; ${DB.escapeHtml(c.email)}</div>
                        </div>
                      </div>
                    </td>
                    <td class="text-sm">${DB.escapeHtml(c.company)}</td>
                    <td class="text-sm text-muted">${DB.escapeHtml(c.phone)}</td>
                    <td><span class="badge badge-gray">${st.total} tickets</span></td>
                    <td>${st.avgRating ? `<span class="font-semibold">&#9733; ${st.avgRating.toFixed(1)}</span>` : '<span class="text-xs text-muted">—</span>'}</td>
                    <td><span class="badge ${c.status === 'VIP' ? 'badge-red' : c.status === 'Active' ? 'badge-green' : 'badge-gray'}">${c.status}</span></td>
                    <td class="text-xs text-muted">${DB.formatDate(c.registeredAt)}</td>
                    <td class="text-right" style="white-space:nowrap;">
                      <button class="btn-icon" title="View profile" data-cus-view="${c.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                      </button>
                      <button class="btn-icon" title="Edit customer" data-cus-edit="${c.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                      </button>
                      ${isAdmin ? `
                        <button class="btn-icon danger" title="Delete customer" data-cus-del="${c.id}">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                        </button>
                      ` : ''}
                    </td>
                  </tr>
                `;
              }).join('') : `<tr><td colspan="8"><div class="empty-state"><h3>No customers found</h3><p>Adjust your filters or add a new customer.</p></div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#addCustomerBtn').addEventListener('click', () => openCustomerForm());
    const searchEl = container.querySelector('#custSearch');
    searchEl.addEventListener('input', () => {
      search = searchEl.value;
      const pos = searchEl.selectionStart;
      render(container);
      const next = container.querySelector('#custSearch');
      next.focus();
      next.setSelectionRange(pos, pos);
    });
    container.querySelector('#custStatus').addEventListener('change', (e) => { statusFilter = e.target.value; render(container); });

    container.querySelectorAll('[data-cus-view]').forEach(el => el.addEventListener('click', () => openProfile(el.dataset.cusView)));
    container.querySelectorAll('[data-cus-edit]').forEach(el => el.addEventListener('click', () => openCustomerForm(el.dataset.cusEdit)));
    container.querySelectorAll('[data-cus-del]').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.dataset.cusDel;
        App.confirmDialog({
          title: 'Delete Customer?',
          message: `Remove customer ${id} from the directory? Existing ticket records will be preserved.`,
          confirmText: 'Delete',
          onConfirm: () => {
            DB.deleteCustomer(id);
            App.toast('Customer Removed', `${id} deleted.`, 'info');
            render(container);
          }
        });
      });
    });
  }

  function openProfile(id) {
    const c = DB.state.customers.find(x => x.id === id);
    if (!c) return;
    const st = getCustomerStats(c.email, c.name);

    App.openModal({
      title: `Customer Profile — ${c.id}`,
      size: 'modal-lg',
      body: `
        <div class="flex items-center gap-4 flex-wrap" style="margin-bottom:20px; padding-bottom:16px; border-bottom:1px solid var(--border);">
          ${App.avatarHtml(c.name, c.color, 'avatar-lg')}
          <div style="flex:1;">
            <div class="flex items-center gap-2 flex-wrap">
              <h3 style="font-size:1.2rem;">${DB.escapeHtml(c.name)}</h3>
              <span class="badge ${c.status === 'VIP' ? 'badge-red' : 'badge-green'}">${c.status}</span>
            </div>
            <div class="text-sm text-muted">${DB.escapeHtml(c.company)} &bull; ${DB.escapeHtml(c.email)} &bull; ${DB.escapeHtml(c.phone)}</div>
          </div>
          <div class="text-right">
            <div class="text-xs text-muted">Satisfaction</div>
            <div>${st.avgRating ? App.renderStars(st.avgRating) : '<span class="text-sm text-muted">No ratings</span>'}</div>
          </div>
        </div>

        <div class="text-sm font-bold" style="margin-bottom:10px;">Support Ticket History (${st.total})</div>
        ${st.tickets.length ? `
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>ID</th><th>Title</th><th>Priority</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                ${st.tickets.map(t => `
                  <tr style="cursor:pointer;" data-jump-tkt="${t.id}">
                    <td><strong style="color:var(--primary);">${t.id}</strong></td>
                    <td class="text-sm">${DB.escapeHtml(t.title)}</td>
                    <td>${App.priorityBadge(t.priority)}</td>
                    <td>${App.statusBadge(t.status)}</td>
                    <td class="text-xs text-muted">${DB.formatDate(t.createdAt)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div class="empty-state" style="padding:24px;"><p>No tickets submitted yet.</p></div>`}
      `,
      footer: `
        <button class="btn btn-secondary" id="editFromProfileBtn">Edit Customer</button>
        <button class="btn btn-primary" data-close-modal>Close</button>
      `,
      onMount(wrap) {
        wrap.querySelector('#editFromProfileBtn').addEventListener('click', () => openCustomerForm(id));
        wrap.querySelectorAll('[data-jump-tkt]').forEach(row => {
          row.addEventListener('click', () => window.TicketsModule.openDetail(row.dataset.jumpTkt));
        });
      }
    });
  }

  function openCustomerForm(id = null) {
    const existing = id ? DB.state.customers.find(x => x.id === id) : null;
    App.openModal({
      title: existing ? `Edit Customer — ${existing.id}` : 'Add New Customer',
      body: `
        <form id="cusForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Full Name <span class="req">*</span></label>
              <input type="text" name="name" class="form-control" value="${existing ? DB.escapeHtml(existing.name) : ''}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Company</label>
              <input type="text" name="company" class="form-control" value="${existing ? DB.escapeHtml(existing.company) : ''}" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Email <span class="req">*</span></label>
              <input type="email" name="email" class="form-control" value="${existing ? DB.escapeHtml(existing.email) : ''}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Phone</label>
              <input type="text" name="phone" class="form-control" value="${existing ? DB.escapeHtml(existing.phone) : ''}" placeholder="+1 (555) 000-0000" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select name="status" class="form-control">
              <option value="Active" ${existing && existing.status === 'Active' ? 'selected' : ''}>Active</option>
              <option value="VIP" ${existing && existing.status === 'VIP' ? 'selected' : ''}>VIP</option>
              <option value="Inactive" ${existing && existing.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
            </select>
          </div>
        </form>
      `,
      footer: `
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn btn-primary" id="saveCusBtn">${existing ? 'Save Changes' : 'Add Customer'}</button>
      `,
      onMount(wrap) {
        const f = wrap.querySelector('#cusForm');
        wrap.querySelector('#saveCusBtn').addEventListener('click', () => {
          if (!f.name.value.trim() || !f.email.value.trim()) {
            App.toast('Missing Fields', 'Name and email are required.', 'error');
            return;
          }
          if (existing) {
            DB.updateCustomer(existing.id, {
              name: f.name.value.trim(),
              company: f.company.value.trim() || 'Independent',
              email: f.email.value.trim(),
              phone: f.phone.value.trim() || '—',
              status: f.status.value
            });
            App.toast('Customer Updated', `${existing.id} saved.`);
          } else {
            DB.createCustomer({
              name: f.name.value,
              company: f.company.value,
              email: f.email.value,
              phone: f.phone.value,
              status: f.status.value
            });
            App.toast('Customer Added', 'New customer added to directory.');
          }
          App.closeModal();
          App.refresh();
        });
      }
    });
  }

  window.CustomersModule = { render, openProfile };
})();
