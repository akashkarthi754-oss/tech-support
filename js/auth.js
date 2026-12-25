/* ============================================================
   SupportPro — Simulated Authentication & Role-Based Access
   NOTE: Demonstration frontend-only auth (not for production)
   ============================================================ */

(function () {
  const SESSION_KEY = 'supportpro_session_v1';
  const THEME_KEY = 'supportpro_theme_v1';

  const ROLE_PERMISSIONS = {
    Admin: [
      'dashboard', 'tickets', 'chat', 'knowledge',
      'customers', 'agents', 'analytics', 'feedback', 'reports', 'settings'
    ],
    Agent: [
      'dashboard', 'tickets', 'chat', 'knowledge',
      'customers', 'analytics', 'feedback', 'reports', 'settings'
    ],
    Customer: [
      'dashboard', 'tickets', 'chat', 'knowledge', 'feedback', 'settings'
    ]
  };

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function setSession(user) {
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title || user.role,
      agentId: user.agentId || null,
      company: user.company || '',
      color: user.color || '#DC2626'
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return safeUser;
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function login(email, password) {
    const e = String(email || '').trim().toLowerCase();
    const p = String(password || '');
    const user = window.DB.state.users.find(
      u => u.email.toLowerCase() === e && u.password === p
    );
    if (!user) {
      return { ok: false, error: 'Invalid email or password. Try one of the demo accounts below.' };
    }
    const session = setSession(user);
    return { ok: true, user: session };
  }

  function register({ name, email, password, role, company }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!name || name.trim().length < 2) {
      return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    const exists = window.DB.state.users.some(u => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const userRole = ['Admin', 'Agent', 'Customer'].includes(role) ? role : 'Customer';
    const color = window.DB.randomColor(name);
    let agentId = null;

    if (userRole === 'Agent') {
      const agt = window.DB.createAgent({
        name,
        email: cleanEmail,
        role: 'Support Agent',
        department: 'General Support',
        status: 'Online'
      });
      agentId = agt.id;
    } else if (userRole === 'Customer') {
      const cExists = window.DB.state.customers.some(c => c.email.toLowerCase() === cleanEmail);
      if (!cExists) {
        window.DB.createCustomer({
          name,
          email: cleanEmail,
          phone: '—',
          company: company || 'Independent',
          status: 'Active'
        });
      }
    }

    const newUser = {
      id: window.DB.nextId('user', 'USR'),
      name: name.trim(),
      email: cleanEmail,
      password,
      role: userRole,
      agentId,
      company: company || '',
      title: userRole === 'Admin' ? 'System Administrator' : userRole === 'Agent' ? 'Support Agent' : 'Customer',
      color,
      createdAt: new Date().toISOString()
    };

    window.DB.state.users.push(newUser);
    window.DB.save();

    const session = setSession(newUser);
    return { ok: true, user: session };
  }

  function logout() {
    clearSession();
    window.location.href = 'login.html';
  }

  function canAccess(page, role) {
    const allowed = ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.Customer;
    return allowed.includes(page);
  }

  function getVisibleTickets(user = getSession()) {
    const all = window.DB.state.tickets;
    if (!user) return [];
    if (user.role === 'Customer') {
      return all.filter(t => t.customerEmail.toLowerCase() === user.email.toLowerCase());
    }
    return all;
  }

  function getTheme() {
    return localStorage.getItem(THEME_KEY) || 'light';
  }

  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem(THEME_KEY, t);
    return t;
  }

  function toggleTheme() {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    return next;
  }

  // Apply persisted theme immediately on load
  applyTheme(getTheme());

  window.Auth = {
    getSession,
    setSession,
    clearSession,
    login,
    register,
    logout,
    canAccess,
    getVisibleTickets,
    getTheme,
    applyTheme,
    toggleTheme,
    ROLE_PERMISSIONS
  };
})();
