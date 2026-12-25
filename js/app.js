/* ============================================================
   SupportPro — Main App Shell, Router, Modals, Toasts & Settings
   ============================================================ */

(function () {
  const session = window.Auth.getSession();
  if (!session) {
    window.location.href = 'login.html';
    return;
  }

  let currentPage = 'dashboard';
  let activeCharts = [];

  const mainContent = document.getElementById('mainContent');
  const sidebar = document.getElementById('sidebar');
  const mainArea = document.getElementById('mainArea');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const modalRoot = document.getElementById('modalRoot');
  const toastContainer = document.getElementById('toastContainer');

  /* ---------- UI Helpers ---------- */
  function registerChart(chart) {
    if (chart) activeCharts.push(chart);
    return chart;
  }

  function destroyCharts() {
    activeCharts.forEach(c => {
      try { c.destroy(); } catch (_) {}
    });
    activeCharts = [];
  }

  function toast(title, message = '', type = 'success') {
    const icons = {
      success: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
      error: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
      info: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>'
    };
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `
      ${icons[type] || icons.info}
      <div class="toast-content">
        <div class="toast-title">${DB.escapeHtml(title)}</div>
        ${message ? `<div class="toast-msg">${DB.escapeHtml(message)}</div>` : ''}
      </div>
      <button class="btn-icon" style="width:24px;height:24px" aria-label="Dismiss">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;
    const remove = () => {
      el.classList.add('toast-leaving');
      setTimeout(() => el.remove(), 220);
    };
    el.querySelector('button').addEventListener('click', remove);
    toastContainer.appendChild(el);
    setTimeout(remove, 4200);
  }

  function openModal({ title, body, footer = '', size = '', onMount = null }) {
    closeModal();
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML = `
      <div class="modal ${size}" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>${DB.escapeHtml(title)}</h3>
          <button class="btn-icon" data-close-modal aria-label="Close modal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-body">${body}</div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
      </div>
    `;
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.closest('[data-close-modal]')) closeModal();
    });
    modalRoot.appendChild(wrap);
    if (typeof onMount === 'function') onMount(wrap);
    return wrap;
  }

  function closeModal() {
    modalRoot.innerHTML = '';
  }

  function confirmDialog({ title = 'Are you sure?', message, confirmText = 'Delete', danger = true, onConfirm }) {
    openModal({
      title,
      size: 'modal-sm',
      body: `<p class="text-sm text-muted" style="line-height:1.6;">${DB.escapeHtml(message)}</p>`,
      footer: `
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="confirmActionBtn">${DB.escapeHtml(confirmText)}</button>
      `,
      onMount(wrap) {
        wrap.querySelector('#confirmActionBtn').addEventListener('click', () => {
          closeModal();
          if (onConfirm) onConfirm();
        });
      }
    });
  }

  /* ---------- Badge Helpers ---------- */
  function priorityBadge(priority) {
    const map = {
      Critical: 'badge-red',
      High: 'badge-orange',
      Medium: 'badge-amber',
      Low: 'badge-green',
      Informational: 'badge-blue'
    };
    return `<span class="badge ${map[priority] || 'badge-gray'}"><span class="badge-dot"></span>${DB.escapeHtml(priority)}</span>`;
  }

  function statusBadge(status) {
    const map = {
      New: 'badge-blue',
      'In Progress': 'badge-orange',
      Waiting: 'badge-purple',
      Resolved: 'badge-green',
      Closed: 'badge-gray'
    };
    return `<span class="badge ${map[status] || 'badge-gray'}">${DB.escapeHtml(status)}</span>`;
  }

  function slaChip(ticket) {
    const s = DB.getSLAStatus(ticket);
    const cls = s.state === 'overdue' ? 'sla-overdue' : s.state === 'soon' ? 'sla-soon' : s.state === 'met' ? 'sla-met' : 'sla-ok';
    return `<span class="sla-chip ${cls}">${DB.escapeHtml(s.label)}</span>`;
  }

  function avatarHtml(name, color = '#DC2626', size = '', status = null) {
    const statusDot = status
      ? `<span class="avatar-status status-${status.toLowerCase()}"></span>`
      : '';
    return `<div class="avatar ${size}" style="background:${color};">${DB.escapeHtml(DB.getInitials(name))}${statusDot}</div>`;
  }

  function renderStars(rating) {
    const r = Math.round(Number(rating || 0));
    let out = '<span class="stars" aria-label="' + r + ' out of 5 stars">';
    for (let i = 1; i <= 5; i++) {
      out += `<svg viewBox="0 0 24 24" fill="currentColor" class="${i <= r ? '' : 'star-empty'}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    }
    return out + '</span>';
  }

  /* ---------- Sidebar & Header Sync ---------- */
  function syncUserUI() {
    document.getElementById('sidebarUserCard').innerHTML = `
      ${avatarHtml(session.name, session.color, 'avatar-sm')}
      <div class="sidebar-user-meta">
        <div class="sidebar-user-name">${DB.escapeHtml(session.name)}</div>
        <div class="sidebar-user-role">${DB.escapeHtml(session.role)}</div>
      </div>
    `;
    document.getElementById('topbarAvatar').innerHTML = avatarHtml(session.name, session.color, 'avatar-sm');
    document.getElementById('topbarUserName').textContent = session.name;
    document.getElementById('topbarUserRole').textContent = session.role;
    document.getElementById('profileMenuName').textContent = session.name;
    document.getElementById('profileMenuEmail').textContent = session.email;

    // Enforce RBAC visibility on nav buttons
    document.querySelectorAll('#sidebarNav .nav-item, .sidebar-footer .nav-item[data-page]').forEach(btn => {
      const page = btn.dataset.page;
      if (page && !window.Auth.canAccess(page, session.role)) {
        btn.classList.add('hidden');
      }
    });
  }

  function updateBadges() {
    const visibleTickets = window.Auth.getVisibleTickets(session);
    const openTickets = visibleTickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').length;
    const tb = document.getElementById('navTicketsBadge');
    if (tb) {
      tb.textContent = openTickets;
      tb.classList.toggle('hidden', openTickets === 0);
    }
    const unreadChats = DB.state.chats.reduce((sum, c) => sum + (c.unread || 0), 0);
    const cb = document.getElementById('navChatBadge');
    if (cb) {
      cb.textContent = unreadChats;
      cb.classList.toggle('hidden', unreadChats === 0);
    }
    const unreadNotifs = DB.state.notifications.filter(n => !n.read).length;
    const nb = document.getElementById('notifCountBadge');
    if (nb) {
      nb.textContent = unreadNotifs > 9 ? '9+' : unreadNotifs;
      nb.classList.toggle('hidden', unreadNotifs === 0);
    }
  }

  function renderNotifications() {
    const list = document.getElementById('notifList');
    const items = DB.state.notifications;
    if (!items.length) {
      list.innerHTML = `<div class="empty-state" style="padding:28px 16px;"><p style="margin:0;">You're all caught up!</p></div>`;
      return;
    }
    const colorMap = {
      escalation: ['var(--primary-light)', 'var(--primary)'],
      sla: ['var(--warning-light)', 'var(--warning)'],
      ticket: ['var(--info-light)', 'var(--info)'],
      assign: ['var(--purple-light)', 'var(--purple)'],
      resolved: ['var(--success-light)', 'var(--success)'],
      feedback: ['var(--amber-light)', 'var(--amber)'],
      email: ['var(--surface-alt)', 'var(--text-secondary)']
    };
    list.innerHTML = items.slice(0, 12).map(n => {
      const [bg, fg] = colorMap[n.type] || colorMap.email;
      return `
        <div class="notif-item ${n.read ? '' : 'unread'}" data-notif-id="${n.id}" data-ticket-id="${n.ticketId || ''}">
          <div class="notif-icon-wrap" style="background:${bg}; color:${fg};">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/></svg>
          </div>
          <div style="flex:1; min-width:0;">
            <div class="text-sm font-semibold" style="line-height:1.3;">${DB.escapeHtml(n.title)}</div>
            <div class="text-xs text-muted" style="margin-top:2px;">${DB.escapeHtml(n.message)}</div>
            <div class="text-xs" style="color:var(--text-muted); margin-top:4px;">${DB.escapeHtml(n.time || DB.timeAgo(n.createdAt))}</div>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.notif-item').forEach(el => {
      el.addEventListener('click', () => {
        const nid = el.dataset.notifId;
        const tid = el.dataset.ticketId;
        const n = DB.state.notifications.find(x => x.id === nid);
        if (n) n.read = true;
        DB.save();
        document.getElementById('notifDropdown').classList.add('hidden');
        if (tid) {
          navigate('tickets');
          setTimeout(() => window.TicketsModule && window.TicketsModule.openDetail(tid), 60);
        }
      });
    });
  }

  function syncThemeIcon() {
    const dark = window.Auth.getTheme() === 'dark';
    document.getElementById('topbarThemeIcon').innerHTML = dark
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'
      : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  }

  /* ---------- Settings Module ---------- */
  function renderSettings(container) {
    const s = DB.state.settings;
    const isDark = window.Auth.getTheme() === 'dark';
    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Settings</h1>
          <p class="page-subtitle">Manage your profile, appearance, notifications, and SLA configuration.</p>
        </div>
      </div>

      <div class="grid-1-1">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Appearance &amp; Preferences</div>
              <div class="card-subtitle">Customize how SupportPro looks and notifies you.</div>
            </div>
          </div>
          <div class="card-body">
            <div class="setting-row">
              <div>
                <div class="setting-title">Dark Mode</div>
                <div class="setting-desc">Switch between crisp light mode and slate dark mode across all modules.</div>
              </div>
              <label class="switch">
                <input type="checkbox" id="settingsDarkMode" ${isDark ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>
            <div class="setting-row">
              <div>
                <div class="setting-title">Simulated Email Notifications</div>
                <div class="setting-desc">Log in-app email alerts when tickets are created, assigned, or resolved.</div>
              </div>
              <label class="switch">
                <input type="checkbox" id="settingsEmailAlerts" ${s.emailAlerts ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>
            <div class="setting-row">
              <div>
                <div class="setting-title">SLA Violation Warnings</div>
                <div class="setting-desc">Highlight approaching and overdue SLA deadlines on dashboard and queues.</div>
              </div>
              <label class="switch">
                <input type="checkbox" id="settingsSlaWarn" ${s.slaWarnings ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Account Profile</div>
              <div class="card-subtitle">Currently signed in as <strong>${DB.escapeHtml(session.role)}</strong>.</div>
            </div>
          </div>
          <div class="card-body">
            <div class="flex items-center gap-4" style="margin-bottom: 18px;">
              ${avatarHtml(session.name, session.color, 'avatar-lg')}
              <div>
                <div class="font-bold text-lg">${DB.escapeHtml(session.name)}</div>
                <div class="text-sm text-muted">${DB.escapeHtml(session.email)}</div>
                <span class="badge badge-red" style="margin-top:6px;">${DB.escapeHtml(session.role)}</span>
              </div>
            </div>
            <div class="flex gap-2 flex-wrap">
              <button class="btn btn-secondary" id="switchRoleLogoutBtn">Switch Demo Account</button>
            </div>
          </div>
        </div>
      </div>

      ${session.role === 'Admin' ? `
      <div class="card" style="margin-bottom:20px;">
        <div class="card-header">
          <div>
            <div class="card-title">SLA Target Thresholds (Hours)</div>
            <div class="card-subtitle">Automatic deadlines assigned to newly created tickets by priority.</div>
          </div>
        </div>
        <div class="card-body">
          <form id="slaSettingsForm">
            <div class="form-row-3">
              ${DB.PRIORITIES.map(p => `
                <div class="form-group">
                  <label class="form-label">${p}</label>
                  <input type="number" min="1" max="720" class="form-control" name="${p}" value="${s.slaTargets[p] || 24}" />
                </div>
              `).join('')}
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Save SLA Targets</button>
          </form>
        </div>
      </div>
      ` : ''}

      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Demo Data Management</div>
            <div class="card-subtitle">All records are stored locally in your browser via <code>localStorage</code>.</div>
          </div>
        </div>
        <div class="card-body flex items-center justify-between flex-wrap gap-3">
          <p class="text-sm text-muted">Restore the default tickets, customers, agents, chat threads, articles, and feedback entries.</p>
          <button class="btn btn-danger btn-sm" id="resetDemoDataBtn">Reset Demo Data</button>
        </div>
      </div>
    `;

    container.querySelector('#settingsDarkMode').addEventListener('change', (e) => {
      window.Auth.applyTheme(e.target.checked ? 'dark' : 'light');
      syncThemeIcon();
      toast('Theme Updated', `Switched to ${e.target.checked ? 'Dark' : 'Light'} Mode.`, 'info');
    });
    container.querySelector('#settingsEmailAlerts').addEventListener('change', (e) => {
      DB.state.settings.emailAlerts = e.target.checked;
      DB.save();
      toast('Preferences Saved', 'Email alert simulation updated.');
    });
    container.querySelector('#settingsSlaWarn').addEventListener('change', (e) => {
      DB.state.settings.slaWarnings = e.target.checked;
      DB.save();
      toast('Preferences Saved', 'SLA warning setting updated.');
    });
    container.querySelector('#switchRoleLogoutBtn').addEventListener('click', () => window.Auth.logout());
    const slaForm = container.querySelector('#slaSettingsForm');
    if (slaForm) {
      slaForm.addEventListener('submit', (e) => {
        e.preventDefault();
        DB.PRIORITIES.forEach(p => {
          const val = parseInt(slaForm.elements[p].value, 10);
          if (val > 0) DB.state.settings.slaTargets[p] = val;
        });
        DB.save();
        toast('SLA Targets Saved', 'New tickets will use your updated response deadlines.');
      });
    }
    container.querySelector('#resetDemoDataBtn').addEventListener('click', () => {
      confirmDialog({
        title: 'Reset All Demo Data?',
        message: 'This will restore all tickets, customers, agents, chats, knowledge base articles, and feedback to the original demo dataset.',
        confirmText: 'Reset Data',
        danger: true,
        onConfirm: () => {
          DB.resetDemoData();
          updateBadges();
          toast('Demo Data Restored', 'All modules have been reset to sample data.', 'info');
          renderSettings(container);
        }
      });
    });
  }

  /* ---------- Router ---------- */
  const ROUTES = {
    dashboard: (el) => window.DashboardModule.render(el),
    tickets: (el) => window.TicketsModule.render(el),
    chat: (el) => window.ChatModule.render(el),
    knowledge: (el) => window.KnowledgeModule.render(el),
    customers: (el) => window.CustomersModule.render(el),
    agents: (el) => window.AgentsModule.render(el),
    analytics: (el) => window.AnalyticsModule.render(el),
    feedback: (el) => window.FeedbackModule.render(el),
    reports: (el) => window.ReportsModule.render(el),
    settings: (el) => renderSettings(el)
  };

  function navigate(page) {
    if (!ROUTES[page]) page = 'dashboard';
    if (!window.Auth.canAccess(page, session.role)) {
      toast('Access Restricted', `Your ${session.role} role does not have access to ${page}.`, 'warning');
      page = 'dashboard';
    }
    currentPage = page;
    window.location.hash = page;
    destroyCharts();

    document.querySelectorAll('.nav-item[data-page]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === page);
    });

    // Close mobile sidebar
    sidebar.classList.remove('mobile-open');
    sidebarOverlay.classList.remove('open');

    mainContent.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.className = 'page-enter';
    mainContent.appendChild(wrapper);

    try {
      ROUTES[page](wrapper);
    } catch (err) {
      console.error('Error rendering module:', page, err);
      wrapper.innerHTML = `<div class="card"><div class="card-body empty-state"><h3>Something went wrong</h3><p>Unable to load the ${DB.escapeHtml(page)} module.</p></div></div>`;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    updateBadges();
  }

  /* ---------- Event Wiring ---------- */
  function bindShellEvents() {
    document.querySelectorAll('.nav-item[data-page]').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.page));
    });

    document.getElementById('brandLink').addEventListener('click', (e) => {
      e.preventDefault();
      navigate('dashboard');
    });

    const toggleSidebar = () => {
      if (window.innerWidth <= 900) {
        sidebar.classList.toggle('mobile-open');
        sidebarOverlay.classList.toggle('open');
      } else {
        sidebar.classList.toggle('collapsed');
        mainArea.classList.toggle('expanded');
      }
    };
    document.getElementById('sidebarToggleBtn').addEventListener('click', toggleSidebar);
    document.getElementById('closeSidebarMobile').addEventListener('click', () => {
      sidebar.classList.remove('mobile-open');
      sidebarOverlay.classList.remove('open');
    });
    sidebarOverlay.addEventListener('click', () => {
      sidebar.classList.remove('mobile-open');
      sidebarOverlay.classList.remove('open');
    });

    document.getElementById('topbarThemeBtn').addEventListener('click', () => {
      const next = window.Auth.toggleTheme();
      syncThemeIcon();
      toast('Theme Changed', `${next === 'dark' ? 'Dark' : 'Light'} mode enabled.`, 'info');
      if (currentPage === 'dashboard' || currentPage === 'analytics') {
        navigate(currentPage);
      }
    });

    document.getElementById('topbarNewTicketBtn').addEventListener('click', () => {
      if (window.TicketsModule) window.TicketsModule.openCreateModal();
    });

    const notifDrop = document.getElementById('notifDropdown');
    const profDrop = document.getElementById('profileDropdown');
    document.getElementById('notifToggleBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      profDrop.classList.add('hidden');
      notifDrop.classList.toggle('hidden');
      if (!notifDrop.classList.contains('hidden')) renderNotifications();
    });
    document.getElementById('markAllReadBtn').addEventListener('click', () => {
      DB.state.notifications.forEach(n => (n.read = true));
      DB.save();
      renderNotifications();
      toast('Notifications Cleared', 'All notifications marked as read.', 'info');
    });

    document.getElementById('profileToggleBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      notifDrop.classList.add('hidden');
      profDrop.classList.toggle('hidden');
    });
    document.getElementById('profileSettingsBtn').addEventListener('click', () => {
      profDrop.classList.add('hidden');
      navigate('settings');
    });
    document.getElementById('profileLogoutBtn').addEventListener('click', () => window.Auth.logout());
    document.getElementById('sidebarLogoutBtn').addEventListener('click', () => window.Auth.logout());

    document.addEventListener('click', () => {
      notifDrop.classList.add('hidden');
      profDrop.classList.add('hidden');
      document.getElementById('globalSearchResults').classList.add('hidden');
    });
    notifDrop.addEventListener('click', e => e.stopPropagation());
    profDrop.addEventListener('click', e => e.stopPropagation());

    // Global Search
    const searchInput = document.getElementById('globalSearchInput');
    const searchRes = document.getElementById('globalSearchResults');
    searchInput.addEventListener('click', e => e.stopPropagation());
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        searchRes.classList.add('hidden');
        return;
      }
      const tickets = window.Auth.getVisibleTickets(session)
        .filter(t => t.id.toLowerCase().includes(q) || t.title.toLowerCase().includes(q) || t.customerName.toLowerCase().includes(q))
        .slice(0, 4);
      const articles = DB.state.articles
        .filter(a => a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q))
        .slice(0, 3);
      const customers = window.Auth.canAccess('customers', session.role)
        ? DB.state.customers.filter(c => c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q)).slice(0, 3)
        : [];

      let html = '';
      if (tickets.length) {
        html += `<div class="search-result-group">Tickets</div>` +
          tickets.map(t => `<button class="search-result-item" data-go="ticket" data-id="${t.id}"><span class="truncate"><strong>${t.id}</strong> — ${DB.escapeHtml(t.title)}</span>${statusBadge(t.status)}</button>`).join('');
      }
      if (articles.length) {
        html += `<div class="search-result-group">Knowledge Base</div>` +
          articles.map(a => `<button class="search-result-item" data-go="article" data-id="${a.id}"><span class="truncate">${DB.escapeHtml(a.title)}</span><span class="badge badge-gray">${DB.escapeHtml(a.category)}</span></button>`).join('');
      }
      if (customers.length) {
        html += `<div class="search-result-group">Customers</div>` +
          customers.map(c => `<button class="search-result-item" data-go="customer" data-id="${c.id}"><span class="truncate">${DB.escapeHtml(c.name)}</span><span class="text-xs text-muted">${DB.escapeHtml(c.company)}</span></button>`).join('');
      }
      if (!html) {
        html = `<div style="padding:18px; text-align:center;" class="text-sm text-muted">No results for "${DB.escapeHtml(q)}"</div>`;
      }
      searchRes.innerHTML = html;
      searchRes.classList.remove('hidden');

      searchRes.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', () => {
          const go = item.dataset.go;
          const id = item.dataset.id;
          searchRes.classList.add('hidden');
          searchInput.value = '';
          if (go === 'ticket') {
            navigate('tickets');
            setTimeout(() => window.TicketsModule.openDetail(id), 50);
          } else if (go === 'article') {
            navigate('knowledge');
            setTimeout(() => window.KnowledgeModule.openArticle(id), 50);
          } else if (go === 'customer') {
            navigate('customers');
            setTimeout(() => window.CustomersModule.openProfile(id), 50);
          }
        });
      });
    });

    // Keyboard shortcut '/' to focus search, 'Escape' to close modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        searchInput.focus();
      }
    });
  }

  /* ---------- Expose App API ---------- */
  window.App = {
    get user() { return session; },
    get currentPage() { return currentPage; },
    navigate,
    refresh() { navigate(currentPage); },
    updateBadges,
    toast,
    openModal,
    closeModal,
    confirmDialog,
    registerChart,
    priorityBadge,
    statusBadge,
    slaChip,
    avatarHtml,
    renderStars
  };

  /* ---------- Boot ---------- */
  syncUserUI();
  syncThemeIcon();
  bindShellEvents();
  updateBadges();

  const initialHash = window.location.hash.replace('#', '');
  navigate(initialHash && ROUTES[initialHash] ? initialHash : 'dashboard');
})();
