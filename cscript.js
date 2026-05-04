/* ════════════════════════════════════════════
   WAVE — Ministry of Health Campaign
   script.js
════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────
   1. LANGUAGE SYSTEM
───────────────────────────────────────── */
const LANGS = {
  en: {
    lang: 'en', dir: 'ltr', label: 'EN',
    stageLabels: [
      'Diseased lung — years of smoking damage',
      'The wave arrives — healing energy begins',
      'Transformation in progress',
      'Healthy lung — restored and breathing freely'
    ],
    stageDescs: [
      'Tar deposits, inflammation, reduced circulation, and restricted airways characterise a smoker\'s lung. Alveoli collapse and lose elasticity over time.',
      'A wave of renewal washes over the damaged tissue. Blood flow begins to normalise and airways start to clear just hours after quitting.',
      'Alveoli regenerate, cilia regrow, and oxygenation improves. Within weeks to months, lung capacity measurably increases.',
      'Pink, elastic, fully functioning tissue. Studies show that years after quitting, lung cancer risk and breathing capacity can improve dramatically.'
    ],
    playBtn: '▶ Play Animation',
    playingBtn: '⏸ Playing…',
    replayBtn: '▶ Replay',
    resetBtn: '↺ Reset',
    formErrors: {
      name: 'Please enter your full name.',
      email: 'Please enter a valid email address.',
      consent: 'Please agree to the privacy policy to proceed.'
    },
    successTitle: 'Welcome to Wave!',
    successMsg: 'Your registration is confirmed. Check your inbox for next steps and personalised resources.'
  },
  ar: {
    lang: 'ar', dir: 'rtl', label: 'ع',
    stageLabels: [
      'رئة مريضة — سنوات من الضرر الناجم عن التدخين',
      'الموجة تصل — بدء طاقة الشفاء',
      'التحوّل جارٍ',
      'رئة صحية — استُعيدت وتتنفس بحرية'
    ],
    stageDescs: [
      'تتميز رئة المدخن بترسبات القطران والتهاب وانخفاض في الدورة الدموية وتضيّق في مجرى الهواء. تنهار الحويصلات الهوائية وتفقد مرونتها مع مرور الوقت.',
      'تجتاح موجة من التجديد أنسجة المريضة. يبدأ تدفق الدم في العودة للطبيعي وتبدأ مجاري الهواء في الاتساع خلال ساعات من الإقلاع.',
      'تتجدد الحويصلات الهوائية وتنمو الأهداب ويتحسن الأكسجين. خلال أسابيع إلى أشهر، تزداد طاقة الرئة بشكل ملحوظ.',
      'أنسجة وردية ومرنة وعاملة بالكامل. تُظهر الدراسات أن خطر سرطان الرئة وطاقة التنفس يمكن أن تتحسن بشكل كبير بعد سنوات من الإقلاع.'
    ],
    playBtn: '▶ تشغيل التحريك',
    playingBtn: '⏸ جارٍ التشغيل…',
    replayBtn: '▶ إعادة تشغيل',
    resetBtn: '↺ إعادة تعيين',
    formErrors: {
      name: 'الرجاء إدخال اسمك الكامل.',
      email: 'الرجاء إدخال بريد إلكتروني صحيح.',
      consent: 'الرجاء الموافقة على سياسة الخصوصية للمتابعة.'
    },
    successTitle: 'مرحباً بك في موجة!',
    successMsg: 'تم تأكيد تسجيلك. تفقّد بريدك الوارد للخطوات التالية والموارد المخصصة.'
  }
};

let currentLang = 'en';

function setLanguage(lang) {
  currentLang = lang;
  const l = LANGS[lang];
  const html = document.documentElement;

  html.setAttribute('lang', l.lang);
  html.setAttribute('dir', l.dir);

  // Update all [data-en] / [data-ar] elements
  document.querySelectorAll('[data-en]').forEach(el => {
    const text = el.getAttribute('data-' + lang);
    if (text !== null) el.textContent = text;
  });

  // Placeholders
  document.querySelectorAll('[data-placeholder-' + lang + ']').forEach(el => {
    el.placeholder = el.getAttribute('data-placeholder-' + lang);
  });

  // Select options
  document.querySelectorAll('select option[data-en]').forEach(opt => {
    const t = opt.getAttribute('data-' + lang);
    if (t) opt.textContent = t;
  });

  // Page title
  const titleEl = document.querySelector('title');
  if (titleEl) {
    const t = titleEl.getAttribute('data-' + lang);
    if (t) titleEl.textContent = t;
  }

  // Animation labels
  updateAnimStageText();

  // Play button
  const playBtn = document.getElementById('playBtn');
  if (playBtn && !playing) {
    playBtn.textContent = progress >= 0.98 ? l.replayBtn : l.playBtn;
  }

  // Reset button
  const resetBtn = document.querySelector('[onclick="resetAnimation()"]');
  if (resetBtn) resetBtn.textContent = l.resetBtn;

  // Store preference
  try { localStorage.setItem('wave-lang', lang); } catch(e){}
}

