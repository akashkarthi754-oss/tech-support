/* ============================================================
   SupportPro — Knowledge Base Module (Articles CRUD, FAQs, Voting)
   ============================================================ */

(function () {
  let search = '';
  let category = 'All';

  function render(container) {
    const user = App.user;
    const isStaff = user.role === 'Admin' || user.role === 'Agent';
    let list = [...DB.state.articles];

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    }
    if (category !== 'All') list = list.filter(a => a.category === category);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Knowledge Base</h1>
          <p class="page-subtitle">Troubleshooting guides, self-service manuals, and frequently asked questions.</p>
        </div>
        ${isStaff ? `
          <div class="page-actions">
            <button class="btn btn-primary" id="newArticleBtn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              New Article
            </button>
          </div>
        ` : ''}
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="toolbar" style="border-bottom:none;">
          <div class="toolbar-group" style="flex:1;">
            <input type="text" id="kbSearch" class="form-control search-field" style="flex:1; max-width:420px;" placeholder="Search guides, errors, or keywords..." value="${DB.escapeHtml(search)}" />
            <select id="kbCategory" class="form-control">
              <option value="All">All Categories</option>
              ${DB.CATEGORIES.map(c => `<option value="${c}" ${category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <span class="text-xs text-muted font-semibold">${list.length} article(s)</span>
        </div>
      </div>

      ${list.length ? `
        <div class="kb-grid">
          ${list.map(a => `
            <article class="kb-card">
              <div class="flex items-center justify-between gap-2">
                <span class="badge badge-red">${DB.escapeHtml(a.category)}</span>
                <span class="text-xs text-muted">${a.id}</span>
              </div>
              <h3>${DB.escapeHtml(a.title)}</h3>
              <p>${DB.escapeHtml(a.summary)}</p>
              <div class="flex items-center justify-between text-xs text-muted" style="padding-top:10px; border-top:1px solid var(--border);">
                <span>${a.views.toLocaleString()} views &bull; &#128077; ${a.helpful}</span>
                <div class="flex items-center gap-1">
                  <button class="btn btn-soft btn-sm" data-kb-view="${a.id}">Read</button>
                  ${isStaff ? `
                    <button class="btn-icon" title="Edit" data-kb-edit="${a.id}" style="width:30px;height:30px;">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                    </button>
                    <button class="btn-icon danger" title="Delete" data-kb-del="${a.id}" style="width:30px;height:30px;">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
                    </button>
                  ` : ''}
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      ` : `
        <div class="card" style="margin-bottom:24px;">
          <div class="empty-state">
            <h3>No articles matched</h3>
            <p>Try a different keyword or clear the category filter.</p>
          </div>
        </div>
      `}

      <!-- FAQ Section -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Frequently Asked Questions</div>
            <div class="card-subtitle">Quick answers about SupportPro workflows and SLAs.</div>
          </div>
        </div>
        <div class="card-body">
          ${DB.state.faqs.map((f, idx) => `
            <div class="faq-item ${idx === 0 ? 'open' : ''}">
              <button class="faq-q" type="button">
                <span>${DB.escapeHtml(f.q)}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <div class="faq-a">${DB.escapeHtml(f.a)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const newBtn = container.querySelector('#newArticleBtn');
    if (newBtn) newBtn.addEventListener('click', () => openArticleForm());

    const searchEl = container.querySelector('#kbSearch');
    searchEl.addEventListener('input', () => {
      search = searchEl.value;
      const pos = searchEl.selectionStart;
      render(container);
      const next = container.querySelector('#kbSearch');
      next.focus();
      next.setSelectionRange(pos, pos);
    });
    container.querySelector('#kbCategory').addEventListener('change', (e) => { category = e.target.value; render(container); });

    container.querySelectorAll('[data-kb-view]').forEach(btn => btn.addEventListener('click', () => openArticle(btn.dataset.kbView)));
    container.querySelectorAll('[data-kb-edit]').forEach(btn => btn.addEventListener('click', () => openArticleForm(btn.dataset.kbEdit)));
    container.querySelectorAll('[data-kb-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.kbDel;
        App.confirmDialog({
          title: 'Delete Article?',
          message: `Remove article ${id} from the Knowledge Base?`,
          confirmText: 'Delete',
          onConfirm: () => {
            DB.deleteArticle(id);
            App.toast('Article Deleted', `${id} removed.`, 'info');
            render(container);
          }
        });
      });
    });

    container.querySelectorAll('.faq-q').forEach(btn => {
      btn.addEventListener('click', () => btn.parentElement.classList.toggle('open'));
    });
  }

  function openArticle(id) {
    const a = DB.state.articles.find(x => x.id === id);
    if (!a) return;
    a.views++;
    DB.save();

    App.openModal({
      title: a.title,
      size: 'modal-lg',
      body: `
        <div class="flex items-center gap-2 flex-wrap" style="margin-bottom:14px;">
          <span class="badge badge-red">${DB.escapeHtml(a.category)}</span>
          <span class="text-xs text-muted">${a.id} &bull; By ${DB.escapeHtml(a.author)} &bull; Updated ${DB.formatDate(a.updatedAt)} &bull; ${a.views} views</span>
        </div>
        <p class="font-medium text-sm" style="margin-bottom:14px; color:var(--text-secondary);">${DB.escapeHtml(a.summary)}</p>
        <div class="kb-article-body" style="padding:18px; background:var(--surface-alt); border-radius:12px;">${DB.escapeHtml(a.content)}</div>
        <div class="flex items-center justify-between flex-wrap gap-3" style="margin-top:20px; padding-top:16px; border-top:1px solid var(--border);">
          <span class="text-sm font-semibold">Was this article helpful?</span>
          <div class="flex gap-2">
            <button class="btn btn-secondary btn-sm" id="kbHelpfulBtn">&#128077; Yes (${a.helpful})</button>
            <button class="btn btn-secondary btn-sm" id="kbNotHelpfulBtn">&#128078; No (${a.notHelpful})</button>
          </div>
        </div>
      `,
      footer: `<button class="btn btn-primary" data-close-modal>Close</button>`,
      onMount(wrap) {
        wrap.querySelector('#kbHelpfulBtn').addEventListener('click', () => {
          a.helpful++;
          DB.save();
          App.toast('Thanks for your feedback!', 'Glad this guide helped.', 'success');
          openArticle(id);
          if (App.currentPage === 'knowledge') App.refresh();
        });
        wrap.querySelector('#kbNotHelpfulBtn').addEventListener('click', () => {
          a.notHelpful++;
          DB.save();
          App.toast('Feedback Recorded', 'We will improve this article.', 'info');
          openArticle(id);
          if (App.currentPage === 'knowledge') App.refresh();
        });
      }
    });
  }

  function openArticleForm(id = null) {
    const existing = id ? DB.state.articles.find(x => x.id === id) : null;
    App.openModal({
      title: existing ? `Edit Article — ${existing.id}` : 'Create Knowledge Base Article',
      size: 'modal-lg',
      body: `
        <form id="kbForm">
          <div class="form-group">
            <label class="form-label">Article Title <span class="req">*</span></label>
            <input type="text" name="title" class="form-control" value="${existing ? DB.escapeHtml(existing.title) : ''}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Category <span class="req">*</span></label>
            <select name="category" class="form-control">
              ${DB.CATEGORIES.map(c => `<option value="${c}" ${existing && existing.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Short Summary <span class="req">*</span></label>
            <input type="text" name="summary" class="form-control" value="${existing ? DB.escapeHtml(existing.summary) : ''}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Article Content <span class="req">*</span></label>
            <textarea name="content" class="form-control" rows="7" required>${existing ? DB.escapeHtml(existing.content) : ''}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button class="btn btn-secondary" data-close-modal>Cancel</button>
        <button class="btn btn-primary" id="saveKbBtn">${existing ? 'Save Changes' : 'Publish Article'}</button>
      `,
      onMount(wrap) {
        const f = wrap.querySelector('#kbForm');
        wrap.querySelector('#saveKbBtn').addEventListener('click', () => {
          if (!f.title.value.trim() || !f.summary.value.trim() || !f.content.value.trim()) {
            App.toast('Missing Fields', 'Please complete title, summary, and content.', 'error');
            return;
          }
          if (existing) {
            DB.updateArticle(existing.id, {
              title: f.title.value,
              category: f.category.value,
              summary: f.summary.value,
              content: f.content.value
            });
            App.toast('Article Updated', `${existing.id} saved.`);
          } else {
            DB.createArticle({
              title: f.title.value,
              category: f.category.value,
              summary: f.summary.value,
              content: f.content.value
            }, App.user.name);
            App.toast('Article Published', 'New guide added to Knowledge Base.');
          }
          App.closeModal();
          App.refresh();
        });
      }
    });
  }

  window.KnowledgeModule = { render, openArticle };
})();
