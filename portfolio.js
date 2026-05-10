/* =====================================================
   PORTFOLIO.JS  —  Renders all data onto index.html
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Profile / Hero ──────────────────────────────── */
  const p = DB.getProfile();

  setText('heroName',    p.name);
  setText('heroRole',    p.role);
  setText('heroStatus',  p.status);
  setText('heroDesc',    p.bio);
  setText('statYears',   p.years + '+');
  setText('statProjects',p.projects + '+');
  setText('statClients', p.clients + '+');
  setText('heroSkill1',  p.skill1);
  setText('heroSkill2',  p.skill2);
  setText('heroSkill3',  p.skill3);
  setText('navName',     p.name.split(' ')[0]);
  setText('footerText',  p.footerText);

  // Avatar
  if (p.avatar) {
    const img = document.getElementById('av-img');
    if (img) { img.src = p.avatar; img.classList.add('loaded'); hide('av-ph'); }
  }

  // About section
  setText('aboutBio', p.bio);
  setText('aboutExpNum', p.years);
  if (p.aboutImg) {
    const ai = document.getElementById('aboutImg');
    if (ai) { ai.src = p.aboutImg; ai.classList.add('loaded'); hide('about-ph'); }
  }
  setHref('aboutGithub',   p.github);
  setHref('aboutLinkedin', p.linkedin);

  // Contact info
  setText('contactIntro', p.contactMsg);
  setHTML('contactEmail',   `<span class="c-icon">✉</span><span>${p.email}</span>`);
  setHTML('contactPhone',   `<span class="c-icon">☏</span><span>${p.phone}</span>`);
  setHTML('contactLocation',`<span class="c-icon">⌖</span><span>${p.location}</span>`);

  /* ── Skills ──────────────────────────────────────── */
  const skillsEl = document.getElementById('skillsGrid');
  if (skillsEl) {
    const skills = DB.getSkills();
    skillsEl.innerHTML = skills.length
      ? skills.map(s => `<span class="chip">${esc(s.name)}</span>`).join('')
      : '<span class="chip" style="opacity:.5">Ур чадвар нэмэгдээгүй</span>';
  }

  /* ── Experience ──────────────────────────────────── */
  const tlEl = document.getElementById('timeline');
  if (tlEl) {
    const exp = DB.getExperience();
    if (!exp.length) {
      tlEl.innerHTML = '<p style="color:var(--text3)">Туршлага нэмэгдээгүй байна.</p>';
    } else {
      tlEl.innerHTML = exp.map((e, i) => `
        <div class="tl-item" style="transition-delay:${i * 0.08}s">
          <div class="tl-top">
            <span class="tl-role">${esc(e.role)}</span>
            <span class="tl-period">${esc(e.period)}</span>
          </div>
          <div class="tl-company">${esc(e.company)}</div>
          <div class="tl-desc">${esc(e.desc)}</div>
          <div class="tl-tags">
            ${e.tags.split(',').map(t => `<span class="tl-tag">${esc(t.trim())}</span>`).join('')}
          </div>
        </div>`).join('');
    }
    // Trigger observers
    document.querySelectorAll('.tl-item').forEach(el => {
      const obs = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting) en.target.classList.add('vis'); });
      }, { threshold: 0.12 });
      obs.observe(el);
    });
  }

  /* ── Projects ────────────────────────────────────── */
  const projGrid   = document.getElementById('projGrid');
  const filterRow  = document.getElementById('filterRow');
  let   activeFilter = 'all';

  const renderProjects = () => {
    const projs = DB.getProjects();
    const filtered = activeFilter === 'all' ? projs : projs.filter(p => p.category === activeFilter);

    if (!projGrid) return;
    if (!filtered.length) {
      projGrid.innerHTML = '<p style="color:var(--text3);grid-column:1/-1">Төсөл нэмэгдээгүй байна.</p>';
      return;
    }
    projGrid.innerHTML = filtered.map((pr, i) => `
      <div class="pcard" style="transition-delay:${i * 0.07}s" data-id="${pr.id}">
        <div class="pcard-img">
          ${pr.image
            ? `<img src="${esc(pr.image)}" alt="${esc(pr.title)}">`
            : `<div class="pcard-img-ph">${pr.emoji || '💻'}</div>`
          }
          <span class="pcard-badge">${esc(pr.category)}</span>
        </div>
        <div class="pcard-body">
          <div class="pcard-title">${esc(pr.title)}</div>
          <div class="pcard-desc">${esc(pr.desc)}</div>
          <div class="pcard-foot">
            <div class="pcard-tags">
              ${pr.tags.split(',').slice(0,3).map(t => `<span class="ptag">${esc(t.trim())}</span>`).join('')}
            </div>
            <div class="pcard-links">
              ${pr.github ? `<a href="${esc(pr.github)}" target="_blank" class="plink" title="GitHub">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
              </a>` : ''}
              ${pr.demo ? `<a href="${esc(pr.demo)}" target="_blank" class="plink" title="Demo">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              </a>` : ''}
            </div>
          </div>
        </div>
      </div>`).join('');

    document.querySelectorAll('.pcard').forEach(el => {
      const obs = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting) en.target.classList.add('vis'); });
      }, { threshold: 0.1 });
      obs.observe(el);
    });
  };

  // Build filter buttons
  if (filterRow) {
    const cats = ['all', ...new Set(DB.getProjects().map(p => p.category))];
    filterRow.innerHTML = cats.map(c =>
      `<button class="fbtn${c === 'all' ? ' on' : ''}" data-cat="${c}">${c === 'all' ? 'Бүгд' : c}</button>`
    ).join('');
    filterRow.addEventListener('click', e => {
      const btn = e.target.closest('.fbtn');
      if (!btn) return;
      activeFilter = btn.dataset.cat;
      filterRow.querySelectorAll('.fbtn').forEach(b => b.classList.toggle('on', b === btn));
      renderProjects();
    });
  }

  renderProjects();

  /* ── Contact form ────────────────────────────────── */
  const form   = document.getElementById('contactForm');
  const status = document.getElementById('fStatus');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name    = form.querySelector('#fName').value.trim();
      const email   = form.querySelector('#fEmail').value.trim();
      const subject = form.querySelector('#fSubject').value.trim();
      const message = form.querySelector('#fMsg').value.trim();

      if (!name || !email || !message) {
        showStatus('Нэр, и-мэйл болон мессежийг бөглөнө үү.', 'err');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showStatus('И-мэйл хаяг буруу байна.', 'err');
        return;
      }

      DB.addContact({ name, email, subject, message });
      form.reset();
      showStatus('Мессеж амжилттай илгээгдлээ! Удахгүй холбогдно.', 'ok');
    });

    function showStatus(msg, type) {
      if (!status) return;
      status.textContent = msg;
      status.className = 'f-status ' + type;
      setTimeout(() => status.className = 'f-status', 4000);
    }
  }

  /* ── Utils ───────────────────────────────────────── */
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val || '';
  }
  function setHTML(id, val) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = val || '';
  }
  function setHref(id, val) {
    const el = document.getElementById(id);
    if (el && val) el.href = val;
  }
  function hide(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }
  function esc(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

});
