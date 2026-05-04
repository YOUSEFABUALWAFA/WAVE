/* ════════════════════════════════════
   WAVE Brand — main.js
════════════════════════════════════ */
'use strict';

/* ─── LANGUAGE ─────────────────────── */
const T = {
  en:{lang:'en',dir:'ltr'},
  ar:{lang:'ar',dir:'rtl'}
};
let lang = 'en';

function applyLang(l) {
  lang = l;
  const html = document.documentElement;
  html.setAttribute('lang', T[l].lang);
  html.setAttribute('dir',  T[l].dir);
  document.querySelectorAll('[data-en]').forEach(el => {
    const v = el.getAttribute('data-' + l);
    if (v !== null) el.textContent = v;
  });
  document.querySelectorAll('[data-placeholder-' + l + ']').forEach(el => {
    el.placeholder = el.getAttribute('data-placeholder-' + l);
  });
  const title = document.querySelector('title');
  if (title) { const v = title.getAttribute('data-' + l); if(v) title.textContent = v; }
  try { localStorage.setItem('wave-lang', l); } catch(e){}
}

/* ─── THEME ────────────────────────── */
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('wave-theme', t); } catch(e){}
}
function initTheme() {
  const saved = (() => { try { return localStorage.getItem('wave-theme'); } catch(e){ return null; }})();
  const pref  = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(saved || pref);
}

/* ─── NAVBAR ───────────────────────── */
function initNav() {
  const navbar   = document.getElementById('navbar');
  const ham      = document.getElementById('hamburger');
  const mob      = document.getElementById('mobileNav');
  const themBtn  = document.getElementById('themeToggle');
  const langBtn  = document.getElementById('langToggle');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  ham && ham.addEventListener('click', () => {
    const open = ham.classList.toggle('open');
    ham.setAttribute('aria-expanded', open);
    mob.classList.toggle('open', open);
    mob.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  mob && mob.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      ham.classList.remove('open');
      ham.setAttribute('aria-expanded', false);
      mob.classList.remove('open');
      mob.setAttribute('aria-hidden', true);
      document.body.style.overflow = '';
    });
  });

  themBtn && themBtn.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  langBtn && langBtn.addEventListener('click', () => {
    applyLang(lang === 'en' ? 'ar' : 'en');
  });
}

/* ─── ACTIVE NAV ───────────────────── */
function initActiveNav() {
  const links = document.querySelectorAll('.nav-links a');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(a => a.classList.remove('active'));
        const a = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });
  document.querySelectorAll('section[id]').forEach(s => obs.observe(s));
}

/* ─── SCROLL REVEAL ────────────────── */
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal, .reveal-right').forEach(el => obs.observe(el));
}

/* ─── HERO CANVAS ──────────────────── */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, waves = [], raf;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    buildWaves();
  }

  function buildWaves() {
    waves = [];
    const count = 5;
    for (let i = 0; i < count; i++) {
      waves.push({
        y:    H * (0.3 + i * 0.12),
        amp:  18 + i * 8,
        freq: 0.006 + i * 0.002,
        speed:0.4 + i * 0.2,
        phase:Math.random() * Math.PI * 2,
        alpha:0.06 - i * 0.008
      });
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const base   = isDark ? '26,143,166' : '12,100,130';

    waves.forEach(w => {
      w.phase += w.speed * 0.012;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 4) {
        const y = w.y + Math.sin(x * w.freq + w.phase) * w.amp
                      + Math.sin(x * w.freq * 0.5 + w.phase * 0.7) * w.amp * 0.4;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = `rgba(${base},${w.alpha})`;
      ctx.fill();
    });
    raf = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  draw(0);
}

/* ─── INIT ─────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNav();
  initActiveNav();
  initReveal();
  initHeroCanvas();

  // Restore language
  const savedLang = (() => { try { return localStorage.getItem('wave-lang'); } catch(e){ return null; }})();
  applyLang(savedLang || 'en');

  // Skip link
  const skip = document.createElement('a');
  skip.href = '#hero';
  skip.style.cssText = 'position:absolute;top:-60px;left:0;background:var(--ocean);color:white;padding:.5rem 1rem;border-radius:0 0 8px 0;font-size:.9rem;z-index:9999;transition:top .3s;';
  skip.textContent = 'Skip to main content';
  skip.addEventListener('focus', () => skip.style.top = '0');
  skip.addEventListener('blur',  () => skip.style.top = '-60px');
  document.body.prepend(skip);
});

// Re-render canvas on theme change
new MutationObserver(() => {}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });