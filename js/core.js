/* ==========================================================================
   CALIDOSOS FÚTBOL 11 · Núcleo: datos, autenticación, roles y utilidades
   ========================================================================== */
(function () {
  'use strict';
  const CFG = window.CALIDOSOS_CONFIG;
  const HAS_FB = !!(CFG.FIREBASE && CFG.FIREBASE.apiKey && CFG.FIREBASE.databaseURL);
  const FB_VER = '10.12.2';

  /* ─────────────────────────── Utilidades ─────────────────────────── */
  const U = {
    $: (s, r = document) => r.querySelector(s),
    $$: (s, r = document) => Array.from(r.querySelectorAll(s)),
    esc(v) {
      return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    },
    uid(prefix = '') {
      return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    },
    money(n) {
      const v = Number(n) || 0;
      return '$ ' + v.toLocaleString('es-CO', { maximumFractionDigits: 0 });
    },
    num(n) { return (Number(n) || 0).toLocaleString('es-CO'); },
    today() { const d = new Date(); return d.toISOString().slice(0, 10); },
    ym(d) { d = d ? new Date(d) : new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); },
    MESES: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    DIAS: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    parseDate(s) { if (!s) return null; const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); },
    fdate(s, opts) {
      const d = U.parseDate(s); if (!d || isNaN(d)) return '—';
      if (opts === 'short') return d.getDate() + ' ' + U.MESES[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear();
      if (opts === 'dm') return d.getDate() + ' ' + U.MESES[d.getMonth()].slice(0, 3);
      if (opts === 'long') return U.DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + U.MESES[d.getMonth()].toLowerCase() + ' de ' + d.getFullYear();
      return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
    },
    fdatetime(ts) {
      if (!ts) return '—'; const d = new Date(ts);
      return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    },
    age(birth) {
      const b = U.parseDate(birth); if (!b) return null;
      const n = new Date(); let a = n.getFullYear() - b.getFullYear();
      const m = n.getMonth() - b.getMonth(); if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--;
      return a;
    },
    initials(name) { return String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase(); },
    title(s) { return String(s || '').toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()); },
    onlyDigits(s) { return String(s || '').replace(/\D/g, ''); },
    waLink(phone, text) {
      let p = U.onlyDigits(phone); if (p && p.length === 10) p = '57' + p;
      return 'https://wa.me/' + (p || '') + '?text=' + encodeURIComponent(text || '');
    },
    debounce(fn, ms = 250) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; },
    list(obj) { return Object.entries(obj || {}).map(([id, v]) => Object.assign({ id }, v)); },
    fullName(s) { return [s.nombres, s.apellidos].filter(Boolean).join(' ').trim(); },
    /* Comprime una imagen a dataURL (para fotos y logos) */
    compressImage(file, max = 360, type = 'image/jpeg', quality = 0.82) {
      return new Promise((res, rej) => {
        const fr = new FileReader();
        fr.onerror = rej;
        fr.onload = () => {
          const img = new Image();
          img.onerror = rej;
          img.onload = () => {
            const r = Math.min(1, max / Math.max(img.width, img.height));
            const c = document.createElement('canvas');
            c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
            const x = c.getContext('2d');
            if (type === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
            x.drawImage(img, 0, 0, c.width, c.height);
            res(c.toDataURL(type, quality));
          };
          img.src = fr.result;
        };
        fr.readAsDataURL(file);
      });
    },
    loadImage(src) {
      return new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
    },
    async imageToDataURL(src) {
      const img = await U.loadImage(src);
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0); return c.toDataURL('image/png');
    },
    downloadText(name, text, mime = 'text/csv;charset=utf-8') {
      const blob = new Blob(['﻿' + text], { type: mime });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    toCSV(rows, cols) {
      const q = v => { v = v == null ? '' : String(v); return /[";\n,]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      return [cols.map(c => q(c.label)).join(';')].concat(rows.map(r => cols.map(c => q(typeof c.get === 'function' ? c.get(r) : r[c.key])).join(';'))).join('\n');
    },
    loadScript(src) {
      return new Promise((res, rej) => {
        if (document.querySelector('script[src="' + src + '"]')) return res();
        const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('No se pudo cargar ' + src));
        document.head.appendChild(s);
      });
    }
  };

  /* ───────────────────────── Catálogos ───────────────────────── */
  const CAT = {
    POSICIONES: ['Arquero', 'Defensa central', 'Lateral derecho', 'Lateral izquierdo', 'Volante de marca', 'Volante mixto', 'Volante creativo', 'Extremo derecho', 'Extremo izquierdo', 'Delantero centro', 'Segundo delantero'],
    LINEAS: { 'Arquero': 'ARQ', 'Defensa central': 'DEF', 'Lateral derecho': 'DEF', 'Lateral izquierdo': 'DEF', 'Volante de marca': 'MED', 'Volante mixto': 'MED', 'Volante creativo': 'MED', 'Extremo derecho': 'DEL', 'Extremo izquierdo': 'DEL', 'Delantero centro': 'DEL', 'Segundo delantero': 'DEL' },
    LOCALIDADES: ['Usaquén', 'Chapinero', 'Santa Fe', 'San Cristóbal', 'Usme', 'Tunjuelito', 'Bosa', 'Kennedy', 'Fontibón', 'Engativá', 'Suba', 'Barrios Unidos', 'Teusaquillo', 'Los Mártires', 'Antonio Nariño', 'Puente Aranda', 'La Candelaria', 'Rafael Uribe Uribe', 'Ciudad Bolívar', 'Sumapaz', 'Fuera de Bogotá (Sabana / municipio)'],
    TIPOS_DOC: [['CC', 'Cédula de ciudadanía'], ['CE', 'Cédula de extranjería'], ['PPT', 'Permiso por protección temporal'], ['PA', 'Pasaporte'], ['TI', 'Tarjeta de identidad']],
    SANGRE: ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
    EPS: ['Sanitas', 'Sura', 'Compensar', 'Nueva EPS', 'Salud Total', 'Famisanar', 'Coosalud', 'Aliansalud', 'Capital Salud', 'Mutual Ser', 'Medimás / otra', 'Régimen especial (FF.MM., Policía, Magisterio, Ecopetrol)', 'No tengo EPS'],
    TALLAS: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
    VINCULACION: ['Socio jugador', 'Profesor', 'Socio no jugador / honorario', 'Cuerpo técnico', 'Directivo'],
    PAGO: ['Nequi', 'Transferencia bancaria', 'Bre-B / llave', 'Efectivo', 'Tarjeta'],
    DIAS_ENTRENO: ['Sábados', 'Domingos'],
    DIAS: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
    APOYO: ['Logística de partidos', 'Redes sociales y contenido', 'Finanzas / contabilidad', 'Transporte', 'Salud / primeros auxilios', 'Asesoría jurídica', 'Consecución de patrocinios', 'Eventos y actividades sociales', 'Fotografía / video'],
    PARENTESCO: ['Esposo(a) / Pareja', 'Padre / Madre', 'Hijo(a)', 'Hermano(a)', 'Amigo(a)', 'Otro'],
    NIVELES_PATROCINIO: [
      { id: 'titular', nombre: 'Patrocinador Titular', color: '#f5a524', orden: 1 },
      { id: 'oro', nombre: 'Oro', color: '#e8b64c', orden: 2 },
      { id: 'plata', nombre: 'Plata', color: '#c9d3de', orden: 3 },
      { id: 'aliado', nombre: 'Aliado Oficial', color: '#29b6e8', orden: 4 }
    ],
    CONCEPTOS_INGRESO: ['Cuota mensual', 'Inscripción', 'Patrocinio', 'Uniformes', 'Multas / tarjetas', 'Evento / rifa', 'Donación', 'Otro ingreso'],
    CONCEPTOS_EGRESO: ['Alquiler de cancha', 'Arbitraje', 'Inscripción a torneo', 'Uniformes / dotación', 'Balones e implementos', 'Hidratación', 'Transporte', 'Premiación / trofeos', 'Gastos médicos', 'Gastos administrativos', 'Evento social', 'Otro egreso'],
    TIPOS_PARTIDO: ['Liga / torneo', 'Amistoso', 'Copa', 'Interno']
  };

  /* ───────────────────────── Roles y permisos ───────────────────────── */
  const ROLES = {
    admin:      { nombre: 'Administrador',          color: '#ff7a1a', icon: 'shield', desc: 'Control total del club: usuarios, permisos, configuración y todos los módulos.' },
    director:   { nombre: 'Director Deportivo',     color: '#29b6e8', icon: 'whistle', desc: 'Gestiona plantillas, categorías, partidos, entrenamientos y aprueba socios.' },
    financiero: { nombre: 'Contador / Financiero',  color: '#22c55e', icon: 'coins', desc: 'Cuotas, ingresos, egresos, cartera y aportes de patrocinadores.' },
    asistente:  { nombre: 'Asistente de Partido',   color: '#a78bfa', icon: 'clipboard', desc: 'Registra en vivo marcadores, goles, tarjetas y asistencia.' },
    entrenador: { nombre: 'Entrenador',             color: '#f5a524', icon: 'cone', desc: 'Planifica entrenamientos, convocatorias y consulta la plantilla.' },
    socio:      { nombre: 'Socio / Deportista',     color: '#94a3b8', icon: 'user', desc: 'Consulta su perfil, calendario, estadísticas y estado de cuenta.' }
  };
  // 'e' = editar, 'v' = ver, ausente = sin acceso
  const PERMS = {
    admin:      { dashboard: 'e', socios: 'e', partidos: 'e', envivo: 'e', entrenamientos: 'e', estadisticas: 'e', finanzas: 'e', patrocinadores: 'e', usuarios: 'e', config: 'e', perfil: 'v' },
    director:   { dashboard: 'v', socios: 'e', partidos: 'e', envivo: 'e', entrenamientos: 'e', estadisticas: 'v', patrocinadores: 'v', perfil: 'v' },
    financiero: { dashboard: 'v', socios: 'v', partidos: 'v', estadisticas: 'v', finanzas: 'e', patrocinadores: 'e', perfil: 'v' },
    asistente:  { dashboard: 'v', partidos: 'v', envivo: 'e', entrenamientos: 'e', estadisticas: 'v', perfil: 'v' },
    entrenador: { dashboard: 'v', socios: 'v', partidos: 'e', envivo: 'e', entrenamientos: 'e', estadisticas: 'v', perfil: 'v' },
    socio:      { perfil: 'v', partidos: 'v', entrenamientos: 'v', estadisticas: 'v', patrocinadores: 'v' }
  };
  const can = (rol, mod, level = 'v') => {
    const p = (PERMS[rol] || {})[mod]; if (!p) return false;
    return level === 'v' ? true : p === 'e';
  };

  /* ───────────────────────── Capa de datos ───────────────────────── */
  // API común: get, set, update, push, remove, on(path, cb) → unsubscribe
  const LS_KEY = 'calidosos_demo_db_v2';
  const LocalDB = {
    _tree: null, _subs: [],
    _load() { if (!this._tree) { try { this._tree = JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch (e) { this._tree = {}; } } return this._tree; },
    _save() { localStorage.setItem(LS_KEY, JSON.stringify(this._tree)); },
    _parts(p) { return String(p || '').split('/').filter(Boolean); },
    _read(p) { let n = this._load(); for (const k of this._parts(p)) { if (n == null || typeof n !== 'object') return null; n = n[k]; } return n === undefined ? null : n; },
    _write(p, v) {
      const ks = this._parts(p); let n = this._load();
      if (!ks.length) { this._tree = v || {}; return; }
      for (let i = 0; i < ks.length - 1; i++) { if (n[ks[i]] == null || typeof n[ks[i]] !== 'object') n[ks[i]] = {}; n = n[ks[i]]; }
      const last = ks[ks.length - 1];
      if (v === null || v === undefined) delete n[last]; else n[last] = JSON.parse(JSON.stringify(v));
    },
    _emit(p) {
      const path = this._parts(p).join('/');
      this._subs.forEach(s => { if (path.startsWith(s.path) || s.path.startsWith(path)) { try { s.cb(this._read(s.path)); } catch (e) { console.error(e); } } });
    },
    async get(p) { return JSON.parse(JSON.stringify(this._read(p))); },
    async set(p, v) { this._write(p, v); this._save(); this._emit(p); },
    async update(p, obj) { for (const [k, v] of Object.entries(obj)) this._write(this._parts(p).concat(this._parts(k)).join('/'), v); this._save(); this._emit(p); },
    async push(p, v) { const k = U.uid('-'); await this.set(p + '/' + k, v); return k; },
    async remove(p) { await this.set(p, null); },
    async create(p, v) { if (this._read(p) != null) { const e = new Error('EXISTS'); e.code = 'EXISTS'; throw e; } await this.set(p, v); },
    on(p, cb) {
      const s = { path: this._parts(p).join('/'), cb }; this._subs.push(s);
      setTimeout(() => cb(JSON.parse(JSON.stringify(this._read(p)))), 0);
      return () => { this._subs = this._subs.filter(x => x !== s); };
    }
  };
  window.addEventListener('storage', e => { if (e.key === LS_KEY) { LocalDB._tree = null; LocalDB._emit(''); } });

  const FireDB = {
    db: null,
    ref(p) { return this.db.ref(p || '/'); },
    async get(p) { const s = await this.ref(p).get(); return s.val(); },
    set(p, v) { return this.ref(p).set(v); },
    update(p, o) { return this.ref(p).update(o); },
    async push(p, v) { const r = this.ref(p).push(); await r.set(v); return r.key; },
    remove(p) { return this.ref(p).remove(); },
    async create(p, v) {
      try { await this.ref(p).set(v); }
      catch (e) { if (/permission/i.test(e.code || e.message)) { const er = new Error('EXISTS'); er.code = 'EXISTS'; throw er; } throw e; }
    },
    on(p, cb, onErr) {
      const r = this.ref(p); const h = s => cb(s.val());
      r.on('value', h, err => { console.warn('Lectura denegada', p, err && err.message); if (onErr) onErr(err); else cb(null); });
      return () => r.off('value', h);
    }
  };

  /* ───────────────────────── Autenticación ───────────────────────── */
  const DEMO_USERS = [
    { email: 'admin@calidosos.co', nombre: 'Administrador del Club', rol: 'admin' },
    { email: 'director@calidosos.co', nombre: 'Director Deportivo', rol: 'director' },
    { email: 'contador@calidosos.co', nombre: 'Contador del Club', rol: 'financiero' },
    { email: 'asistente@calidosos.co', nombre: 'Asistente de Partido', rol: 'asistente' },
    { email: 'entrenador@calidosos.co', nombre: 'Entrenador Principal', rol: 'entrenador' },
    { email: 'socio@calidosos.co', nombre: 'Socio Demo', rol: 'socio' }
  ];
  const DEMO_PASS = 'calidosos11';

  const LocalAuth = {
    _cbs: [], user: null,
    _users() { try { return JSON.parse(localStorage.getItem('calidosos_demo_auth')) || {}; } catch (e) { return {}; } },
    _saveUsers(u) { localStorage.setItem('calidosos_demo_auth', JSON.stringify(u)); },
    init() {
      const s = sessionStorage.getItem('calidosos_demo_session') || localStorage.getItem('calidosos_demo_session');
      const users = this._users();
      this.user = s && users[s] ? { uid: users[s].uid, email: s } : null;
      setTimeout(() => this._cbs.forEach(cb => cb(this.user)), 0);
    },
    onChange(cb) { this._cbs.push(cb); },
    async login(email, pass) {
      email = String(email).trim().toLowerCase(); const u = this._users()[email];
      if (!u || u.pass !== pass) { const e = new Error('Correo o contraseña incorrectos'); e.code = 'auth/invalid-credential'; throw e; }
      localStorage.setItem('calidosos_demo_session', email);
      this.user = { uid: u.uid, email }; this._cbs.forEach(cb => cb(this.user));
    },
    async logout() { localStorage.removeItem('calidosos_demo_session'); this.user = null; this._cbs.forEach(cb => cb(null)); },
    async createUser(email, pass) {
      email = String(email).trim().toLowerCase(); const us = this._users();
      if (us[email]) { const e = new Error('Ese correo ya tiene usuario'); e.code = 'auth/email-already-in-use'; throw e; }
      const uid = U.uid('u'); us[email] = { uid, pass }; this._saveUsers(us); return uid;
    },
    async resetPassword(email) { return true; },
    async changePassword(newPass) { const us = this._users(); if (this.user) { us[this.user.email].pass = newPass; this._saveUsers(us); } }
  };

  const FireAuth = {
    _cbs: [], user: null, auth: null, _secondary: null,
    init() {
      this.auth = firebase.auth();
      this.auth.onAuthStateChanged(u => { this.user = u ? { uid: u.uid, email: u.email } : null; this._cbs.forEach(cb => cb(this.user)); });
    },
    onChange(cb) { this._cbs.push(cb); },
    login(email, pass) { return this.auth.signInWithEmailAndPassword(String(email).trim(), pass); },
    logout() { return this.auth.signOut(); },
    async createUser(email, pass) {
      // App secundaria: crea el usuario sin cerrar la sesión del administrador
      if (!this._secondary) this._secondary = firebase.initializeApp(CFG.FIREBASE, 'secundaria');
      const cred = await this._secondary.auth().createUserWithEmailAndPassword(String(email).trim(), pass);
      const uid = cred.user.uid; await this._secondary.auth().signOut(); return uid;
    },
    async createSelf(email, pass) { const c = await this.auth.createUserWithEmailAndPassword(String(email).trim(), pass); return c.user.uid; },
    resetPassword(email) { return this.auth.sendPasswordResetEmail(String(email).trim()); },
    changePassword(p) { return this.auth.currentUser.updatePassword(p); }
  };

  /* ───────────────────────── Datos demo ───────────────────────── */
  async function seedDemo() {
    if (LocalDB._read('config/publico/seeded')) return;
    const users = LocalAuth._users();
    const usuarios = {};
    DEMO_USERS.forEach(d => {
      const uid = 'demo_' + d.rol;
      users[d.email] = { uid, pass: DEMO_PASS };
      usuarios[uid] = { nombre: d.nombre, email: d.email, rol: d.rol, activo: true, creado: Date.now() };
    });
    usuarios['demo_socio'].socioId = '1010101010';
    LocalAuth._saveUsers(users);

    const nombres = [
      ['Andrés Felipe', 'Rodríguez Gómez', 'Arquero', 'veteranos', 1], ['Juan Carlos', 'Martínez López', 'Defensa central', 'veteranos', 4],
      ['Luis Alberto', 'Pérez Castro', 'Lateral derecho', 'veteranos', 2], ['Jorge Iván', 'Sánchez Ruiz', 'Volante de marca', 'veteranos', 5],
      ['Carlos Mario', 'Ramírez Díaz', 'Volante creativo', 'veteranos', 10], ['William', 'Torres Herrera', 'Delantero centro', 'veteranos', 9],
      ['Fabián', 'Moreno Vargas', 'Extremo izquierdo', 'veteranos', 11], ['Diego', 'Castillo Ortiz', 'Defensa central', 'veteranos', 3],
      ['Sebastián', 'Gutiérrez Rojas', 'Arquero', 'unica', 12], ['Camilo', 'Jiménez Suárez', 'Lateral izquierdo', 'unica', 6],
      ['Daniel', 'Hernández Cruz', 'Volante mixto', 'unica', 8], ['Santiago', 'Muñoz Reyes', 'Extremo derecho', 'unica', 7],
      ['Nicolás', 'Álvarez Mejía', 'Delantero centro', 'unica', 19], ['Mateo', 'Romero Silva', 'Segundo delantero', 'unica', 17],
      ['Felipe', 'Cárdenas Peña', 'Volante de marca', 'unica', 14], ['Óscar', 'Medina Pardo', 'Defensa central', 'unica', 2]
    ];
    const socios = {};
    const localidades = ['Suba', 'Engativá', 'Usaquén', 'Kennedy', 'Teusaquillo', 'Chapinero', 'Fontibón'];
    nombres.forEach((n, i) => {
      const id = String(80000000 + i * 1234567);
      const vet = n[3] === 'veteranos';
      socios[id] = {
        tipoDoc: 'CC', documento: id, nombres: n[0], apellidos: n[1], fechaNacimiento: (vet ? 1975 + (i % 10) : 1994 + (i % 8)) + '-0' + (1 + (i % 9)) + '-1' + (i % 9),
        celular: '300' + String(1000000 + i * 74321).slice(0, 7), email: n[0].split(' ')[0].toLowerCase() + '@correo.com',
        localidad: localidades[i % localidades.length], barrio: '', categoria: n[3], sedeId: (C.sedesDe(n[3])[i % C.sedesDe(n[3]).length] || {}).id || '', vinculacion: 'Socio jugador', posicion: n[2], pieHabil: i % 4 ? 'Derecho' : 'Izquierdo',
        dorsal: n[4], tallaCamiseta: ['M', 'L', 'XL'][i % 3], tallaPantaloneta: ['M', 'L'][i % 2], eps: CAT.EPS[i % 6], rh: CAT.SANGRE[i % 8],
        emergenciaNombre: 'Contacto de ' + n[0].split(' ')[0], emergenciaTelefono: '3109876543', emergenciaParentesco: 'Esposo(a) / Pareja',
        estado: i === 15 ? 'pendiente' : 'activo', creado: Date.now() - (30 - i) * 86400000, radicado: 'CF11-' + id.slice(-5),
        habeasData: true, usoImagen: true, aceptaReglamento: true, aptitudFisica: true
      };
    });
    socios['1010101010'] = Object.assign({}, socios[Object.keys(socios)[4]], { documento: '1010101010', nombres: 'Socio', apellidos: 'Demo', dorsal: 21, estado: 'activo' });

    const ids = Object.keys(socios);
    const d = n => { const x = new Date(); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
    const partidos = {
      p1: { categoria: 'veteranos', fecha: d(-14), hora: '08:00', rival: 'Real Suba FC', sede: 'Cancha Sintética El Campín', tipo: 'Liga / torneo', torneo: 'Liga Bogotá Veteranos 2026', local: true, estado: 'finalizado', gf: 3, gc: 1,
        eventos: { e1: { tipo: 'gol', jugadorId: ids[5], jugador: 'William Torres', dorsal: 9, minuto: 12 }, e2: { tipo: 'gol', jugadorId: ids[4], jugador: 'Carlos Mario Ramírez', dorsal: 10, minuto: 34 }, e3: { tipo: 'amarilla', jugadorId: ids[3], jugador: 'Jorge Iván Sánchez', dorsal: 5, minuto: 50 }, e4: { tipo: 'gol', jugadorId: ids[5], jugador: 'William Torres', dorsal: 9, minuto: 71 }, e5: { tipo: 'golrival', minuto: 80 } } },
      p2: { categoria: 'unica', fecha: d(-7), hora: '10:00', rival: 'Deportivo Chapinero', sede: 'Parque Simón Bolívar', tipo: 'Liga / torneo', torneo: 'Torneo Distrital Única', local: false, estado: 'finalizado', gf: 2, gc: 2,
        eventos: { e1: { tipo: 'gol', jugadorId: ids[12], jugador: 'Nicolás Álvarez', dorsal: 19, minuto: 22 }, e2: { tipo: 'golrival', minuto: 40 }, e3: { tipo: 'roja', jugadorId: ids[15], jugador: 'Óscar Medina', dorsal: 2, minuto: 60 }, e4: { tipo: 'golrival', minuto: 66 }, e5: { tipo: 'gol', jugadorId: ids[13], jugador: 'Mateo Romero', dorsal: 17, minuto: 88 } } },
      p3: { categoria: 'veteranos', fecha: d(4), hora: '08:00', rival: 'Atlético Usaquén', sede: 'Cancha Sintética El Campín', tipo: 'Liga / torneo', torneo: 'Liga Bogotá Veteranos 2026', local: true, estado: 'programado', gf: 0, gc: 0 },
      p4: { categoria: 'unica', fecha: d(6), hora: '09:30', rival: 'Club Kennedy Unido', sede: 'Polideportivo Kennedy', tipo: 'Amistoso', torneo: '', local: false, estado: 'programado', gf: 0, gc: 0 }
    };
    const entrenamientos = {
      t1: { categoria: 'unica', fecha: d(2), hora: '08:00', lugar: 'Norte · Canchas San Rafael', tema: 'Trabajo físico y definición', duracion: 90 },
      t2: { categoria: 'veteranos', fecha: d(-5), hora: '06:00', lugar: 'Sur · Clarelandia - Bosa', tema: 'Táctica: salida desde el fondo', duracion: 90, asistencia: { [ids[0]]: true, [ids[1]]: true, [ids[4]]: true, [ids[5]]: true } }
    };
    const patrocinadores = {
      s1: { nombre: 'Tu Marca Aquí', nivel: 'titular', descripcion: 'Espacio disponible para patrocinador titular: logo en el pecho de la camiseta, redes y eventos.', beneficio: '', web: '', instagram: '', activo: true, aporte: 0, demo: true },
      s2: { nombre: 'Espacio Oro', nivel: 'oro', descripcion: 'Logo en la manga, pendón en cancha y menciones en redes.', activo: true, aporte: 0, demo: true },
      s3: { nombre: 'Espacio Aliado', nivel: 'aliado', descripcion: 'Convenio de beneficios para los socios del club.', activo: true, aporte: 0, demo: true }
    };
    const mes = U.ym();
    const movs = {}; const cuotas = {};
    ids.slice(0, 11).forEach((id, i) => {
      const k = 'm' + i; movs[k] = { tipo: 'ingreso', concepto: 'Cuota mensual', monto: 50000, fecha: d(-i), socioId: id, socio: U.fullName(socios[id]), metodo: CAT.PAGO[i % 3], periodo: mes, creado: Date.now() };
      cuotas[id] = { [mes]: { valor: 50000, fecha: d(-i), movId: k } };
    });
    movs.g1 = { tipo: 'egreso', concepto: 'Alquiler de cancha', monto: 180000, fecha: d(-5), detalle: 'Entrenamiento veteranos', metodo: 'Transferencia bancaria', creado: Date.now() };
    movs.g2 = { tipo: 'egreso', concepto: 'Arbitraje', monto: 90000, fecha: d(-14), detalle: 'Partido vs Real Suba', metodo: 'Efectivo', creado: Date.now() };

    LocalDB._tree = {
      config: { publico: { seeded: true, bootstrap: true, cuotaMensual: 50000, cuotaInscripcion: 100000 } },
      usuarios, socios, partidos, entrenamientos, patrocinadores, finanzas: { movimientos: movs }, cuotas
    };
    LocalDB._save();
  }

  /* ───────────────────────── Inicialización ───────────────────────── */
  let ready;
  function init() {
    if (ready) return ready;
    ready = (async () => {
      if (HAS_FB) {
        const base = 'https://www.gstatic.com/firebasejs/' + FB_VER + '/';
        await U.loadScript(base + 'firebase-app-compat.js');
        await Promise.all([U.loadScript(base + 'firebase-auth-compat.js'), U.loadScript(base + 'firebase-database-compat.js')]);
        if (!firebase.apps.length) firebase.initializeApp(CFG.FIREBASE);
        FireDB.db = firebase.database();
        FireAuth.init();
        C.db = FireDB; C.auth = FireAuth;
      } else {
        await seedDemo();
        LocalAuth.init();
        C.db = LocalDB; C.auth = LocalAuth;
      }
      return C;
    })();
    return ready;
  }

  /* ───────────────────────── UI compartida ───────────────────────── */
  const UI = {
    toast(msg, type = 'ok', ms = 3200) {
      let wrap = U.$('#toasts');
      if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toasts'; document.body.appendChild(wrap); }
      const t = document.createElement('div'); t.className = 'toast toast-' + type; t.innerHTML = U.esc(msg);
      wrap.appendChild(t); requestAnimationFrame(() => t.classList.add('in'));
      setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, ms);
    },
    modal({ title, body, actions = [], size = '', onOpen }) {
      const ov = document.createElement('div'); ov.className = 'modal-ov';
      ov.innerHTML = '<div class="modal ' + size + '" role="dialog" aria-modal="true"><div class="modal-hd"><h3>' + U.esc(title || '') + '</h3><button class="icon-btn modal-x" aria-label="Cerrar">✕</button></div><div class="modal-bd"></div><div class="modal-ft"></div></div>';
      const bd = U.$('.modal-bd', ov); if (typeof body === 'string') bd.innerHTML = body; else if (body) bd.appendChild(body);
      const ft = U.$('.modal-ft', ov);
      const close = () => { ov.classList.remove('in'); setTimeout(() => ov.remove(), 200); document.removeEventListener('keydown', onKey); };
      const onKey = e => { if (e.key === 'Escape') close(); };
      actions.forEach(a => {
        const b = document.createElement('button'); b.className = 'btn ' + (a.cls || 'btn-ghost'); b.textContent = a.label;
        b.onclick = async () => { if (a.onClick) { b.disabled = true; try { const r = await a.onClick(ov, close); if (r !== false) close(); } catch (e) { console.error(e); UI.toast(e.message || 'Error', 'err'); } b.disabled = false; } else close(); };
        ft.appendChild(b);
      });
      if (!actions.length) ft.remove();
      U.$('.modal-x', ov).onclick = close;
      ov.addEventListener('mousedown', e => { if (e.target === ov) close(); });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('in'));
      if (onOpen) onOpen(ov, close);
      return { el: ov, close };
    },
    confirm(msg, { title = 'Confirmar', ok = 'Confirmar', danger = false } = {}) {
      return new Promise(res => {
        UI.modal({ title, body: '<p class="muted" style="line-height:1.6">' + U.esc(msg) + '</p>', size: 'sm',
          actions: [{ label: 'Cancelar', onClick: () => res(false) }, { label: ok, cls: danger ? 'btn-danger' : 'btn-primary', onClick: () => res(true) }] });
      });
    },
    // Construye formularios a partir de una definición de campos
    formHTML(fields, data = {}) {
      return '<div class="form-grid">' + fields.map(f => {
        const v = data[f.k] != null ? data[f.k] : (f.def != null ? f.def : '');
        const req = f.req ? ' required' : '';
        const span = f.full ? ' full' : '';
        let input;
        if (f.t === 'select') input = '<select name="' + f.k + '"' + req + '>' + (f.ph !== false ? '<option value="">' + U.esc(f.ph || 'Seleccione…') + '</option>' : '') + f.opts.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return '<option value="' + U.esc(val) + '"' + (String(v) === String(val) ? ' selected' : '') + '>' + U.esc(lab) + '</option>'; }).join('') + '</select>';
        else if (f.t === 'textarea') input = '<textarea name="' + f.k + '" rows="' + (f.rows || 3) + '" placeholder="' + U.esc(f.ph || '') + '"' + req + '>' + U.esc(v) + '</textarea>';
        else if (f.t === 'check') input = '<label class="check"><input type="checkbox" name="' + f.k + '"' + (v ? ' checked' : '') + '><span>' + U.esc(f.text || f.l) + '</span></label>';
        else input = '<input type="' + (f.t || 'text') + '" name="' + f.k + '" value="' + U.esc(v) + '" placeholder="' + U.esc(f.ph || '') + '"' + (f.min != null ? ' min="' + f.min + '"' : '') + (f.max != null ? ' max="' + f.max + '"' : '') + (f.step ? ' step="' + f.step + '"' : '') + (f.im ? ' inputmode="' + f.im + '"' : '') + req + '>';
        return '<div class="field' + span + '">' + (f.t === 'check' ? '' : '<label>' + U.esc(f.l) + (f.req ? ' <b class="req">*</b>' : '') + '</label>') + input + (f.help ? '<small>' + U.esc(f.help) + '</small>' : '') + '</div>';
      }).join('') + '</div>';
    },
    readForm(root) {
      const o = {};
      U.$$('input,select,textarea', root).forEach(el => {
        if (!el.name) return;
        if (el.type === 'checkbox') o[el.name] = el.checked;
        else if (el.type === 'number') o[el.name] = el.value === '' ? '' : Number(el.value);
        else o[el.name] = el.value.trim();
      });
      return o;
    },
    validate(root) {
      const bad = U.$$('[required]', root).filter(el => el.type === 'checkbox' ? !el.checked : !String(el.value).trim());
      U.$$('.invalid', root).forEach(e => e.classList.remove('invalid'));
      bad.forEach(el => (el.closest('.field') || el).classList.add('invalid'));
      if (bad.length) { bad[0].focus(); UI.toast('Complete los campos obligatorios', 'warn'); return false; }
      return true;
    }
  };

  /* ── Categorías y sedes ── */
  const sedesDe = cat => ((CFG.CATEGORIAS || []).find(c => c.id === cat) || {}).sedes || [];
  const todasSedes = () => (CFG.CATEGORIAS || []).flatMap(c => (c.sedes || []).map(x => Object.assign({ categoria: c.id, catNombre: c.nombre }, x)));
  const sedeById = id => todasSedes().find(x => x.id === id) || null;
  const sedeLabel = id => { const x = sedeById(id); return x ? x.zona + (x.zona !== x.nombre ? ' · ' + x.nombre : '') : ''; };
  const catPorEdad = a => a == null ? '' : a >= (CFG.EDAD_VETERANOS || 40) ? 'veteranos' : a >= (CFG.EDAD_MINIMA || 18) ? 'unica' : '';

  const C = { CFG, HAS_FB, U, CAT, ROLES, PERMS, can, UI, init, DEMO_USERS, DEMO_PASS, db: null, auth: null, sedesDe, todasSedes, sedeById, sedeLabel, catPorEdad };
  window.C = C;
})();
