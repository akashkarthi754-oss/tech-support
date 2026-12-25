/* ============================================================
   SupportPro — Feedback & Customer Satisfaction Surveys Module
   ============================================================ */

(function () {
  let selectedRating = 5;

  function render(container) {
    const fb = DB.state.feedback;
    const total = fb.length;
    const avg = total ? fb.reduce((s, x) => s + Number(x.rating), 0) / total : 0;
    const positive = fb.filter(x => x.rating >= 4).length;
    const negative = fb.filter(x => x.rating <= 2).length;
    const user = App.user;

    const ticketOptions = window.Auth.getVisibleTickets(user);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Feedback &amp; Surveys</h1>
          <p class="page-subtitle">Track customer satisfaction (CSAT) scores and collect post-resolution surveys.</p>
        </div>
      </div>

      <div class="kpi-grid-4">
        <div class="kpi-card">
          <div class="kpi-top">
            <div><div class="kpi-label">Average CSAT</div><div class="kpi-value">${avg.toFixed(1)}<span class="text-sm text-muted">/5</span></div></div>
            <div class="kpi-icon amber"><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></div>
          </div>
          <div class="kpi-foot">${App.renderStars(avg)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <div><div class="kpi-label">Total Responses</div><div class="kpi-value">${total}</div></div>
            <div class="kpi-icon blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <div><div class="kpi-label">Positive (4–5 ★)</div><div class="kpi-value text-success">${positive}</div></div>
            <div class="kpi-icon green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg></div>
          </div>
          <div class="kpi-foot"><span>${total ? Math.round((positive / total) * 100) : 0}% of total feedback</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <div><div class="kpi-label">Negative (1–2 ★)</div><div class="kpi-value text-danger">${negative}</div></div>
            <div class="kpi-icon red"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg></div>
          </div>
          <div class="kpi-foot"><span>Needs follow-up review</span></div>
        </div>
      </div>

      <div class="grid-2-1">
        <!-- Feedback History -->
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Recent Customer Feedback</div>
              <div class="card-subtitle">Verified ratings linked to support tickets</div>
            </div>
          </div>
          <div class="card-body">
            <div class="activity-list">
              ${fb.map(item => `
                <div class="activity-item" style="align-items:flex-start;">
                  ${App.avatarHtml(item.customerName, DB.randomColor(item.customerName), 'avatar-sm')}
                  <div style="flex:1;">
                    <div class="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <strong class="text-sm">${DB.escapeHtml(item.customerName)}</strong>
                        <span class="badge badge-gray" style="margin-left:6px;">${DB.escapeHtml(item.ticketId)}</span>
                      </div>
                      <span class="text-xs text-muted">${DB.formatDate(item.createdAt)}</span>
                    </div>
                    <div style="margin:4px 0;">${App.renderStars(item.rating)}</div>
                    <p class="text-sm text-muted" style="line-height:1.5;">${DB.escapeHtml(item.comment)}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Submit Survey Form -->
        <div class="card" style="height:fit-content;">
          <div class="card-header">
            <div>
              <div class="card-title">Submit Satisfaction Survey</div>
              <div class="card-subtitle">Rate your recent SupportPro experience</div>
            </div>
          </div>
          <div class="card-body">
            <form id="feedbackForm">
              <div class="form-group">
                <label class="form-label">Your Name <span class="req">*</span></label>
                <input type="text" name="customerName" class="form-control" value="${DB.escapeHtml(user.name)}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Related Ticket</label>
                <select name="ticketId" class="form-control">
                  <option value="General">General Feedback</option>
                  ${ticketOptions.map(t => `<option value="${t.id}">${t.id} — ${DB.escapeHtml(t.title.slice(0, 36))}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Star Rating <span class="req">*</span></label>
                <div class="star-picker" id="starPicker">
                  ${[1, 2, 3, 4, 5].map(n => `
                    <button type="button" data-star="${n}" class="${n <= selectedRating ? 'active' : ''}" aria-label="${n} star">
                      <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    </button>
                  `).join('')}
                </div>
                <span class="text-xs text-muted" id="ratingLabel">${selectedRating} out of 5 stars</span>
              </div>
              <div class="form-group">
                <label class="form-label">Comments <span class="req">*</span></label>
                <textarea name="comment" class="form-control" rows="4" placeholder="Tell us what went well or what we can improve..." required></textarea>
              </div>
              <button type="submit" class="btn btn-primary w-full">Submit Feedback</button>
            </form>
          </div>
        </div>
      </div>
    `;

    const picker = container.querySelector('#starPicker');
    const rLabel = container.querySelector('#ratingLabel');
    picker.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedRating = Number(btn.dataset.star);
        picker.querySelectorAll('button').forEach(b => {
          b.classList.toggle('active', Number(b.dataset.star) <= selectedRating);
        });
        rLabel.textContent = `${selectedRating} out of 5 stars`;
      });
    });

    container.querySelector('#feedbackForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      if (!f.customerName.value.trim() || !f.comment.value.trim()) {
        App.toast('Missing Fields', 'Please enter your name and comments.', 'error');
        return;
      }
      DB.createFeedback({
        customerName: f.customerName.value,
        ticketId: f.ticketId.value,
        rating: selectedRating,
        comment: f.comment.value
      });
      App.toast('Thank You!', 'Your satisfaction survey has been recorded.', 'success');
      selectedRating = 5;
      render(container);
    });
  }

  window.FeedbackModule = { render };
})();
