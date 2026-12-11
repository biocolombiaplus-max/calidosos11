/* ==========================================================================
   CALIDOSOS FÚTBOL 11 · Plataforma: estructura, sesión, rutas y módulos base
   ========================================================================== */
(function () {
  'use strict';
  const C = window.C; const { U, UI, CAT, CFG, ROLES, PERMS } = C;
  const $ = U.$, $$ = U.$$, esc = U.esc;

  /* ───────── Íconos ───────── */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    ball: '<circle cx="12" cy="12" r="10"/><path d="m12 7 4 3-1.5 5h-5L8 10z"/><path d="M12 2v5M16 10l5-1.5M14.5 15l3 4.5M9.5 15l-3 4.5M8 10 3 8.5"/>',
    live: '<circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49M7.76 16.24a6 6 0 0 1 0-8.49M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14"/>',
    train: '<path d="M6.5 6.5h11M6.5 17.5h11M4 9v6M20 9v6M7 5v14M17 5v14"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v-4M12 15V8M17 15v-7"/>',
    wallet: '<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M16 13h2M2 10h20M6 6V4h12v2"/>',
    star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.16V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-2.82-1.16l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 3.27 14H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.16-2.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 10 3.27V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 2.82 1.16l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 20.73 10H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    down: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    wa: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2z"/>'
  };
  const ico = (n, s = '') => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (s ? ' style="' + s + '"' : '') + '>' + (P[n] || '') + '</svg>';

  /* ───────── Estado ───────── */
  const App = {
    ico, P, views: {}, ui: {},
    S: { user: null, me: null, rol: null, data: {} },
    unsubs: [], current: null, refresh: null
  };
  window.App = App;
  const S = App.S;

  const NAV = [
    { g: 'Club' },
    { id: 'dashboard', label: 'Inicio', icon: 'home', mod: 'dashboard' },
    { id: 'perfil', label: 'Mi perfil', icon: 'user', mod: 'perfil', onlySocio: true },
    { id: 'socios', label: 'Socios', icon: 'users', mod: 'socios', count: () => App.pendientes().length },
    { g: 'Deportivo' },
    { id: 'partidos', label: 'Partidos', icon: 'ball', mod: 'partidos' },
    { id: 'envivo', label: 'Planilla en vivo', icon: 'live', mod: 'envivo' },
    { id: 'entrenamientos', label: 'Entrenamientos', icon: 'train', mod: 'entrenamientos' },
    { id: 'estadisticas', label: 'Estadísticas', icon: 'chart', mod: 'estadisticas' },
    { g: 'Gestión' },
    { id: 'finanzas', label: 'Finanzas', icon: 'wallet', mod: 'finanzas' },
    { id: 'patrocinadores', label: 'Patrocinadores', icon: 'star', mod: 'patrocinadores' },
    { id: 'usuarios', label: 'Usuarios y permisos', icon: 'shield', mod: 'usuarios' },
    { id: 'config', label: 'Configuración', icon: 'gear', mod: 'config' },
    { id: 'perfil', label: 'Mi cuenta', icon: 'user', mod: 'perfil', notSocio: true }
  ];

  App.can = (mod, lvl) => C.can(S.rol, mod, lvl);
  App.list = k => U.list(S.data[k]);
  App.socios = () => App.list('socios');
  App.activos = () => App.socios().filter(s => s.estado === 'activo');
  App.pendientes = () => App.socios().filter(s => s.estado === 'pendiente');
  App.catName = id => id === 'todas' ? 'Todas' : ((CFG.CATEGORIAS.find(c => c.id === id) || {}).nombre || U.title(id || ''));
  App.catBadge = id => { const c = CFG.CATEGORIAS.find(x => x.id === id); return '<span class="badge" style="background:' + (c ? c.color + '26' : '') + ';color:' + (c ? c.color : '') + '">' + esc(App.catName(id)) + '</span>'; };
  App.cfg = () => Object.assign({}, CFG.FINANZAS, CFG.CLUB, S.data.config || {});
  App.avatar = (s, cls = '') => '<span class="avatar ' + cls + '">' + (s && s.foto ? '<img src="' + s.foto + '" alt="">' : esc(U.initials(U.fullName(s || {}) || (s && s.nombre)))) + '</span>';
  App.estadoBadge = e => ({ activo: '<span class="badge b-green">Activo</span>', pendiente: '<span class="badge b-orange">Pendiente</span>', inactivo: '<span class="badge">Inactivo</span>', rechazado: '<span class="badge b-red">Rechazado</span>' }[e] || '<span class="badge">' + esc(e || '—') + '</span>');
  App.go = (route) => { location.hash = '#/' + route; };
  App.setActions = html => { $('#tbActions').innerHTML = html || ''; };
  App.audit = (accion, detalle) => { if (S.rol !== 'socio') C.db.push('auditoria', { accion, detalle: detalle || '', por: S.me ? S.me.nombre : '', uid: S.user ? S.user.uid : '', ts: Date.now() }).catch(() => { }); };

  /* ───────── Arranque ───────── */
  async function boot() {
    await C.init();
    if (!C.HAS_FB) { $('#demoLogin').classList.remove('hidden'); $('#demoBar').classList.remove('hidden'); renderDemoUsers(); }
    else {
      C.db.get('config/publico/bootstrap').then(v => { if (!v) $('#setupBox').classList.remove('hidden'); }).catch(() => { });
    }
    C.auth.onChange(async u => {
      cleanup();
      S.user = u;
      if (!u) { showLogin(); return; }
      try {
        const me = await C.db.get('usuarios/' + u.uid);
        if (!me || me.activo === false || !ROLES[me.rol]) {
          UI.toast(me && me.activo === false ? 'Tu usuario está desactivado. Contacta al administrador.' : 'Tu usuario no tiene perfil asignado en el club.', 'err', 6000);
          await C.auth.logout(); return;
        }
        S.me = me; S.rol = me.rol;
        startApp();
      } catch (e) { console.error(e); UI.toast('No se pudo cargar tu perfil', 'err'); await C.auth.logout(); }
    });
  }

  function showLogin() {
    $('#boot').classList.add('hidden'); $('#shell').classList.add('hidden'); $('#login').classList.remove('hidden');
  }
  function renderDemoUsers() {
    $('#demoUsers').innerHTML = C.DEMO_USERS.map(d => '<button type="button" data-email="' + d.email + '"><b>' + esc(ROLES[d.rol].nombre) + '</b><span>' + d.email + '</span></button>').join('');
    $$('#demoUsers button').forEach(b => b.onclick = () => C.auth.login(b.dataset.email, C.DEMO_PASS).catch(e => UI.toast(e.message, 'err')));
  }
  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target; const btn = f.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Ingresando…';
    try { await C.auth.login(f.email.value, f.pass.value); }
    catch (er) { UI.toast(/invalid|wrong|not-found|credential/i.test(er.code || er.message) ? 'Correo o contraseña incorrectos' : (er.message || 'Error al ingresar'), 'err'); }
    btn.disabled = false; btn.textContent = 'Ingresar';
  });
  $('#forgotBtn').onclick = async () => {
    const email = $('#loginForm').email.value.trim();
    if (!email) return UI.toast('Escribe tu correo y vuelve a pulsar', 'warn');
    try { await C.auth.resetPassword(email); UI.toast('Te enviamos un correo para restablecer la contraseña'); } catch (e) { UI.toast('No se pudo enviar el correo', 'err'); }
  };
  $('#setupBtn').onclick = () => {
    UI.modal({
      title: 'Administrador principal', size: 'sm',
      body: '<p class="muted mb">Esta cuenta tendrá control total del club. Solo se puede crear una vez.</p>' + UI.formHTML([
        { k: 'nombre', l: 'Nombre completo', req: true, full: true }, { k: 'email', l: 'Correo', t: 'email', req: true, full: true },
        { k: 'pass', l: 'Contraseña (mín. 6)', t: 'password', req: true, full: true }]),
      actions: [{ label: 'Cancelar' }, {
        label: 'Crear administrador', cls: 'btn-primary', onClick: async ov => {
          if (!UI.validate(ov)) return false; const d = UI.readForm(ov);
          const uid = await C.auth.createSelf(d.email, d.pass);
          await C.db.set('usuarios/' + uid, { nombre: d.nombre, email: d.email.toLowerCase(), rol: 'admin', activo: true, creado: Date.now() });
          await C.db.set('config/publico/bootstrap', true);
          UI.toast('Administrador creado. ¡Bienvenido!'); location.reload();
        }
      }]
    });
  };
  $('#logoutBtn').onclick = () => C.auth.logout();
  $('#menuBtn').onclick = () => { $('#side').classList.add('open'); $('#sideOv').classList.add('open'); };
  $('#sideOv').onclick = closeSide;
  function closeSide() { $('#side').classList.remove('open'); $('#sideOv').classList.remove('open'); }

  /* ───────── Suscripciones según rol ───────── */
  function cleanup() { App.unsubs.forEach(f => f()); App.unsubs = []; S.data = {}; }
  const rerender = U.debounce(() => { if (App.refresh) { try { App.refresh(); } catch (e) { console.error(e); } } buildNav(); }, 120);
  function sub(key, path) { App.unsubs.push(C.db.on(path, v => { S.data[key] = v || {}; rerender(); })); }

  function startApp() {
    const r = S.rol;
    sub('partidos', 'partidos');
    sub('entrenamientos', 'entrenamientos');
    sub('patrocinadores', 'patrocinadores');
    App.unsubs.push(C.db.on('config/publico', v => { S.data.config = v || {}; rerender(); }));
    if (r === 'socio') {
      if (S.me.socioId) {
        App.unsubs.push(C.db.on('socios/' + S.me.socioId, v => { S.data.socios = v ? { [S.me.socioId]: v } : {}; rerender(); }));
        App.unsubs.push(C.db.on('cuotas/' + S.me.socioId, v => { S.data.cuotas = { [S.me.socioId]: v || {} }; rerender(); }));
      }
    } else {
      sub('socios', 'socios');
    }
    if (App.can('finanzas')) { sub('movimientos', 'finanzas/movimientos'); sub('cuotas', 'cuotas'); }
    if (App.can('usuarios')) sub('usuarios', 'usuarios');

    $('#login').classList.add('hidden'); $('#boot').classList.add('hidden'); $('#shell').classList.remove('hidden');
    $('#me').innerHTML = App.avatar({ nombre: S.me.nombre }) + '<div style="min-width:0"><b>' + esc(S.me.nombre) + '</b><span class="badge" style="background:' + ROLES[S.rol].color + '22;color:' + ROLES[S.rol].color + '">' + esc(ROLES[S.rol].nombre) + '</span></div>';
    buildNav();
    route();
  }

  function navItems() {
    return NAV.filter(n => n.g || (App.can(n.mod) && !(n.onlySocio && S.rol !== 'socio') && !(n.notSocio && S.rol === 'socio')));
  }
  function buildNav() {
    const items = navItems(); const cur = (location.hash.split('/')[1] || '');
    let html = ''; let pendingGroup = null;
    items.forEach(n => {
      if (n.g) { pendingGroup = n.g; return; }
      if (pendingGroup) { html += '<div class="grp">' + pendingGroup + '</div>'; pendingGroup = null; }
      const c = n.count && App.can('socios', 'e') ? n.count() : 0;
      html += '<a href="#/' + n.id + '" class="' + (cur === n.id ? 'on' : '') + '">' + ico(n.icon) + '<span>' + n.label + '</span>' + (c ? '<span class="cnt">' + c + '</span>' : '') + '</a>';
    });
    $('#nav').innerHTML = html;
    const bn = items.filter(n => !n.g).slice(0, 4);
    $('#bottomNav').innerHTML = bn.map(n => '<a href="#/' + n.id + '" class="' + (cur === n.id ? 'on' : '') + '">' + ico(n.icon) + '<span>' + n.label.split(' ')[0] + '</span></a>').join('') + '<a href="javascript:void 0" id="moreBtn">' + ico('menu') + '<span>Más</span></a>';
    $('#moreBtn').onclick = () => $('#menuBtn').click();
  }

  function route() {
    closeSide(); $$('.modal-ov').forEach(m => m.remove());
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    let id = parts[0];
    const def = S.rol === 'socio' ? 'perfil' : 'dashboard';
    if (!id || !App.views[id] || !App.can(App.views[id].mod || id)) id = def;
    if (('#/' + id) !== '#/' + parts[0]) { history.replaceState(null, '', '#/' + id + (parts[1] && id === parts[0] ? '/' + parts[1] : '')); }
    const v = App.views[id];
    App.current = id; App.setActions('');
    $('#viewTitle').textContent = typeof v.title === 'function' ? v.title() : v.title;
    $('#viewSub').textContent = v.sub ? (typeof v.sub === 'function' ? v.sub() : v.sub) : '';
    const el = $('#view'); el.innerHTML = '';
    App.refresh = null;
    try { const r = v.render(el, parts.slice(1)); App.refresh = typeof r === 'function' ? r : () => { el.innerHTML = ''; const rr = v.render(el, parts.slice(1)); if (typeof rr === 'function') App.refresh = rr; }; }
    catch (e) { console.error(e); el.innerHTML = '<div class="empty"><div class="ico">⚠️</div>Ocurrió un error mostrando este módulo.</div>'; }
    buildNav(); window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', () => { if (S.user && S.me) route(); });

  /* ───────── Utilidades de módulos ───────── */
  App.nextEvents = (cat, n = 6) => {
    const today = U.today();
    const ps = App.list('partidos').filter(p => p.fecha >= today && p.estado !== 'finalizado' && (!cat || p.categoria === cat)).map(p => Object.assign({ _t: 'partido' }, p));
    const ts = App.list('entrenamientos').filter(t => t.fecha >= today && (!cat || t.categoria === cat || t.categoria === 'todas')).map(t => Object.assign({ _t: 'entreno' }, t));
    return ps.concat(ts).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).slice(0, n);
  };
  App.result = p => p.gf > p.gc ? 'W' : p.gf < p.gc ? 'L' : 'D';
  App.evRow = e => {
    const d = U.parseDate(e.fecha);
    const box = '<div class="datebox"><b>' + d.getDate() + '</b><span>' + U.MESES[d.getMonth()].slice(0, 3) + '</span></div>';
    if (e._t === 'entreno') return '<div class="ev">' + box + '<div class="info"><b>🏃 Entrenamiento · ' + esc(App.catName(e.categoria)) + '</b><span>' + esc(U.DIAS[d.getDay()]) + ' · ' + esc(e.hora || '') + ' · ' + esc(e.lugar || '') + '</span></div><span class="badge b-cyan">Entreno</span></div>';
    const fin = e.estado === 'finalizado';
    return '<div class="ev">' + box + '<div class="info"><b>' + (e.local ? 'Calidosos vs ' : '') + esc(e.rival) + (e.local ? '' : ' vs Calidosos') + '</b><span>' + esc(U.DIAS[d.getDay()]) + ' · ' + esc(e.hora || '') + ' · ' + esc(e.sede || '') + '</span><div class="mt-s">' + App.catBadge(e.categoria) + ' <span class="badge">' + esc(e.tipo || '') + '</span></div></div>' +
      (fin ? '<span class="score res-' + App.result(e) + '">' + e.gf + ' - ' + e.gc + '</span>' : e.estado === 'en_vivo' ? '<span class="badge b-red"><span class="live-dot"></span> En vivo</span>' : '<span class="badge b-orange">Programado</span>') + '</div>';
  };
  App.kpi = (lbl, val, foot, icon, color, accent) => '<div class="card kpi' + (accent ? ' accent' : '') + '"><div class="ico" style="background:' + color + '22;color:' + color + '">' + ico(icon) + '</div><div class="lbl">' + lbl + '</div><div class="val">' + val + '</div><div class="foot">' + (foot || '') + '</div></div>';
  App.cuotaMes = () => Number(App.cfg().cuotaMensual) || 0;
  App.pagadoMes = (id, ym) => !!((S.data.cuotas || {})[id] || {})[ym];
  App.inicioSocio = s => s.aprobadoEn ? U.ym(s.aprobadoEn) : s.creado ? U.ym(s.creado) : '0000-00';
  App.pendientesSocio = (s, year) => {
    const c = (S.data.cuotas || {})[s.id] || {}; const now = U.ym(); const start = App.inicioSocio(s); const out = [];
    for (let m = 1; m <= 12; m++) { const k = year + '-' + String(m).padStart(2, '0'); if (k > now) break; if (k < start) continue; if (!c[k]) out.push(k); }
    return out;
  };

  /* ═══════════════════════ DASHBOARD ═══════════════════════ */
  App.views.dashboard = {
    title: 'Inicio', mod: 'dashboard', sub: () => U.fdate(U.today(), 'long'),
    render(el) {
      const act = App.activos(), pend = App.pendientes();
      const vet = act.filter(s => s.categoria === 'veteranos').length, lib = act.filter(s => s.categoria === 'unica').length;
      const ym = U.ym();
      const movs = App.list('movimientos');
      const mesMov = movs.filter(m => (m.fecha || '').slice(0, 7) === ym);
      const ing = mesMov.filter(m => m.tipo === 'ingreso').reduce((a, m) => a + (+m.monto || 0), 0);
      const egr = mesMov.filter(m => m.tipo === 'egreso').reduce((a, m) => a + (+m.monto || 0), 0);
      const saldo = movs.reduce((a, m) => a + (m.tipo === 'ingreso' ? 1 : -1) * (+m.monto || 0), 0);
      const jugadores = act.filter(s => !['Socio no jugador / honorario', 'Profesor', 'Cuerpo técnico', 'Directivo'].includes(s.vinculacion));
      const morosos = App.can('finanzas') ? act.filter(s => !App.pagadoMes(s.id, ym)).length : 0;
      const sponsors = App.list('patrocinadores').filter(p => p.activo && !p.demo).length;
      const prox = App.list('partidos').filter(p => p.estado !== 'finalizado' && p.fecha >= U.today()).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))[0];
      const ult = App.list('partidos').filter(p => p.estado === 'finalizado').sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 4);
      const cumple = act.filter(s => s.fechaNacimiento && Number(s.fechaNacimiento.slice(5, 7)) === new Date().getMonth() + 1).sort((a, b) => a.fechaNacimiento.slice(8).localeCompare(b.fechaNacimiento.slice(8)));

      const quick = [];
      if (App.can('socios', 'e')) quick.push('<button class="btn btn-wa" data-q="invite">' + ico('wa', 'width:18px') + ' Invitar socios a registrarse</button>');
      if (App.can('partidos', 'e')) quick.push('<button class="btn btn-ghost" data-q="partido">' + ico('ball', 'width:18px') + ' Programar partido</button>');
      if (App.can('envivo', 'e')) quick.push('<button class="btn btn-ghost" data-q="envivo">' + ico('live', 'width:18px') + ' Abrir planilla en vivo</button>');
      if (App.can('finanzas', 'e')) quick.push('<button class="btn btn-ghost" data-q="pago">' + ico('wallet', 'width:18px') + ' Registrar pago</button>');
      if (App.can('usuarios', 'e')) quick.push('<button class="btn btn-ghost" data-q="usuario">' + ico('shield', 'width:18px') + ' Crear usuario</button>');

      el.innerHTML =
        '<div class="card welcome"><div class="stripes"></div><img src="assets/escudo.png" alt=""><div style="position:relative"><div class="muted" style="font-size:13px">¡Hola, ' + esc((S.me.nombre || '').split(' ')[0]) + '! 👋</div><h3>Club Deportivo <span class="grad-text">Calidosos F11</span></h3><div class="row-wrap mt-s"><span class="badge" style="background:' + ROLES[S.rol].color + '22;color:' + ROLES[S.rol].color + '">' + ROLES[S.rol].nombre + '</span><span class="badge">Bogotá D.C.</span><span class="badge b-gold">Veteranos</span><span class="badge b-cyan">Única</span></div></div></div>' +
        '<div class="grid g4 mt">' +
        (App.can('socios') ? App.kpi('Socios activos', act.length, '<b style="color:var(--gold)">' + vet + '</b> Veteranos · <b style="color:var(--cyan)">' + lib + '</b> Única', 'users', '#ff7a1a', true) : '') +
        (App.can('socios') ? App.kpi('Registros por aprobar', pend.length, pend.length ? '<a href="#/socios/pendientes">Revisar ahora →</a>' : 'Todo al día ✅', 'clock', '#f5a524') : '') +
        (App.can('finanzas') ? App.kpi('Recaudo del mes', U.money(ing), 'Egresos: ' + U.money(egr), 'wallet', '#22c55e') : App.kpi('Jugadores', jugadores.length, 'Plantilla activa', 'ball', '#22c55e')) +
        (App.can('finanzas') ? App.kpi('Saldo en caja', U.money(saldo), morosos + ' socios sin cuota de ' + U.MESES[new Date().getMonth()].toLowerCase(), 'chart', saldo >= 0 ? '#29b6e8' : '#ef4444') : App.kpi('Patrocinadores', sponsors, 'Marcas aliadas activas', 'star', '#29b6e8')) +
        '</div>' +
        '<div class="grid g2 mt">' +
        '<div class="card"><div class="card-hd"><h3>Próximo partido</h3>' + (App.can('partidos') ? '<a href="#/partidos" class="muted" style="font-size:13px">Ver calendario →</a>' : '') + '</div>' +
        (prox ? '<div class="board" style="padding:18px"><div class="muted" style="font-size:12px">' + esc(prox.torneo || prox.tipo || '') + ' · ' + App.catBadge(prox.categoria) + '</div><div class="teams mt-s"><div class="team"><img src="assets/escudo.png" alt=""><b>Calidosos</b></div><div><div class="display" style="font-size:30px">VS</div><div class="muted" style="font-size:12px">' + U.fdate(prox.fecha, 'dm') + ' · ' + esc(prox.hora || '') + '</div></div><div class="team"><div class="shield">' + esc(U.initials(prox.rival)) + '</div><b>' + esc(prox.rival) + '</b></div></div><div class="muted mt-s" style="font-size:12.5px">📍 ' + esc(prox.sede || 'Por definir') + '</div></div>' : '<div class="empty"><div class="ico">⚽</div>No hay partidos programados</div>') +
        '</div>' +
        '<div class="card"><div class="card-hd"><h3>Agenda</h3><span class="sub">Partidos y entrenamientos</span></div>' + (App.nextEvents(null, 5).map(App.evRow).join('') || '<div class="empty"><div class="ico">📅</div>Sin eventos próximos</div>') + '</div>' +
        '</div>' +
        '<div class="grid g3 mt">' +
        '<div class="card"><div class="card-hd"><h3>Últimos resultados</h3></div>' + (ult.map(p => Object.assign({ _t: 'partido' }, p)).map(App.evRow).join('') || '<div class="empty">Aún no hay resultados</div>') + '</div>' +
        '<div class="card"><div class="card-hd"><h3>Acciones rápidas</h3></div><div class="grid" style="gap:10px">' + (quick.join('') || '<span class="muted">—</span>') + '</div></div>' +
        '<div class="card"><div class="card-hd"><h3>🎂 Cumpleaños del mes</h3></div>' + (cumple.length ? cumple.slice(0, 8).map(s => '<div class="row" style="padding:7px 0">' + App.avatar(s) + '<div class="grow"><b style="font-size:13.5px">' + esc(U.fullName(s)) + '</b><div class="muted" style="font-size:12px">' + Number(s.fechaNacimiento.slice(8, 10)) + ' de ' + U.MESES[new Date().getMonth()].toLowerCase() + ' · ' + esc(App.catName(s.categoria)) + '</div></div>' + (s.celular ? '<a class="icon-btn" target="_blank" title="Felicitar por WhatsApp" href="' + U.waLink(s.celular, '🎉🎂 ¡Feliz cumpleaños, ' + s.nombres.split(' ')[0] + '! De parte de toda la familia del Club Deportivo Calidosos Fútbol 11 🧡💙⚽') + '">' + ico('wa', 'width:16px') + '</a>' : '') + '</div>').join('') : '<div class="empty">Sin cumpleaños este mes</div>') + '</div>' +
        '</div>';
      el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
        const q = b.dataset.q;
        if (q === 'invite') C.Share.shareInvite();
        if (q === 'partido') { App.go('partidos'); setTimeout(() => App.partidoForm && App.partidoForm(), 50); }
        if (q === 'envivo') App.go('envivo');
        if (q === 'pago') { App.go('finanzas'); setTimeout(() => App.movForm && App.movForm('ingreso'), 50); }
        if (q === 'usuario') { App.go('usuarios'); setTimeout(() => App.userForm && App.userForm(), 50); }
      });
    }
  };

  /* ═══════════════════════ SOCIOS ═══════════════════════ */
  const ui = App.ui.socios = { tab: 'activo', q: '', cat: '', sede: '', vin: '', linea: '', modo: 'tabla' };
  App.views.socios = {
    title: 'Socios', mod: 'socios', sub: 'Base de datos oficial del club',
    render(el, args) {
      if (args && args[0] === 'pendientes') ui.tab = 'pendiente';
      const edit = App.can('socios', 'e');
      App.setActions(
        (edit ? '<button class="btn btn-wa btn-sm" id="invBtn">' + ico('wa', 'width:16px') + '<span class="lbl">Invitar por WhatsApp</span></button>' : '') +
        '<button class="btn btn-ghost btn-sm" id="csvBtn">' + ico('down', 'width:16px') + '<span class="lbl">Exportar Excel</span></button>' +
        (edit ? '<button class="btn btn-primary btn-sm" id="newBtn">' + ico('plus', 'width:16px') + '<span class="lbl">Nuevo socio</span></button>' : ''));
      el.innerHTML = '<div id="sTabs"></div><div class="filters">' +
        '<input class="search" id="fQ" placeholder="🔍 Buscar por nombre, documento, celular o dorsal…" value="' + esc(ui.q) + '">' +
        '<select id="fCat"><option value="">Todas las categorías</option>' + CFG.CATEGORIAS.map(c => '<option value="' + c.id + '">' + c.nombre + '</option>').join('') + '</select>' +
        '<select id="fSede"><option value="">Todas las sedes</option>' + C.todasSedes().map(x => '<option value="' + x.id + '">' + esc(x.catNombre + ' · ' + C.sedeLabel(x.id)) + '</option>').join('') + '</select>' +
        '<select id="fVin"><option value="">Toda vinculación</option>' + CAT.VINCULACION.map(v => '<option>' + v + '</option>').join('') + '</select>' +
        '<select id="fLin"><option value="">Todas las líneas</option><option value="ARQ">Arqueros</option><option value="DEF">Defensas</option><option value="MED">Volantes</option><option value="DEL">Delanteros</option></select>' +
        '<div class="tabs" style="margin:0"><button data-m="tabla">☰ Tabla</button><button data-m="tarjetas">▦ Tarjetas</button></div></div><div id="sStats" class="row-wrap mb"></div><div id="sList"></div>';
      $('#fCat', el).value = ui.cat; $('#fSede', el).value = ui.sede || ''; $('#fVin', el).value = ui.vin; $('#fLin', el).value = ui.linea;
      $('#fQ', el).oninput = U.debounce(e => { ui.q = e.target.value; draw(); }, 200);
      $('#fCat', el).onchange = e => { ui.cat = e.target.value; draw(); };
      $('#fSede', el).onchange = e => { ui.sede = e.target.value; draw(); };
      $('#fVin', el).onchange = e => { ui.vin = e.target.value; draw(); };
      $('#fLin', el).onchange = e => { ui.linea = e.target.value; draw(); };
      $$('[data-m]', el).forEach(b => b.onclick = () => { ui.modo = b.dataset.m; draw(); });
      if ($('#invBtn')) $('#invBtn').onclick = () => C.Share.shareInvite();
      if ($('#newBtn')) $('#newBtn').onclick = () => App.socioForm();
      $('#csvBtn').onclick = () => exportSocios(filtered());

      function filtered() {
        const q = ui.q.toLowerCase().trim();
        return App.socios().filter(s => (ui.tab === 'todos' || (s.estado || 'pendiente') === ui.tab) && (!ui.cat || s.categoria === ui.cat) && (!ui.sede || s.sedeId === ui.sede) && (!ui.vin || s.vinculacion === ui.vin) && (!ui.linea || CAT.LINEAS[s.posicion] === ui.linea) &&
          (!q || [U.fullName(s), s.documento, s.celular, s.email, s.dorsal, s.numeroSocio].join(' ').toLowerCase().includes(q)))
          .sort((a, b) => ui.tab === 'pendiente' ? (b.creado || 0) - (a.creado || 0) : U.fullName(a).localeCompare(U.fullName(b)));
      }
      function draw() {
        const all = App.socios();
        const cnt = st => all.filter(s => (s.estado || 'pendiente') === st).length;
        $('#sTabs', el).innerHTML = '<div class="tabs">' + [['activo', 'Activos', cnt('activo')], ['pendiente', 'Por aprobar', cnt('pendiente')], ['inactivo', 'Inactivos', cnt('inactivo') + cnt('rechazado')], ['todos', 'Todos', all.length]].map(t => '<button data-t="' + t[0] + '" class="' + (ui.tab === t[0] ? 'on' : '') + '">' + t[1] + (t[0] === 'pendiente' && t[2] ? '<span class="cnt">' + t[2] + '</span>' : ' <span class="dim">' + t[2] + '</span>') + '</button>').join('') + '</div>';
        $$('[data-t]', el).forEach(b => b.onclick = () => { ui.tab = b.dataset.t; draw(); });
        $$('[data-m]', el).forEach(b => b.classList.toggle('on', b.dataset.m === ui.modo));
        const list = filtered();
        const by = k => list.filter(s => CAT.LINEAS[s.posicion] === k).length;
        $('#sStats', el).innerHTML = '<span class="badge b-orange">' + list.length + ' socios</span><span class="badge">🧤 ' + by('ARQ') + ' ARQ</span><span class="badge">🛡 ' + by('DEF') + ' DEF</span><span class="badge">⚙️ ' + by('MED') + ' MED</span><span class="badge">🎯 ' + by('DEL') + ' DEL</span>';
        const box = $('#sList', el);
        if (!list.length) { box.innerHTML = '<div class="card empty"><div class="ico">👥</div>No hay socios en esta vista.' + (ui.tab === 'pendiente' ? '<br>Comparte el link de registro para que los socios se inscriban.' : '') + '</div>'; return; }
        if (ui.modo === 'tarjetas') {
          box.innerHTML = '<div class="player-grid">' + list.map(s => '<div class="pcard" data-id="' + esc(s.id) + '"><div class="top"><div class="num">' + (s.dorsal || '') + '</div><div class="ph">' + (s.foto ? '<img src="' + s.foto + '" alt="">' : esc(U.initials(U.fullName(s)))) + '</div></div><div class="bd"><b>' + esc(U.fullName(s)) + '</b><div class="pos">' + esc(s.posicion || s.vinculacion || '') + '</div><div class="tags">' + App.catBadge(s.categoria) + App.estadoBadge(s.estado) + (s.dorsal ? '<span class="badge b-gold">#' + s.dorsal + '</span>' : '') + '</div></div></div>').join('') + '</div>';
        } else {
          box.innerHTML = '<div class="table-wrap"><table class="tbl"><thead><tr><th>Socio</th><th>Documento</th><th>Categoría</th><th>Posición</th><th class="num">Dorsal</th><th>Celular</th><th>Estado</th>' + (App.can('finanzas') ? '<th>Cuota ' + U.MESES[new Date().getMonth()].slice(0, 3) + '</th>' : '') + '<th>Registro</th></tr></thead><tbody>' +
            list.map(s => '<tr class="click" data-id="' + esc(s.id) + '"><td><div class="row">' + App.avatar(s) + '<div><b>' + esc(U.fullName(s)) + '</b><div class="muted" style="font-size:12px">' + esc(s.numeroSocio || s.vinculacion || '') + (s.radicado && s.estado === 'pendiente' ? ' · Rad. ' + esc(s.radicado) : '') + '</div></div></div></td><td>' + esc((s.tipoDoc || 'CC') + ' ' + U.num(s.documento)) + '</td><td>' + App.catBadge(s.categoria) + '</td><td>' + esc(s.posicion || '—') + '</td><td class="num"><b>' + (s.dorsal ? '#' + s.dorsal : '—') + '</b></td><td>' + esc(s.celular || '') + '</td><td>' + App.estadoBadge(s.estado) + '</td>' + (App.can('finanzas') ? '<td>' + (s.estado !== 'activo' ? '—' : App.pagadoMes(s.id, U.ym()) ? '<span class="badge b-green">Al día</span>' : '<span class="badge b-red">Pendiente</span>') + '</td>' : '') + '<td class="muted" style="font-size:12px">' + (s.creado ? U.fdatetime(s.creado) : '—') + '</td></tr>').join('') + '</tbody></table></div>';
        }
        $$('[data-id]', box).forEach(r => r.onclick = () => App.ficha(r.dataset.id));
      }
      draw();
      return draw;
    }
  };

  function exportSocios(list) {
    const cols = [
      ['N.º socio', 'numeroSocio'], ['Estado', 'estado'], ['Radicado', 'radicado'], ['Tipo doc', 'tipoDoc'], ['Documento', 'documento'], ['Nombres', 'nombres'], ['Apellidos', 'apellidos'],
      ['Fecha nacimiento', 'fechaNacimiento'], ['Edad', s => U.age(s.fechaNacimiento)], ['Género', 'genero'], ['Ocupación', 'ocupacion'], ['Empresa', 'empresaLabora'],
      ['Celular', 'celular'], ['Teléfono 2', 'telefono2'], ['Email', 'email'], ['Dirección', 'direccion'], ['Barrio', 'barrio'], ['Localidad', 'localidad'], ['Ciudad', 'ciudad'], ['Instagram', 'instagram'],
      ['Vinculación', 'vinculacion'], ['Categoría', s => App.catName(s.categoria)], ['Posición', 'posicion'], ['Posición 2', 'posicion2'], ['Pie hábil', 'pieHabil'], ['Experiencia', 'experiencia'], ['Dorsal', 'dorsal'], ['Dorsal 2', 'dorsal2'], ['Estatura', 'estatura'], ['Peso', 'peso'],
      ['Sede', s => C.sedeLabel(s.sedeId) || s.sede || ''], ['Horario', s => (C.sedeById(s.sedeId) || {}).horario || s.horario || ''], ['Días disponibles', s => (s.diasDisponibles || []).join(', ')], ['Clubes anteriores', 'clubesAnteriores'],
      ['Talla camiseta', 'tallaCamiseta'], ['Talla pantaloneta', 'tallaPantaloneta'], ['Talla calzado', 'tallaCalzado'], ['Nombre camiseta', 'nombreCamiseta'],
      ['EPS', 'eps'], ['RH', 'rh'], ['Prepagada/póliza', 'prepagada'], ['Alergias', 'alergias'], ['Condiciones', 'condiciones'], ['Lesiones', 'lesiones'], ['Medicamentos', 'medicamentos'],
      ['Emergencia nombre', 'emergenciaNombre'], ['Emergencia parentesco', 'emergenciaParentesco'], ['Emergencia teléfono', 'emergenciaTelefono'],
      ['Medio de pago', 'metodoPago'], ['Factura', 'requiereFactura'], ['Factura nombre', 'facturaNombre'], ['Factura NIT', 'facturaNit'], ['Factura email', 'facturaEmail'], ['Referido', 'referido'],
      ['Tiene negocio', 'tieneNegocio'], ['Negocio', 'negocioNombre'], ['Sector', 'negocioSector'], ['Interés patrocinio', 'interesPatrocinio'], ['Apoyo', s => (s.apoyo || []).join(', ')], ['Observaciones', 'observaciones'],
      ['Habeas data', s => s.habeasData ? 'Sí' : 'No'], ['Uso imagen', s => s.usoImagen ? 'Sí' : 'No'], ['Fecha registro', s => s.creado ? new Date(s.creado).toLocaleString('es-CO') : '']
    ].map(([label, k]) => typeof k === 'function' ? { label, get: k } : { label, key: k });
    U.downloadText('Socios_Calidosos_F11_' + U.today() + '.csv', U.toCSV(list, cols));
    UI.toast('Archivo exportado (se abre en Excel)');
  }

  /* ── Ficha del socio ── */
  App.ficha = function (id) {
    const s = (S.data.socios || {})[id]; if (!s) return;
    s.id = id;
    const edit = App.can('socios', 'e');
    const showSalud = S.rol !== 'financiero';
    const kv = arr => '<dl class="kv">' + arr.map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + esc(Array.isArray(v) ? (v.join(', ') || '—') : (v === true ? 'Sí' : v === false ? 'No' : (v == null || v === '' ? '—' : v))) + '</dd></div>').join('') + '</dl>';
    const tabs = [
      ['res', 'Resumen', kv([['Documento', (s.tipoDoc || 'CC') + ' ' + U.num(s.documento)], ['Nacimiento', U.fdate(s.fechaNacimiento) + ' (' + U.age(s.fechaNacimiento) + ' años)'], ['Celular', s.celular], ['Correo', s.email], ['Dirección', s.direccion], ['Barrio / localidad', [s.barrio, s.localidad].filter(Boolean).join(' · ')], ['Ocupación', s.ocupacion], ['Empresa', s.empresaLabora], ['Instagram', s.instagram], ['Radicado', s.radicado], ['Registrado', U.fdatetime(s.creado)], ['N.º de socio', s.numeroSocio]])],
      ['dep', 'Deportivo', kv([['Vinculación', s.vinculacion], ['Categoría', App.catName(s.categoria)], ['Posición', s.posicion], ['Posición alterna', s.posicion2], ['Pie hábil', s.pieHabil], ['Experiencia', s.experiencia], ['Dorsal', s.dorsal ? '#' + s.dorsal : ''], ['Dorsal alterno', s.dorsal2 ? '#' + s.dorsal2 : ''], ['Estatura', s.estatura ? s.estatura + ' cm' : ''], ['Peso', s.peso ? s.peso + ' kg' : ''], ['Sede', C.sedeLabel(s.sedeId) || s.sede], ['Horario', (C.sedeById(s.sedeId) || {}).horario || s.horario], ['Días disponibles', s.diasDisponibles], ['Clubes anteriores', s.clubesAnteriores], ['Talla camiseta', s.tallaCamiseta], ['Talla pantaloneta', s.tallaPantaloneta], ['Calzado', s.tallaCalzado], ['Nombre camiseta', s.nombreCamiseta]]) + statsHTML(id)]
    ];
    if (showSalud) tabs.push(['sal', 'Salud', kv([['EPS', s.eps], ['RH', s.rh], ['Prepagada / póliza', s.prepagada], ['Alergias', s.alergias || 'Ninguna'], ['Condiciones', s.condiciones || 'Ninguna'], ['Lesiones', s.lesiones || 'Ninguna'], ['Medicamentos', s.medicamentos || 'Ninguno'], ['Emergencia', s.emergenciaNombre], ['Parentesco', s.emergenciaParentesco], ['Tel. emergencia', s.emergenciaTelefono]])]);
    tabs.push(['adm', 'Administrativo', kv([['Medio de pago', s.metodoPago], ['Factura electrónica', s.requiereFactura], ['Razón social', s.facturaNombre], ['NIT', s.facturaNit], ['Correo factura', s.facturaEmail], ['Referido por', s.referido], ['Negocio propio', s.tieneNegocio], ['Negocio', s.negocioNombre], ['Sector', s.negocioSector], ['Interés en patrocinar', s.interesPatrocinio], ['Puede apoyar en', s.apoyo], ['Observaciones', s.observaciones], ['Habeas data', s.habeasData], ['Uso de imagen', s.usoImagen], ['Aprobado por', s.aprobadoPor]]) + (App.can('finanzas') ? cuotasSocioHTML(id) : '')]);

    const actions = [];
    actions.push({ label: '📄 PDF', onClick: async () => { await C.PDF.open(s); return false; } });
    if (s.celular) actions.push({ label: 'WhatsApp', cls: 'btn-wa', onClick: () => { window.open(U.waLink(s.celular, 'Hola ' + (s.nombres || '').split(' ')[0] + ', te escribimos del Club Deportivo Calidosos Fútbol 11 ⚽'), '_blank'); return false; } });
    if (edit) actions.push({ label: 'Editar', onClick: (ov, close) => { close(); App.socioForm(s); } });
    if (edit && s.estado === 'pendiente') {
      actions.push({ label: 'Rechazar', cls: 'btn-danger', onClick: async () => { if (!await UI.confirm('¿Rechazar el registro de ' + U.fullName(s) + '?', { danger: true, ok: 'Rechazar' })) return false; await C.db.update('socios/' + id, { estado: 'rechazado' }); App.audit('Rechazó socio', U.fullName(s)); UI.toast('Registro rechazado'); } });
      actions.push({ label: '✅ Aprobar socio', cls: 'btn-primary', onClick: (ov, close) => { close(); aprobar(s); } });
    } else if (edit && s.estado === 'activo') {
      actions.push({ label: 'Inactivar', cls: 'btn-danger', onClick: async () => { if (!await UI.confirm('¿Inactivar a ' + U.fullName(s) + '? Podrá reactivarlo después.', { danger: true, ok: 'Inactivar' })) return false; await C.db.update('socios/' + id, { estado: 'inactivo' }); App.audit('Inactivó socio', U.fullName(s)); } });
    } else if (edit) {
      actions.push({ label: 'Reactivar', cls: 'btn-primary', onClick: async () => { await C.db.update('socios/' + id, { estado: 'activo' }); App.audit('Reactivó socio', U.fullName(s)); } });
    }

    UI.modal({
      title: 'Ficha del socio', size: 'lg', actions,
      body: '<div class="ficha-hd"><div class="ph">' + (s.foto ? '<img src="' + s.foto + '" alt="">' : esc(U.initials(U.fullName(s)))) + '</div><div><div class="muted" style="font-size:12px;letter-spacing:1px;text-transform:uppercase">' + esc(s.vinculacion || 'Socio') + '</div><h3>' + esc(U.fullName(s)) + '</h3><div class="row-wrap mt-s">' + App.catBadge(s.categoria) + App.estadoBadge(s.estado) + (s.posicion ? '<span class="badge b-cyan">' + esc(s.posicion) + '</span>' : '') + (s.dorsal ? '<span class="badge b-gold">Dorsal #' + s.dorsal + '</span>' : '') + (s.numeroSocio ? '<span class="badge">' + esc(s.numeroSocio) + '</span>' : '') + '</div></div></div>' +
        '<div class="tabs">' + tabs.map((t, i) => '<button data-ft="' + t[0] + '" class="' + (i ? '' : 'on') + '">' + t[1] + '</button>').join('') + '</div>' + tabs.map((t, i) => '<div data-fp="' + t[0] + '" class="' + (i ? 'hidden' : '') + '">' + t[2] + '</div>').join(''),
      onOpen(ov) { $$('[data-ft]', ov).forEach(b => b.onclick = () => { $$('[data-ft]', ov).forEach(x => x.classList.toggle('on', x === b)); $$('[data-fp]', ov).forEach(p => p.classList.toggle('hidden', p.dataset.fp !== b.dataset.ft)); }); }
    });
  };

  function statsHTML(id) {
    let g = 0, a = 0, am = 0, r = 0, pj = 0;
    App.list('partidos').forEach(p => {
      const evs = U.list(p.eventos); let played = p.convocados && p.convocados[id];
      evs.forEach(e => { if (e.jugadorId === id) { played = true; if (e.tipo === 'gol') g++; if (e.tipo === 'amarilla') am++; if (e.tipo === 'roja') r++; } if (e.asistenciaId === id) a++; });
      if (played && p.estado === 'finalizado') pj++;
    });
    const tr = App.list('entrenamientos').filter(t => t.asistencia && t.asistencia[id]).length;
    return '<div class="grid g4 mt">' + [['Partidos', pj], ['Goles ⚽', g], ['Asistencias', a], ['Tarjetas 🟨/🟥', am + ' / ' + r]].map(x => '<div class="card kpi" style="padding:12px"><div class="lbl">' + x[0] + '</div><div class="val" style="font-size:28px">' + x[1] + '</div></div>').join('') + '</div><div class="muted mt-s" style="font-size:12.5px">Asistencia a entrenamientos: <b>' + tr + '</b> sesiones</div>';
  }
  function cuotasSocioHTML(id) {
    const c = (S.data.cuotas || {})[id] || {}; const y = new Date().getFullYear();
    const s = (S.data.socios || {})[id] || {}; const pend = App.pendientesSocio(Object.assign({ id }, s), y);
    return '<h4 class="display mt" style="font-size:18px;text-transform:uppercase">Cuotas ' + y + '</h4><div class="row-wrap mt-s">' + U.MESES.map((m, i) => { const k = y + '-' + String(i + 1).padStart(2, '0'); const ok = c[k]; return '<span class="badge ' + (ok ? 'b-green' : pend.includes(k) ? 'b-red' : '') + '">' + m.slice(0, 3) + (ok ? ' ✓' : '') + '</span>'; }).join('') + '</div>' + (pend.length && App.cuotaMes() ? '<div class="mt-s" style="font-size:13px">Saldo pendiente: <b style="color:var(--red)">' + U.money(pend.length * App.cuotaMes()) + '</b></div>' : '');
  }

  async function aprobar(s) {
    const socios = App.socios();
    const max = socios.reduce((m, x) => Math.max(m, Number(String(x.numeroSocio || '').replace(/\D/g, '')) || 0), 0);
    const ocupados = socios.filter(x => x.estado === 'activo' && x.categoria === s.categoria && x.dorsal && x.id !== s.id).map(x => Number(x.dorsal));
    const libre = n => n && !ocupados.includes(Number(n));
    const dorsal = libre(s.dorsal) ? s.dorsal : libre(s.dorsal2) ? s.dorsal2 : '';
    UI.modal({
      title: 'Aprobar socio', size: 'sm',
      body: '<p class="muted mb">' + esc(U.fullName(s)) + ' quedará <b>activo</b> en ' + esc(App.catName(s.categoria)) + '.</p>' + UI.formHTML([
        { k: 'numeroSocio', l: 'Número de socio', def: 'CF11-' + String(max + 1).padStart(3, '0'), full: true },
        { k: 'categoria', l: 'Categoría', t: 'select', opts: CFG.CATEGORIAS.map(c => [c.id, c.nombre]), def: s.categoria, full: true, ph: false },
        { k: 'dorsal', l: 'Dorsal asignado', t: 'number', min: 1, max: 99, def: dorsal, help: 'Ocupados en la categoría: ' + (ocupados.sort((a, b) => a - b).join(', ') || 'ninguno') + (s.dorsal && !libre(s.dorsal) ? ' · ⚠️ El #' + s.dorsal + ' que pidió está ocupado' : ''), full: true },
        { k: 'inscripcionPagada', l: '', t: 'check', text: 'Cuota de inscripción pagada', full: true }
      ]),
      actions: [{ label: 'Cancelar' }, {
        label: 'Aprobar', cls: 'btn-primary', onClick: async ov => {
          const d = UI.readForm(ov);
          await C.db.update('socios/' + s.id, { estado: 'activo', numeroSocio: d.numeroSocio, categoria: d.categoria, dorsal: d.dorsal || '', inscripcionPagada: d.inscripcionPagada, aprobadoPor: S.me.nombre, aprobadoEn: Date.now() });
          App.audit('Aprobó socio', U.fullName(s) + ' · ' + d.numeroSocio);
          UI.toast('Socio aprobado ✅');
          if (s.celular && await UI.confirm('¿Enviar mensaje de bienvenida por WhatsApp a ' + s.nombres + '?', { ok: 'Enviar bienvenida', title: 'Bienvenida' })) {
            window.open(U.waLink(s.celular, '🧡💙 ¡Bienvenido oficialmente al *Club Deportivo Calidosos Fútbol 11*, ' + s.nombres.split(' ')[0] + '!\n\nTu registro fue aprobado ✅\n• N.º de socio: *' + d.numeroSocio + '*\n• Categoría: *' + App.catName(d.categoria) + '*' + (d.dorsal ? '\n• Dorsal: *#' + d.dorsal + '*' : '') + '\n\nPronto recibirás tu acceso a la app del club. ⚽ #SomosCalidosos'), '_blank');
          }
        }
      }]
    });
  }

  /* ── Crear / editar socio (manual) ── */
  App.socioForm = function (s) {
    const isNew = !s; s = s || { estado: 'activo', tipoDoc: 'CC', ciudad: 'Bogotá D.C.', vinculacion: 'Socio jugador' };
    const opts = a => a.map(x => Array.isArray(x) ? x : [x, x]);
    const F = [
      { k: 'nombres', l: 'Nombres', req: true }, { k: 'apellidos', l: 'Apellidos', req: true },
      { k: 'tipoDoc', l: 'Tipo doc.', t: 'select', opts: CAT.TIPOS_DOC, ph: false }, { k: 'documento', l: 'Documento', req: true, im: 'numeric' },
      { k: 'fechaNacimiento', l: 'Nacimiento', t: 'date', req: true }, { k: 'celular', l: 'Celular', req: true, t: 'tel' },
      { k: 'email', l: 'Correo', t: 'email' }, { k: 'localidad', l: 'Localidad', t: 'select', opts: CAT.LOCALIDADES },
      { k: 'direccion', l: 'Dirección', full: true },
      { k: 'categoria', l: 'Categoría', t: 'select', opts: CFG.CATEGORIAS.map(c => [c.id, c.nombre]), req: true }, { k: 'sedeId', l: 'Sede de entrenamiento', t: 'select', opts: C.todasSedes().map(x => [x.id, x.catNombre + ' · ' + C.sedeLabel(x.id) + ' (' + x.horario.split('· ')[1] + ')']) }, { k: 'vinculacion', l: 'Vinculación', t: 'select', opts: CAT.VINCULACION },
      { k: 'posicion', l: 'Posición', t: 'select', opts: CAT.POSICIONES }, { k: 'posicion2', l: 'Posición alterna', t: 'select', opts: CAT.POSICIONES },
      { k: 'dorsal', l: 'Dorsal', t: 'number', min: 1, max: 99 }, { k: 'pieHabil', l: 'Pie hábil', t: 'select', opts: ['Derecho', 'Izquierdo', 'Ambidiestro'] },
      { k: 'tallaCamiseta', l: 'Talla camiseta', t: 'select', opts: CAT.TALLAS }, { k: 'tallaPantaloneta', l: 'Talla pantaloneta', t: 'select', opts: CAT.TALLAS },
      { k: 'eps', l: 'EPS', t: 'select', opts: CAT.EPS }, { k: 'rh', l: 'RH', t: 'select', opts: CAT.SANGRE.concat(['No sé']) },
      { k: 'emergenciaNombre', l: 'Contacto emergencia' }, { k: 'emergenciaTelefono', l: 'Tel. emergencia', t: 'tel' },
      { k: 'metodoPago', l: 'Medio de pago', t: 'select', opts: CAT.PAGO }, { k: 'estado', l: 'Estado', t: 'select', opts: opts([['activo', 'Activo'], ['pendiente', 'Pendiente'], ['inactivo', 'Inactivo']]), ph: false },
      { k: 'numeroSocio', l: 'N.º de socio' }, { k: 'observaciones', l: 'Observaciones' }
    ];
    UI.modal({
      title: isNew ? 'Nuevo socio' : 'Editar socio', size: 'lg',
      body: '<div class="row mb"><label class="avatar lg" id="fotoPrev" style="cursor:pointer" for="fotoEd">' + (s.foto ? '<img src="' + s.foto + '">' : '📷') + '</label><div><b>Foto</b><div class="muted" style="font-size:12.5px">Toca para cambiarla</div><input type="file" id="fotoEd" accept="image/*" class="hidden"></div></div>' + UI.formHTML(F, s),
      onOpen(ov) {
        $('#fotoEd', ov).onchange = async e => { const f = e.target.files[0]; if (!f) return; const img = await U.compressImage(f, 380); ov._foto = img; $('#fotoPrev', ov).innerHTML = '<img src="' + img + '">'; };
        if (!isNew) $('[name=documento]', ov).disabled = true;
      },
      actions: [{ label: 'Cancelar' }, {
        label: 'Guardar', cls: 'btn-primary', onClick: async ov => {
          if (!UI.validate(ov)) return false;
          const d = UI.readForm(ov); d.documento = U.onlyDigits(isNew ? d.documento : s.documento);
          if (ov._foto) d.foto = ov._foto;
          Object.keys(d).forEach(k => { if (d[k] === '') d[k] = null; });
          if (isNew) {
            if ((S.data.socios || {})[d.documento]) { UI.toast('Ya existe un socio con ese documento', 'err'); return false; }
            Object.keys(d).forEach(k => { if (d[k] == null) delete d[k]; });
            d.creado = Date.now(); d.origen = 'manual'; d.radicado = 'CF11-M-' + d.documento.slice(-4);
            await C.db.set('socios/' + d.documento, d); App.audit('Creó socio', U.fullName(d));
          } else { delete d.documento; await C.db.update('socios/' + s.id, d); App.audit('Editó socio', U.fullName(Object.assign({}, s, d))); }
          UI.toast('Socio guardado');
        }
      }]
    });
  };

  /* ═══════════════════════ USUARIOS Y PERMISOS ═══════════════════════ */
  App.views.usuarios = {
    title: 'Usuarios y permisos', mod: 'usuarios', sub: 'Perfiles de acceso a la plataforma',
    render(el) {
      App.setActions('<button class="btn btn-primary btn-sm" id="nu">' + ico('plus', 'width:16px') + '<span class="lbl">Crear usuario</span></button>');
      $('#nu').onclick = () => App.userForm();
      const draw = () => {
        const us = App.list('usuarios').sort((a, b) => Object.keys(ROLES).indexOf(a.rol) - Object.keys(ROLES).indexOf(b.rol));
        const mods = [['dashboard', 'Inicio'], ['socios', 'Socios'], ['partidos', 'Partidos'], ['envivo', 'Planilla en vivo'], ['entrenamientos', 'Entrenamientos'], ['estadisticas', 'Estadísticas'], ['finanzas', 'Finanzas'], ['patrocinadores', 'Patrocinadores'], ['usuarios', 'Usuarios'], ['config', 'Configuración']];
        el.innerHTML =
          '<div class="grid g3">' + Object.entries(ROLES).map(([k, r]) => '<div class="card role-card" style="--rc:' + r.color + '"><div class="row between"><b style="font-size:15px">' + r.nombre + '</b><span class="badge" style="background:' + r.color + '22;color:' + r.color + '">' + us.filter(u => u.rol === k && u.activo !== false).length + '</span></div><div class="muted mt-s" style="font-size:12.5px;line-height:1.5">' + r.desc + '</div></div>').join('') + '</div>' +
          '<div class="card mt"><div class="card-hd"><h3>Usuarios</h3><span class="sub">' + us.length + ' cuentas</span></div><div class="table-wrap"><table class="tbl"><thead><tr><th>Usuario</th><th>Rol</th><th>Socio vinculado</th><th>Estado</th><th></th></tr></thead><tbody>' +
          us.map(u => { const r = ROLES[u.rol] || { nombre: u.rol, color: '#888' }; const so = u.socioId && (S.data.socios || {})[u.socioId]; return '<tr><td><div class="row">' + App.avatar({ nombre: u.nombre }) + '<div><b>' + esc(u.nombre) + '</b><div class="muted" style="font-size:12px">' + esc(u.email) + '</div></div></div></td><td><span class="badge" style="background:' + r.color + '22;color:' + r.color + '">' + esc(r.nombre) + '</span></td><td>' + (so ? esc(U.fullName(so)) : '<span class="dim">—</span>') + '</td><td>' + (u.activo === false ? '<span class="badge b-red">Desactivado</span>' : '<span class="badge b-green">Activo</span>') + '</td><td class="num">' + (u.id !== S.user.uid ? '<button class="btn btn-ghost btn-sm" data-u="' + u.id + '">Editar</button>' : '<span class="dim" style="font-size:12px">Tú</span>') + '</td></tr>'; }).join('') +
          '</tbody></table></div></div>' +
          '<div class="card mt"><div class="card-hd"><h3>Matriz de permisos</h3><span class="sub">✔ editar · 👁 consultar</span></div><div class="table-wrap"><table class="tbl perm"><thead><tr><th>Módulo</th>' + Object.values(ROLES).map(r => '<th style="color:' + r.color + '">' + r.nombre.split(' ')[0] + '</th>').join('') + '</tr></thead><tbody>' +
          mods.map(([m, l]) => '<tr><td>' + l + '</td>' + Object.keys(ROLES).map(k => { const p = PERMS[k][m]; return '<td class="' + (p === 'e' ? 'y' : p ? 'v' : 'n') + '">' + (p === 'e' ? '✔' : p ? '👁' : '—') + '</td>'; }).join('') + '</tr>').join('') + '</tbody></table></div></div>';
        $$('[data-u]', el).forEach(b => b.onclick = () => App.userForm(Object.assign({ id: b.dataset.u }, S.data.usuarios[b.dataset.u])));
      };
      draw(); return draw;
    }
  };

  App.userForm = function (u, preset) {
    const isNew = !u; u = u || Object.assign({ rol: 'asistente', activo: true }, preset || {});
    const socios = App.socios().filter(s => s.estado === 'activo').sort((a, b) => U.fullName(a).localeCompare(U.fullName(b)));
    const F = [
      { k: 'nombre', l: 'Nombre completo', req: true, full: true },
      { k: 'email', l: 'Correo (usuario de ingreso)', t: 'email', req: true, full: true },
      ...(isNew ? [{ k: 'pass', l: 'Contraseña temporal', req: true, def: 'Calidosos' + Math.floor(1000 + Math.random() * 9000), help: 'Mínimo 6 caracteres. Compártela con la persona; podrá cambiarla en "Mi cuenta".', full: true }] : []),
      { k: 'rol', l: 'Rol / perfil', t: 'select', opts: Object.entries(ROLES).map(([k, r]) => [k, r.nombre]), ph: false, req: true },
      { k: 'socioId', l: 'Socio vinculado', t: 'select', opts: socios.map(s => [s.id, U.fullName(s) + ' · ' + App.catName(s.categoria)]), ph: 'Ninguno', help: 'Obligatorio para el rol Socio / Deportista.' }
    ];
    UI.modal({
      title: isNew ? 'Crear usuario' : 'Editar usuario',
      body: '<div id="rolDesc" class="demo-banner mb" style="background:var(--surface2);border-color:var(--line2);color:var(--muted)"></div>' + UI.formHTML(F, u) + (isNew ? '' : '<div class="mt"><label class="check"><input type="checkbox" name="activo"' + (u.activo !== false ? ' checked' : '') + '><span>Usuario activo (puede ingresar)</span></label></div>'),
      onOpen(ov) {
        const sel = $('[name=rol]', ov); const upd = () => { const r = ROLES[sel.value]; $('#rolDesc', ov).innerHTML = '<b style="color:' + r.color + '">' + r.nombre + ':</b> ' + r.desc; };
        sel.onchange = upd; upd(); if (!isNew) $('[name=email]', ov).disabled = true;
        $('[name=socioId]', ov).onchange = e => { const s = (S.data.socios || {})[e.target.value]; if (s && !$('[name=nombre]', ov).value) $('[name=nombre]', ov).value = U.fullName(s); if (s && !$('[name=email]', ov).value && s.email) $('[name=email]', ov).value = s.email; };
      },
      actions: [{ label: 'Cancelar' }, {
        label: isNew ? 'Crear usuario' : 'Guardar', cls: 'btn-primary', onClick: async ov => {
          if (!UI.validate(ov)) return false; const d = UI.readForm(ov);
          if (d.rol === 'socio' && !d.socioId) { UI.toast('Seleccione el socio vinculado', 'warn'); return false; }
          if (isNew) {
            if (d.pass.length < 6) { UI.toast('La contraseña debe tener mínimo 6 caracteres', 'warn'); return false; }
            let uid;
            try { uid = await C.auth.createUser(d.email, d.pass); }
            catch (e) { UI.toast(/already/.test(e.code || '') ? 'Ese correo ya tiene un usuario' : (e.message || 'No se pudo crear'), 'err'); return false; }
            await C.db.set('usuarios/' + uid, { nombre: d.nombre, email: d.email.toLowerCase(), rol: d.rol, socioId: d.socioId || null, activo: true, creado: Date.now(), creadoPor: S.me.nombre });
            App.audit('Creó usuario', d.email + ' · ' + d.rol);
            const link = location.href.split('#')[0];
            const s = d.socioId && (S.data.socios || {})[d.socioId];
            const tel = s && s.celular;
            UI.modal({
              title: 'Usuario creado ✅', size: 'sm',
              body: '<p class="muted">Comparte estos datos de acceso:</p><div class="card mt-s" style="padding:14px"><div>🔗 ' + esc(link) + '</div><div>👤 <b>' + esc(d.email) + '</b></div><div>🔑 <b>' + esc(d.pass) + '</b></div><div>🎽 ' + esc(ROLES[d.rol].nombre) + '</div></div>',
              actions: [{ label: 'Cerrar' }, { label: 'Enviar por WhatsApp', cls: 'btn-wa', onClick: () => { window.open(U.waLink(tel || '', '⚽ *Calidosos Fútbol 11 · App oficial*\n\nHola ' + d.nombre.split(' ')[0] + ', ya tienes acceso a la plataforma del club como *' + ROLES[d.rol].nombre + '*.\n\n🔗 ' + link + '\n👤 Usuario: ' + d.email + '\n🔑 Contraseña temporal: ' + d.pass + '\n\nTe recomendamos cambiarla en "Mi cuenta". 🧡💙'), '_blank'); } }]
            });
          } else {
            await C.db.update('usuarios/' + u.id, { nombre: d.nombre, rol: d.rol, socioId: d.socioId || null, activo: d.activo });
            App.audit('Editó usuario', u.email + ' · ' + d.rol); UI.toast('Usuario actualizado');
          }
        }
      }]
    });
  };

  /* ═══════════════════════ CONFIGURACIÓN ═══════════════════════ */
  App.views.config = {
    title: 'Configuración', mod: 'config', sub: 'Datos del club, cuotas y link de registro',
    render(el) {
      const cfg = App.cfg(); const url = C.Share.registroUrl();
      el.innerHTML = '<div class="grid g2">' +
        '<div class="card"><div class="card-hd"><h3>Link de registro de socios</h3></div><p class="muted mb">Comparte este link por WhatsApp. Cada socio diligencia su formulario y queda en la base de datos como <b>Por aprobar</b>.</p>' +
        '<div class="linkbox"><code>' + esc(url) + '</code><button class="btn btn-ghost btn-sm" id="cpLink">Copiar</button></div>' +
        '<div class="row-wrap mt"><button class="btn btn-wa" id="shInv">' + ico('wa', 'width:17px') + ' Compartir invitación</button><button class="btn btn-ghost" id="cpMsg">Copiar mensaje</button><a class="btn btn-ghost" href="registro.html" target="_blank">Abrir formulario</a></div>' +
        '<div class="row mt" style="align-items:flex-start;gap:18px"><div class="qr" id="qr"></div><div class="muted" style="font-size:12.5px;line-height:1.6">Código QR para imprimir en la cancha, el camerino o en piezas gráficas.<br><button class="btn btn-ghost btn-sm mt-s" id="dlQr">Descargar QR</button></div></div>' +
        '<details class="mt"><summary class="muted" style="cursor:pointer">Ver mensaje de WhatsApp</summary><pre style="white-space:pre-wrap;font-family:inherit;font-size:13px;background:var(--bg);padding:12px;border-radius:12px;margin-top:8px">' + esc(C.Share.inviteMessage(url)) + '</pre></details></div>' +
        '<div class="card"><div class="card-hd"><h3>Datos del club y cuotas</h3></div><form id="cfgF">' + UI.formHTML([
          { k: 'cuotaMensual', l: 'Cuota mensual (COP)', t: 'number', min: 0, step: 1000 }, { k: 'cuotaInscripcion', l: 'Cuota de inscripción (COP)', t: 'number', min: 0, step: 1000 },
          { k: 'whatsappAdmin', l: 'WhatsApp de la administración', ph: '573001234567', help: 'Con indicativo 57. Recibe las fichas PDF de los socios.' }, { k: 'email', l: 'Correo oficial', t: 'email' },
          { k: 'nit', l: 'NIT del club' }, { k: 'instagram', l: 'Instagram', ph: 'calidososf11' },
          { k: 'cuentaPago', l: 'Datos para pagos', t: 'textarea', full: true, ph: 'Ej: Nequi 300 000 0000 · Bancolombia ahorros 000-000000-00 a nombre de…' },
          { k: 'precio_titular', l: 'Patrocinio Titular (COP / temporada)', t: 'number', min: 0, step: 50000 }, { k: 'precio_oro', l: 'Patrocinio Oro (COP)', t: 'number', min: 0, step: 50000 },
          { k: 'precio_plata', l: 'Patrocinio Plata (COP)', t: 'number', min: 0, step: 50000 }, { k: 'precio_aliado', l: 'Aliado Oficial (COP)', t: 'number', min: 0, step: 50000, help: 'Deje en blanco para mostrar “A convenir”.' }
        ], cfg) + '<button class="btn btn-primary mt" type="submit">Guardar configuración</button></form></div>' +
        '</div>' +
        '<div class="card mt"><div class="card-hd"><h3>Copias de seguridad</h3></div><p class="muted mb">Descarga toda la información del club en un archivo (JSON). Guárdala en un lugar seguro.</p><div class="row-wrap"><button class="btn btn-ghost" id="bk">' + ico('down', 'width:16px') + ' Descargar copia completa</button>' + (!C.HAS_FB ? '<button class="btn btn-danger" id="rst">Reiniciar datos demo</button>' : '') + '</div></div>';
      try { const q = qrcode(0, 'M'); q.addData(url); q.make(); $('#qr', el).innerHTML = q.createImgTag(6, 8); } catch (e) { }
      $('#dlQr', el).onclick = () => { const i = $('#qr img', el); if (!i) return; const a = document.createElement('a'); a.href = i.src; a.download = 'QR-Registro-Calidosos.gif'; a.click(); };
      $('#cpLink', el).onclick = () => navigator.clipboard.writeText(url).then(() => UI.toast('Link copiado'));
      $('#shInv', el).onclick = () => C.Share.shareInvite();
      $('#cpMsg', el).onclick = () => C.Share.copyInvite();
      $('#cfgF', el).onsubmit = async e => { e.preventDefault(); const d = UI.readForm(e.target); await C.db.update('config/publico', d); App.audit('Actualizó configuración'); UI.toast('Configuración guardada'); };
      $('#bk', el).onclick = async () => { const all = {}; for (const k of ['socios', 'usuarios', 'partidos', 'entrenamientos', 'patrocinadores', 'finanzas', 'cuotas', 'config']) { try { all[k] = await C.db.get(k); } catch (er) { } } U.downloadText('Backup_Calidosos_' + U.today() + '.json', JSON.stringify(all, null, 2), 'application/json'); };
      if ($('#rst', el)) $('#rst', el).onclick = async () => { if (await UI.confirm('Se borrarán los datos de prueba de este navegador.', { danger: true, ok: 'Reiniciar' })) { localStorage.removeItem('calidosos_demo_db_v1'); localStorage.removeItem('calidosos_demo_auth'); localStorage.removeItem('calidosos_demo_session'); location.reload(); } };
    }
  };

  /* ═══════════════════════ MI PERFIL ═══════════════════════ */
  App.views.perfil = {
    title: () => S.rol === 'socio' ? 'Mi perfil' : 'Mi cuenta', mod: 'perfil',
    render(el) {
      const draw = () => {
        const s = S.me.socioId && (S.data.socios || {})[S.me.socioId];
        let html = '';
        if (s) {
          s.id = S.me.socioId;
          const ym = U.ym(); const pag = App.pagadoMes(s.id, ym) || !App.pendientesSocio(s, new Date().getFullYear()).includes(ym);
          html += '<div class="grid g2"><div>' +
            '<div class="carne"><div class="stripe"></div><div class="hd"><img src="assets/escudo.png" alt=""><div><span>Carné de socio</span><b>CALIDOSOS FÚTBOL 11</b></div></div><div class="in"><div class="ph">' + (s.foto ? '<img src="' + s.foto + '">' : esc(U.initials(U.fullName(s)))) + '</div><div><h4>' + esc(U.fullName(s)) + '</h4><div class="muted" style="font-size:12.5px">' + esc((s.tipoDoc || 'CC') + ' ' + U.num(s.documento)) + '</div><div class="row-wrap mt-s">' + App.catBadge(s.categoria) + (s.dorsal ? '<span class="badge b-gold">#' + s.dorsal + '</span>' : '') + '</div><div class="muted mt-s" style="font-size:12.5px">' + esc(s.posicion || s.vinculacion || '') + '</div></div></div><div class="foot"><span>' + esc(s.numeroSocio || 'Socio') + '</span><span>' + (s.estado === 'activo' ? '✅ Activo' : '⏳ ' + esc(s.estado)) + '</span><span>Bogotá D.C.</span></div></div>' +
            '<div class="row-wrap mt"><button class="btn btn-ghost" id="myPdf">📄 Mi ficha PDF</button>' + (App.cfg().whatsappAdmin ? '<a class="btn btn-wa" target="_blank" href="' + U.waLink(App.cfg().whatsappAdmin, 'Hola, soy ' + U.fullName(s) + ' (socio Calidosos F11). ') + '">Escribir a la administración</a>' : '') + '</div>' +
            '</div><div class="card"><div class="card-hd"><h3>Estado de cuenta</h3>' + (pag ? '<span class="badge b-green">Al día</span>' : '<span class="badge b-red">Cuota de ' + U.MESES[new Date().getMonth()].toLowerCase() + ' pendiente</span>') + '</div>' + cuotasSocioHTML(s.id) +
            (App.cfg().cuentaPago ? '<div class="perk mt" style="border:1.5px dashed rgba(245,165,36,.5);background:rgba(245,165,36,.08);border-radius:12px;padding:12px;font-size:13px"><b style="color:var(--gold);font-size:11px;letter-spacing:1px;text-transform:uppercase">Datos de pago</b><div style="white-space:pre-wrap">' + esc(App.cfg().cuentaPago) + '</div>' + (App.cuotaMes() ? '<div class="mt-s">Cuota mensual: <b>' + U.money(App.cuotaMes()) + '</b></div>' : '') + '</div>' : '') +
            '</div></div>' +
            '<div class="grid g2 mt"><div class="card"><div class="card-hd"><h3>Mi agenda</h3><span class="sub">' + esc(App.catName(s.categoria)) + '</span></div>' + (App.nextEvents(s.categoria, 6).map(App.evRow).join('') || '<div class="empty">Sin eventos próximos</div>') + '</div>' +
            '<div class="card"><div class="card-hd"><h3>Mis estadísticas</h3></div>' + statsHTML(s.id) + '</div></div>';
        } else if (S.rol === 'socio') {
          html += '<div class="card empty"><div class="ico">🪪</div>Tu usuario aún no está vinculado a una ficha de socio. Contacta a la administración.</div>';
        }
        html += '<div class="card mt" style="max-width:520px"><div class="card-hd"><h3>Mi cuenta</h3></div><dl class="kv"><div><dt>Nombre</dt><dd>' + esc(S.me.nombre) + '</dd></div><div><dt>Usuario</dt><dd>' + esc(S.me.email) + '</dd></div><div><dt>Rol</dt><dd>' + esc(ROLES[S.rol].nombre) + '</dd></div></dl><form id="pw" class="mt">' + UI.formHTML([{ k: 'p1', l: 'Nueva contraseña', t: 'password', req: true }, { k: 'p2', l: 'Repetir contraseña', t: 'password', req: true }]) + '<button class="btn btn-ghost mt" type="submit">Cambiar contraseña</button></form></div>';
        el.innerHTML = html;
        if ($('#myPdf', el)) $('#myPdf', el).onclick = () => C.PDF.open(s);
        $('#pw', el).onsubmit = async e => {
          e.preventDefault(); const d = UI.readForm(e.target);
          if (d.p1.length < 6) return UI.toast('Mínimo 6 caracteres', 'warn'); if (d.p1 !== d.p2) return UI.toast('Las contraseñas no coinciden', 'warn');
          try { await C.auth.changePassword(d.p1); UI.toast('Contraseña actualizada'); e.target.reset(); } catch (er) { UI.toast(/recent/.test(er.code || '') ? 'Por seguridad, cierra sesión, vuelve a ingresar e intenta de nuevo' : er.message, 'err', 5000); }
        };
      };
      draw(); return draw;
    }
  };

  App.boot = boot;
  document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 0));
})();