function updateAnimStageText() {
  const l = LANGS[currentLang];
  let activeIdx = 0;
  ANIM_STAGES.forEach((s, i) => { if (animProgress >= s.p) activeIdx = i; });

  const labelEl = document.getElementById('stageLabel');
  const descEl  = document.getElementById('stageDesc');
  if (labelEl) labelEl.textContent = l.stageLabels[activeIdx];
  if (descEl)  descEl.textContent  = l.stageDescs[activeIdx];

  // Step labels
  const stepKeys = ['step0','step1','step2','step3'];
  const enSteps = ['Diseased','Wave Arrives','Healing','Healthy'];
  const arSteps = ['مريضة','الموجة تصل','الشفاء','صحية'];
  stepKeys.forEach((id, i) => {
    const el = document.getElementById(id);
    if (el) el.textContent = (currentLang === 'ar' ? arSteps : enSteps)[i];
  });
}

/* ─────────────────────────────────────────
   2. THEME SYSTEM
───────────────────────────────────────── */
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('wave-theme', theme); } catch(e){}
}

function initTheme() {
  const saved = (() => { try { return localStorage.getItem('wave-theme'); } catch(e){ return null; } })();
  const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  setTheme(saved || preferred);
}

/* ─────────────────────────────────────────
   3. NAVBAR
───────────────────────────────────────── */
function initNavbar() {
  const navbar  = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const themeToggle = document.getElementById('themeToggle');
  const langToggle  = document.getElementById('langToggle');

  // Scroll shadow
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // Hamburger
  hamburger && hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', open);
    mobileMenu.classList.toggle('open', open);
    mobileMenu.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close mobile menu on link click
  mobileMenu && mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
      mobileMenu.classList.remove('open');
      mobileMenu.setAttribute('aria-hidden', true);
      document.body.style.overflow = '';
    });
  });

  // Theme toggle
  themeToggle && themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });

  // Language toggle
  langToggle && langToggle.addEventListener('click', () => {
    setLanguage(currentLang === 'en' ? 'ar' : 'en');
  });
}

/* ─────────────────────────────────────────
   4. SCROLL REVEAL
───────────────────────────────────────── */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
}

/* ─────────────────────────────────────────
   5. COUNTER ANIMATION
───────────────────────────────────────── */
function animateCounter(el) {
  const target  = parseFloat(el.dataset.target);
  const decimal = el.dataset.decimal === 'true';
  const dur     = 2000;
  const start   = performance.now();

  const tick = (now) => {
    const p    = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    const val  = target * ease;
    el.textContent = decimal ? val.toFixed(1) : Math.floor(val);
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = decimal ? target.toFixed(1) : target;
  };
  requestAnimationFrame(tick);
}

function initCounters() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.count-up').forEach(el => obs.observe(el));
}

/* ─────────────────────────────────────────
   6. BAR CHART
───────────────────────────────────────── */
function initBars() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.bar-fill').forEach((bar, i) => {
          setTimeout(() => { bar.style.width = bar.dataset.width + '%'; }, 150 + i * 100);
        });
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('.chart-wrap').forEach(el => obs.observe(el));
}

/* ─────────────────────────────────────────
   7. FAQ ACCORDION
───────────────────────────────────────── */
function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const toggle = () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    };
    item.addEventListener('click', toggle);
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });
}

