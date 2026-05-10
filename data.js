/* =====================================================
   DATA.JS  —  LocalStorage Data Layer
   All CRUD for profile, skills, experience, projects,
   contacts. Acts as the "database" layer.
   ===================================================== */

const DB = {
  KEYS: {
    profile:    'pf_profile',
    skills:     'pf_skills',
    experience: 'pf_experience',
    projects:   'pf_projects',
    contacts:   'pf_contacts',
    settings:   'pf_settings',
  },

  // ── Helpers ────────────────────────────────────────
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch { return null; }
  },
  set(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  },

  // ── Profile ────────────────────────────────────────
  getProfile() {
    return this.get(this.KEYS.profile) || {
      name:       'Таны Нэр',
      role:       'Full Stack Developer',
      status:     'Ажлын боломжтой',
      bio:        'Технологи болон бүтээлч шийдлүүдийг нэгтгэн хэрэглэгчдэд үнэ цэнэтэй бүтээгдэхүүн туурвидаг хөгжүүлэгч. Шинэ технологиуд болон сорилттой төслүүдэд дуртай.',
      email:      'email@example.com',
      phone:      '+976 9999-9999',
      location:   'Улаанбаатар, Монгол',
      github:     'https://github.com',
      linkedin:   'https://linkedin.com',
      avatar:     '',
      aboutImg:   '',
      years:      '3',
      projects:   '20',
      clients:    '15',
      skill1:     'React.js',
      skill2:     'Node.js',
      skill3:     'Firebase',
      contactMsg: 'Шинэ төсөл эсвэл хамтын ажиллагааны талаар ярилцахад бэлэн байна. Дуртай сэдвийн хүрээнд хамтран ажиллацгаая.',
      footerText: '© 2025 Portfolio. Бүх эрх хуулиар хамгаалагдсан.',
    };
  },
  saveProfile(data) {
    this.set(this.KEYS.profile, data);
  },

  // ── Skills ─────────────────────────────────────────
  getSkills() {
    return this.get(this.KEYS.skills) || [
      { id: 1, name: 'JavaScript' },
      { id: 2, name: 'React.js' },
      { id: 3, name: 'Node.js' },
      { id: 4, name: 'PHP' },
      { id: 5, name: 'MySQL' },
      { id: 6, name: 'Firebase' },
      { id: 7, name: 'HTML & CSS' },
      { id: 8, name: 'Git & GitHub' },
      { id: 9, name: 'Figma' },
    ];
  },
  saveSkills(arr) { this.set(this.KEYS.skills, arr); },
  addSkill(name) {
    const skills = this.getSkills();
    const id = Date.now();
    skills.push({ id, name });
    this.saveSkills(skills);
    return id;
  },
  deleteSkill(id) {
    const s = this.getSkills().filter(x => x.id !== id);
    this.saveSkills(s);
  },

  // ── Experience ─────────────────────────────────────
  getExperience() {
    return this.get(this.KEYS.experience) || [
      {
        id: 1, role: 'Senior Frontend Developer',
        company: 'Tech Mongolia LLC', period: '2023 — Одоо',
        desc: 'React болон TypeScript ашиглан томоохон E-commerce платформын фронт-энд хэсгийг хөгжүүлсэн. 40%-иар продуктивитийг дээшлүүлэх боломжтой болсон.',
        tags: 'React,TypeScript,Redux,REST API',
      },
      {
        id: 2, role: 'Full Stack Developer',
        company: 'Startup Hub UB', period: '2021 — 2023',
        desc: 'Node.js болон MongoDB ашигласан backend системүүд болон React frontend хөгжүүлэлт. 5+ бизнесийн шийдлийг амжилттай хэрэгжүүлсэн.',
        tags: 'Node.js,Express,MongoDB,React',
      },
      {
        id: 3, role: 'Junior Web Developer',
        company: 'Digital Agency MN', period: '2020 — 2021',
        desc: 'HTML, CSS, JavaScript ашиглан корпорат вэбсайтуудыг хөгжүүлсэн. Responsive дизайн болон хөгжүүлэлтийн үндсийг эзэмшсэн.',
        tags: 'HTML,CSS,JavaScript,PHP',
      },
    ];
  },
  saveExperience(arr) { this.set(this.KEYS.experience, arr); },
  addExperience(item) {
    const list = this.getExperience();
    item.id = Date.now();
    list.unshift(item);
    this.saveExperience(list);
    return item.id;
  },
  updateExperience(id, data) {
    const list = this.getExperience().map(x => x.id === id ? { ...x, ...data } : x);
    this.saveExperience(list);
  },
  deleteExperience(id) {
    this.saveExperience(this.getExperience().filter(x => x.id !== id));
  },

  // ── Projects ───────────────────────────────────────
  getProjects() {
    return this.get(this.KEYS.projects) || [
      {
        id: 1, title: 'E-Commerce Platform',
        category: 'Web App',
        desc: 'React болон Node.js ашигласан дэлгүүрийн систем. Stripe төлбөрийн систем, бодит цагийн мэдэгдэл.',
        tags: 'React,Node.js,MongoDB,Stripe',
        emoji: '🛍️',
        github: 'https://github.com',
        demo: 'https://example.com',
        image: '',
      },
      {
        id: 2, title: 'Task Management App',
        category: 'Mobile',
        desc: 'React Native ашигласан cross-platform task менежментийн апп. Offline горим болон sync функц.',
        tags: 'React Native,Firebase,Redux',
        emoji: '📋',
        github: 'https://github.com',
        demo: '',
        image: '',
      },
      {
        id: 3, title: 'Analytics Dashboard',
        category: 'Dashboard',
        desc: 'Бодит цагийн аналитик dashboard. Chart.js болон WebSocket ашиглан хийсэн.',
        tags: 'Vue.js,Chart.js,WebSocket',
        emoji: '📊',
        github: 'https://github.com',
        demo: 'https://example.com',
        image: '',
      },
    ];
  },
  saveProjects(arr) { this.set(this.KEYS.projects, arr); },
  addProject(item) {
    const list = this.getProjects();
    item.id = Date.now();
    list.unshift(item);
    this.saveProjects(list);
    return item.id;
  },
  updateProject(id, data) {
    const list = this.getProjects().map(x => x.id === id ? { ...x, ...data } : x);
    this.saveProjects(list);
  },
  deleteProject(id) {
    this.saveProjects(this.getProjects().filter(x => x.id !== id));
  },

  // ── Contacts (messages) ────────────────────────────
  getContacts() {
    return this.get(this.KEYS.contacts) || [];
  },
  addContact(msg) {
    const list = this.getContacts();
    msg.id   = Date.now();
    msg.date = new Date().toLocaleString('mn-MN');
    msg.read = false;
    list.unshift(msg);
    this.set(this.KEYS.contacts, list);
    return msg.id;
  },
  markRead(id) {
    const list = this.getContacts().map(x => x.id === id ? { ...x, read: true } : x);
    this.set(this.KEYS.contacts, list);
  },
  deleteContact(id) {
    this.set(this.KEYS.contacts, this.getContacts().filter(x => x.id !== id));
  },
  unreadCount() {
    return this.getContacts().filter(x => !x.read).length;
  },

  // ── Settings ───────────────────────────────────────
  getSettings() {
    return this.get(this.KEYS.settings) || { adminPass: 'admin123' };
  },
  saveSettings(s) { this.set(this.KEYS.settings, s); },
  checkPass(p) { return p === this.getSettings().adminPass; },
  isLoggedIn() { return sessionStorage.getItem('adm') === '1'; },
  login(p) {
    if (this.checkPass(p)) { sessionStorage.setItem('adm', '1'); return true; }
    return false;
  },
  logout() { sessionStorage.removeItem('adm'); },
};
