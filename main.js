{
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const body = document.body;

  /* ---------- Split letters ---------- */
  $$('.split').forEach(el => {
    const text = el.textContent;
    el.textContent = '';
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'char';
      s.textContent = ch === ' ' ? ' ' : ch;
      s.style.transitionDelay = (i * 0.05) + 's';
      el.appendChild(s);
    });
  });

  /* ---------- Fit big type to its box ---------- */
  const fitEls = $$('[data-fit]');
  const fit = () => fitEls.forEach(el => {
    el.style.fontSize = '100px';
    const widest = Math.max(...$$('.split', el).map(s => {
      const line = s.parentElement;
      return s.getBoundingClientRect().width + (line === el ? 0 : parseFloat(getComputedStyle(line).paddingLeft) + parseFloat(getComputedStyle(line).paddingRight));
    }));
    const box = el.parentElement;
    const cs = getComputedStyle(box);
    const avail = (box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * +el.dataset.fit;
    if (widest > 0) el.style.fontSize = Math.min(+el.dataset.max, 100 * avail / widest) + 'px';
  });
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
  addEventListener('resize', fit);

  /* ---------- Loader ---------- */
  const num = $('#loadNum');
  const finish = () => { body.classList.remove('is-loading'); body.classList.add('is-loaded'); };
  if (reduce) finish();
  else {
    let n = 0, pageReady = document.readyState === 'complete';
    addEventListener('load', () => { pageReady = true; });
    const start = performance.now();
    const tick = now => {
      const t = now - start;
      const target = pageReady || t > 2600 ? 100 : Math.min(90, t / 12);
      n += (target - n) * 0.12;
      num.textContent = Math.round(n);
      if (n > 99.4) { num.textContent = 100; setTimeout(finish, 180); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Menu ---------- */
  const burger = $('#burger');
  burger.addEventListener('click', () => {
    const open = body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => {
    body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- Rotating word ---------- */
  const words = ['estrategia', 'contenido', 'marketing', 'comunicación'];
  const rot = $('.rot__word');
  let wi = 0;
  if (!reduce) setInterval(() => {
    rot.classList.add('out');
    setTimeout(() => {
      wi = (wi + 1) % words.length;
      rot.textContent = words[wi];
      rot.classList.remove('out');
      rot.classList.add('in');
      void rot.offsetWidth;
      rot.classList.remove('in');
    }, 450);
  }, 2200);

  /* ---------- Cursor ---------- */
  const cursor = $('.cursor');
  const cLabel = $('.cursor__label');
  if (finePointer && !reduce) {
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      cursor.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('mouseover', e => {
      const lab = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, .svc__item, .traits li');
      cursor.classList.toggle('is-label', !!lab);
      cursor.classList.toggle('is-big', !lab && !!link);
      cLabel.textContent = lab ? lab.dataset.cursor : '';
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal-up, .contact__big').forEach((el, i) => {
    if (el.classList.contains('reveal-up')) el.style.transitionDelay = ((i % 4) * 0.08) + 's';
    revealIO.observe(el);
  });

  /* ---------- Manifesto word highlight ---------- */
  const mani = $('#manifesto');
  const hl = ['conocer', 'entender', 'cliente,', 'solo.”'];
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  mani.innerHTML = mani.textContent.trim().split(/\s+/)
    .map(w => `<span class="w${hl.includes(w) ? ' hl' : ''}">${esc(w)}</span>`).join(' ');
  const maniWords = $$('.w', mani);

  /* ---------- Counters ---------- */
  const fmt = n => n.toLocaleString('es-AR');
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, to = +el.dataset.to;
      countIO.unobserve(el);
      if (reduce) { el.textContent = fmt(to); return; }
      const t0 = performance.now(), dur = 1800;
      const step = now => {
        const p = clamp((now - t0) / dur, 0, 1);
        el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 4))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });
  $$('.count').forEach(el => countIO.observe(el));

  /* ---------- Services floating image ---------- */
  const float = $('#svcFloat');
  const fImg = $('img', float);
  if (finePointer) {
    let fx = 0, fy = 0, tx = 0, ty = 0;
    $$('.svc__item').forEach(item => {
      item.addEventListener('mouseenter', () => { fImg.src = item.dataset.img; float.classList.add('on'); });
      item.addEventListener('mouseleave', () => float.classList.remove('on'));
    });
    addEventListener('mousemove', e => { tx = e.clientX + 160; ty = e.clientY; }, { passive: true });
    const fl = () => {
      fx += (tx - fx) * 0.12; fy += (ty - fy) * 0.12;
      float.style.left = fx + 'px'; float.style.top = fy + 'px';
      requestAnimationFrame(fl);
    };
    fl();
  }

  /* ---------- Lazy videos: play only when visible ---------- */
  const lazyVids = $$('video[data-src]');
  const vidIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const v = en.target;
      if (en.isIntersecting) {
        if (!v.src) v.src = v.dataset.src;
        if (!reduce) v.play().catch(() => {});
      } else v.pause();
    });
  }, { threshold: 0.25 });
  lazyVids.forEach(v => vidIO.observe(v));

  const cards = $$('.card');
  cards.forEach(c => { if (c.querySelector('video')) c.setAttribute('data-cursor', 'play'); });

  /* ---------- Photo wall ---------- */
  const photos = [
    ['paulroger-mesa', 'Paul Roger'], ['melina-1', 'Melina · Ginecología'], ['moda-duo', 'Moda urbana'], ['abogada-4', 'Abogada'],
    ['moda-gris', 'Moda urbana'], ['odonto-1', 'Odontología'], ['paulroger-mural', 'Paul Roger'], ['moda-retrato', 'Moda urbana'],
    ['melina-3', 'Melina · Ginecología'], ['abogada-5', 'Abogada'], ['arq-2', 'Arquitectura'], ['paulroger-trago', 'Paul Roger'],
    ['odonto-3', 'Odontología'], ['moda-detalle', 'Moda urbana'], ['abogada-3', 'Abogada'], ['melina-2', 'Melina · Ginecología'],
    ['paulroger-barra', 'Paul Roger'], ['moda-laptop', 'Moda urbana'], ['abogada-7', 'Abogada'], ['moda-auto', 'Moda urbana'],
    ['odonto-2', 'Odontología'], ['paulroger-retrato', 'Paul Roger'], ['abogada-2', 'Abogada'], ['melina-4', 'Melina · Ginecología'],
    ['arq-5', 'Arquitectura'], ['moda-remera', 'Moda urbana'], ['paulroger-mural-2', 'Paul Roger'], ['abogada-6', 'Abogada'],
    ['paulroger-flatlay', 'Paul Roger'], ['arq-1', 'Arquitectura'], ['ps-terraza', 'Piedra Serena'], ['lc-casa', 'La Cantera']
  ];
  const rows = $$('.wall__row');
  const half = Math.ceil(photos.length / 2);
  [photos.slice(0, half), photos.slice(half)].forEach((set, r) => {
    const tile = ([f, cap], dup) => `<button class="tile" type="button" data-cursor="ver" ${dup ? 'tabindex="-1" aria-hidden="true"' : `aria-label="Ampliar foto: ${esc(cap)}"`}>
      <img src="${f}.jpg" alt="${dup ? '' : 'Producción de fotos: ' + esc(cap)}" loading="lazy" draggable="false"><span>${esc(cap)}</span></button>`;
    rows[r].innerHTML = set.map(p => tile(p, false)).join('') + set.map(p => tile(p, true)).join('');
    rows[r].style.setProperty('--dur', (set.length * 5.5) + 's');
  });

  /* ---------- Client card slideshows ---------- */
  const shows = $$('.slides').map(el => {
    const imgs = $$('img', el);
    const dots = $('.slides__dots', el);
    dots.innerHTML = imgs.map(() => '<i></i>').join('');
    const st = { el, imgs, dots: $$('i', dots), i: 0, vis: false };
    const show = k => { st.i = k; imgs.forEach((im, j) => im.classList.toggle('on', j === k)); st.dots.forEach((d, j) => d.classList.toggle('on', j === k)); };
    st.show = show; show(0);
    return st;
  });
  const showIO = new IntersectionObserver(es => es.forEach(en => { const st = shows.find(x => x.el === en.target); if (st) st.vis = en.isIntersecting; }), { threshold: 0.3 });
  shows.forEach(st => showIO.observe(st.el));
  if (!reduce) setInterval(() => shows.forEach(st => { if (st.vis && st.imgs.length > 1) st.show((st.i + 1) % st.imgs.length); }), 3400);

  /* ---------- Project render slideshow ---------- */
  const pslides = $$('.pslide'), pthumbs = $$('.pthumb'), pbar = $('#pshowBar');
  let pi = 0, pt0 = performance.now(), pVis = false;
  const PDUR = 4200;
  const pgo = k => {
    pi = (k + pslides.length) % pslides.length; pt0 = performance.now();
    pslides.forEach((s, j) => s.classList.toggle('on', j === pi));
    pthumbs.forEach((t, j) => t.classList.toggle('on', j === pi));
    const th = pthumbs[pi]; if (th) th.parentElement.scrollTo({ left: th.offsetLeft - th.parentElement.clientWidth / 2 + th.clientWidth / 2, behavior: 'smooth' });
  };
  pthumbs.forEach((t, j) => t.addEventListener('click', () => pgo(j)));
  new IntersectionObserver(es => es.forEach(en => { pVis = en.isIntersecting; pt0 = performance.now(); }), { threshold: 0.3 }).observe($('#pshow'));
  const ploop = now => {
    if (pVis && !reduce) {
      const k = (now - pt0) / PDUR;
      pbar.style.width = Math.min(100, k * 100) + '%';
      if (k >= 1) pgo(pi + 1);
    }
    requestAnimationFrame(ploop);
  };
  requestAnimationFrame(ploop);

  /* ---------- Instagram reels ---------- */
  // Instagram embeds work once the site is online (GitHub Pages). Inside preview sandboxes they are blocked, so a designed card stays visible instead.
  const host = location.hostname;
  const canEmbed = /^https?:$/.test(location.protocol) && !/claude|anthropic/i.test(host);
  if (canEmbed) {
    const reelIO = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      reelIO.unobserve(en.target);
      const f = document.createElement('iframe');
      f.src = `https://www.instagram.com/reel/${en.target.dataset.reel}/embed/`;
      f.title = 'Reel de Instagram';
      f.loading = 'lazy';
      f.setAttribute('allowtransparency', 'true');
      f.setAttribute('scrolling', 'no');
      f.addEventListener('load', () => f.classList.add('ok'));
      en.target.appendChild(f);
    }), { rootMargin: '300px' });
    $$('[data-reel]').forEach(el => reelIO.observe(el));
  }

  /* ---------- Own videos: sound toggle ---------- */
  const soundBtns = $$('.own__sound');
  soundBtns.forEach(btn => btn.addEventListener('click', () => {
    const v = btn.parentElement.querySelector('video');
    const turnOn = v.muted;
    soundBtns.forEach(b => {
      const ov = b.parentElement.querySelector('video');
      ov.muted = true; b.setAttribute('aria-pressed', 'false');
      $('.own__txt', b).textContent = 'Activar sonido'; b.setAttribute('aria-label', 'Activar sonido');
    });
    if (turnOn) {
      if (!v.src) v.src = v.dataset.src;
      v.muted = false;
      v.play().catch(() => {});
      btn.setAttribute('aria-pressed', 'true');
      $('.own__txt', btn).textContent = 'Silenciar'; btn.setAttribute('aria-label', 'Silenciar');
    }
  }));

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg');
  let lastFocus = null;
  const openLb = (img, from) => {
    lastFocus = from;
    lbImg.src = img.src; lbImg.alt = img.alt;
    lb.hidden = false;
    $('#lbClose').focus();
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('.tile');
    if (t) { openLb($('img', t), t); return; }
    const sl = e.target.closest('.slides');
    if (sl) { openLb($('img.on', sl) || $('img', sl), sl); return; }
    const ps = e.target.closest('#pshow');
    if (ps) { openLb($('.pslide.on img', ps), ps); return; }
    const br = e.target.closest('.brand__img');
    if (br) openLb($('img', br), br);
  });
  const closeLb = () => { lb.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); };
  $('#lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  /* ---------- Copy mail ---------- */
  const copyBtn = $('#copyMail');
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('mailuciatodisco@gmail.com');
      copyBtn.textContent = '¡Copiado!';
    } catch (err) {
      copyBtn.textContent = 'mailuciatodisco@gmail.com';
    }
    setTimeout(() => { copyBtn.textContent = 'Copiar mail'; }, 2200);
  });

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Scroll-driven effects ---------- */
  const nav = $('.nav');
  const archImg = $('.hero__media-inner');
  const heroEl = $('.hero');
  if (finePointer && !reduce) heroEl.addEventListener('mousemove', e => {
    const r = heroEl.getBoundingClientRect();
    heroEl.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
    heroEl.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  });
  const reel = $('#reel'), reelFrame = $('#reelFrame');
  let ticking = false;
  const onScroll = () => {
    const vh = innerHeight, sy = scrollY;
    nav.classList.toggle('is-solid', sy > 40);

    if (!reduce) {
      if (sy < vh * 1.2) archImg.style.transform = `translateY(${sy * 0.12}px)`;

      // showreel: the frame opens up to full screen
      const rr = reel.getBoundingClientRect();
      const p = clamp(-rr.top / (vh * 0.6), 0, 1);
      reelFrame.style.setProperty('--ri', (14 * (1 - p)) + '%');
      reelFrame.style.setProperty('--rx', (18 * (1 - p)) + '%');
      reelFrame.style.setProperty('--rr', (32 * (1 - p)) + 'px');

      // stacked cards shrink as the next one arrives
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const top = parseFloat(getComputedStyle(c).top) || 80;
        const r = next.getBoundingClientRect().top;
        const k = clamp((vh - r) / (vh - top), 0, 1);
        c.style.transform = `scale(${1 - k * 0.06})`;
        c.style.filter = `brightness(${1 - k * 0.25})`;
      });
    }

    const mr = mani.getBoundingClientRect();
    const mp = reduce ? 1 : clamp((vh * 0.85 - mr.top) / (mr.height + vh * 0.35), 0, 1);
    const lit = Math.round(mp * maniWords.length);
    maniWords.forEach((w, i) => w.classList.toggle('on', i < lit));

    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
}