/* ─────────────────────────────────────────
   8. FORM VALIDATION
───────────────────────────────────────── */
function initForm() {
  const form = document.getElementById('ctaForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const l = LANGS[currentLang];
    let valid = true;

    const nameInput    = document.getElementById('nameInput');
    const emailInput   = document.getElementById('emailInput');
    const consentCheck = document.getElementById('consentCheck');
    const nameError    = document.getElementById('nameError');
    const emailError   = document.getElementById('emailError');
    const consentError = document.getElementById('consentError');

    // Reset
    [nameInput, emailInput].forEach(i => i.classList.remove('error'));
    [nameError, emailError, consentError].forEach(e => e.textContent = '');

    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
      nameInput.classList.add('error');
      nameError.textContent = l.formErrors.name;
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value.trim())) {
      emailInput.classList.add('error');
      emailError.textContent = l.formErrors.email;
      valid = false;
    }

    if (!consentCheck.checked) {
      consentError.textContent = l.formErrors.consent;
      valid = false;
    }

    if (valid) {
      form.hidden = true;
      const success = document.getElementById('ctaSuccess');
      success.hidden = false;
      success.querySelector('h3').textContent = l.successTitle;
      success.querySelector('p').textContent  = l.successMsg;
    } else {
      const firstError = form.querySelector('.error, input[aria-invalid="true"]');
      if (firstError) firstError.focus();
    }
  });
}

/* ─────────────────────────────────────────
   9. SMOOTH ACTIVE NAV
───────────────────────────────────────── */
function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(a => a.classList.remove('active'));
        const active = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(s => obs.observe(s));
}

/* ─────────────────────────────────────────
   10. LUNG ANIMATION (Canvas)
───────────────────────────────────────── */
const ANIM_STAGES = [
  { p: 0    },
  { p: 0.28 },
  { p: 0.58 },
  { p: 0.9  }
];

let animFrame = null;
let animProgress = 0;
let playing = false;

