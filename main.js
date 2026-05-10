/* =====================================================
   MAIN.JS  —  Cursor, Nav, Scroll, Observers
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Custom Cursor ─────────────────────────── */
  const cur  = document.getElementById('cur');
  const cur2 = document.getElementById('cur2');
  let mx = 0, my = 0, fx = 0, fy = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (cur) { cur.style.left = mx + 'px'; cur.style.top = my + 'px'; }
  });

  if (cur2) {
    (function tick() {
      fx += (mx - fx) * 0.12;
      fy += (my - fy) * 0.12;
      cur2.style.left = fx + 'px';
      cur2.style.top  = fy + 'px';
      requestAnimationFrame(tick);
    })();
  }

  /* ── Nav scroll ────────────────────────────── */
  const nav = document.querySelector('nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('solid', window.scrollY > 40);
    }, { passive: true });
  }

  /* ── Active nav link ───────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a, .drawer a');

  const setActive = id => {
    navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
  };

  const sObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
  }, { rootMargin: '-45% 0px -45% 0px' });

  sections.forEach(s => sObs.observe(s));

  /* ── Mobile menu ───────────────────────────── */
  const hbtn   = document.querySelector('.nav-hbtn');
  const drawer = document.querySelector('.drawer');

  if (hbtn && drawer) {
    hbtn.addEventListener('click', () => {
      hbtn.classList.toggle('open');
      drawer.classList.toggle('open');
      document.body.style.overflow = drawer.classList.contains('open') ? 'hidden' : '';
    });
    drawer.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hbtn.classList.remove('open');
        drawer.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── Reveal on scroll ──────────────────────── */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('vis'); }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.tl-item, .pcard').forEach(el => revObs.observe(el));

});
