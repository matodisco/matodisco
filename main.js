{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => n.toLocaleString('es-AR');
  const body = document.body;

  /* ================= SOUND (Web Audio, no files) ================= */
  const Snd = {
    ctx: null, on: false,
    enable() {
      try {
        // iPhone: play through the silent switch, like a video would
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.ctx.state !== 'running') this.ctx.resume();
        // unlock: a tiny silent buffer played inside the tap
        const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource();
        s.buffer = b; s.connect(this.ctx.destination); s.start(0);
        // older iPhones: a silent <audio> switches the audio session to "playback"
        if (!this.keep) {
          const n = 2205, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
          const w = (o, str) => [...str].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
          w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
          v.setUint32(24, 22050, true); v.setUint32(28, 44100, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
          this.keep = new Audio(URL.createObjectURL(new Blob([buf], { type: 'audio/wav' })));
          this.keep.loop = true; this.keep.setAttribute('playsinline', ''); this.keep.volume = 0.01;
        }
        this.keep.play().catch(() => {});
        this.on = true; syncToggle();
      } catch (e) { this.on = false; }
    },
    disable() { this.on = false; if (this.keep) this.keep.pause(); syncToggle(); },
    tone(freq, dur = .35, type = 'sine', vol = .16, delay = 0, slideTo) {
      if (!this.on || !this.ctx) return;
      const c = this.ctx, t = c.currentTime + delay;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + .012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05);
    },
    noise(dur = .5, from = 400, to = 3000, vol = .12, delay = 0) {
      if (!this.on || !this.ctx) return;
      const c = this.ctx, t = c.currentTime + delay;
      const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(); src.buffer = buf;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(c.destination); src.start(t); src.stop(t + dur);
    },
    bounce(i) { const f = [523, 659, 784, 988][i % 4]; this.tone(f, .28, 'sine', .18); this.tone(f * 2, .18, 'triangle', .05); },
    twinkle() { const notes = [1568, 1760, 2093, 2349, 2637]; this.tone(notes[Math.floor(Math.random() * notes.length)], .22, 'sine', .05); },
    whoosh(up = true) { this.noise(.55, up ? 300 : 2500, up ? 3200 : 300, .1); },
    pop() { this.tone(420, .12, 'sine', .2, 0, 900); this.tone(1200, .1, 'triangle', .05, .04); },
    tick() { this.tone(1400, .06, 'square', .025); },
    chime() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, .6, 'sine', .07, i * .07)); }
  };
  const toggle = $('#soundToggle');
  function syncToggle() {
    toggle.setAttribute('aria-pressed', Snd.on);
    toggle.setAttribute('aria-label', Snd.on ? 'Desactivar sonidos' : 'Activar sonidos');
    $('b', toggle).textContent = Snd.on ? 'Sonido activado' : 'Sonido';
    if (typeof syncReelAudio === 'function') syncReelAudio();
  }
  toggle.addEventListener('click', () => { if (Snd.on) Snd.disable(); else { Snd.enable(); Snd.chime(); } });

  /* ================= Split letters ================= */
  $$('.split').forEach(el => {
    const t = el.textContent; el.textContent = '';
    [...t].forEach((ch, i) => {
      const s = document.createElement('span'); s.className = 'char'; s.textContent = ch === ' ' ? ' ' : ch;
      s.style.transitionDelay = (2.9 + i * .04) + 's'; el.appendChild(s);
    });
  });
  $$('.contact__big .char').forEach((c, i) => c.style.transitionDelay = (i * .05) + 's');

  /* hero quote words */
  const hq = $('#heroQuote');
  const hqHl = ['conocer', 'entender', 'cliente,', 'solo.'];
  hq.innerHTML = hq.textContent.trim().split(/\s+/).map((w, i) => `<span class="w${hqHl.includes(w) ? ' hl' : ''}" style="transition-delay:${(.35 + i * .09).toFixed(2)}s">${esc(w)}</span>`).join(' ');

  /* signature drawing helper */
  const prepSig = (paths) => paths.map(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; return L; });
  const heroSigPaths = $$('.hero__sig path');
  const heroLens = prepSig(heroSigPaths);
  const drawHeroSig = () => heroSigPaths.forEach((p, i) => {
    p.style.transition = `stroke-dashoffset ${[1.1, .4, .6][i]}s cubic-bezier(.65,0,.35,1) ${[0, 1.1, 1.5][i]}s`;
    p.style.strokeDashoffset = 0;
  });

  /* ================= INTRO: bouncing star writes MT ================= */
  const intro = $('#intro');
  const reveal = () => {
    body.classList.add('is-loaded'); body.classList.remove('is-loading');
    Snd.whoosh(true);
    setTimeout(drawHeroSig, 400);
    setTimeout(() => intro && intro.remove(), 1300);
  };
  if (reduce || !intro) { if (intro) intro.remove(); body.classList.add('is-loaded'); body.classList.remove('is-loading'); heroSigPaths.forEach(p => p.style.strokeDashoffset = 0); }
  else {
    const hint = $('#introHint');
    const unlockIntro = () => { if (!Snd.on) Snd.enable(); hint.classList.add('off'); };
    intro.addEventListener('touchend', unlockIntro, { once: true });
    intro.addEventListener('click', unlockIntro, { once: true });
    const sig = $('#introSig'), paths = $$('.sig', sig), lens = prepSig(paths), star = $('#star');
    const toScreen = (p, len) => { const pt = p.getPointAtLength(len); const m = sig.getScreenCTM(); return { x: pt.x * m.a + pt.y * m.c + m.e, y: pt.x * m.b + pt.y * m.d + m.f }; };
    const place = (x, y) => { star.style.transform = `translate(${x}px,${y}px)`; };
    let lastTrail = 0;
    const trail = (x, y, now) => {
      if (now - lastTrail < 28) return; lastTrail = now;
      const t = document.createElement('i'); t.className = 'star__trail'; t.style.left = x + 'px'; t.style.top = y + 'px';
      intro.appendChild(t); setTimeout(() => t.remove(), 900);
    };
    const anim = (dur, fn) => new Promise(res => { const t0 = performance.now(); const step = now => { const k = clamp((now - t0) / dur, 0, 1); fn(k, now); if (k < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
    const wait = ms => new Promise(r => setTimeout(r, ms));
    (async () => {
      await wait(650);
      const start = toScreen(paths[0], 0);
      const W = innerWidth;
      // bounce in from the left, landing three times on an invisible floor
      const xs = [-40, start.x - (start.x + 40) * .58, start.x - (start.x + 40) * .25, start.x - (start.x + 40) * .08, start.x];
      const hs = [Math.min(innerHeight * .22, 170), 110, 60, 26];
      const ds = [520, 420, 320, 240];
      for (let i = 0; i < 4; i++) {
        await anim(ds[i], (k, now) => {
          const x = xs[i] + (xs[i + 1] - xs[i]) * k;
          const y = start.y - hs[i] * 4 * k * (1 - k) - (i === 0 ? hs[0] * (1 - k) * .6 : 0);
          place(x, y); trail(x, y, now);
        });
        Snd.bounce(i);
      }
      // write the signature
      const durs = [1250, 520, 720];
      for (let i = 0; i < paths.length; i++) {
        if (i > 0) { const a = toScreen(paths[i - 1], lens[i - 1]), b = toScreen(paths[i], 0); await anim(160, (k, now) => { const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 30; place(x, y); trail(x, y, now); }); }
        let tw = 0;
        await anim(durs[i], (k, now) => {
          const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          paths[i].style.strokeDashoffset = lens[i] * (1 - e);
          const pt = toScreen(paths[i], lens[i] * e); place(pt.x, pt.y); trail(pt.x, pt.y, now);
          if (now - tw > 110) { tw = now; Snd.twinkle(); }
        });
      }
      // the star flies away
      const end = toScreen(paths[2], lens[2]);
      Snd.whoosh(true);
      await anim(650, (k, now) => { const x = end.x + (W + 60 - end.x) * k * k, y = end.y - (end.y + 60) * k; place(x, y); trail(x, y, now); });
      intro.classList.add('is-done'); Snd.chime();
      await wait(650);
      reveal();
    })();
  }

  /* ================= Menu, cursor, reveal ================= */
  const burger = $('#burger');
  burger.addEventListener('click', () => { const o = body.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', o); });
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => { body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); }));

  const cursor = $('.cursor'), cLabel = $('.cursor__label');
  if (fine && !reduce) {
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cursor.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener('mouseover', e => {
      const lab = e.target.closest('[data-cursor]'); const link = e.target.closest('a, button, .svc li');
      cursor.classList.toggle('is-label', !!lab); cursor.classList.toggle('is-big', !lab && !!link);
      cLabel.textContent = lab ? lab.dataset.cursor : '';
    });
  }

  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });

  /* about lead highlight */
  const al = $('#aboutLead');
  const alHl = ['investigo', 'escucho.', 'resultados.'];
  al.innerHTML = al.textContent.trim().split(/\s+/).map(w => `<span class="w${alHl.includes(w) ? ' hl' : ''}">${esc(w)}</span>`).join(' ');
  const alWords = $$('.w', al);
  $$('#traits span, #traits i').forEach((el, k) => el.style.transitionDelay = (k * .09) + 's');

  /* ================= RESULTS: 3D ring ================= */
  const results = [
    { n: 200, pre: '+', suf: '', label: 'consultas', cap: 'En menos de 3 semanas, con una campaña en Meta Ads de presupuesto acotado.', img: 'resultado-meta-ads.jpg', deco: 'bars' },
    { n: 1500, pre: '+', suf: '%', label: 'de alcance', cap: 'En 3 meses, tras rediseñar la estrategia de contenido orgánico de un cliente: +161K cuentas alcanzadas.', img: 'resultado-alcance.jpg', deco: 'line' },
    { n: 281, pre: '+', suf: 'K', label: 'visualizaciones', cap: 'Orgánicas en ese mismo período, sin inversión publicitaria.', img: 'resultado-visualizaciones.jpg', deco: 'line' },
    { n: 2000, pre: '+', suf: '', label: 'seguidores', cap: 'En 120 días, partiendo de unos 300, con más de 26K interacciones y sin pauta.', img: 'resultado-seguidores.jpg', deco: 'bars' },
    { n: 50, pre: '', suf: 'K+', label: 'reproducciones', cap: 'En un solo Reel orgánico, y varios más por encima de las 20.000.', img: 'resultado-reel.jpg', deco: 'line' },
    { n: 6, pre: '', suf: '', label: 'profesionales', cap: 'Coordinados entre diseño, desarrollo, producción audiovisual y marketing.', img: 'resultado-equipo.jpg', deco: 'dots' }
  ];
  const deco = t => t === 'bars'
    ? `<svg class="face__deco" viewBox="0 0 400 120" preserveAspectRatio="none">${[20, 34, 30, 52, 64, 80, 98, 116].map((h, i) => `<rect x="${12 + i * 48}" y="${120 - h}" width="26" height="${h}" rx="6" fill="#c68fa8" opacity="${.25 + i * .07}"/>`).join('')}</svg>`
    : t === 'dots'
      ? `<svg class="face__deco" viewBox="0 0 400 120" preserveAspectRatio="none">${[60, 120, 180, 240, 300, 360].map((x, i) => `<circle cx="${x}" cy="${70 - Math.sin(i) * 20}" r="12" fill="#c68fa8" opacity=".5"/>`).join('')}</svg>`
      : `<svg class="face__deco" viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0 110 C 80 105, 140 90, 200 70 S 320 20, 400 6 L400 120 L0 120 Z" fill="#b7d1ed" opacity=".8"/><path d="M0 110 C 80 105, 140 90, 200 70 S 320 20, 400 6" fill="none" stroke="#985d79" stroke-width="3"/></svg>`;
  const ring = $('#ring'), rSec = $('#resultados'), rCap = $('#resultsCap'), rDots = $('#resultsDots');
  const N = results.length, STEP = 360 / N;
  rSec.style.setProperty('--n', N);
  ring.innerHTML = results.map((r, i) => `
    <div class="face" style="--fa:${i * STEP}deg">
      ${deco(r.deco)}
      <img src="${esc(r.img)}" alt="Captura del resultado: ${esc(r.label)}" loading="lazy">
      <div class="face__num">${esc(r.pre)}<span class="count" data-to="${r.n}">${fmt(r.n)}</span>${esc(r.suf)}</div>
      <div class="face__label">${esc(r.label)}</div>
    </div>`).join('');
  $$('img', ring).forEach(img => img.addEventListener('error', () => img.remove()));
  rDots.innerHTML = results.map(() => '<i></i>').join('');
  const faces = $$('.face', ring), dots = $$('i', rDots);
  const sizeRing = () => {
    const w = Math.min(innerWidth * .7, 440);
    const r = (w / 2) / Math.tan(Math.PI / N) * 1.15;
    ring.style.setProperty('--w', w + 'px'); ring.style.setProperty('--r', r + 'px');
  };
  sizeRing(); addEventListener('resize', sizeRing);
  const countUp = el => {
    const to = +el.dataset.to; if (reduce) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = now => { const k = clamp((now - t0) / 1300, 0, 1); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - k, 4)))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  let front = -1;
  const setFront = i => {
    if (i === front) return;
    const first = front === -1; front = i;
    faces.forEach((f, j) => f.classList.toggle('is-front', j === i));
    dots.forEach((d, j) => d.classList.toggle('on', j === i));
    rCap.classList.add('swap');
    setTimeout(() => { rCap.textContent = results[i].cap; rCap.classList.remove('swap'); }, first ? 0 : 220);
    countUp($('.count', faces[i]));
    if (!first) Snd.tick();
  };
  setFront(0);

  /* ================= Services ================= */
  const fl = $('#svcFloat'), flImg = $('img', fl);
  $$('#svc li').forEach(li => {
    li.addEventListener('mouseenter', () => { flImg.src = li.dataset.img; fl.classList.add('on'); });
    li.addEventListener('mouseleave', () => fl.classList.remove('on'));
    li.addEventListener('click', () => li.classList.toggle('open'));
  });
  if (fine) {
    let fx = 0, fy = 0, tx = 0, ty = 0;
    addEventListener('mousemove', e => { tx = e.clientX + 170; ty = e.clientY; }, { passive: true });
    const loop = () => { fx += (tx - fx) * .12; fy += (ty - fy) * .12; fl.style.left = fx + 'px'; fl.style.top = fy + 'px'; requestAnimationFrame(loop); };
    loop();
  }

  /* ================= Slideshows ================= */
  const slideshow = (wrap, imgs, ms, onChange) => {
    wrap.insertAdjacentHTML('beforeend', imgs.map((im, i) => `<img src="${esc(im.src)}" alt="${esc(im.alt)}" style="--pos:${im.pos || '50% 40%'}" ${i ? 'loading="lazy"' : ''}>`).join(''));
    const els = $$('img', wrap); let k = 0, vis = false, t0 = performance.now();
    const show = j => { k = j; els.forEach((e, n) => e.classList.toggle('on', n === k)); t0 = performance.now(); onChange && onChange(k, 0); };
    show(0);
    new IntersectionObserver(es => es.forEach(en => { vis = en.isIntersecting; t0 = performance.now(); }), { threshold: .3 }).observe(wrap);
    if (!reduce && els.length > 1) {
      const loop = now => { if (vis) { const p = (now - t0) / ms; onChange && onChange(k, p); if (p >= 1) show((k + 1) % els.length); } requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    return { current: () => els[k] };
  };
  const renders = [['ps-acceso', 'Acceso al complejo'], ['ps-frente', 'Piedra Serena · Hotel & Spa'], ['ps-pileta', 'Pileta infinita'], ['ps-terraza', 'Terrazas al atardecer'], ['ps-spa', 'Spa en la roca'], ['ps-yoga', 'Deck de yoga'], ['lc-camino', 'La Cantera · Residencias'], ['lc-casa', 'Residencia tipo']];
  const pcap = $('#pcaption'), pbar = $('#pbar');
  const pss = slideshow($('#pslides'), renders.map(([f, c]) => ({ src: f + '.jpg', alt: 'Render: ' + c, pos: '50% 50%' })), 4600, (k, p) => { if (p === 0) pcap.textContent = renders[k][1]; pbar.style.width = Math.min(100, p * 100) + '%'; });
  $('#pshow').addEventListener('click', () => openLb(pss.current()));

  /* ================= Clients ================= */
  const clients = [
    { tag: 'Gastronomía', t: 'Paul Roger', it: 'Brasas & Cocktail', video: 'paulroger.mp4', poster: 'poster-paulroger.jpg', d: 'Producción de contenido foto y video para el restaurante: concepto, puesta en escena, dirección de la sesión y edición de piezas para redes, con una estética editorial y mucha personalidad.', s: 'Concepto creativo · Fotografía · Video & Reels' },
    { tag: 'Sustentabilidad · Consultora', t: 'CR', it: 'consultora en sustentabilidad', imgs: [['cr-equipo', '50% 30%'], ['cr-duo', '50% 35%'], ['cr-sofa', '50% 30%'], ['cr-retrato', '55% 30%'], ['cr-trio', '50% 30%'], ['cr-grupo', '50% 35%']], d: 'Sesión de fotos institucional para una consultora en sustentabilidad de Palermo: retratos del equipo, escenas de trabajo y fotos grupales en su espacio, para comunicar una cultura cercana, profesional y con propósito.', s: 'Dirección de arte · Fotografía institucional · Retratos de equipo' },
    { tag: 'Salud · Ginecología', t: 'Melina', it: 'ginecóloga', imgs: [['melina-3', '50% 22%'], ['melina-1', '50% 30%'], ['melina-2', '50% 30%'], ['melina-4', '50% 25%']], d: 'Sesión de marca personal para comunicar cercanía y profesionalismo: una paleta rosa propia, retratos y fotos de consulta pensadas para explicar y generar confianza en redes.', s: 'Marca personal · Dirección de arte · Fotografía' },
    { tag: 'Salud · Odontología', t: 'Consultorio', it: 'odontológico', imgs: [['odonto-3', '50% 40%'], ['odonto-2', '50% 45%'], ['odonto-1', '50% 22%']], d: 'Fotos de la profesional, del consultorio y de los tratamientos en acción, para mostrar el espacio y la experiencia del paciente con una estética limpia y luminosa.', s: 'Retrato profesional · Espacio · Tratamientos' },
    { tag: 'Servicios profesionales', t: 'Abogada', it: 'marca personal', imgs: [['abogada-5', '50% 35%'], ['abogada-2', '50% 30%'], ['abogada-4', '50% 22%'], ['abogada-1', '50% 25%']], d: 'Sesión para construir una imagen profesional, segura y accesible: retratos, escenas de trabajo y fotos de apoyo para su web y sus redes.', s: 'Marca personal · Fotografía · Contenido' },
    { tag: 'Arquitectura', t: 'Estudio de', it: 'arquitectura', imgs: [['arq-5', '50% 25%'], ['arq-1', '50% 25%'], ['arq-2', '50% 25%']], d: 'Retratos y escenas con planos y renders para un estudio de arquitectos: una estética sobria y editorial, a la altura de su trabajo.', s: 'Retrato editorial · Dirección de arte · Fotografía' },
    { tag: 'Moda urbana', t: 'Marcas', it: 'de ropa', imgs: [['moda-remera', '50% 50%'], ['moda-duo', '50% 25%'], ['moda-auto', '50% 30%'], ['moda-gris', '50% 25%'], ['moda-retrato', '50% 22%'], ['moda-laptop', '50% 25%']], d: 'Producción de lookbook y fotos de producto para marcas de ropa: locaciones, modelos y piezas listas para e-commerce y redes.', s: 'Lookbook · Producto · Contenido' },
    { tag: 'Real estate', t: 'Inmobiliaria', it: 'Casa Quinta', video: 'casaquinta.mp4', poster: 'poster-casaquinta.jpg', d: 'Video de presentación para una propiedad en venta en Arturo Seguí: recorrido, ritmo y tipografía pensados para que el espacio se sienta antes de visitarlo.', s: 'Filmación · Edición · Motion de textos' }
  ];
  const cWrap = $('#clients');
  cWrap.innerHTML = clients.map(c => `
    <article class="client">
      <div class="client__bg" data-cursor="${c.video ? 'play' : 'ver'}">${c.video ? `<video muted loop playsinline preload="none" poster="${esc(c.poster)}" data-src="${esc(c.video)}"></video>` : ''}</div>
      <div class="client__shade"></div>
      <div class="client__copy">
        <span class="client__tag copy-in">${esc(c.tag)}</span>
        <h3 class="copy-in">${esc(c.t)} <em>${esc(c.it)}</em></h3>
        <p class="copy-in">${esc(c.d)}</p>
        <p class="client__skills copy-in">${esc(c.s)}</p>
      </div>
    </article>`).join('');
  const panels = $$('.client', cWrap);
  const shows = panels.map((p, i) => clients[i].imgs ? slideshow($('.client__bg', p), clients[i].imgs.map(([f, pos]) => ({ src: f + '.jpg', alt: `${clients[i].t} ${clients[i].it}`, pos })), 3600) : null);
  panels.forEach((p, i) => $('.client__bg', p).addEventListener('click', () => shows[i] && openLb(shows[i].current())));
  const pio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) en.target.classList.add('in'); }), { threshold: .45 });
  panels.forEach(p => pio.observe(p));
  $$('.brandfull').forEach(b => { io.observe(b); b.addEventListener('click', () => openLb($('img', b))); });

  /* ================= REELS: 3D phone feed ================= */
  const feedData = [
    { kind: 'video', src: 'propio-presencia.mp4', poster: 'poster-propio-presencia.jpg', title: 'Contenido propio', sub: 'Idea, guion, edición y en cámara.', now: 'Contenido propio · idea, edición y en cámara' },
    { kind: 'video', src: 'propio-agenda.mp4', poster: 'poster-propio-agenda.jpg', title: 'Contenido propio', sub: 'Un día de trabajo, contado en un reel.', now: 'Contenido propio · un día de trabajo' },
    { kind: 'ig', id: 'DcBUsQdxWC7', title: 'Reel de cliente', sub: 'Alto alcance orgánico.', now: 'Reel de cliente · alto alcance' },
    { kind: 'ig', id: 'DbI6AmSxnMb', title: 'Reel de cliente', sub: 'Alto alcance orgánico.', now: 'Reel de cliente · alto alcance' },
    { kind: 'ig', id: 'Df_AJUSBs2F', title: 'Reel de cliente', sub: 'Alto alcance orgánico.', now: 'Reel de cliente · alto alcance' },
    { kind: 'ig', id: 'De2raNMsgNs', title: 'Reel de cliente', sub: 'Alto alcance orgánico.', now: 'Reel de cliente · alto alcance' }
  ];
  const canEmbed = /^https?:$/.test(location.protocol) && !/claude|anthropic/i.test(location.hostname);
  const icon = { heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-10-9.3C.3 8.4 2.2 4.5 6 4.5c2.2 0 3.6 1.2 4.4 2.4h3.2C14.4 5.7 15.8 4.5 18 4.5c3.8 0 5.7 3.9 4 7.2C19.5 16.4 12 21 12 21z"/></svg>', chat: '<svg viewBox="0 0 24 24"><path d="M12 3C6.5 3 2 6.9 2 11.6c0 2.4 1.2 4.6 3.1 6.1L4 22l4.6-2.3c1.1.3 2.2.5 3.4.5 5.5 0 10-3.9 10-8.6S17.5 3 12 3z"/></svg>', share: '<svg viewBox="0 0 24 24"><path d="M21 3 2.5 10.6l7 2.4L19 5.5l-8 9 .5 7L15 15l6-12z"/></svg>', sound: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>' };
  const feed = $('#feed'), screen = $('#screen');
  feed.innerHTML = feedData.map((r, i) => `
    <div class="feed__item" data-i="${i}">
      ${r.kind === 'video'
        ? `<video muted loop playsinline preload="none" poster="${esc(r.poster)}" data-feed-src="${esc(r.src)}"></video>`
        : `<div class="feed__fallback"><span class="feed__play">▶</span><b>Reel de cliente</b><small>alto alcance orgánico</small><a href="https://www.instagram.com/reel/${esc(r.id)}/" target="_blank" rel="noopener">Ver en Instagram ↗</a></div>`}
      <div class="feed__ui">
        <button type="button" class="js-like" aria-label="Me gusta">${icon.heart}<span>Me gusta</span></button>
        <button type="button" aria-label="Comentarios">${icon.chat}<span>Comentar</span></button>
        ${r.kind === 'video' ? `<button type="button" class="js-mute" aria-label="Sonido del video">${icon.sound}<span>Sonido</span></button>` : `<a href="https://www.instagram.com/reel/${esc(r.id)}/" target="_blank" rel="noopener" aria-label="Abrir en Instagram" style="display:flex;flex-direction:column;align-items:center;font-size:11px;font-weight:700;color:#fff;text-decoration:none">${icon.share}<span>Abrir</span></a>`}
      </div>
      <div class="feed__meta"><b>@mailentodisco</b><span>${esc(r.title)} · ${esc(r.sub)}</span></div>
    </div>`).join('');
  const items = $$('.feed__item', feed), reelNow = $('#reelNow');
  let cur = 0, sceneVisible = false, lastUser = 0;
  const videoOf = i => $('video', items[i]);
  window.syncReelAudio = () => { const v = videoOf(cur); if (v) v.muted = !(Snd.on && sceneVisible); };
  const activate = i => {
    items.forEach((it, j) => { const v = $('video', it); if (v && j !== i) v.pause(); });
    const it = items[i], r = feedData[i];
    const v = $('video', it);
    if (v) { if (!v.src) v.src = v.dataset.feedSrc; v.muted = !(Snd.on && sceneVisible); if (sceneVisible && !reduce) v.play().catch(() => {}); }
    if (r.kind === 'ig' && canEmbed && !$('iframe', it)) {
      const f = document.createElement('iframe'); f.src = `https://www.instagram.com/reel/${r.id}/embed/`; f.title = 'Reel de Instagram'; f.setAttribute('scrolling', 'no');
      f.addEventListener('load', () => f.classList.add('ok')); it.insertBefore(f, $('.feed__ui', it));
    }
    reelNow.textContent = r.now;
  };
  const go = (i, user) => {
    i = (i + items.length) % items.length; if (i === cur) return;
    cur = i; feed.style.transform = `translateY(${-i * 100}%)`;
    Snd.whoosh(true); activate(i);
    if (user) lastUser = performance.now();
  };
  activate(0);
  $('#feedUp').addEventListener('click', () => go(cur - 1, true));
  $('#feedDown').addEventListener('click', () => go(cur + 1, true));
  let wheelLock = 0;
  screen.addEventListener('wheel', e => { e.preventDefault(); const now = performance.now(); if (now - wheelLock < 700 || Math.abs(e.deltaY) < 12) return; wheelLock = now; go(cur + (e.deltaY > 0 ? 1 : -1), true); }, { passive: false });
  let sy = null;
  screen.addEventListener('pointerdown', e => { sy = e.clientY; });
  addEventListener('pointerup', e => { if (sy === null) return; const dy = e.clientY - sy; sy = null; if (Math.abs(dy) > 40) go(cur + (dy < 0 ? 1 : -1), true); });
  const hearts = $('#hearts');
  const burst = (x, y) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.classList.add('heart'); s.innerHTML = '<path d="M12 21s-7.5-4.6-10-9.3C.3 8.4 2.2 4.5 6 4.5c2.2 0 3.6 1.2 4.4 2.4h3.2C14.4 5.7 15.8 4.5 18 4.5c3.8 0 5.7 3.9 4 7.2C19.5 16.4 12 21 12 21z"/>';
    s.style.left = x + 'px'; s.style.top = y + 'px'; hearts.appendChild(s); setTimeout(() => s.remove(), 1000); Snd.pop();
  };
  screen.addEventListener('dblclick', e => { const r = screen.getBoundingClientRect(); burst(e.clientX - r.left, e.clientY - r.top); const b = $('.js-like', items[cur]); b && b.classList.add('liked'); });
  $$('.js-like', feed).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); b.classList.toggle('liked'); if (b.classList.contains('liked')) { const r = screen.getBoundingClientRect(); burst(r.width / 2, r.height / 2); } }));
  $$('.js-mute', feed).forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); const v = $('video', b.closest('.feed__item'));
    if (!Snd.on) Snd.enable(); else if (!v.muted) { v.muted = true; return; }
    v.muted = false; v.play().catch(() => {});
  }));
  addEventListener('keydown', e => {
    if (!sceneVisible) return;
    if (e.key === 'ArrowDown') { go(cur + 1, true); } if (e.key === 'ArrowUp') { go(cur - 1, true); }
  });
  // the finger swipes on its own when nobody is touching
  const finger = $('#finger');
  const autoSwipe = () => {
    if (reduce || !sceneVisible || performance.now() - lastUser < 9000 || document.hidden) return;
    finger.classList.remove('swipe'); void finger.offsetWidth; finger.classList.add('swipe');
    setTimeout(() => go(cur + 1), 620);
  };
  setInterval(autoSwipe, 6200);
  const scene = $('#phoneScene'), phone3d = $('#phone3d');
  new IntersectionObserver(es => es.forEach(en => {
    sceneVisible = en.isIntersecting;
    const v = videoOf(cur);
    if (v) { if (sceneVisible) { if (!v.src) v.src = v.dataset.feedSrc; v.muted = !Snd.on; v.play().catch(() => {}); } else v.pause(); }
    if (sceneVisible) setTimeout(autoSwipe, 2500);
  }), { threshold: .45 }).observe(scene);
  if (fine) {
    scene.addEventListener('mousemove', e => {
      const r = scene.getBoundingClientRect(); const mx = (e.clientX - r.left) / r.width - .5, my = (e.clientY - r.top) / r.height - .5;
      phone3d.style.setProperty('--py', (-10 + mx * 24) + 'deg'); phone3d.style.setProperty('--px', (4 - my * 14) + 'deg'); phone3d.style.setProperty('--pz', '0deg');
    });
    scene.addEventListener('mouseleave', () => { phone3d.style.removeProperty('--py'); phone3d.style.removeProperty('--px'); phone3d.style.removeProperty('--pz'); });
  }

  /* ================= Lazy videos ================= */
  const vio = new IntersectionObserver(es => es.forEach(en => {
    const v = en.target;
    if (en.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!reduce) v.play().catch(() => {}); } else v.pause();
  }), { threshold: .2 });
  $$('video[data-src]').forEach(v => vio.observe(v));

  /* ================= Devices ================= */
  const dev = $('#devices'), laptop = $('.laptop', dev), dphone = $('.phone', dev);
  let mx = 0, my = 0;
  if (fine) dev.addEventListener('mousemove', e => { const r = dev.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; requestTick(); });
  dev.addEventListener('mouseleave', () => { mx = 0; my = 0; requestTick(); });
  dev.addEventListener('click', () => window.open('https://kairossalud.github.io', '_blank', 'noopener'));

  /* ================= Wall ================= */
  const wall = ['cr-equipo', 'paulroger-mesa', 'melina-1', 'ps-pileta', 'moda-duo', 'abogada-4', 'cr-duo', 'odonto-1', 'paulroger-mural', 'arq-1', 'lc-casa', 'moda-retrato',
    'cr-sofa', 'melina-3', 'abogada-5', 'paulroger-trago', 'ps-terraza', 'odonto-3', 'cr-trio', 'moda-gris', 'arq-5', 'paulroger-barra', 'abogada-2', 'cr-retrato', 'moda-auto', 'melina-2'];
  const rows = $$('.wall__row'), half = Math.ceil(wall.length / 2);
  [wall.slice(0, half), wall.slice(half)].forEach((set, r) => {
    const tile = (f, dup) => `<button class="tile" type="button" data-cursor="ver" ${dup ? 'tabindex="-1" aria-hidden="true"' : 'aria-label="Ampliar foto"'}><img src="${f}.jpg" alt="" loading="lazy" draggable="false"></button>`;
    rows[r].innerHTML = set.map(f => tile(f)).join('') + set.map(f => tile(f, true)).join('');
    rows[r].style.setProperty('--dur', (set.length * 5.5) + 's');
  });

  /* ================= Lightbox, copy ================= */
  const lb = $('#lightbox'), lbImg = $('#lbImg'); let lastF = null;
  function openLb(img) { if (!img) return; lastF = document.activeElement; lbImg.src = img.src; lbImg.alt = img.alt || ''; lb.hidden = false; $('#lbClose').focus(); }
  const closeLb = () => { lb.hidden = true; if (lastF && lastF.focus) lastF.focus(); };
  document.addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) openLb($('img', t)); });
  $('#lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });
  const cm = $('#copyMail');
  cm.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('mailuciatodisco@gmail.com'); cm.textContent = '¡Copiado!'; Snd.pop(); }
    catch (err) { cm.textContent = 'mailuciatodisco@gmail.com'; }
    setTimeout(() => cm.textContent = 'Copiar mail', 2200);
  });
  $('#year').textContent = new Date().getFullYear();

  /* ================= Scroll ================= */
  const nav = $('#nav'), helloImg = $('.hello__img'), reel = $('#reel'), reelFrame = $('#reelFrame');
  let ticking = false;
  function requestTick() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  function onScroll() {
    const vh = innerHeight, y = scrollY;
    nav.classList.toggle('is-solid', y > 40);

    // ring
    const rr = rSec.getBoundingClientRect(), span = rSec.offsetHeight - vh;
    const p = clamp(-rr.top / span, 0, 1);
    const pos = p * (N - 1), base = Math.floor(pos), f = pos - base;
    const snap = f < .25 ? 0 : f > .75 ? 1 : (f - .25) / .5;
    const eased = snap < .5 ? 4 * snap ** 3 : 1 - Math.pow(-2 * snap + 2, 3) / 2;
    ring.style.setProperty('--a', (-(base + eased) * STEP) + 'deg');
    setFront(clamp(Math.round(base + eased), 0, N - 1));

    if (!reduce) {
      const hr = helloImg.parentElement.getBoundingClientRect();
      if (hr.bottom > 0 && hr.top < vh) helloImg.style.transform = `translateY(${(-hr.top) * .15}px)`;
      const r = reel.getBoundingClientRect(), k = clamp(-r.top / (vh * .7), 0, 1);
      reelFrame.style.setProperty('--ri', (16 * (1 - k)) + '%'); reelFrame.style.setProperty('--rx', (22 * (1 - k)) + '%'); reelFrame.style.setProperty('--rr', (28 * (1 - k)) + 'px');
      panels.forEach((pn, i) => { const nx = panels[i + 1]; if (!nx) return; const t = clamp((vh - nx.getBoundingClientRect().top) / vh, 0, 1); pn.style.transform = `scale(${1 - t * .06})`; pn.style.filter = `brightness(${1 - t * .45})`; });
      const dr = dev.getBoundingClientRect(), dk = clamp((vh - dr.top) / (vh * .9), 0, 1), e = 1 - Math.pow(1 - dk, 3);
      laptop.style.setProperty('--rx', (18 * (1 - e) + my * -6) + 'deg'); laptop.style.setProperty('--ry', (-14 * (1 - e) + mx * 8) + 'deg'); laptop.style.setProperty('--ty', (40 * (1 - e)) + 'px');
      dphone.style.setProperty('--pyy', (80 * (1 - e) + my * 10) + 'px'); dphone.style.setProperty('--pr', (8 * (1 - e) + mx * 4) + 'deg');
      dev.classList.toggle('float', e > .98);
    }
    const ar = al.getBoundingClientRect(), ap = reduce ? 1 : clamp((vh * .85 - ar.top) / (ar.height + vh * .35), 0, 1);
    const lit = Math.round(ap * alWords.length); alWords.forEach((w, i) => w.classList.toggle('on', i < lit));
    ticking = false;
  }
  addEventListener('scroll', requestTick, { passive: true });
  addEventListener('resize', requestTick);
  $$('.reveal-up, .contact__big, .traits').forEach((el, k) => { if (el.classList.contains('reveal-up')) el.style.transitionDelay = ((k % 4) * .08) + 's'; io.observe(el); });
  onScroll();