const canvas = document.getElementById('lungCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

if (canvas) {
  canvas.width  = 560;
  canvas.height = 380;
}

const W = canvas ? canvas.width  : 560;
const H = canvas ? canvas.height : 380;

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function easeInOut(t) { return t < 0.5 ? 2*t*t : -1 + (4-2*t)*t; }
function lungHealth(t) { return easeInOut(clamp(t, 0, 1)); }

function blendColor(health) {
  const r = Math.round(lerp(68, 240, health));
  const g = Math.round(lerp(30, 130, health));
  const b = Math.round(lerp(25, 120, health));
  return `rgb(${r},${g},${b})`;
}

function drawBackground(p) {
  if (!ctx) return;
  const h = lungHealth(p);
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const bgR = Math.round(lerp(isDark ? 16 : 24, isDark ? 180 : 215, h));
  const bgG = Math.round(lerp(isDark ? 14 : 22, isDark ? 220 : 238, h));
  const bgBv = Math.round(lerp(isDark ? 18 : 24, isDark ? 200 : 230, h));
  ctx.fillStyle = `rgb(${bgR},${bgG},${bgBv})`;
  ctx.fillRect(0, 0, W, H);

  if (h < 0.7) {
    [[60,40],[180,25],[380,50],[480,30],[520,60],[280,20],[440,45]].forEach(([sx,sy], i) => {
      const r = lerp(22, 0, h) * (1 + (i%3)*0.4);
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(10,10,10,${lerp(0.12,0,h)})`; ctx.fill();
    });
  }
  if (h > 0.5) {
    [[80,60],[200,40],[350,55],[460,45],[520,70],[290,35],[410,50]].forEach(([sx,sy]) => {
      const rr = lerp(0, 5, clamp((h-0.5)*2,0,1));
      ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI*2);
      ctx.fillStyle = `rgba(143,217,187,${lerp(0,0.4,(h-0.5)*2)})`; ctx.fill();
    });
  }
}

function drawLungShape(side, cx, t) {
  if (!ctx) return;
  const h = lungHealth(t);
  const dir = side === 'left' ? -1 : 1;
  const lw = 82, lh = 130;
  ctx.save(); ctx.translate(cx, H*0.5);

  ctx.beginPath();
  if (side === 'left') {
    ctx.moveTo(0,-lh*.88);
    ctx.bezierCurveTo(-lw*.12,-lh,-lw*.88,-lh*.62,-lw*.96,-lh*.18);
    ctx.bezierCurveTo(-lw*1.02,lh*.22,-lw*.72,lh*.72,-lw*.22,lh*.90);
    ctx.bezierCurveTo(-lw*.06,lh*.97,0,lh*.62,0,lh*.28);
    ctx.lineTo(0,-lh*.88);
  } else {
    ctx.moveTo(0,-lh*.88);
    ctx.bezierCurveTo(lw*.12,-lh,lw*.88,-lh*.62,lw*.96,-lh*.18);
    ctx.bezierCurveTo(lw*1.02,lh*.22,lw*.72,lh*.72,lw*.22,lh*.90);
    ctx.bezierCurveTo(lw*.06,lh*.97,0,lh*.62,0,lh*.28);
    ctx.lineTo(0,-lh*.88);
  }
  ctx.closePath();
  ctx.fillStyle = blendColor(h); ctx.fill();
  ctx.strokeStyle = `rgba(0,0,0,${lerp(0.28,0.08,h)})`; ctx.lineWidth = lerp(2.5,1.2,h); ctx.stroke();

  if (h < 0.92) {
    [[dir*lw*.42,-lh*.35,18],[dir*lw*.55,lh*.18,14],[dir*lw*.3,lh*.5,10],[dir*lw*.65,-lh*.62,12],[dir*lw*.2,-lh*.65,8]]
      .forEach(([sx,sy,sr]) => {
        ctx.beginPath(); ctx.arc(sx, sy, sr*lerp(1,0,h), 0, Math.PI*2);
        ctx.fillStyle = `rgba(8,3,3,${lerp(0.55,0,h)})`; ctx.fill();
      });
    [[0,-lh*.3,dir*lw*.38,-lh*.05],[dir*lw*.28,lh*.1,dir*lw*.62,lh*.45]].forEach(([x1,y1,x2,y2]) => {
      ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
      ctx.strokeStyle = `rgba(4,2,2,${lerp(0.38,0,h)})`; ctx.lineWidth = lerp(1.8,0,h); ctx.stroke();
    });
  }

  const airAlpha = lerp(0.2,0.75,h);
  const airC = `rgba(${Math.round(lerp(190,255,h))},${Math.round(lerp(220,248,h))},255,${airAlpha})`;
  ctx.strokeStyle = airC; ctx.lineWidth = lerp(1.2,2.8,h); ctx.lineCap = 'round';
  [[0,-lh*.6,dir*lw*.4,-lh*.22,dir*lw*.68,lh*.08],
   [0,-lh*.25,dir*lw*.45,lh*.05,dir*lw*.65,lh*.38],
   [dir*lw*.35,lh*.18,dir*lw*.55,lh*.42,dir*lw*.58,lh*.62]].forEach(([x1,y1,x2,y2,x3,y3]) => {
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(x2,y2,x3,y3); ctx.stroke();
  });

  if (h > 0.25) {
    [[dir*lw*.62,lh*.08],[dir*lw*.68,lh*.38],[dir*lw*.62,lh*.62],[dir*lw*.72,-lh*.1],[dir*lw*.55,-lh*.4]]
      .forEach(([bx,by],i) => {
        const br = lerp(0, 5+i*1.5, clamp((h-0.25)/0.75,0,1));
        ctx.beginPath(); ctx.arc(bx,by,br,0,Math.PI*2);
        ctx.fillStyle = `rgba(200,245,255,${lerp(0,0.45,h)})`; ctx.fill();
        ctx.strokeStyle = `rgba(143,217,187,${lerp(0,0.45,h)})`; ctx.lineWidth = 0.8; ctx.stroke();
      });
  }
  ctx.restore();
}

function drawTrachea(cx, p) {
  if (!ctx) return;
  const h = lungHealth(p);
  ctx.save(); ctx.translate(cx, H*0.5);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = blendColor(h * 0.9);
  ctx.lineWidth = lerp(12,9,h);
  ctx.beginPath(); ctx.moveTo(0,-H*.42); ctx.lineTo(0,-H*.3); ctx.stroke();
  ctx.lineWidth = lerp(8,6,h);
  ctx.beginPath(); ctx.moveTo(0,-H*.3); ctx.quadraticCurveTo(-18,-H*.15,-36,-H*.08); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,-H*.3); ctx.quadraticCurveTo(18,-H*.15,36,-H*.08); ctx.stroke();
  ctx.restore();
}

function drawWave(p) {
  if (!ctx || p <= 0.02 || p >= 0.97) return;
  const waveX = W * (p * 1.45 - 0.25);
  const amp   = Math.sin(Math.PI * p) * 0.85;

  for (let layer = 3; layer >= 0; layer--) {
    const yShift = layer*14 - 20;
    const alpha  = (0.14 - layer*0.025) * amp;
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 3) {
      const d = x - waveX;
      const wave = Math.sin(d*0.032 + layer*0.9) * 22;
      const env  = Math.exp(-d*d / (W*W*0.1));
      ctx.lineTo(x, H*0.5 + wave*env + d*0.05 + yShift);
    }
    ctx.lineTo(W,H); ctx.closePath();
    ctx.fillStyle = `rgba(29,158,117,${alpha})`; ctx.fill();
  }

  ctx.beginPath();
  for (let x = 0; x <= W; x += 3) {
    const d = x - waveX;
    const y = H*0.5 + Math.sin(d*0.036)*14 * Math.exp(-d*d/2400);
    if (x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
  }
  ctx.strokeStyle = `rgba(93,202,165,${0.75*amp})`; ctx.lineWidth = 2.5; ctx.stroke();

  for (let i = 0; i < 10; i++) {
    const sx = waveX + (Math.random()-0.5)*90;
    const sy = H*0.25 + Math.random()*H*0.55;
    ctx.beginPath(); ctx.arc(sx,sy,Math.random()*3+0.5,0,Math.PI*2);
    ctx.fillStyle = `rgba(143,217,187,${(Math.random()*0.5+0.2)*amp})`; ctx.fill();
  }
}

function getLocalT(globalP, offset) { return clamp((globalP-offset)/0.88,0,1); }

function renderAnim(p) {
  if (!ctx) return;
  ctx.clearRect(0,0,W,H);
  drawBackground(p);
  drawLungShape('left',  W*0.285, getLocalT(p, 0));
  drawLungShape('right', W*0.715, getLocalT(p, 0.06));
  drawTrachea(W*0.5, p);
  drawWave(p);

  // Update progress bar
  const pFill = document.getElementById('progressFill');
  if (pFill) { pFill.style.width = (p*100)+'%'; pFill.parentElement.setAttribute('aria-valuenow', Math.round(p*100)); }

  // Update stage text
  let activeIdx = 0;
  ANIM_STAGES.forEach((s,i) => { if (p >= s.p) activeIdx = i; });

  const l = LANGS[currentLang];
  const labelEl = document.getElementById('stageLabel');
  const descEl  = document.getElementById('stageDesc');
  if (labelEl) labelEl.textContent = l.stageLabels[activeIdx];
  if (descEl)  descEl.textContent  = l.stageDescs[activeIdx];

  for (let i=0; i<4; i++) {
    const el = document.getElementById('step'+i);
    if (el) el.classList.toggle('active', i===activeIdx);
  }
}

window.startAnimation = function() {
  if (playing) return;
  if (animProgress >= 0.98) animProgress = 0;
  playing = true;
  const l = LANGS[currentLang];
  const playBtn = document.getElementById('playBtn');
  if (playBtn) { playBtn.textContent = l.playingBtn; playBtn.disabled = true; }

  const DURATION = 6000;
  const startP   = animProgress;
  const startTime = performance.now();

  function tick(now) {
    const frac = clamp((now-startTime)/DURATION,0,1);
    animProgress = startP + (1-startP)*frac;
    renderAnim(animProgress);
    if (animProgress < 0.999) {
      animFrame = requestAnimationFrame(tick);
    } else {
      playing = false; animProgress = 1; renderAnim(1);
      if (playBtn) { playBtn.textContent = l.replayBtn; playBtn.disabled = false; }
    }
  }
  animFrame = requestAnimationFrame(tick);
};

window.resetAnimation = function() {
  if (animFrame) cancelAnimationFrame(animFrame);
  playing = false; animProgress = 0;
  const l = LANGS[currentLang];
  const playBtn = document.getElementById('playBtn');
  if (playBtn) { playBtn.textContent = l.playBtn; playBtn.disabled = false; }
  renderAnim(0);
};

/* ─────────────────────────────────────────
   11. INIT
───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavbar();
  initScrollReveal();
  initCounters();
  initBars();
  initFAQ();
  initForm();
  initActiveNav();

  // Restore saved language
  const savedLang = (() => { try { return localStorage.getItem('wave-lang'); } catch(e){ return null; } })();
  setLanguage(savedLang || 'en');

  // Initial canvas render
  if (canvas) renderAnim(0);

  // Add skip link for accessibility
  const skip = document.createElement('a');
  skip.href = '#hero';
  skip.className = 'skip-link';
  skip.textContent = 'Skip to main content';
  document.body.prepend(skip);
});

/* Ensure canvas re-renders if theme changes (background color changes) */
const themeObserver = new MutationObserver(() => { if (canvas) renderAnim(animProgress); });
themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });