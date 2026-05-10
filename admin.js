/* =====================================================
   ADMIN.JS  —  Admin Panel Logic
   All panel switching, CRUD forms, tables, image upload
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // Guard — redirect if not logged in
  if (typeof DB === 'undefined') return;
  if (!DB.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  /* ── Panel switching ─────────────────────── */
  const navBtns = document.querySelectorAll('.adm-nav-btn');
  const panels  = document.querySelectorAll('.adm-panel');
  const pageTitle = document.getElementById('pageTitle');

  const TITLES = {
    dash:       'Хяналтын самбар',
    profile:    'Профайл тохиргоо',
    skills:     'Ур чадварууд',
    experience: 'Туршлага',
    projects:   'Төслүүд',
    contacts:   'Ирсэн мессежүүд',
    settings:   'Тохиргоо',
  };

  function switchPanel(id) {
    panels.forEach(p => p.classList.toggle('on', p.id === 'p-' + id));
    navBtns.forEach(b => b.classList.toggle('on', b.dataset.panel === id));
    if (pageTitle) pageTitle.textContent = TITLES[id] || '';
    if (id === 'dash')       renderDash();
    if (id === 'skills')     renderSkills();
    if (id === 'experience') renderExpList();
    if (id === 'projects')   renderProjectList();
    if (id === 'contacts')   renderContacts();
    if (id === 'profile')    loadProfileForm();
    if (id === 'settings')   loadSettings();
  }

  navBtns.forEach(b => {
    b.addEventListener('click', () => switchPanel(b.dataset.panel));
  });

  switchPanel('dash');

  /* ── Logout ──────────────────────────────── */
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    DB.logout();
    window.location.href = 'login.html';
  });

  /* ── Notification ────────────────────────── */
  function notify(msg, type = 'ok') {
    const n = document.getElementById('notif');
    if (!n) return;
    n.textContent = msg;
    n.className = `notif notif-${type} show`;
    setTimeout(() => n.classList.remove('show'), 3200);
  }

  /* ── DASHBOARD ───────────────────────────── */
  function renderDash() {
    setText('ds-skills',     DB.getSkills().length);
    setText('ds-exp',        DB.getExperience().length);
    setText('ds-projects',   DB.getProjects().length);
    setText('ds-messages',   DB.getContacts().length);
    setText('ds-unread',     DB.unreadCount() + ' уншаагүй');

    // Recent messages table
    const msgs = DB.getContacts().slice(0, 5);
    const tbody = document.getElementById('recentMsgs');
    if (tbody) {
      tbody.innerHTML = msgs.length
        ? msgs.map(m => `
          <tr>
            <td><strong>${esc(m.name)}</strong></td>
            <td>${esc(m.email)}</td>
            <td>${esc(m.subject || '—')}</td>
            <td>${esc(m.date)}</td>
            <td><span class="badge ${m.read ? 'badge-blue' : 'badge-green'}">${m.read ? 'Уншсан' : 'Шинэ'}</span></td>
          </tr>`)
          .join('')
        : '<tr><td colspan="5" style="text-align:center;color:var(--text3)">Мессеж байхгүй</td></tr>';
    }
  }

  /* ── PROFILE FORM ────────────────────────── */
  function loadProfileForm() {
    const p = DB.getProfile();
    const fields = ['name','role','status','bio','email','phone','location',
                    'github','linkedin','years','projects','clients',
                    'skill1','skill2','skill3','contactMsg','footerText'];
    fields.forEach(f => {
      const el = document.getElementById('pf-' + f);
      if (el) el.value = p[f] || '';
    });
    // Avatar preview
    updateImgPreview('pf-avatar-prev', p.avatar);
    updateImgPreview('pf-aboutimg-prev', p.aboutImg);
  }

  document.getElementById('saveProfileBtn')?.addEventListener('click', () => {
    doSaveProfile();
  });

  document.getElementById('profileForm')?.addEventListener('submit', e => {
    e.preventDefault(); doSaveProfile();
  });

  function doSaveProfile() {
    e.preventDefault();
    const p = DB.getProfile();
    ['name','role','status','bio','email','phone','location',
     'github','linkedin','years','projects','clients',
     'skill1','skill2','skill3','contactMsg','footerText'].forEach(f => {
      const el = document.getElementById('pf-' + f);
      if (el) p[f] = el.value.trim();
    });
    DB.saveProfile(p);
    notify('Профайл хадгалагдлаа ✓');
  }

  // Image uploads
  setupImageUpload('pf-avatar-input', 'pf-avatar-prev', 'avatar');
  setupImageUpload('pf-aboutimg-input', 'pf-aboutimg-prev', 'aboutImg');

  function setupImageUpload(inputId, previewId, key) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.addEventListener('change', () => {
      const file = input.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) { notify('Зураг 2MB-аас бага байх ёстой', 'err'); return; }
      const reader = new FileReader();
      reader.onload = ev => {
        const p = DB.getProfile();
        p[key] = ev.target.result;
        DB.saveProfile(p);
        updateImgPreview(previewId, ev.target.result);
        notify('Зураг хадгалагдлаа ✓');
      };
      reader.readAsDataURL(file);
    });
  }

  function updateImgPreview(id, src) {
    const el = document.getElementById(id);
    if (!el) return;
    if (src) { el.src = src; el.style.display = 'block'; }
    else { el.style.display = 'none'; }
  }

  /* ── SKILLS ──────────────────────────────── */
  function renderSkills() {
    const list = document.getElementById('skills-list');
    if (!list) return;
    const skills = DB.getSkills();
    list.innerHTML = skills.length
      ? skills.map(s => `
        <tr>
          <td>${esc(s.name)}</td>
          <td>
            <button class="act-btn act-del" onclick="delSkill(${s.id})">✕</button>
          </td>
        </tr>`).join('')
      : '<tr><td colspan="2" style="text-align:center;color:var(--text3)">Ур чадвар байхгүй</td></tr>';
  }

  window.delSkill = id => {
    if (!confirm('Устгах уу?')) return;
    DB.deleteSkill(id);
    renderSkills();
    notify('Устгагдлаа');
  };

  document.getElementById('addSkillForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const inp = document.getElementById('skill-name');
    const val = inp.value.trim();
    if (!val) return;
    DB.addSkill(val);
    inp.value = '';
    renderSkills();
    notify('Нэмэгдлээ ✓');
  });

  /* ── EXPERIENCE ──────────────────────────── */
  let editExpId = null;

  function renderExpList() {
    const list = document.getElementById('exp-list');
    if (!list) return;
    const exp = DB.getExperience();
    list.innerHTML = exp.length
      ? exp.map(e => `
        <tr>
          <td><strong>${esc(e.role)}</strong></td>
          <td>${esc(e.company)}</td>
          <td>${esc(e.period)}</td>
          <td>
            <button class="act-btn act-edit" onclick="editExp(${e.id})">✎</button>
            <button class="act-btn act-del"  onclick="delExp(${e.id})">✕</button>
          </td>
        </tr>`).join('')
      : '<tr><td colspan="4" style="text-align:center;color:var(--text3)">Туршлага байхгүй</td></tr>';
  }

  window.editExp = id => {
    const e = DB.getExperience().find(x => x.id === id);
    if (!e) return;
    editExpId = id;
    document.getElementById('exp-role').value    = e.role;
    document.getElementById('exp-company').value = e.company;
    document.getElementById('exp-period').value  = e.period;
    document.getElementById('exp-desc').value    = e.desc;
    document.getElementById('exp-tags').value    = e.tags;
    document.getElementById('exp-form-title').textContent = 'Туршлага засах';
    document.getElementById('exp-cancel').style.display = 'inline-flex';
    document.getElementById('exp-form-wrap').scrollIntoView({ behavior: 'smooth' });
  };

  window.delExp = id => {
    if (!confirm('Устгах уу?')) return;
    DB.deleteExperience(id);
    renderExpList();
    notify('Устгагдлаа');
  };

  document.getElementById('expForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const data = {
      role:    document.getElementById('exp-role').value.trim(),
      company: document.getElementById('exp-company').value.trim(),
      period:  document.getElementById('exp-period').value.trim(),
      desc:    document.getElementById('exp-desc').value.trim(),
      tags:    document.getElementById('exp-tags').value.trim(),
    };
    if (!data.role || !data.company) { notify('Заавал талбаруудыг бөглөнө үү', 'err'); return; }
    if (editExpId) {
      DB.updateExperience(editExpId, data);
      notify('Шинэчлэгдлээ ✓');
    } else {
      DB.addExperience(data);
      notify('Нэмэгдлээ ✓');
    }
    resetExpForm();
    renderExpList();
  });

  document.getElementById('exp-cancel')?.addEventListener('click', resetExpForm);
  function resetExpForm() {
    editExpId = null;
    document.getElementById('expForm')?.reset();
    const t = document.getElementById('exp-form-title');
    if (t) t.textContent = 'Шинэ туршлага нэмэх';
    const c = document.getElementById('exp-cancel');
    if (c) c.style.display = 'none';
  }

  /* ── PROJECTS ────────────────────────────── */
  let editProjId = null;

  function renderProjectList() {
    const list = document.getElementById('proj-list');
    if (!list) return;
    const projs = DB.getProjects();
    list.innerHTML = projs.length
      ? projs.map(pr => `
        <tr>
          <td><strong>${esc(pr.title)}</strong></td>
          <td><span class="badge badge-blue">${esc(pr.category)}</span></td>
          <td>${esc(pr.tags.split(',').slice(0,2).join(', '))}</td>
          <td>
            <button class="act-btn act-edit" onclick="editProj(${pr.id})">✎</button>
            <button class="act-btn act-del"  onclick="delProj(${pr.id})">✕</button>
          </td>
        </tr>`).join('')
      : '<tr><td colspan="4" style="text-align:center;color:var(--text3)">Төсөл байхгүй</td></tr>';
  }

  window.editProj = id => {
    const pr = DB.getProjects().find(x => x.id === id);
    if (!pr) return;
    editProjId = id;
    document.getElementById('pr-title').value    = pr.title;
    document.getElementById('pr-category').value = pr.category;
    document.getElementById('pr-desc').value     = pr.desc;
    document.getElementById('pr-tags').value     = pr.tags;
    document.getElementById('pr-emoji').value    = pr.emoji || '';
    document.getElementById('pr-github').value   = pr.github || '';
    document.getElementById('pr-demo').value     = pr.demo || '';
    document.getElementById('pr-form-title').textContent = 'Төсөл засах';
    document.getElementById('pr-cancel').style.display = 'inline-flex';
    updateImgPreview('pr-img-prev', pr.image);
    document.getElementById('pr-form-wrap').scrollIntoView({ behavior: 'smooth' });
  };

  window.delProj = id => {
    if (!confirm('Устгах уу?')) return;
    DB.deleteProject(id);
    renderProjectList();
    notify('Устгагдлаа');
  };

  // Project image upload
  document.getElementById('pr-img-input')?.addEventListener('change', function() {
    const file = this.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { notify('Зураг 2MB-аас бага байх ёстой', 'err'); return; }
    const reader = new FileReader();
    reader.onload = ev => {
      document.getElementById('pr-img-prev').src = ev.target.result;
      document.getElementById('pr-img-prev').style.display = 'block';
      document.getElementById('pr-img-data').value = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('projForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const data = {
      title:    document.getElementById('pr-title').value.trim(),
      category: document.getElementById('pr-category').value.trim(),
      desc:     document.getElementById('pr-desc').value.trim(),
      tags:     document.getElementById('pr-tags').value.trim(),
      emoji:    document.getElementById('pr-emoji').value.trim() || '💻',
      github:   document.getElementById('pr-github').value.trim(),
      demo:     document.getElementById('pr-demo').value.trim(),
      image:    document.getElementById('pr-img-data').value || '',
    };
    if (!data.title || !data.category) { notify('Заавал талбаруудыг бөглөнө үү', 'err'); return; }
    if (editProjId) {
      // keep old image if no new one
      if (!data.image) {
        const old = DB.getProjects().find(x => x.id === editProjId);
        data.image = old?.image || '';
      }
      DB.updateProject(editProjId, data);
      notify('Шинэчлэгдлээ ✓');
    } else {
      DB.addProject(data);
      notify('Нэмэгдлээ ✓');
    }
    resetProjForm();
    renderProjectList();
  });

  document.getElementById('pr-cancel')?.addEventListener('click', resetProjForm);
  function resetProjForm() {
    editProjId = null;
    document.getElementById('projForm')?.reset();
    document.getElementById('pr-img-data').value = '';
    updateImgPreview('pr-img-prev', '');
    const t = document.getElementById('pr-form-title');
    if (t) t.textContent = 'Шинэ төсөл нэмэх';
    const c = document.getElementById('pr-cancel');
    if (c) c.style.display = 'none';
  }

  /* ── CONTACTS ────────────────────────────── */
  function renderContacts() {
    const list = document.getElementById('contacts-list');
    if (!list) return;
    const msgs = DB.getContacts();
    list.innerHTML = msgs.length
      ? msgs.map(m => `
        <tr>
          <td>
            <strong>${esc(m.name)}</strong>
            ${!m.read ? '<span class="badge badge-green" style="margin-left:6px">Шинэ</span>' : ''}
          </td>
          <td>${esc(m.email)}</td>
          <td>${esc(m.subject || '—')}</td>
          <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(m.message)}</td>
          <td>${esc(m.date)}</td>
          <td>
            ${!m.read ? `<button class="act-btn act-edit" onclick="readMsg(${m.id})" title="Уншсан болгох">✓</button>` : ''}
            <button class="act-btn act-del" onclick="delMsg(${m.id})">✕</button>
          </td>
        </tr>`).join('')
      : '<tr><td colspan="6" style="text-align:center;color:var(--text3)">Мессеж байхгүй</td></tr>';
    setText('ds-unread', DB.unreadCount() + ' уншаагүй');
  }

  window.readMsg = id => { DB.markRead(id); renderContacts(); };
  window.delMsg  = id => {
    if (!confirm('Устгах уу?')) return;
    DB.deleteContact(id);
    renderContacts();
    notify('Устгагдлаа');
  };

  /* ── SETTINGS ────────────────────────────── */
  function loadSettings() {
    const s = DB.getSettings();
    const el = document.getElementById('set-pass');
    if (el) el.value = s.adminPass;
  }

  document.getElementById('settingsForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const pass = document.getElementById('set-pass').value.trim();
    const conf = document.getElementById('set-pass2').value.trim();
    if (!pass) { notify('Нууц үг хоосон байна', 'err'); return; }
    if (pass !== conf) { notify('Нууц үг таарахгүй байна', 'err'); return; }
    const s = DB.getSettings();
    s.adminPass = pass;
    DB.saveSettings(s);
    notify('Нууц үг хадгалагдлаа ✓');
  });

  /* ── Utils ───────────────────────────────── */
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val ?? '';
  }
  function esc(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

});
