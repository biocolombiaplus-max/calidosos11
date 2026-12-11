/* ==========================================================================
   CALIDOSOS FÚTBOL 11 · Módulos deportivos: partidos, planilla en vivo,
   entrenamientos y estadísticas
   ========================================================================== */
(function () {
  'use strict';
  const C = window.C, App = window.App; const { U, UI, CAT, CFG } = C; const S = App.S;
  const $ = U.$, $$ = U.$$, esc = U.esc, ico = App.ico;
  const catOpts = (todas) => (todas ? [['todas', 'Todas']] : []).concat(CFG.CATEGORIAS.map(c => [c.id, c.nombre]));
  const plantel = cat => App.activos().filter(s => (!cat || cat === 'todas' || s.categoria === cat) && !['Socio no jugador / honorario', 'Profesor', 'Cuerpo técnico', 'Directivo'].includes(s.vinculacion)).sort((a, b) => (Number(a.dorsal) || 999) - (Number(b.dorsal) || 999));
  const shortName = s => (s.nombres || '').split(' ')[0] + ' ' + (s.apellidos || '').split(' ')[0];

  /* ═══════════════════════ PARTIDOS ═══════════════════════ */
  const ui = App.ui.partidos = { cat: '', tab: 'proximos' };
  App.views.partidos = {
    title: 'Partidos', mod: 'partidos', sub: 'Calendario, resultados y convocatorias',
    render(el) {
      const edit = App.can('partidos', 'e');
      if (S.rol === 'socio') { const me = (S.data.socios || {})[S.me.socioId]; if (me && !ui.cat) ui.cat = me.categoria; }
      App.setActions(edit ? '<button class="btn btn-primary btn-sm" id="np">' + ico('plus', 'width:16px') + '<span class="lbl">Programar partido</span></button>' : '');
      if (edit) $('#np').onclick = () => App.partidoForm();
      const draw = () => {
        const all = App.list('partidos').filter(p => !ui.cat || p.categoria === ui.cat);
        const prox = all.filter(p => p.estado !== 'finalizado').sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
        const fin = all.filter(p => p.estado === 'finalizado').sort((a, b) => b.fecha.localeCompare(a.fecha));
        const list = ui.tab === 'proximos' ? prox : fin;
        el.innerHTML = '<div class="row-wrap between"><div class="tabs"><button data-t="proximos" class="' + (ui.tab === 'proximos' ? 'on' : '') + '">Próximos <span class="dim">' + prox.length + '</span></button><button data-t="resultados" class="' + (ui.tab === 'resultados' ? 'on' : '') + '">Resultados <span class="dim">' + fin.length + '</span></button></div>' +
          '<div class="tabs"><button data-c="" class="' + (!ui.cat ? 'on' : '') + '">Todas</button>' + CFG.CATEGORIAS.map(c => '<button data-c="' + c.id + '" class="' + (ui.cat === c.id ? 'on' : '') + '">' + c.nombre + '</button>').join('') + '</div></div>' +
          (list.length ? '<div class="grid g2">' + list.map(card).join('') + '</div>' : '<div class="card empty"><div class="ico">⚽</div>' + (ui.tab === 'proximos' ? 'No hay partidos programados.' : 'Aún no hay resultados.') + '</div>');
        $$('[data-t]', el).forEach(b => b.onclick = () => { ui.tab = b.dataset.t; draw(); });
        $$('[data-c]', el).forEach(b => b.onclick = () => { ui.cat = b.dataset.c; draw(); });
        $$('[data-act]', el).forEach(b => b.onclick = e => {
          e.stopPropagation(); const p = Object.assign({ id: b.dataset.id }, S.data.partidos[b.dataset.id]);
          ({ edit: () => App.partidoForm(p), live: () => App.go('envivo/' + p.id), conv: () => convocatoria(p), del: () => del(p), share: () => shareResult(p) })[b.dataset.act]();
        });
      };
      function card(p) {
        const d = U.parseDate(p.fecha); const fin = p.estado === 'finalizado'; const nConv = Object.keys(p.convocados || {}).length;
        const goles = U.list(p.eventos).filter(e => e.tipo === 'gol');
        return '<div class="card"><div class="row between"><div class="row-wrap">' + App.catBadge(p.categoria) + '<span class="badge">' + esc(p.tipo || '') + '</span>' + (p.estado === 'en_vivo' ? '<span class="badge b-red"><span class="live-dot"></span> En vivo</span>' : '') + '</div><span class="muted" style="font-size:12.5px">' + esc(U.DIAS[d.getDay()]) + ' ' + U.fdate(p.fecha, 'short') + ' · ' + esc(p.hora || '') + '</span></div>' +
          '<div class="board mt" style="padding:16px"><div class="teams"><div class="team"><img src="assets/escudo.png" alt="" style="width:54px"><b style="font-size:17px">Calidosos</b></div><div>' + (fin || p.estado === 'en_vivo' ? '<div class="sc res-' + App.result(p) + '" style="font-size:50px">' + (p.gf || 0) + '<span class="dim"> - </span>' + (p.gc || 0) + '</div>' : '<div class="display" style="font-size:30px">VS</div>') + '</div><div class="team"><div class="shield" style="width:54px;height:54px;font-size:20px">' + esc(U.initials(p.rival)) + '</div><b style="font-size:17px">' + esc(p.rival) + '</b></div></div>' +
          '<div class="muted mt-s" style="font-size:12.5px">📍 ' + esc(p.sede || 'Por definir') + (p.torneo ? ' · 🏆 ' + esc(p.torneo) : '') + '</div>' +
          (goles.length ? '<div class="mt-s" style="font-size:12.5px">⚽ ' + goles.map(g => esc(g.jugador) + " " + g.minuto + "'").join(' · ') + '</div>' : '') + '</div>' +
          '<div class="row-wrap mt">' + (nConv ? '<span class="badge b-cyan">' + nConv + ' convocados</span>' : '') + (p.mvp ? '<span class="badge b-gold">⭐ MVP: ' + esc(p.mvp) + '</span>' : '') + '<span class="grow"></span>' +
          (App.can('envivo', 'e') ? '<button class="btn btn-' + (fin ? 'ghost' : 'primary') + ' btn-sm" data-act="live" data-id="' + p.id + '">' + ico('live', 'width:15px') + (fin ? ' Planilla' : ' En vivo') + '</button>' : '') +
          (App.can('partidos', 'e') ? '<button class="btn btn-ghost btn-sm" data-act="conv" data-id="' + p.id + '">Convocatoria</button><button class="btn btn-ghost btn-sm" data-act="edit" data-id="' + p.id + '">Editar</button>' : '') +
          (fin ? '<button class="btn btn-wa btn-sm" data-act="share" data-id="' + p.id + '">' + ico('wa', 'width:15px') + '</button>' : '') +
          (S.rol === 'admin' ? '<button class="icon-btn" title="Eliminar" data-act="del" data-id="' + p.id + '">🗑</button>' : '') + '</div></div>';
      }
      draw(); return draw;
    }
  };

  App.partidoForm = function (p) {
    const isNew = !p; p = p || { categoria: (App.ui.partidos.cat || 'veteranos'), local: true, tipo: 'Liga / torneo', estado: 'programado', fecha: U.today(), hora: '08:00' };
    UI.modal({
      title: isNew ? 'Programar partido' : 'Editar partido',
      body: UI.formHTML([
        { k: 'categoria', l: 'Categoría', t: 'select', opts: catOpts(), req: true, ph: false }, { k: 'tipo', l: 'Tipo', t: 'select', opts: CAT.TIPOS_PARTIDO, ph: false },
        { k: 'rival', l: 'Rival', req: true, full: true },
        { k: 'fecha', l: 'Fecha', t: 'date', req: true }, { k: 'hora', l: 'Hora', t: 'time', req: true },
        { k: 'sede', l: 'Cancha / sede', full: true, ph: 'Ej: Cancha sintética El Campín' },
        { k: 'torneo', l: 'Torneo / liga', ph: 'Ej: Liga Bogotá Veteranos 2026' }, { k: 'jornada', l: 'Jornada / fecha N.º' },
        { k: 'local', l: '', t: 'check', text: 'Jugamos como local' },
        { k: 'uniforme', l: 'Uniforme', t: 'select', opts: ['Titular', 'Alterno', 'Tercero'] },
        { k: 'notas', l: 'Notas para el equipo', t: 'textarea', full: true, ph: 'Hora de llegada, recomendaciones…' }
      ], p),
      actions: [{ label: 'Cancelar' }, {
        label: 'Guardar', cls: 'btn-primary', onClick: async ov => {
          if (!UI.validate(ov)) return false; const d = UI.readForm(ov);
          if (isNew) { Object.assign(d, { estado: 'programado', gf: 0, gc: 0, creado: Date.now(), creadoPor: S.me.nombre }); await C.db.push('partidos', d); App.audit('Programó partido', d.rival); }
          else { await C.db.update('partidos/' + p.id, d); App.audit('Editó partido', d.rival); }
          UI.toast('Partido guardado');
        }
      }]
    });
  };
  async function del(p) { if (!await UI.confirm('¿Eliminar el partido contra ' + p.rival + '? Se perderán sus estadísticas.', { danger: true, ok: 'Eliminar' })) return; await C.db.remove('partidos/' + p.id); App.audit('Eliminó partido', p.rival); UI.toast('Partido eliminado'); }

  function convocatoria(p) {
    const jug = plantel(p.categoria); const conv = Object.assign({}, p.convocados || {});
    const body = document.createElement('div');
    const draw = () => {
      body.innerHTML = '<div class="row between mb"><span class="muted">' + Object.keys(conv).length + ' de ' + jug.length + ' seleccionados</span><div class="row"><button class="btn btn-ghost btn-sm" data-all>Todos</button><button class="btn btn-ghost btn-sm" data-none>Ninguno</button></div></div><div class="pick-grid">' +
        jug.map(s => '<button type="button" data-id="' + s.id + '" class="' + (conv[s.id] ? 'sel' : '') + '"><b>' + (s.dorsal || '–') + '</b><span>' + esc(shortName(s)) + '<br><small class="dim">' + esc(CAT.LINEAS[s.posicion] || '') + '</small></span></button>').join('') + '</div>';
      $$('[data-id]', body).forEach(b => b.onclick = () => { if (conv[b.dataset.id]) delete conv[b.dataset.id]; else conv[b.dataset.id] = true; draw(); });
      $('[data-all]', body).onclick = () => { jug.forEach(s => conv[s.id] = true); draw(); };
      $('[data-none]', body).onclick = () => { Object.keys(conv).forEach(k => delete conv[k]); draw(); };
    };
    draw();
    UI.modal({
      title: 'Convocatoria · vs ' + p.rival, size: 'lg', body,
      actions: [{ label: 'Cancelar' },
      { label: 'Enviar por WhatsApp', cls: 'btn-wa', onClick: async () => { await C.db.update('partidos/' + p.id, { convocados: conv }); const list = jug.filter(s => conv[s.id]).map(s => '• ' + (s.dorsal ? '#' + s.dorsal + ' ' : '') + shortName(s)).join('\n'); window.open(U.waLink('', '⚽ *CONVOCATORIA · CALIDOSOS FÚTBOL 11*\n' + App.catName(p.categoria) + '\n\n🆚 ' + p.rival + '\n📅 ' + U.fdate(p.fecha, 'long') + '\n⏰ ' + p.hora + '\n📍 ' + (p.sede || '') + (p.uniforme ? '\n👕 Uniforme ' + p.uniforme.toLowerCase() : '') + '\n\n*Convocados:*\n' + list + (p.notas ? '\n\n📝 ' + p.notas : '') + '\n\n¡Vamos Calidosos! 🧡💙'), '_blank'); } },
      { label: 'Guardar', cls: 'btn-primary', onClick: async () => { await C.db.update('partidos/' + p.id, { convocados: conv }); UI.toast('Convocatoria guardada'); } }]
    });
  }
  function shareResult(p) {
    const ev = U.list(p.eventos).sort((a, b) => a.minuto - b.minuto);
    const g = ev.filter(e => e.tipo === 'gol').map(e => '⚽ ' + e.jugador + " " + e.minuto + "'").join('\n');
    const res = App.result(p) === 'W' ? '¡VICTORIA! 🔥' : App.result(p) === 'D' ? 'Empate 🤝' : 'Resultado';
    window.open(U.waLink('', '🏁 *' + res + '*\n*Calidosos Fútbol 11 ' + p.gf + ' - ' + p.gc + ' ' + p.rival + '*\n' + App.catName(p.categoria) + (p.torneo ? ' · ' + p.torneo : '') + '\n📅 ' + U.fdate(p.fecha, 'short') + '\n\n' + (g || '') + (p.mvp ? '\n\n⭐ Figura: ' + p.mvp : '') + '\n\n#SomosCalidosos 🧡💙'), '_blank');
  }

  /* ═══════════════════════ PLANILLA EN VIVO ═══════════════════════ */
  App.views.envivo = {
    title: 'Planilla en vivo', mod: 'envivo', sub: 'Marcador, goles, tarjetas y cambios',
    render(el, args) {
      const id = args && args[0];
      const draw = () => {
        if (!id || !(S.data.partidos || {})[id]) {
          const ps = App.list('partidos').filter(p => p.estado !== 'finalizado').sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
          const rec = App.list('partidos').filter(p => p.estado === 'finalizado').sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 4);
          el.innerHTML = '<div class="card"><div class="card-hd"><h3>Selecciona el partido</h3><span class="sub">Toca un partido para abrir su planilla</span></div>' + (ps.concat(rec).map(p => '<a href="#/envivo/' + p.id + '" style="color:inherit;display:block">' + App.evRow(Object.assign({ _t: 'partido' }, p)) + '</a>').join('') || '<div class="empty"><div class="ico">⚽</div>No hay partidos. ' + (App.can('partidos', 'e') ? 'Programa uno en el módulo Partidos.' : '') + '</div>') + '</div>';
          return;
        }
        const p = Object.assign({ id }, S.data.partidos[id]);
        const evs = U.list(p.eventos).sort((a, b) => (b.minuto - a.minuto) || ((b.ts || 0) - (a.ts || 0)));
        const minAuto = p.inicio && p.estado === 'en_vivo' ? Math.min(130, Math.floor((Date.now() - p.inicio) / 60000) + (p.periodo === 2 ? 45 : 0) + 1) : '';
        const fin = p.estado === 'finalizado';
        const icon = { gol: '⚽', golrival: '🥅', amarilla: '🟨', roja: '🟥', cambio: '🔁', autogol: '⚽' };
        el.innerHTML =
          '<div class="board"><div class="muted" style="font-size:12.5px">' + App.catBadge(p.categoria) + ' ' + esc(p.torneo || p.tipo || '') + ' · ' + U.fdate(p.fecha, 'short') + ' · ' + esc(p.sede || '') + '</div>' +
          '<div class="teams mt"><div class="team"><img src="assets/escudo.png" alt=""><b>Calidosos</b></div><div><div class="sc">' + (p.gf || 0) + ' - ' + (p.gc || 0) + '</div><div class="st">' +
          (p.estado === 'en_vivo' ? '<span class="badge b-red"><span class="live-dot"></span> ' + (p.periodo === 2 ? '2.º tiempo' : '1.er tiempo') + ' · ' + minAuto + "'</span>" : p.estado === 'descanso' ? '<span class="badge b-gold">Descanso</span>' : fin ? '<span class="badge b-green">Finalizado</span>' : '<span class="badge b-orange">Por iniciar</span>') + '</div></div>' +
          '<div class="team"><div class="shield">' + esc(U.initials(p.rival)) + '</div><b>' + esc(p.rival) + '</b></div></div>' +
          '<div class="row-wrap mt" style="justify-content:center">' +
          (p.estado === 'programado' || !p.estado ? '<button class="btn btn-primary" data-st="iniciar">▶ Iniciar partido</button>' : '') +
          (p.estado === 'en_vivo' && p.periodo !== 2 ? '<button class="btn btn-ghost" data-st="descanso">⏸ Medio tiempo</button>' : '') +
          (p.estado === 'descanso' ? '<button class="btn btn-primary" data-st="segundo">▶ Iniciar 2.º tiempo</button>' : '') +
          (p.estado === 'en_vivo' || p.estado === 'descanso' ? '<button class="btn btn-danger" data-st="finalizar">🏁 Finalizar</button>' : '') +
          (fin ? '<button class="btn btn-ghost" data-st="reabrir">Reabrir planilla</button>' : '') + '</div></div>' +
          '<div class="grid g2 mt"><div class="card"><div class="card-hd"><h3>Registrar</h3><div class="row"><span class="muted" style="font-size:12px">Minuto</span><input id="minIn" type="number" min="0" max="130" value="' + minAuto + '" style="width:80px;padding:8px" placeholder="min"></div></div>' +
          '<div class="act-grid"><button class="btn btn-primary" data-ev="gol"><i>⚽</i>Gol nuestro</button><button class="btn btn-ghost" data-ev="golrival"><i>🥅</i>Gol rival</button><button class="btn btn-ghost" data-ev="cambio"><i>🔁</i>Cambio</button><button class="btn btn-ghost" data-ev="amarilla"><i>🟨</i>Amarilla</button><button class="btn btn-ghost" data-ev="roja"><i>🟥</i>Roja</button><button class="btn btn-ghost" data-ev="autogol"><i>🎁</i>Autogol rival</button></div>' +
          (fin ? '<div class="mt">' + UI.formHTML([{ k: 'mvp', l: '⭐ Figura del partido', t: 'select', opts: plantel(p.categoria).map(s => U.fullName(s)), full: true }, { k: 'observaciones', l: 'Observaciones / informe arbitral', t: 'textarea', full: true }], p) + '<button class="btn btn-ghost mt-s" id="saveObs">Guardar informe</button></div>' : '') +
          '</div><div class="card"><div class="card-hd"><h3>Cronología</h3><span class="sub">' + evs.length + ' eventos</span></div><div class="timeline">' +
          (evs.map(e => '<div class="it"><div class="min">' + (e.minuto != null && e.minuto !== '' ? e.minuto + "'" : '–') + '</div><div class="ic">' + (icon[e.tipo] || '•') + '</div><div class="grow"><b>' + ({ gol: 'Gol', golrival: 'Gol de ' + esc(p.rival), amarilla: 'Tarjeta amarilla', roja: 'Tarjeta roja', cambio: 'Cambio', autogol: 'Autogol del rival' }[e.tipo]) + '</b><div class="muted" style="font-size:12.5px">' + esc(e.tipo === 'cambio' ? '⬆ ' + (e.entra || '') + ' · ⬇ ' + (e.jugador || '') : (e.jugador ? (e.dorsal ? '#' + e.dorsal + ' ' : '') + e.jugador : '') + (e.asistencia ? ' · asistencia de ' + e.asistencia : '')) + '</div></div><button class="icon-btn" data-delev="' + e.id + '" title="Eliminar">✕</button></div>').join('') || '<div class="empty">Sin eventos todavía</div>') + '</div></div></div>';

        $$('[data-st]', el).forEach(b => b.onclick = async () => {
          const a = b.dataset.st;
          if (a === 'iniciar') await C.db.update('partidos/' + id, { estado: 'en_vivo', inicio: Date.now(), periodo: 1 });
          if (a === 'descanso') await C.db.update('partidos/' + id, { estado: 'descanso' });
          if (a === 'segundo') await C.db.update('partidos/' + id, { estado: 'en_vivo', inicio: Date.now(), periodo: 2 });
          if (a === 'finalizar') { if (!await UI.confirm('¿Finalizar el partido con marcador ' + p.gf + ' - ' + p.gc + '?', { ok: 'Finalizar' })) return; await C.db.update('partidos/' + id, { estado: 'finalizado', finalizadoPor: S.me.nombre, finalizadoEn: Date.now() }); App.audit('Finalizó partido', p.rival + ' ' + p.gf + '-' + p.gc); UI.toast('Partido finalizado 🏁'); }
          if (a === 'reabrir') await C.db.update('partidos/' + id, { estado: 'en_vivo', periodo: 2 });
        });
        $$('[data-ev]', el).forEach(b => b.onclick = () => addEvent(p, b.dataset.ev, $('#minIn', el).value));
        $$('[data-delev]', el).forEach(b => b.onclick = async () => { if (!await UI.confirm('¿Eliminar este evento?', { danger: true, ok: 'Eliminar' })) return; await C.db.remove('partidos/' + id + '/eventos/' + b.dataset.delev); await recalc(id); });
        if ($('#saveObs', el)) $('#saveObs', el).onclick = async () => { const d = UI.readForm(el.querySelector('.form-grid')); await C.db.update('partidos/' + id, { mvp: d.mvp || null, observaciones: d.observaciones || null }); UI.toast('Informe guardado'); };
      };
      draw();
      const t = setInterval(() => { if (App.current !== 'envivo') return clearInterval(t); const m = $('#minIn'); if (m && document.activeElement !== m) { const p = (S.data.partidos || {})[id]; if (p && p.estado === 'en_vivo' && p.inicio) m.value = Math.min(130, Math.floor((Date.now() - p.inicio) / 60000) + (p.periodo === 2 ? 45 : 0) + 1); } }, 30000);
      return draw;
    }
  };

  async function recalc(id) {
    const p = await C.db.get('partidos/' + id); const evs = U.list(p && p.eventos);
    await C.db.update('partidos/' + id, { gf: evs.filter(e => e.tipo === 'gol' || e.tipo === 'autogol').length, gc: evs.filter(e => e.tipo === 'golrival').length });
  }
  function addEvent(p, tipo, minuto) {
    const min = minuto === '' ? '' : Number(minuto);
    const save = async ev => { ev.tipo = tipo; ev.minuto = min; ev.ts = Date.now(); ev.por = S.me.nombre; await C.db.push('partidos/' + p.id + '/eventos', ev); await recalc(p.id); UI.toast({ gol: '⚽ ¡Gol de Calidosos!', golrival: 'Gol del rival registrado', amarilla: '🟨 Amarilla registrada', roja: '🟥 Roja registrada', cambio: '🔁 Cambio registrado', autogol: '⚽ Autogol a favor' }[tipo]); };
    if (tipo === 'golrival' || tipo === 'autogol') return save({});
    const conv = p.convocados && Object.keys(p.convocados).length ? plantel(p.categoria).filter(s => p.convocados[s.id]) : plantel(p.categoria);
    const grid = (sel) => '<div class="pick-grid">' + conv.map(s => '<button type="button" data-pid="' + s.id + '" class="' + (sel === s.id ? 'sel' : '') + '"><b>' + (s.dorsal || '–') + '</b><span>' + esc(shortName(s)) + '</span></button>').join('') + '</div>';
    const ref = s => ({ jugadorId: s.id, jugador: shortName(s), dorsal: s.dorsal || '' });
    let step = 1, first = null;
    const titles = { gol: '⚽ ¿Quién hizo el gol?', amarilla: '🟨 ¿A quién le sacaron amarilla?', roja: '🟥 ¿A quién le sacaron roja?', cambio: '🔁 ¿Quién SALE?' };
    const m = UI.modal({
      title: titles[tipo] + (min !== '' ? ' · ' + min + "'" : ''), size: 'lg',
      body: '<div id="pk">' + (conv.length ? grid() : '<div class="empty">No hay jugadores activos en esta categoría.</div>') + '</div>',
      onOpen(ov, close) {
        const bind = () => $$('[data-pid]', ov).forEach(b => b.onclick = async () => {
          const s = conv.find(x => x.id === b.dataset.pid);
          if (tipo === 'gol' && step === 1) { first = s; step = 2; $('.modal-hd h3', ov).textContent = '👟 ¿Quién dio la asistencia?'; $('#pk', ov).innerHTML = '<button class="btn btn-ghost btn-block mb" id="noAs">Sin asistencia</button>' + grid(); $('#noAs', ov).onclick = async () => { close(); await save(ref(first)); }; bind(); return; }
          if (tipo === 'gol' && step === 2) { close(); const ev = ref(first); if (s.id !== first.id) { ev.asistenciaId = s.id; ev.asistencia = shortName(s); } await save(ev); return; }
          if (tipo === 'cambio' && step === 1) { first = s; step = 2; $('.modal-hd h3', ov).textContent = '🔁 ¿Quién ENTRA?'; $('#pk', ov).innerHTML = grid(); bind(); return; }
          if (tipo === 'cambio' && step === 2) { close(); await save(Object.assign(ref(first), { entraId: s.id, entra: shortName(s) })); return; }
          close(); await save(ref(s));
        });
        bind();
      }
    });
    return m;
  }

  /* ═══════════════════════ ENTRENAMIENTOS ═══════════════════════ */
  App.views.entrenamientos = {
    title: 'Entrenamientos', mod: 'entrenamientos', sub: 'Sesiones y control de asistencia',
    render(el) {
      const edit = App.can('entrenamientos', 'e') && S.rol !== 'asistente' || S.rol === 'admin';
      const att = App.can('entrenamientos', 'e');
      App.setActions(edit ? '<button class="btn btn-primary btn-sm" id="nt">' + ico('plus', 'width:16px') + '<span class="lbl">Nueva sesión</span></button>' : '');
      if (edit) $('#nt').onclick = () => form();
      const draw = () => {
        const myCat = S.rol === 'socio' ? ((S.data.socios || {})[S.me.socioId] || {}).categoria : null;
        const all = App.list('entrenamientos').filter(t => !myCat || t.categoria === myCat || t.categoria === 'todas');
        const prox = all.filter(t => t.fecha >= U.today()).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
        const pas = all.filter(t => t.fecha < U.today()).sort((a, b) => b.fecha.localeCompare(a.fecha));
        const row = t => {
          const d = U.parseDate(t.fecha); const n = Object.keys(t.asistencia || {}).length; const tot = plantel(t.categoria).length;
          return '<div class="ev"><div class="datebox"><b>' + d.getDate() + '</b><span>' + U.MESES[d.getMonth()].slice(0, 3) + '</span></div><div class="info"><b>' + esc(t.tema || 'Entrenamiento') + '</b><span>' + esc(U.DIAS[d.getDay()]) + ' · ' + esc(t.hora || '') + ' · ' + esc(t.lugar || '') + (t.duracion ? ' · ' + t.duracion + ' min' : '') + '</span><div class="mt-s">' + App.catBadge(t.categoria) + (t.entrenador ? ' <span class="badge">👤 ' + esc(t.entrenador) + '</span>' : '') + '</div></div>' +
            (att ? '<div class="row"><span class="badge ' + (n ? 'b-green' : '') + '">' + n + '/' + tot + '</span><button class="btn btn-ghost btn-sm" data-as="' + t.id + '">Asistencia</button>' + (edit ? '<button class="icon-btn" data-ed="' + t.id + '">✎</button>' : '') + '</div>' : '') + '</div>';
        };
        el.innerHTML = '<div class="grid g2"><div class="card"><div class="card-hd"><h3>Próximas sesiones</h3></div>' + (prox.map(row).join('') || '<div class="empty"><div class="ico">🏃</div>No hay sesiones programadas</div>') + '</div>' +
          '<div class="card"><div class="card-hd"><h3>Sesiones anteriores</h3></div>' + (pas.slice(0, 15).map(row).join('') || '<div class="empty">Sin historial</div>') + '</div></div>';
        $$('[data-as]', el).forEach(b => b.onclick = () => asistencia(Object.assign({ id: b.dataset.as }, S.data.entrenamientos[b.dataset.as])));
        $$('[data-ed]', el).forEach(b => b.onclick = () => form(Object.assign({ id: b.dataset.ed }, S.data.entrenamientos[b.dataset.ed])));
      };
      function form(t) {
        const isNew = !t; t = t || { categoria: 'veteranos', fecha: U.today(), hora: '06:00', duracion: 90, entrenador: S.rol === 'entrenador' ? S.me.nombre : '' };
        UI.modal({
          title: isNew ? 'Nueva sesión de entrenamiento' : 'Editar sesión',
          body: UI.formHTML([{ k: 'categoria', l: 'Categoría', t: 'select', opts: catOpts(true), ph: false }, { k: 'entrenador', l: 'Entrenador a cargo' }, { k: 'fecha', l: 'Fecha', t: 'date', req: true }, { k: 'hora', l: 'Hora', t: 'time', req: true }, { k: 'lugar', l: 'Sede / cancha', t: 'select', req: true, opts: [...new Set(C.todasSedes().map(x => C.sedeLabel(x.id)))].concat(t.lugar && !C.todasSedes().some(x => C.sedeLabel(x.id) === t.lugar) ? [t.lugar] : []).concat(['Otra cancha']) }, { k: 'duracion', l: 'Duración (min)', t: 'number', min: 15 }, { k: 'tema', l: 'Objetivo / tema de la sesión', full: true, ph: 'Ej: Trabajo físico y definición' }, { k: 'plan', l: 'Plan de trabajo', t: 'textarea', full: true, rows: 4, ph: 'Calentamiento, parte principal, vuelta a la calma…' }], t),
          actions: [{ label: 'Cancelar' }].concat(!isNew && S.rol === 'admin' ? [{ label: 'Eliminar', cls: 'btn-danger', onClick: async () => { if (!await UI.confirm('¿Eliminar esta sesión?', { danger: true, ok: 'Eliminar' })) return false; await C.db.remove('entrenamientos/' + t.id); } }] : []).concat([{
            label: 'Guardar', cls: 'btn-primary', onClick: async ov => {
              if (!UI.validate(ov)) return false; const d = UI.readForm(ov);
              if (isNew) { d.creado = Date.now(); await C.db.push('entrenamientos', d); } else await C.db.update('entrenamientos/' + t.id, d);
              UI.toast('Sesión guardada');
            }
          }])
        });
      }
      function asistencia(t) {
        const jug = plantel(t.categoria); const as = Object.assign({}, t.asistencia || {});
        const body = document.createElement('div');
        const d = () => { body.innerHTML = '<div class="row between mb"><span class="muted">' + Object.keys(as).length + ' de ' + jug.length + ' asistieron</span><button class="btn btn-ghost btn-sm" data-all>Marcar todos</button></div><div class="pick-grid">' + jug.map(s => '<button type="button" data-id="' + s.id + '" class="' + (as[s.id] ? 'sel' : '') + '"><b>' + (as[s.id] ? '✓' : (s.dorsal || '–')) + '</b><span>' + esc(shortName(s)) + '</span></button>').join('') + '</div>'; $$('[data-id]', body).forEach(b => b.onclick = () => { if (as[b.dataset.id]) delete as[b.dataset.id]; else as[b.dataset.id] = true; d(); }); $('[data-all]', body).onclick = () => { jug.forEach(s => as[s.id] = true); d(); }; };
        d();
        UI.modal({ title: 'Asistencia · ' + U.fdate(t.fecha, 'short'), size: 'lg', body, actions: [{ label: 'Cancelar' }, { label: 'Guardar asistencia', cls: 'btn-primary', onClick: async () => { await C.db.update('entrenamientos/' + t.id, { asistencia: as }); UI.toast('Asistencia guardada'); } }] });
      }
      draw(); return draw;
    }
  };

  /* ═══════════════════════ ESTADÍSTICAS ═══════════════════════ */
  App.views.estadisticas = {
    title: 'Estadísticas', mod: 'estadisticas', sub: 'Rendimiento por categoría',
    render(el) {
      let cat = App.ui.estCat || (S.rol === 'socio' ? ((S.data.socios || {})[S.me.socioId] || {}).categoria : '') || CFG.CATEGORIAS[0].id;
      const draw = () => {
        const ps = App.list('partidos').filter(p => p.categoria === cat && p.estado === 'finalizado');
        const r = { pj: ps.length, g: 0, e: 0, p: 0, gf: 0, gc: 0 };
        ps.forEach(p => { r.gf += +p.gf || 0; r.gc += +p.gc || 0; const x = App.result(p); if (x === 'W') r.g++; else if (x === 'D') r.e++; else r.p++; });
        const pts = r.g * 3 + r.e; const rend = r.pj ? Math.round(pts / (r.pj * 3) * 100) : 0;
        const agg = {};
        const A = (id, name, dorsal) => agg[id] = agg[id] || { id, name, dorsal, g: 0, a: 0, am: 0, r: 0, mvp: 0 };
        ps.forEach(p => U.list(p.eventos).forEach(e => {
          if (e.jugadorId && e.tipo !== 'cambio') { const x = A(e.jugadorId, e.jugador, e.dorsal); if (e.tipo === 'gol') x.g++; if (e.tipo === 'amarilla') x.am++; if (e.tipo === 'roja') x.r++; }
          if (e.asistenciaId) A(e.asistenciaId, e.asistencia).a++;
        }));
        ps.forEach(p => { if (p.mvp) { const k = 'mvp_' + p.mvp; agg[k] = agg[k] || { name: p.mvp, g: 0, a: 0, am: 0, r: 0, mvp: 0 }; agg[k].mvp++; } });
        const L = Object.values(agg);
        const top = (k, n = 8) => L.filter(x => x[k]).sort((a, b) => b[k] - a[k]).slice(0, n);
        const bars = (arr, k, unit) => arr.length ? '<div class="bars">' + arr.map(x => '<div class="b"><span>' + (x.dorsal ? '<b style="color:var(--orange2)">#' + x.dorsal + '</b> ' : '') + esc(x.name) + '</span><div class="track"><div class="fill" style="width:' + Math.max(6, x[k] / arr[0][k] * 100) + '%"></div></div><b class="num">' + x[k] + ' ' + unit + '</b></div>').join('') + '</div>' : '<div class="empty">Sin datos todavía</div>';
        const ent = App.list('entrenamientos').filter(t => t.fecha < U.today() && (t.categoria === cat || t.categoria === 'todas'));
        const asis = plantel(cat).map(s => ({ name: shortName(s), dorsal: s.dorsal, n: ent.filter(t => t.asistencia && t.asistencia[s.id]).length })).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 8);
        el.innerHTML = '<div class="tabs">' + CFG.CATEGORIAS.map(c => '<button data-c="' + c.id + '" class="' + (cat === c.id ? 'on' : '') + '">' + c.nombre + '</button>').join('') + '</div>' +
          '<div class="grid g4">' + App.kpi('Partidos jugados', r.pj, r.g + 'G · ' + r.e + 'E · ' + r.p + 'P', 'ball', '#ff7a1a', true) + App.kpi('Puntos', pts, 'Rendimiento ' + rend + '%', 'trophy', '#f5a524') + App.kpi('Goles a favor', r.gf, r.pj ? (r.gf / r.pj).toFixed(1) + ' por partido' : '—', 'chart', '#22c55e') + App.kpi('Goles en contra', r.gc, 'Diferencia ' + (r.gf - r.gc >= 0 ? '+' : '') + (r.gf - r.gc), 'shield', '#29b6e8') + '</div>' +
          '<div class="grid g2 mt"><div class="card"><div class="card-hd"><h3>⚽ Goleadores</h3></div>' + bars(top('g'), 'g', '') + '</div><div class="card"><div class="card-hd"><h3>👟 Asistencias</h3></div>' + bars(top('a'), 'a', '') + '</div>' +
          '<div class="card"><div class="card-hd"><h3>🟨🟥 Disciplina</h3></div>' + (L.filter(x => x.am || x.r).length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>Jugador</th><th class="num">🟨</th><th class="num">🟥</th></tr></thead><tbody>' + L.filter(x => x.am || x.r).sort((a, b) => (b.r * 3 + b.am) - (a.r * 3 + a.am)).map(x => '<tr><td>' + esc(x.name) + '</td><td class="num">' + x.am + '</td><td class="num">' + x.r + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">Juego limpio 👏</div>') + '</div>' +
          '<div class="card"><div class="card-hd"><h3>🏃 Asistencia a entrenamientos</h3><span class="sub">' + ent.length + ' sesiones</span></div>' + bars(asis, 'n', 'ses.') + '</div></div>' +
          '<div class="card mt"><div class="card-hd"><h3>Últimos resultados</h3><div class="row">' + ps.sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 6).reverse().map(p => '<span class="badge ' + ({ W: 'b-green', D: 'b-gold', L: 'b-red' })[App.result(p)] + '">' + ({ W: 'G', D: 'E', L: 'P' })[App.result(p)] + '</span>').join('') + '</div></div>' + (ps.slice(0, 6).map(p => App.evRow(Object.assign({ _t: 'partido' }, p))).join('') || '<div class="empty">Sin partidos finalizados</div>') + '</div>';
        $$('[data-c]', el).forEach(b => b.onclick = () => { cat = App.ui.estCat = b.dataset.c; draw(); });
      };
      draw(); return draw;
    }
  };
})();
