/* ============================================================
   SupportPro — Live Chat Support Module (Simulated Real-Time)
   ============================================================ */

(function () {
  let activeChatId = null;
  let searchTerm = '';
  let isTyping = false;

  const AUTO_REPLIES = [
    'Got it, thank you for the update! Let me check on that right away.',
    'That makes sense — I’ll share this detail with our team lead.',
    'I’ve verified the setting on my end and attached a quick note.',
    'Thanks for your fast response! Could you let me know the ETA once resolved?',
    'Appreciate the help! Everything looks much clearer now.'
  ];

  function nowTime() {
    return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  function render(container) {
    const chats = DB.state.chats;
    if (!activeChatId && chats.length) activeChatId = chats[0].id;

    const filtered = searchTerm
      ? chats.filter(c =>
          c.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.company.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : chats;

    const active = chats.find(c => c.id === activeChatId) || filtered[0] || null;
    if (active && active.unread > 0) {
      active.unread = 0;
      DB.save();
    }

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Live Chat Support</h1>
          <p class="page-subtitle">Real-time simulated messaging with customers and instant typing indicators.</p>
        </div>
        <div class="page-actions">
          <span class="badge badge-green"><span class="badge-dot"></span>${chats.filter(c => c.online).length} Online Now</span>
        </div>
      </div>

      <div class="chat-shell">
        <div class="chat-sidebar">
          <div class="chat-sidebar-head">
            <input type="text" id="chatSearchInput" class="form-control" placeholder="Search conversations..." value="${DB.escapeHtml(searchTerm)}" />
          </div>
          <div class="chat-list">
            ${filtered.length ? filtered.map(c => {
              const last = c.messages[c.messages.length - 1];
              return `
                <button class="chat-thread-item ${active && active.id === c.id ? 'active' : ''}" data-chat-id="${c.id}">
                  ${App.avatarHtml(c.customerName, c.color, '', c.online ? 'online' : 'offline')}
                  <div class="chat-thread-meta">
                    <div class="chat-thread-top">
                      <span class="chat-thread-name truncate">${DB.escapeHtml(c.customerName)}</span>
                      <span class="chat-thread-time">${DB.escapeHtml(c.lastActive)}</span>
                    </div>
                    <div class="flex items-center justify-between gap-2">
                      <span class="chat-thread-preview">${last ? DB.escapeHtml(last.text) : 'No messages yet'}</span>
                      ${c.unread > 0 ? `<span class="nav-badge" style="min-width:18px;height:18px;font-size:0.65rem;">${c.unread}</span>` : ''}
                    </div>
                  </div>
                </button>
              `;
            }).join('') : `<div class="empty-state" style="padding:24px;"><p>No matching chats.</p></div>`}
          </div>
        </div>

        <div class="chat-main">
          ${active ? `
            <div class="chat-main-head">
              <div class="flex items-center gap-3">
                ${App.avatarHtml(active.customerName, active.color, '', active.online ? 'online' : 'offline')}
                <div>
                  <div class="font-bold text-sm">${DB.escapeHtml(active.customerName)}</div>
                  <div class="text-xs text-muted">
                    ${DB.escapeHtml(active.company)} &bull;
                    <span class="${active.online ? 'text-success font-semibold' : ''}">${active.online ? 'Online' : 'Offline'}</span>
                  </div>
                </div>
              </div>
              <button class="btn btn-secondary btn-sm" id="chatCreateTicketBtn">Create Ticket</button>
            </div>

            <div class="chat-messages" id="chatMessages">
              ${active.messages.map(m => `
                <div class="chat-msg ${m.sender === 'agent' ? 'outgoing' : 'incoming'}">
                  <div class="chat-bubble">${DB.escapeHtml(m.text)}</div>
                  <span class="chat-msg-time">${DB.escapeHtml(m.time)}</span>
                </div>
              `).join('')}
              ${isTyping ? `
                <div class="chat-msg incoming">
                  <div class="typing-indicator"><span></span><span></span><span></span></div>
                  <span class="chat-msg-time">${DB.escapeHtml(active.customerName.split(' ')[0])} is typing...</span>
                </div>
              ` : ''}
            </div>

            <form class="chat-composer" id="chatComposerForm">
              <input type="text" id="chatMsgInput" class="form-control" placeholder="Type your message and press Enter..." autocomplete="off" />
              <button type="submit" class="btn btn-primary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                Send
              </button>
            </form>
          ` : `<div class="empty-state"><h3>Select a conversation</h3><p>Pick a contact from the left to start chatting.</p></div>`}
        </div>
      </div>
    `;

    const msgBox = container.querySelector('#chatMessages');
    if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;

    const searchInput = container.querySelector('#chatSearchInput');
    searchInput.addEventListener('input', () => {
      searchTerm = searchInput.value;
      const pos = searchInput.selectionStart;
      render(container);
      const next = container.querySelector('#chatSearchInput');
      next.focus();
      next.setSelectionRange(pos, pos);
    });

    container.querySelectorAll('[data-chat-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeChatId = btn.dataset.chatId;
        isTyping = false;
        render(container);
      });
    });

    const newTktBtn = container.querySelector('#chatCreateTicketBtn');
    if (newTktBtn) {
      newTktBtn.addEventListener('click', () => window.TicketsModule.openCreateModal());
    }

    const form = container.querySelector('#chatComposerForm');
    if (form && active) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = container.querySelector('#chatMsgInput');
        const text = input.value.trim();
        if (!text) return;

        active.messages.push({
          id: `M-${Date.now()}`,
          sender: App.user.role === 'Customer' ? 'customer' : 'agent',
          text,
          time: nowTime()
        });
        active.lastActive = 'Just now';
        DB.save();

        // Simulate typing & auto reply
        isTyping = true;
        render(container);
        setTimeout(() => {
          isTyping = false;
          const replyText = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
          active.messages.push({
            id: `M-${Date.now() + 1}`,
            sender: App.user.role === 'Customer' ? 'agent' : 'customer',
            text: replyText,
            time: nowTime()
          });
          active.lastActive = 'Just now';
          DB.save();
          if (App.currentPage === 'chat') render(container);
        }, 1400);
      });
    }
  }

  window.ChatModule = { render };
})();