/* ---- Formación: abrir el moño ---- */
(() => {
  document.querySelectorAll('.gift').forEach(g => {
    const head = g.querySelector('.gift__head');
    head.addEventListener('click', () => {
      const open = !g.classList.contains('is-open');
      g.classList.toggle('is-open', open);
      head.setAttribute('aria-expanded', String(open));
      const hint = g.querySelector('.gift__hint');
      if (open) {
        if (typeof Snd !== 'undefined' && Snd.on) { Snd.whoosh(false); setTimeout(() => Snd.chime(), 250); }
        const tie = g.querySelector('.bow').getBoundingClientRect(), box = g.getBoundingClientRect();
        const cx = tie.left + tie.width / 2 - box.left, cy = tie.top + tie.height / 2 - box.top;
        for (let k = 0; k < 16; k++) {
          const c = document.createElement('span');
          c.className = 'confetti' + (k % 3 === 0 ? ' s' : ''); c.textContent = '✦';
          const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 110;
          c.style.left = cx + 'px'; c.style.top = cy + 'px';
          c.style.setProperty('--dx', Math.cos(a) * d + 'px'); c.style.setProperty('--dy', Math.sin(a) * d - 30 + 'px');
          c.style.setProperty('--rot', (Math.random() * 360 - 180) + 'deg');
          g.appendChild(c); setTimeout(() => c.remove(), 1100);
        }
      } else if (typeof Snd !== 'undefined' && Snd.on) Snd.pop();
    });
  });
})();
}
