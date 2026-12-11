/* ═══════════════════════════════════════════════════════════════════════
   QXEye · el ojito de las casillas de contraseña del Instituto Quimera
   · Cerrado mientras la contraseña está oculta.
   · Al pulsarlo: frunce la ceja (se enoja por el piquete), parpadea muy rápido,
     tiembla, suelta una lagrimita y se queda rojo cinco segundos; luego vuelve a blanco.
   · Abierto: parpadea como un ojo humano y su pupila sigue al puntero.
   · Al pulsarlo de nuevo se cierra y la contraseña se oculta otra vez.
   Uso: QXEye.attach(contenedor)  → añade el ojo a cada input[type=password]
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  if (window.QXEye) return;
  const CSS = `
  .qx-pw { position: relative; display: flex; width: 100%; }
  .qx-pw > input { flex: 1; min-width: 0; padding-right: 50px !important; box-sizing: border-box; }
  .qx-eye { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: 40px; height: 36px; padding: 0; border: 0; border-radius: 8px; background: transparent; cursor: pointer; display: grid; place-items: center; -webkit-tap-highlight-color: transparent; }
  .qx-eye:hover, .qx-eye:focus-visible { background: rgba(143, 213, 225, .12); outline: none; }
  .qx-eye svg { width: 32px; height: 34px; overflow: visible; }
  .qx-eye .ey-white { fill: #f3ede2; transition: fill .6s ease; }
  .qx-eye.ey-red .ey-white { fill: #ff8f86; transition: fill .15s ease; }
  .qx-eye .ey-veins { opacity: 0; transition: opacity .6s ease; }
  .qx-eye.ey-red .ey-veins { opacity: 1; transition: opacity .15s ease; }
  .qx-eye .ey-lid { fill: #2a2117; }
  .qx-eye .ey-rim { fill: none; stroke: #c79a55; stroke-width: 1.3; }
  .qx-eye.ey-on .ey-rim { stroke: #8fd5e1; }
  .qx-eye.ey-red .ey-rim { stroke: #ff6a5c; }
  .qx-eye .ey-lash path { fill: none; stroke: #e3c27f; stroke-width: 1.25; stroke-linecap: round; }
  .qx-eye .ey-brow { fill: none; stroke: #3a2a18; stroke-width: 2.4; stroke-linecap: round; }
  .qx-eye.ey-on .ey-brow { stroke: #e3c27f; }
  .qx-eye.ey-mad .ey-brow { stroke: #ff6a5c; }
  .qx-eye .ey-vein { fill: none; stroke: #ff4d3d; stroke-width: 1.1; stroke-linecap: round; opacity: 0; }
  .qx-eye .ey-tear { fill: #9fdcff; stroke: #e8f7ff; stroke-width: .4; opacity: 0; }
  `;
  let N = 0;
  const L = { list: [], raf: 0, mx: innerWidth / 2, my: innerHeight / 2, wired: false };
  const SVG = (id) => `<svg viewBox="0 -9 28 36" aria-hidden="true"><defs><clipPath id="${id}"><path d="M1.6 10 Q14 -1.6 26.4 10 Q14 21.6 1.6 10Z"/></clipPath></defs>
    <path class="ey-brow" d="M4.2 -3.2 Q14 -8.2 23.8 -3.2"/>
    <g class="ey-vein"><path d="M24.6 -7.4 l1.2 1.2 M27.2 -7.4 l-1.2 1.2 M24.6 -4.6 l1.2 -1.2 M27.2 -4.6 l-1.2 -1.2"/></g>
    <path class="ey-white" d="M1.6 10 Q14 -1.6 26.4 10 Q14 21.6 1.6 10Z"/>
    <g clip-path="url(#${id})">
      <g class="ey-veins" stroke="#d4302a" stroke-width=".55" fill="none" stroke-linecap="round"><path d="M2.6 10 q2.4 -1 3.6 .4 q1 1.4 2.4 .6"/><path d="M3.4 12 q2 .2 3 1.6"/><path d="M25.4 10 q-2.4 -1 -3.6 .5 q-1 1.2 -2.3 .4"/><path d="M24.6 12.2 q-2 .3 -3 1.5"/><path d="M5 7.4 q1.6 .2 2.4 1.4"/><path d="M23 7.4 q-1.6 .3 -2.3 1.3"/></g>
      <g class="ey-iris"><circle cx="14" cy="10" r="4.7" fill="#2b93a8"/><circle cx="14" cy="10" r="4.7" fill="none" stroke="#0e4a57" stroke-width=".8"/><circle cx="14" cy="10" r="2.2" fill="#06090d"/><circle cx="15.6" cy="8.4" r="1" fill="#fff" opacity=".9"/></g>
      <path class="ey-lid" d="M-2 -24 H30 V15.6 Q14 22.4 -2 15.6Z"/></g>
    <path class="ey-rim" d="M1.6 10 Q14 -1.6 26.4 10 Q14 21.6 1.6 10Z"/>
    <g class="ey-lash"><path d="M1.8 15.7 Q14 22.2 26.2 15.7"/><path d="M6 17.6 l-1.2 2.2 M10 18.9 l-.6 2.4 M14 19.3 v2.5 M18 18.9 l.6 2.4 M22 17.6 l1.2 2.2"/></g>
    <path class="ey-tear" d="M0 -2.6 C1.8 .2 1.9 2.2 0 2.4 C-1.9 2.2 -1.8 .2 0 -2.6Z"/></svg>`;
  const POKE = [[0, 0], [70, .45], [140, 0], [230, .6], [300, .05], [390, .75], [450, .15], [560, .85], [620, .3], [760, 1], [830, .5], [920, 1], [1100, 1]];
  const pokeAt = (ms) => { for (let i = 1; i < POKE.length; i++) if (ms <= POKE[i][0]) { const [a, va] = POKE[i - 1], [b, vb] = POKE[i]; return va + (vb - va) * ((ms - a) / (b - a)); } return 1; };
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function css() { if (document.getElementById('qx-eye-css')) return; const st = document.createElement('style'); st.id = 'qx-eye-css'; st.textContent = CSS; document.head.appendChild(st); }
  function attach(root) {
    css(); L.list = L.list.filter((e) => document.contains(e.btn));
    (root || document).querySelectorAll('input[type=password]').forEach((inp) => {
      if (inp.dataset.qxEye) return; inp.dataset.qxEye = '1';
      const wrap = document.createElement('span'); wrap.className = 'qx-pw'; inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp);
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'qx-eye'; btn.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-label', 'Mostrar la contraseña'); btn.title = 'Mostrar la contraseña';
      btn.innerHTML = SVG('qxEyeClip' + (++N)); wrap.appendChild(btn);
      const q = (s) => btn.querySelector(s);
      const e = { btn, inp, svg: btn.firstElementChild, lid: q('.ey-lid'), lash: q('.ey-lash'), iris: q('.ey-iris'), brow: q('.ey-brow'), vein: q('.ey-vein'), tear: q('.ey-tear'),
        state: 'closed', open: 0, t0: 0, pokeT: -1e9, next: 0, blinkT: -1, ix: 0, iy: 0, mad: 0 };
      btn.addEventListener('mousedown', (ev) => ev.preventDefault());
      btn.addEventListener('click', () => toggle(e));
      L.list.push(e); draw(e, performance.now());
    });
    if (!L.wired) { L.wired = true; addEventListener('pointermove', (ev) => { L.mx = ev.clientX; L.my = ev.clientY; }, { passive: true }); }
  }
  function label(e, on) { e.inp.type = on ? 'text' : 'password'; e.btn.setAttribute('aria-pressed', on ? 'true' : 'false'); const t = on ? 'Ocultar la contraseña' : 'Mostrar la contraseña'; e.btn.setAttribute('aria-label', t); e.btn.title = t; e.btn.classList.toggle('ey-on', on); }
  function toggle(e) {
    const now = performance.now();
    if (e.state === 'closed' || e.state === 'closing') { e.state = 'poke'; e.t0 = e.pokeT = now; label(e, true); }
    else { e.state = 'closing'; e.t0 = now; label(e, false); }
    if (!L.raf) L.raf = requestAnimationFrame(loop);
  }
  function loop(now) {
    L.raf = 0; let alive = false;
    for (const e of L.list) {
      if (!document.contains(e.btn)) continue;
      const ms = now - e.t0, pk = now - e.pokeT; let shake = 0;
      if (e.state === 'poke') { e.open = pokeAt(ms); shake = ms < 900 ? Math.sin(ms * .09) * 1.3 * (1 - ms / 900) : 0; if (ms > 1100) { e.state = 'open'; e.next = now + 1500 + Math.random() * 2000; } }
      else if (e.state === 'closing') { e.open = Math.max(0, 1 - ms / 170); if (ms > 170) { e.state = 'closed'; e.open = 0; } }
      else if (e.state === 'open') {
        if (e.blinkT < 0 && now > e.next) e.blinkT = now;
        if (e.blinkT >= 0) { const b = now - e.blinkT; e.open = b < 75 ? 1 - b / 75 : b < 170 ? (b - 75) / 95 : 1; if (b >= 170) { e.blinkT = -1; e.next = now + (Math.random() < .18 ? 260 : 2200 + Math.random() * 3600); } }
        else e.open = 1;
      }
      /* enojo, ojo rojo (5 s) y lagrimita después del piquete */
      const red = pk < 5000 && e.state !== 'closed', mad = pk < 4600 ? sm(0, 120, pk) : 1 - sm(4600, 5400, pk);
      e.mad = e.state === 'closed' ? Math.max(0, e.mad - .08) : Math.max(0, mad);
      e.btn.classList.toggle('ey-red', red); e.btn.classList.toggle('ey-mad', e.mad > .3);
      if (e.state !== 'closed' || e.mad > 0 || pk < 3200) alive = true;
      const rc = e.btn.getBoundingClientRect(), dx = L.mx - (rc.left + rc.width / 2), dy = L.my - (rc.top + rc.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
      const tx = e.state === 'poke' ? Math.sin(now * .05) * 1.6 : dx / d * 4.2 * k, ty = e.state === 'poke' ? Math.cos(now * .043) * .9 : dy / d * 2.2 * k;
      e.ix += (tx - e.ix) * .25; e.iy += (ty - e.iy) * .25;
      draw(e, now, shake, pk);
    }
    if (alive) L.raf = requestAnimationFrame(loop);
  }
  function draw(e, now, shake = 0, pk = 1e9) {
    const y = -15.2 * e.open;
    e.lid.setAttribute('transform', `translate(0 ${y.toFixed(2)})`);
    e.lash.setAttribute('transform', `translate(0 ${(y * 1.04).toFixed(2)})`);
    e.lash.style.opacity = e.open > .92 ? 0 : 1;
    e.iris.setAttribute('transform', `translate(${e.ix.toFixed(2)} ${e.iy.toFixed(2)})`);
    /* ceja: relajada arriba; enojada baja y se inclina hacia el lado de la «nariz» (izquierda) */
    const m = e.mad, by = -1.2 * (1 - e.open) + 2.6 * m + (e.open < .5 ? 1.6 : 0) * (1 - m), rot = 16 * m, wig = m > .2 ? Math.sin(now * .03) * .8 * m : 0;
    e.brow.setAttribute('transform', `translate(0 ${(by + wig).toFixed(2)}) rotate(${rot.toFixed(1)} 14 -5)`);
    e.vein.style.opacity = m > .4 ? (.55 + .45 * Math.sin(now * .02)).toFixed(2) : 0;
    e.vein.setAttribute('transform', `scale(${(1 + .15 * Math.sin(now * .025)).toFixed(3)})`); e.vein.style.transformOrigin = '25.9px -6px';
    /* lagrimita: brota en el lagrimal a los 0.35 s, crece, rueda por la mejilla y cae (≈ 2.8 s) */
    const tt = pk - 350;
    if (tt > 0 && tt < 2800) {
      const g = sm(0, 500, tt), fall = sm(700, 2600, tt), ty2 = 12.6 + fall * 15, tx2 = 3.6 - fall * 1.2;
      e.tear.style.opacity = (g * (1 - sm(2200, 2800, tt))).toFixed(2);
      e.tear.setAttribute('transform', `translate(${tx2.toFixed(2)} ${ty2.toFixed(2)}) scale(${(.35 + .65 * g).toFixed(2)} ${(.35 + .75 * g + fall * .25).toFixed(2)})`);
    } else e.tear.style.opacity = 0;
    e.svg.style.transform = shake ? `translateX(${shake.toFixed(2)}px) rotate(${(shake * 2).toFixed(1)}deg)` : '';
  }
  window.QXEye = { attach };
})();
/* ═══════════════════════════════════════════════════════════════════════
   Instituto Quimera · componentes comunes de todas las páginas del sitio
   1. Año del pie de página actualizado automáticamente.
   2. Reloj y calendario holográficos (como los del Instituto 3D), arrastrables
      y fijos en pantalla aunque la página se desplace.
   3. Botón «Iniciar sesión» / «Cerrar sesión» con la cuenta del Instituto
      (Firebase: la misma cuenta del portal y del Instituto 3D).
   Se carga desde https://quimerac3.github.io/assets/qx-sitio.js
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  if (window.QX_SITIO) return; window.QX_SITIO = true;
  const D = document, $ = (s, r) => (r || D).querySelector(s), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const onReady = (f) => (D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', f) : f());

  /* ---------- 1 · año del pie ---------- */
  function footerYear() {
    const y = String(new Date().getFullYear()), re = /(©\s*)20\d\d(?=\s*Instituto Quimera)/;
    D.querySelectorAll('footer, footer *').forEach((el) => {
      const a = el.getAttribute && el.getAttribute('data-text'); if (a && re.test(a)) el.setAttribute('data-text', a.replace(re, '$1' + y));
      el.childNodes.forEach((n) => { if (n.nodeType === 3 && re.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(re, '$1' + y); });
    });
  }

  /* ---------- estilos comunes ---------- */
  const CSS = `
  #qx-clock { position: fixed; z-index: 9990; width: 344px; height: 97px; right: 18px; bottom: 18px; border-radius: 10px; background: rgba(2, 8, 16, .8); border: 1px solid rgba(56, 182, 255, .45);
    box-shadow: 0 0 18px rgba(56, 182, 255, .28), inset 0 0 22px rgba(56, 182, 255, .08); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none;
    opacity: 0; transform: translateY(8px); transition: opacity .8s ease, transform .8s ease, box-shadow .2s ease; }
  #qx-clock.on { opacity: .96; transform: none; }
  #qx-clock:hover { box-shadow: 0 0 26px rgba(56, 182, 255, .45), inset 0 0 22px rgba(56, 182, 255, .1); }
  #qx-clock.drag { cursor: grabbing; transition: opacity .8s ease, box-shadow .2s ease; }
  #qx-clock canvas { width: 100%; height: 100%; display: block; border-radius: 10px; pointer-events: none; }
  @media (max-width: 600px) { #qx-clock { width: 252px; height: 71px; right: 10px; bottom: 10px; } }
  @media print { #qx-clock, .qx-acct-fixed { display: none !important; } }

  .qx-li { list-style: none; display: flex; align-items: center; }
  .qx-acct { display: inline-flex; align-items: center; gap: .45rem; padding: .38rem .85rem; border: 1px solid rgba(56, 189, 248, .55); border-radius: 9999px; background: rgba(56, 189, 248, .1);
    color: #e2e8f0; font: 600 .8rem/1.1 system-ui, -apple-system, "Segoe UI", Arial, sans-serif; cursor: pointer; white-space: nowrap; transition: background-color .2s ease, border-color .2s ease; }
  .qx-acct:hover, .qx-acct:focus-visible { background: rgba(56, 189, 248, .24); border-color: #38bdf8; outline: none; }
  .qx-acct i { width: 8px; height: 8px; border-radius: 50%; background: #94a3b8; flex: none; }
  .qx-acct.signed i { background: #34d399; box-shadow: 0 0 6px #34d399; }
  .qx-acct-fixed { position: fixed; top: 12px; left: 12px; z-index: 9991; background: rgba(2, 8, 16, .75); }

  /* v20 · plantilla del Instituto Quimera 3D (fondo oscuro, borde dorado, tipografía Cinzel) */
  #qx-modal { position: fixed; inset: 0; z-index: 10050; display: none; align-items: center; justify-content: center; padding: 16px; background: rgba(2, 4, 8, .62); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); }
  #qx-modal.open { display: flex; }
  #qx-modal .qx-card { position: relative; width: min(460px, 100%); max-height: calc(100vh - 32px); overflow-y: auto; box-sizing: border-box; padding: 22px 22px 18px; border: 1px solid #c79a55; border-radius: 16px; background: rgba(10, 10, 14, .96); box-shadow: 0 0 60px rgba(199, 154, 85, .18); color: #efe6d6; font: 400 .86rem/1.45 Manrope, system-ui, -apple-system, "Segoe UI", Arial, sans-serif; text-align: center; letter-spacing: 0; text-transform: none; }
  #qx-modal .qx-kicker { display: block; margin: 0; color: #c79a55; font: 700 1.72rem/1.15 Cinzel, Georgia, "Times New Roman", serif; letter-spacing: .08em; text-transform: uppercase; }
  #qx-modal h2 { margin: 4px 0 2px; font: 600 1.45rem/1.2 Cinzel, Georgia, "Times New Roman", serif; color: #fff4dc; letter-spacing: 0; text-transform: none; }
  #qx-modal .qx-motto { margin: 0 0 14px; color: #8fd5e1; font-size: .74rem; font-weight: 400; letter-spacing: .08em; text-transform: uppercase; }
  #qx-modal p { margin: 6px 0 10px; color: #d6cbb6; }
  #qx-modal p strong { color: #fff4dc; }
  #qx-modal .qx-x { position: absolute; top: 8px; right: 10px; width: 32px; height: 32px; border: 0; border-radius: 8px; background: transparent; color: #c9bba3; font-size: 1.45rem; line-height: 1; cursor: pointer; }
  #qx-modal .qx-x:hover { background: rgba(255, 255, 255, .08); color: #fff; }
  #qx-modal form { display: flex; flex-direction: column; gap: 0; }
  #qx-modal label { display: flex; flex-direction: column; gap: 4px; margin: 8px 0; color: #d6cbb6; font-size: .78rem; font-weight: 400; text-align: left; }
  #qx-modal input { width: 100%; box-sizing: border-box; padding: 9px 10px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, .2); background: rgba(0, 0, 0, .4); color: #fff; font: 400 .9rem/1.3 inherit; font-family: inherit; }
  #qx-modal input:focus { outline: 2px solid #8fd5e1; outline-offset: 1px; border-color: rgba(255, 255, 255, .2); box-shadow: none; }
  #qx-modal .qx-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; margin-top: 10px; }
  #qx-modal .qx-btn { display: inline-flex; align-items: center; justify-content: center; padding: 9px 14px; border-radius: 9px; border: 1px solid #c79a55; background: rgba(255, 255, 255, .04); color: #fff4dc; font: 600 .8rem/1 inherit; font-family: inherit; cursor: pointer; text-decoration: none; white-space: nowrap; }
  #qx-modal .qx-main { background: linear-gradient(180deg, #c79a55, #9c7438); color: #140d05; border-color: #e3c27f; } #qx-modal .qx-main:hover { filter: brightness(1.08); }
  #qx-modal .qx-ghost { background: rgba(255, 255, 255, .04); color: #fff4dc; border-color: #c79a55; } #qx-modal .qx-ghost:hover { background: rgba(199, 154, 85, .16); }
  #qx-modal .qx-out { margin-left: auto; }
  #qx-modal .qx-btn:disabled { opacity: .55; cursor: progress; }
  #qx-modal .qx-links { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .5rem; margin-top: .9rem; }
  #qx-modal .qx-link { border: 0; background: none; padding: 6px 2px; color: #8fd5e1; font: 500 .78rem/1.25 inherit; font-family: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
  #qx-modal .qx-err { min-height: 1.1em; margin: 4px 0; color: #ff9a8a; font-size: .78rem; }
  #qx-modal .qx-err.ok { color: #9fe3b0; }
  #qx-modal .qx-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 8px; align-items: center; margin-top: 12px; }
  #qx-modal .qx-grid > :nth-child(odd) { justify-self: start; text-align: left; } #qx-modal .qx-grid > :nth-child(even) { justify-self: end; text-align: right; }
  #qx-modal .qx-dur { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; } #qx-modal .qx-dur .qx-btn { padding: 12px 10px; }
  `;
  function css() { if ($('#qx-sitio-css')) return; const st = D.createElement('style'); st.id = 'qx-sitio-css'; st.textContent = CSS; D.head.appendChild(st); if (!$('#qx-fonts')) { const l = D.createElement('link'); l.id = 'qx-fonts'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Manrope:wght@400;500;600&display=swap'; D.head.appendChild(l); } }

  /* ---------- 2 · reloj y calendario holográficos ---------- */
  const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'], DIAS = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
  const W = 1152, H = 324, MONO = '"Orbitron", "Share Tech Mono", Consolas, "Courier New", monospace', SANS = 'Manrope, "Segoe UI", Arial, sans-serif';
  function drawClock(c, force) {
    const now = new Date(), sec = now.getSeconds(); if (!force && c._last === sec) return; c._last = sec;
    const x = c.getContext('2d'), k = c.width / W, BL = '#38b6ff', BH = '#bfe8ff', pad = (n) => String(n).padStart(2, '0');
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); x.globalAlpha = 1; x.shadowBlur = 0;
    const glow = (t, px, py, font, col, blur, align = 'left') => { x.font = font; x.textAlign = align; x.textBaseline = 'alphabetic'; x.shadowColor = BL; x.shadowBlur = blur * k * 2; x.fillStyle = col; x.fillText(t, px, py); x.shadowBlur = blur * k * .8; x.fillText(t, px, py); x.shadowBlur = 0; };
    x.strokeStyle = 'rgba(56,182,255,.5)'; x.lineWidth = 3; x.strokeRect(10, 10, W - 20, H - 20);
    x.fillStyle = BL; [[10, 10], [W - 10, 10], [10, H - 10], [W - 10, H - 10]].forEach(([px, py]) => { x.fillRect(px - 2, py - 2, (px < W / 2 ? 30 : -26), 4); x.fillRect(px - 2, py - 2, 4, (py < H / 2 ? 30 : -26)); });
    const split = Math.round(W * .585); x.fillStyle = 'rgba(56,182,255,.35)'; x.fillRect(split, 34, 2, H - 68);
    const hh = pad(now.getHours()), mm = pad(now.getMinutes()), ss = pad(sec), cx = split / 2;
    x.font = '700 150px ' + MONO; const wHM = x.measureText(hh + ':' + mm).width, wH = x.measureText(hh).width; x.font = '700 70px ' + MONO; const wS = x.measureText(':' + ss).width;
    const x0 = cx - (wHM + wS + 8) / 2;
    x.globalAlpha = .1; glow('88:88', x0, 190, '700 150px ' + MONO, BL, 0); x.globalAlpha = 1;
    glow(hh + (sec % 2 ? ' ' : ':') + mm, x0, 190, '700 150px ' + MONO, '#4cc0ff', 26);
    if (sec % 2) glow(':', x0 + wH, 190, '700 150px ' + MONO, 'rgba(191,232,255,.28)', 8);
    glow(':' + ss, x0 + wHM + 8, 190, '700 70px ' + MONO, BL, 18);
    glow(`${DIAS[now.getDay()]} ${now.getDate()} DE ${MESES[now.getMonth()]} DE ${now.getFullYear()}`, cx, 262, '600 34px ' + SANS, BL, 14, 'center');
    x.fillStyle = 'rgba(56,182,255,.18)'; x.fillRect(cx - 250, 284, 500, 6); x.fillStyle = BL; x.fillRect(cx - 250, 284, 500 * (sec + 1) / 60, 6);
    const gx = split + 26, gw = W - gx - 30, cw = gw / 7, y0 = 58, rh = 37, yy = now.getFullYear(), mo = now.getMonth(), first = new Date(yy, mo, 1).getDay(), days = new Date(yy, mo + 1, 0).getDate();
    glow(MESES[mo] + ' ' + yy, gx + gw / 2, y0, '700 34px ' + SANS, BH, 14, 'center');
    ['D', 'L', 'M', 'M', 'J', 'V', 'S'].forEach((d, i) => glow(d, gx + cw * (i + .5), y0 + 40, '700 24px ' + SANS, 'rgba(56,182,255,.75)', 6, 'center'));
    for (let d = 1; d <= days; d++) {
      const q = first + d - 1, col = q % 7, row = Math.floor(q / 7), px = gx + cw * (col + .5), py = y0 + 40 + rh * (row + 1) - (row > 4 ? 4 : 0), today = d === now.getDate();
      if (today) { x.fillStyle = 'rgba(56,182,255,.3)'; x.strokeStyle = BH; x.lineWidth = 2; x.fillRect(px - cw * .42, py - 26, cw * .84, 33); x.strokeRect(px - cw * .42, py - 26, cw * .84, 33); }
      glow(String(d), px, py, (today ? '800 ' : '600 ') + '25px ' + MONO, today ? '#ffffff' : BL, today ? 16 : 8, 'center');
    }
    x.globalAlpha = .14; x.fillStyle = '#000'; for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 2); x.globalAlpha = 1;
  }
  function clock() {
    if ($('#qx-clock')) return;
    const box = D.createElement('div'); box.id = 'qx-clock'; box.setAttribute('role', 'timer'); box.setAttribute('aria-label', 'Reloj y calendario del Instituto Quimera (puedes arrastrarlo)'); box.title = 'Arrástrame a donde te sea más cómodo';
    const c = D.createElement('canvas'); box.appendChild(c); D.body.appendChild(box);
    const size = () => { const r = box.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(r.width * dpr * 1.25); c.height = Math.round(c.width * H / W); drawClock(c, true); };
    size(); setTimeout(() => box.classList.add('on'), 900);
    setInterval(() => drawClock(c, false), 250);
    /* arrastre (ratón y tacto); la posición es fija respecto a la ventana */
    let drag = null;
    box.addEventListener('pointerdown', (e) => { if (e.button > 0) return; const r = box.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId }; box.setPointerCapture(e.pointerId); box.classList.add('drag'); e.preventDefault(); });
    box.addEventListener('pointermove', (e) => { if (!drag) return; place(e.clientX - drag.dx, e.clientY - drag.dy); });
    const end = () => { if (!drag) return; drag = null; box.classList.remove('drag'); };
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
    function place(l, t) { const r = box.getBoundingClientRect(), vw = D.documentElement.clientWidth, vh = window.innerHeight; l = Math.max(4, Math.min(vw - r.width - 4, l)); t = Math.max(4, Math.min(vh - r.height - 4, t)); box.style.left = l + 'px'; box.style.top = t + 'px'; box.style.right = 'auto'; box.style.bottom = 'auto'; }
    addEventListener('resize', () => { if (box.style.left) { const r = box.getBoundingClientRect(); place(r.left, r.top); } size(); });
  }

  /* ---------- 3 · cuenta del visitante ---------- */
  const FB_CONFIG = { apiKey: 'AIzaSyA1TC2UNVLEw5hWADM_imYA_c9EPGaBVUc', authDomain: 'instituto-quimera.firebaseapp.com', projectId: 'instituto-quimera', storageBucket: 'instituto-quimera.firebasestorage.app', messagingSenderId: '124843984107', appId: '1:124843984107:web:347add10adac9771e52aae' };
  const FB_BASE = 'https://www.gstatic.com/firebasejs/13.1.0/', NAV_KEY = 'institutoQuimera.navegante.v1';
  const S = { A: null, F: null, auth: null, db: null, user: null, ok: false, tried: false, btn: null };
  const errMsg = (e) => ({ 'auth/invalid-credential': 'Correo o contraseña incorrectos.', 'auth/wrong-password': 'Correo o contraseña incorrectos.', 'auth/invalid-login-credentials': 'Correo o contraseña incorrectos.', 'auth/user-not-found': 'No existe una cuenta con ese correo.',
    'auth/email-already-in-use': 'Ya existe una cuenta con ese correo: inicia sesión.', 'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.', 'auth/invalid-email': 'El correo no es válido.', 'auth/missing-email': 'Escribe tu correo.',
    'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.', 'auth/network-request-failed': 'Sin conexión a internet.', 'auth/unauthorized-domain': 'Este sitio aún no está autorizado en Firebase (Authentication → Configuración → Dominios autorizados).', 'auth/operation-not-allowed': 'El acceso con correo y contraseña no está activado en Firebase.' })[(e && e.code) || ''] || 'No se pudo completar la operación. Inténtalo de nuevo.';
  const userName = () => (S.user && (S.user.displayName || (S.user.email || '').split('@')[0])) || 'visitante';
  const navLocal = () => { try { return !!localStorage.getItem(NAV_KEY); } catch (e) { return false; } };

  function account() {
    if ($('#account-btn') || window.QX_NO_SESSION) return;            // el portal principal ya tiene su propio botón de cuenta
    const b = D.createElement('button'); b.type = 'button'; b.className = 'qx-acct'; b.setAttribute('aria-haspopup', 'dialog'); b.innerHTML = '<i aria-hidden="true"></i><span>Iniciar sesión</span>'; S.btn = b;
    const ul = $('nav .nav-links') || $('.top-bar ul');
    if (ul) { const li = D.createElement('li'); li.className = 'qx-li'; li.appendChild(b); ul.appendChild(li); }
    else { b.classList.add('qx-acct-fixed'); D.body.appendChild(b); }
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); open(S.user ? 'out' : 'login'); });
    const m = D.createElement('div'); m.id = 'qx-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'qx-title');
    m.innerHTML = '<div class="qx-card"><button type="button" class="qx-x" aria-label="Cerrar">&times;</button><span class="qx-kicker">Instituto Quimera</span><h2 id="qx-title">Tu cuenta</h2><p class="qx-motto">Una experiencia inmersiva · Explora a tu propio ritmo</p><div id="qx-body"></div></div>';
    D.body.appendChild(m);
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('.qx-x')) close(); const v = e.target.closest('[data-qv]'); if (v) act(v.dataset.qv); });
    m.addEventListener('submit', submit);
    D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.classList.contains('open')) close(); });
    render(); boot();
  }
  function render() {
    if (!S.btn) return; S.btn.classList.toggle('signed', !!S.user); S.btn.lastChild.textContent = S.user ? 'Cerrar sesión' : 'Iniciar sesión';
    S.btn.title = S.user ? `Sesión iniciada: ${userName()}` : 'Inicia sesión con tu cuenta del Instituto Quimera';
  }
  function view(v) {
    const b = $('#qx-body'), T = { login: 'Iniciar sesión', signup: 'Crear tu cuenta', forgot: 'Recuperar contraseña', dur: 'Mantener la sesión', out: 'Tu sesión', down: 'Tu cuenta' };
    if (v === 'login') b.innerHTML = `<form data-qf="login"><p>Inicia sesión con tu cuenta del Instituto Quimera.</p><label>Correo electrónico<input type="email" name="e" autocomplete="email" required></label><label>Contraseña<input type="password" name="p" autocomplete="current-password" required></label><p class="qx-err" role="alert"></p><div class="qx-grid"><button type="button" class="qx-btn qx-ghost" data-qv="signup">Crear una cuenta nueva</button><button type="submit" class="qx-btn qx-main">Iniciar sesión</button><button type="button" class="qx-link" data-qv="forgot">¿Olvidaste tu contraseña?</button><button type="button" class="qx-link" data-qv="close">Explorar sin iniciar sesión</button></div></form>`;
    else if (v === 'signup') b.innerHTML = `<form data-qf="signup"><p>Con tu cuenta, tu avance en el Instituto Quimera te acompaña en cualquier computadora o celular.</p><label>Tu nombre<input name="n" maxlength="40" autocomplete="name" required></label><label>Correo electrónico<input type="email" name="e" autocomplete="email" required></label><label>Contraseña (mínimo 6 caracteres)<input type="password" name="p" minlength="6" autocomplete="new-password" required></label><label>Confirma la contraseña<input type="password" name="p2" minlength="6" autocomplete="new-password" required></label><p class="qx-err" role="alert"></p><div class="qx-row"><button type="submit" class="qx-btn qx-main">Crear cuenta</button></div></form><div class="qx-links"><button type="button" class="qx-link" data-qv="login">Ya tengo cuenta</button></div>`;
    else if (v === 'forgot') b.innerHTML = `<form data-qf="forgot"><p>Te enviaremos un correo para crear una contraseña nueva.</p><label>Correo electrónico<input type="email" name="e" autocomplete="email" required></label><p class="qx-err" role="alert"></p><div class="qx-row"><button type="submit" class="qx-btn qx-main">Enviar correo</button></div></form><div class="qx-links"><button type="button" class="qx-link" data-qv="login">Volver</button></div>`;
    else if (v === 'dur') b.innerHTML = `<p><strong>¿Por cuánto tiempo deseas mantener activa tu sesión?</strong></p><p>Pasado ese tiempo se te pedirá iniciar sesión de nuevo.</p><div class="qx-dur">${SES.OPTS.map(([t, ms], i) => `<button type="button" class="qx-btn ${i === 1 ? 'qx-main' : 'qx-ghost'}" data-qv="dur-${ms}">${t}</button>`).join('')}</div>`;
    else if (v === 'out') b.innerHTML = `<p>Has iniciado sesión como <strong>${esc(userName())}</strong>${S.user && S.user.email ? ' · ' + esc(S.user.email) : ''}.</p><div class="qx-row"><button type="button" class="qx-btn qx-main" data-qv="close">Continuar</button><button type="button" class="qx-btn qx-ghost qx-out" data-qv="logout">Cerrar sesión</button></div>`;
    else b.innerHTML = '<p>El servicio de cuentas no está disponible en este momento. Inténtalo más tarde.</p><div class="qx-row"><button type="button" class="qx-btn qx-main" data-qv="close">Continuar</button></div>';
    $('#qx-title').textContent = T[v] || 'Tu cuenta';
    if (window.QXEye) window.QXEye.attach(b);
    const f = b.querySelector('input, button'); if (f) setTimeout(() => f.focus(), 60);
  }
  async function open(v) { $('#qx-modal').classList.add('open'); if (!S.ok) { view('login'); $('#qx-body .qx-err').textContent = 'Conectando con el servicio de cuentas…'; await boot(); if (!S.ok) { view('down'); return; } } view(S.user && v !== 'forgot' ? 'out' : v); }
  function close() { $('#qx-modal').classList.remove('open'); if (S.btn) S.btn.focus(); }
  async function act(v) {
    if (v.startsWith('dur-')) { if (S.user) sesSet(S.user.uid, +v.slice(4)); close(); }
    else if (v === 'close') close();
    else if (v === 'logout') { bell(); sesClear(); try { await S.A.signOut(S.auth); } catch (e) {} S.user = null; render(); close(); }
    else view(v);
  }
  async function syncNav() {
    if (!S.user || !S.F) return;
    try {
      const ref = S.F.doc(S.db, 'visitantes', S.user.uid), snap = await S.F.getDoc(ref), d = snap.exists() ? snap.data() : null;
      if (d && d.navegante === true) { try { if (!navLocal()) localStorage.setItem(NAV_KEY, JSON.stringify({ sieteCodigos: true, fecha: new Date().toISOString(), origen: 'cuenta' })); } catch (e) {} }
      else if (navLocal()) await S.F.setDoc(ref, { nombre: (d && d.nombre) || userName(), navegante: true, actualizado: S.F.serverTimestamp() }, { merge: true });
    } catch (e) {}
  }
  async function submit(e) {
    e.preventDefault(); const f = e.target, fd = new FormData(f), err = f.querySelector('.qx-err'), btn = f.querySelector('[type=submit]'); btn.disabled = true; err.className = 'qx-err'; err.textContent = '';
    try {
      if (f.dataset.qf === 'login') await S.A.signInWithEmailAndPassword(S.auth, String(fd.get('e')).trim(), fd.get('p'));
      else if (f.dataset.qf === 'signup') {
        if (fd.get('p') !== fd.get('p2')) { err.textContent = 'Las contraseñas no coinciden.'; btn.disabled = false; return; }
        const cr = await S.A.createUserWithEmailAndPassword(S.auth, String(fd.get('e')).trim(), fd.get('p')), nombre = String(fd.get('n')).trim();
        try { await S.A.updateProfile(cr.user, { displayName: nombre }); } catch (x) {}
        try { await S.F.setDoc(S.F.doc(S.db, 'visitantes', cr.user.uid), { nombre, progreso: null, actualizado: S.F.serverTimestamp() }, { merge: true }); } catch (x) {}
      } else if (f.dataset.qf === 'forgot') { await S.A.sendPasswordResetEmail(S.auth, String(fd.get('e')).trim()); err.className = 'qx-err ok'; err.textContent = 'Listo: revisa tu correo (y la carpeta de spam) para crear tu contraseña nueva.'; btn.disabled = false; return; }
      S.user = S.auth.currentUser; render(); await syncNav(); view('dur');
    } catch (x) { err.textContent = errMsg(x); btn.disabled = false; }
  }
  /* v20 · campanada (la misma que convoca a Belerofonte en el Instituto 3D) al cerrar sesión */
  let AC = null;
  function bell() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      const now = AC.currentTime, base = 146.8, out = AC.createGain(); out.gain.value = .9; out.connect(AC.destination);
      [[1, .22, 6], [2, .12, 4.5], [2.76, .1, 3.5], [3.0, .06, 3], [5.4, .05, 2], [8.9, .025, 1.2]].forEach(([m, a, d]) => {
        const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = base * m;
        g.gain.setValueAtTime(.0001, now); g.gain.exponentialRampToValueAtTime(a, now + .008); g.gain.exponentialRampToValueAtTime(.0001, now + d);
        o.connect(g); g.connect(out); o.start(now); o.stop(now + d + .1);
      });
    } catch (e) {}
  }
  /* v18 · duración de la sesión (compartida con el portal y el Instituto 3D) */
  const SES = { KEY: 'institutoQuimera.sesion.v1', OPTS: [['Una hora', 3600e3], ['Un día', 864e5], ['Una semana', 6048e5], ['Un mes', 2592e6]] };
  function sesGet() { try { return JSON.parse(localStorage.getItem(SES.KEY) || 'null'); } catch (e) { return null; } }
  function sesSet(uid, ms) { try { localStorage.setItem(SES.KEY, JSON.stringify({ uid, hasta: Date.now() + ms, ms })); } catch (e) {} }
  function sesClear() { try { localStorage.removeItem(SES.KEY); } catch (e) {} }
  function sesExpired(u) { const r = sesGet(); return !!(u && r && r.uid === u.uid && Date.now() > r.hasta); }
  let booting = null;
  function boot() {
    if (booting) return booting;
    booting = (async () => {
      try {
        const [app, A, F] = await Promise.all([import(FB_BASE + 'firebase-app.js'), import(FB_BASE + 'firebase-auth.js'), import(FB_BASE + 'firebase-firestore.js')]);
        const fa = app.getApps().length ? app.getApp() : app.initializeApp(FB_CONFIG); S.A = A; S.F = F; S.auth = A.getAuth(fa); S.auth.languageCode = 'es'; S.db = F.getFirestore(fa); S.ok = true;
        A.onAuthStateChanged(S.auth, async (u) => { if (sesExpired(u)) { try { await A.signOut(S.auth); } catch (e) {} sesClear(); u = null; } S.user = u; render(); if (u) syncNav(); });
        setInterval(async () => { if (S.user && sesExpired(S.user)) { try { await A.signOut(S.auth); } catch (e) {} sesClear(); S.user = null; render(); } }, 60e3);
      } catch (e) { S.ok = false; booting = null; }
    })();
    return booting;
  }

  onReady(() => { css(); footerYear(); clock(); account(); setTimeout(footerYear, 1500); });
  window.QXSitio = { footerYear };
})();
