/* 動きまわり：スプリットテキスト／スクロール表示／カウントアップ／スライダー／アコーディオン／追従ボタン */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // ---- スプリットテキスト（見出しを1文字ずつ） ----
  document.querySelectorAll('.split').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach((ch) => {
            if (ch === '\n') return;
            if (ch === '\u200b') { frag.appendChild(document.createTextNode(ch)); return; }
            const sp = document.createElement('span');
            sp.className = 'ch'; sp.textContent = ch; sp.style.setProperty('--i', i++);
            frag.appendChild(sp);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          if (n.classList.contains('gold')) { n.classList.add('ch'); n.style.setProperty('--i', i); i += n.textContent.length; }
          else walk(n);
        }
      });
    };
    walk(el);
  });

  // ---- スクロールで表示 ----
  const targets = document.querySelectorAll('.split, .sec > *:not(:has(.split)), .card, .svc, .svc-base, .menu-card, .goal-band, .f4, .layer-box, .gap-viz, .hero-feel, .hero-sign, .faq, .slider, .marquee');
  targets.forEach((t) => t.classList.add('rv'));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    e.target.querySelectorAll?.('.count').forEach(countUp);
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach((t) => io.observe(t));

  // ---- 数字のカウントアップ ----
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const to = Number(el.dataset.to); if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1400;
    const step = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  // ---- 事例スライダー ----
  document.querySelectorAll('[data-slider]').forEach((sl) => {
    const track = sl.querySelector('.slider-track');
    const slides = [...track.children];
    const dots = sl.querySelector('.sl-dots');
    slides.forEach((_, k) => { const d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', `事例${k + 1}`); d.addEventListener('click', () => go(k)); dots.appendChild(d); });
    let cur = 0, timer;
    const go = (k) => { cur = (k + slides.length) % slides.length; const center = innerWidth <= 760; const pad = parseFloat(getComputedStyle(track).paddingLeft); track.scrollTo({ left: center ? slides[cur].offsetLeft - track.offsetLeft - (track.clientWidth - slides[cur].clientWidth) / 2 : slides[cur].offsetLeft - track.offsetLeft - pad, behavior: 'smooth' }); mark(); restart(); };
    const mark = () => { [...dots.children].forEach((d, k) => d.classList.toggle('on', k === cur)); slides.forEach((s, k) => s.classList.toggle('cur', k === cur)); };
    const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(cur + 1), 5500); };
    sl.querySelector('.sl-prev').addEventListener('click', () => go(cur - 1));
    sl.querySelector('.sl-next').addEventListener('click', () => go(cur + 1));
    let st; track.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => {
      const c = track.scrollLeft + track.clientWidth / 2 + track.offsetLeft;
      let best = 0, bd = Infinity; slides.forEach((s, k) => { const d = Math.abs(s.offsetLeft + s.clientWidth / 2 - c); if (d < bd) { bd = d; best = k; } });
      if (best !== cur) { cur = best; mark(); }
    }, 120); });
    sl.addEventListener('mouseenter', () => clearInterval(timer)); sl.addEventListener('mouseleave', restart);
    mark(); restart();
  });

  // ---- アコーディオン（開閉をなめらかに） ----
  document.querySelectorAll('details.faq').forEach((d) => {
    const sum = d.querySelector('summary'), body = d.querySelector('.faq-a');
    sum.addEventListener('click', (e) => {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        body.style.height = body.scrollHeight + 'px'; requestAnimationFrame(() => { body.style.height = '0px'; });
        d.classList.remove('opened');
        body.addEventListener('transitionend', () => { d.open = false; body.style.height = ''; }, { once: true });
      } else {
        d.open = true; d.classList.add('opened'); const h = body.scrollHeight; body.style.height = '0px';
        requestAnimationFrame(() => { body.style.height = h + 'px'; });
        body.addEventListener('transitionend', () => { body.style.height = ''; }, { once: true });
      }
    });
    if (d.open) d.classList.add('opened');
  });

  // ---- スマホの追従ボタン（ファーストビューを過ぎたら出す） ----
  const fc = document.getElementById('float-cta'), hero = document.querySelector('.hero-lux'), contact = document.getElementById('contact');
  if (fc && hero) {
    const upd = () => {
      const past = hero.getBoundingClientRect().bottom < 0;
      const atEnd = contact && contact.getBoundingClientRect().top < innerHeight;
      fc.classList.toggle('show', past && !atEnd);
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  }
})();

// セミナーボタン → 日程一覧へスクロールして光らせる
document.querySelectorAll('[data-to-schedule]').forEach((a) => a.addEventListener('click', (e) => {
  const t = document.getElementById('schedule'); if (!t) return;
  e.preventDefault();
  const box = t.parentElement;
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
}));

// 更新・戻る操作でも必ずファーストビューから（URLに #〜 を残さない）
(() => {
  const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  const go = window.__GO__ && document.getElementById(window.__GO__);
  if (go) {
    addEventListener('load', () => setTimeout(() => {
      const box = window.__GO__ === 'schedule' ? go.parentElement : go;
      box.scrollIntoView({ behavior: 'smooth', block: window.__GO__ === 'schedule' ? 'center' : 'start' });
      if (window.__GO__ === 'schedule') { box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
    }, 300));
  } else {
    addEventListener('load', toTop);
  }
  addEventListener('pageshow', (e) => { if (e.persisted) toTop(); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-to-schedule') || e.defaultPrevented) return;
    const id = a.getAttribute('href').slice(1);
    const t = id && document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
