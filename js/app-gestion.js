/* ==========================================================================
   CALIDOSOS FÚTBOL 11 · Gestión: finanzas y patrocinadores
   ========================================================================== */
(function () {
  'use strict';
  const C = window.C, App = window.App; const { U, UI, CAT, CFG } = C; const S = App.S;
  const $ = U.$, $$ = U.$$, esc = U.esc, ico = App.ico;
  const ymLabel = ym => { const [y, m] = ym.split('-'); return U.MESES[+m - 1] + ' ' + y; };

  /* ═══════════════════════ FINANZAS ═══════════════════════ */
  const ui = App.ui.fin = { tab: 'resumen', mes: U.ym(), tipo: '', year: new Date().getFullYear(), cat: '' };

  const pendientesSocio = (s, y) => App.pendientesSocio(s, y);

  App.views.finanzas = {
    title: 'Finanzas', mod: 'finanzas', sub: 'Cuotas, ingresos, egresos y cartera',
    render(el) {
      const edit = App.can('finanzas', 'e');
      App.setActions(edit ? '<button class="btn btn-ghost btn-sm" id="ne">' + ico('plus', 'width:16px') + '<span class="lbl">Egreso</span></button><button class="btn btn-primary btn-sm" id="ni">' + ico('plus', 'width:16px') + '<span class="lbl">Ingreso / pago</span></button>' : '');
      if (edit) { $('#ni').onclick = () => App.movForm('ingreso'); $('#ne').onclick = () => App.movForm('egreso'); }
      const draw = () => {
        const tabs = [['resumen', 'Resumen'], ['cuotas', 'Cuotas y cartera'], ['movimientos', 'Movimientos']];
        el.innerHTML = '<div class="tabs">' + tabs.map(t => '<button data-t="' + t[0] + '" class="' + (ui.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div><div id="fBody"></div>';
        $$('[data-t]', el).forEach(b => b.onclick = () => { ui.tab = b.dataset.t; draw(); });
        ({ resumen, cuotas, movimientos })[ui.tab]($('#fBody', el));
      };
      draw(); return draw;
    }
  };

  function resumen(el) {
    const movs = App.list('movimientos'); const ym = U.ym();
    const sum = (arr, t) => arr.filter(m => m.tipo === t).reduce((a, m) => a + (+m.monto || 0), 0);
    const mes = movs.filter(m => (m.fecha || '').slice(0, 7) === ym);
    const ing = sum(mes, 'ingreso'), egr = sum(mes, 'egreso'), saldo = sum(movs, 'ingreso') - sum(movs, 'egreso');
    const act = App.activos(); const cuota = App.cuotaMes();
    const alDia = act.filter(s => App.pagadoMes(s.id, ym)).length;
    const cartera = act.reduce((a, s) => a + pendientesSocio(s, new Date().getFullYear()).length * cuota, 0);
    const months = []; for (let i = 5; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push(U.ym(d)); }
    const series = months.map(k => { const mm = movs.filter(m => (m.fecha || '').slice(0, 7) === k); return { k, i: sum(mm, 'ingreso'), e: sum(mm, 'egreso') }; });
    const mx = Math.max(1, ...series.map(s => Math.max(s.i, s.e)));
    const year = String(new Date().getFullYear());
    const byC = t => { const o = {}; movs.filter(m => m.tipo === t && (m.fecha || '').startsWith(year)).forEach(m => o[m.concepto] = (o[m.concepto] || 0) + (+m.monto || 0)); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
    const bars = arr => arr.length ? '<div class="bars">' + arr.map(([k, v]) => '<div class="b"><span>' + esc(k) + '</span><div class="track"><div class="fill" style="width:' + Math.max(4, v / arr[0][1] * 100) + '%"></div></div><b class="num">' + U.money(v) + '</b></div>').join('') + '</div>' : '<div class="empty">Sin movimientos este año</div>';
    el.innerHTML = '<div class="grid g4">' +
      App.kpi('Ingresos ' + U.MESES[new Date().getMonth()].toLowerCase(), U.money(ing), mes.filter(m => m.tipo === 'ingreso').length + ' movimientos', 'wallet', '#22c55e', true) +
      App.kpi('Egresos del mes', U.money(egr), 'Balance: ' + U.money(ing - egr), 'chart', '#ef4444') +
      App.kpi('Saldo en caja', U.money(saldo), 'Acumulado histórico', 'shield', saldo >= 0 ? '#29b6e8' : '#ef4444') +
      App.kpi('Cartera por cobrar', U.money(cartera), alDia + ' de ' + act.length + ' socios al día este mes', 'alert', '#f5a524') + '</div>' +
      (!cuota ? '<div class="demo-banner mt">Defina el valor de la cuota mensual en <a href="#/config">Configuración</a> para calcular la cartera.</div>' : '') +
      '<div class="grid g2 mt"><div class="card"><div class="card-hd"><h3>Últimos 6 meses</h3><div class="legend"><span><i style="background:var(--green)"></i>Ingresos</span><span><i style="background:var(--red)"></i>Egresos</span></div></div><div class="colchart">' +
      series.map(s => '<div class="c"><div class="pair"><i title="' + U.money(s.i) + '" style="height:' + (s.i / mx * 100) + '%;background:var(--green)"></i><i title="' + U.money(s.e) + '" style="height:' + (s.e / mx * 100) + '%;background:var(--red)"></i></div><span>' + U.MESES[+s.k.slice(5) - 1].slice(0, 3) + '</span></div>').join('') + '</div></div>' +
      '<div class="card"><div class="card-hd"><h3>Estado de cuotas · ' + U.MESES[new Date().getMonth()] + '</h3></div><div class="bars"><div class="b"><span>Al día</span><div class="track"><div class="fill" style="width:' + (act.length ? alDia / act.length * 100 : 0) + '%;background:var(--green)"></div></div><b class="num">' + alDia + '</b></div><div class="b"><span>Pendientes</span><div class="track"><div class="fill" style="width:' + (act.length ? (act.length - alDia) / act.length * 100 : 0) + '%;background:var(--red)"></div></div><b class="num">' + (act.length - alDia) + '</b></div></div>' +
      CFG.CATEGORIAS.map(c => { const a = act.filter(s => s.categoria === c.id); const ok = a.filter(s => App.pagadoMes(s.id, ym)).length; return '<div class="row between mt-s"><span>' + App.catBadge(c.id) + '</span><span class="muted">' + ok + ' / ' + a.length + ' al día</span></div>'; }).join('') + '</div>' +
      '<div class="card"><div class="card-hd"><h3>Ingresos ' + year + ' por concepto</h3></div>' + bars(byC('ingreso')) + '</div>' +
      '<div class="card"><div class="card-hd"><h3>Egresos ' + year + ' por concepto</h3></div>' + bars(byC('egreso')) + '</div></div>';
  }

  function cuotas(el) {
    const y = ui.year; const cuota = App.cuotaMes(); const now = U.ym();
    const act = App.activos().filter(s => !ui.cat || s.categoria === ui.cat).sort((a, b) => U.fullName(a).localeCompare(U.fullName(b)));
    const edit = App.can('finanzas', 'e');
    el.innerHTML = '<div class="filters"><select id="cy">' + [y - 1, y, y + 1].map(v => '<option' + (v === y ? ' selected' : '') + '>' + v + '</option>').join('') + '</select><select id="cc"><option value="">Todas las categorías</option>' + CFG.CATEGORIAS.map(c => '<option value="' + c.id + '"' + (ui.cat === c.id ? ' selected' : '') + '>' + c.nombre + '</option>').join('') + '</select><span class="grow"></span><span class="badge b-green">✓ Pagado</span><span class="badge b-red">Pendiente</span><span class="badge">Futuro</span></div>' +
      (act.length ? '<div class="table-wrap"><table class="tbl cuotas"><thead><tr><th>Socio</th>' + U.MESES.map(m => '<th style="text-align:center">' + m.slice(0, 3) + '</th>').join('') + '<th class="num">Debe</th><th></th></tr></thead><tbody>' +
        act.map(s => {
          const c = (S.data.cuotas || {})[s.id] || {}; const pend = pendientesSocio(s, y);
          return '<tr><td><div class="row">' + App.avatar(s) + '<div><b style="font-size:13px">' + esc(U.fullName(s)) + '</b><div>' + App.catBadge(s.categoria) + '</div></div></div></td>' +
            U.MESES.map((m, i) => { const k = y + '-' + String(i + 1).padStart(2, '0'); const ok = c[k]; const due = !ok && pend.includes(k); return '<td class="m"><span class="cell ' + (ok ? 'ok' : due ? 'due' : '') + '" data-s="' + s.id + '" data-k="' + k + '" title="' + ymLabel(k) + (ok ? ' · pagado ' + U.money(ok.valor) : k < App.inicioSocio(s) ? ' · antes de su ingreso' : '') + '">' + (ok ? '✓' : due ? '!' : k < App.inicioSocio(s) ? '–' : '·') + '</span></td>'; }).join('') +
            '<td class="num"><b style="color:' + (pend.length ? 'var(--red)' : 'var(--green)') + '">' + (pend.length ? U.money(pend.length * cuota) : 'Al día') + '</b></td><td>' + (pend.length && s.celular ? '<a class="btn btn-wa btn-sm" target="_blank" href="' + U.waLink(s.celular, recordatorio(s, pend, cuota)) + '">Recordar</a>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="card empty"><div class="ico">💳</div>No hay socios activos.</div>');
    $('#cy', el).onchange = e => { ui.year = +e.target.value; cuotas(el); };
    $('#cc', el).onchange = e => { ui.cat = e.target.value; cuotas(el); };
    if (edit) $$('.cell', el).forEach(c => c.onclick = async () => {
      const s = (S.data.socios || {})[c.dataset.s]; const k = c.dataset.k; const pago = ((S.data.cuotas || {})[c.dataset.s] || {})[k];
      if (pago) {
        if (await UI.confirm('Cuota de ' + ymLabel(k) + ' pagada el ' + U.fdate(pago.fecha) + ' por ' + U.money(pago.valor) + '. ¿Desea anular este pago?', { title: U.fullName(s), danger: true, ok: 'Anular pago' })) {
          await C.db.remove('cuotas/' + c.dataset.s + '/' + k); if (pago.movId) await C.db.remove('finanzas/movimientos/' + pago.movId); App.audit('Anuló cuota', U.fullName(s) + ' ' + k); UI.toast('Pago anulado');
        }
      } else App.movForm('ingreso', { concepto: 'Cuota mensual', socioId: c.dataset.s, periodo: k, monto: cuota || '' });
    });
  }
  function recordatorio(s, pend, cuota) {
    const cfg = App.cfg();
    return 'Hola ' + (s.nombres || '').split(' ')[0] + ' 👋, te saluda la tesorería del *Club Deportivo Calidosos Fútbol 11* ⚽.\n\nTe recordamos amablemente que tienes pendiente' + (pend.length > 1 ? 's las cuotas de ' : ' la cuota de ') + '*' + pend.map(ymLabel).join(', ') + '*' + (cuota ? ' por un total de *' + U.money(pend.length * cuota) + '*' : '') + '.' + (cfg.cuentaPago ? '\n\n💳 Medios de pago:\n' + cfg.cuentaPago : '') + '\n\nCuando realices el pago, envíanos el comprobante por este medio. ¡Gracias por tu compromiso con el club! 🧡💙';
  }

  function movimientos(el) {
    const meses = Array.from(new Set(App.list('movimientos').map(m => (m.fecha || '').slice(0, 7)).concat([U.ym()]))).filter(Boolean).sort().reverse();
    const list = App.list('movimientos').filter(m => (!ui.mes || (m.fecha || '').startsWith(ui.mes)) && (!ui.tipo || m.tipo === ui.tipo)).sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '') || (b.creado || 0) - (a.creado || 0));
    const ing = list.filter(m => m.tipo === 'ingreso').reduce((a, m) => a + (+m.monto || 0), 0), egr = list.filter(m => m.tipo === 'egreso').reduce((a, m) => a + (+m.monto || 0), 0);
    el.innerHTML = '<div class="filters"><select id="fm"><option value="">Todos los meses</option>' + meses.map(m => '<option value="' + m + '"' + (ui.mes === m ? ' selected' : '') + '>' + ymLabel(m) + '</option>').join('') + '</select><select id="ft"><option value="">Ingresos y egresos</option><option value="ingreso"' + (ui.tipo === 'ingreso' ? ' selected' : '') + '>Solo ingresos</option><option value="egreso"' + (ui.tipo === 'egreso' ? ' selected' : '') + '>Solo egresos</option></select><span class="grow"></span><span class="badge b-green">+ ' + U.money(ing) + '</span><span class="badge b-red">− ' + U.money(egr) + '</span><span class="badge b-cyan">= ' + U.money(ing - egr) + '</span><button class="btn btn-ghost btn-sm" id="xcsv">' + ico('down', 'width:15px') + ' Excel</button></div>' +
      (list.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>Fecha</th><th>Concepto</th><th>Detalle</th><th>Medio</th><th class="num">Valor</th><th></th></tr></thead><tbody>' + list.map(m => '<tr><td>' + U.fdate(m.fecha) + '</td><td><span class="badge ' + (m.tipo === 'ingreso' ? 'b-green' : 'b-red') + '">' + esc(m.concepto) + '</span></td><td>' + esc([m.socio, m.periodo ? ymLabel(m.periodo) : '', m.detalle].filter(Boolean).join(' · ')) + (m.comprobante ? '<div class="dim" style="font-size:12px">Comp. ' + esc(m.comprobante) + '</div>' : '') + '</td><td class="muted">' + esc(m.metodo || '') + '</td><td class="num"><b style="color:' + (m.tipo === 'ingreso' ? 'var(--green)' : 'var(--red)') + '">' + (m.tipo === 'ingreso' ? '+' : '−') + ' ' + U.money(m.monto) + '</b></td><td>' + (App.can('finanzas', 'e') ? '<button class="icon-btn" data-del="' + m.id + '" title="Eliminar">🗑</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="card empty"><div class="ico">💵</div>Sin movimientos para este filtro.</div>');
    $('#fm', el).onchange = e => { ui.mes = e.target.value; movimientos(el); };
    $('#ft', el).onchange = e => { ui.tipo = e.target.value; movimientos(el); };
    $('#xcsv', el).onclick = () => U.downloadText('Movimientos_Calidosos_' + (ui.mes || 'todos') + '.csv', U.toCSV(list, [{ label: 'Fecha', key: 'fecha' }, { label: 'Tipo', key: 'tipo' }, { label: 'Concepto', key: 'concepto' }, { label: 'Socio', key: 'socio' }, { label: 'Periodo', key: 'periodo' }, { label: 'Detalle', key: 'detalle' }, { label: 'Medio', key: 'metodo' }, { label: 'Comprobante', key: 'comprobante' }, { label: 'Valor', get: m => (m.tipo === 'egreso' ? -1 : 1) * (+m.monto || 0) }, { label: 'Registrado por', key: 'por' }]));
    $$('[data-del]', el).forEach(b => b.onclick = async () => {
      const m = Object.assign({ id: b.dataset.del }, S.data.movimientos[b.dataset.del]);
      if (!await UI.confirm('¿Eliminar el movimiento "' + m.concepto + '" por ' + U.money(m.monto) + '?', { danger: true, ok: 'Eliminar' })) return;
      await C.db.remove('finanzas/movimientos/' + m.id); if (m.socioId && m.periodo) await C.db.remove('cuotas/' + m.socioId + '/' + m.periodo);
      App.audit('Eliminó movimiento', m.concepto + ' ' + m.monto); UI.toast('Movimiento eliminado');
    });
  }

  App.movForm = function (tipo, pre) {
    pre = Object.assign({ tipo, fecha: U.today(), metodo: 'Nequi', periodo: U.ym() }, pre || {});
    if (tipo === 'ingreso' && !pre.concepto) pre.concepto = 'Cuota mensual';
    if (pre.concepto === 'Cuota mensual' && !pre.monto) pre.monto = App.cuotaMes() || '';
    const socios = App.socios().filter(s => s.estado === 'activo' || s.estado === 'pendiente').sort((a, b) => U.fullName(a).localeCompare(U.fullName(b)));
    const months = []; for (let i = -6; i <= 6; i++) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + i); months.push([U.ym(d), ymLabel(U.ym(d))]); }
    UI.modal({
      title: tipo === 'ingreso' ? 'Registrar ingreso / pago' : 'Registrar egreso',
      body: UI.formHTML([
        { k: 'concepto', l: 'Concepto', t: 'select', opts: tipo === 'ingreso' ? CAT.CONCEPTOS_INGRESO : CAT.CONCEPTOS_EGRESO, req: true, ph: false },
        { k: 'monto', l: 'Valor (COP)', t: 'number', min: 0, step: 500, req: true, im: 'numeric' },
        ...(tipo === 'ingreso' ? [{ k: 'socioId', l: 'Socio', t: 'select', opts: socios.map(s => [s.id, U.fullName(s)]), ph: '— Sin socio / otro —' }, { k: 'periodo', l: 'Mes que paga', t: 'select', opts: months, ph: false }] : []),
        { k: 'fecha', l: 'Fecha', t: 'date', req: true }, { k: 'metodo', l: 'Medio de pago', t: 'select', opts: CAT.PAGO, ph: false },
        { k: 'comprobante', l: 'N.º comprobante / referencia' }, { k: 'detalle', l: 'Detalle', ph: tipo === 'egreso' ? 'Ej: Cancha partido vs Real Suba' : 'Opcional' }
      ], pre),
      onOpen(ov) {
        const cs = $('[name=concepto]', ov), per = $('[name=periodo]', ov);
        const upd = () => { if (per) per.closest('.field').classList.toggle('hidden', cs.value !== 'Cuota mensual'); };
        cs.onchange = () => { upd(); if (cs.value === 'Cuota mensual' && !$('[name=monto]', ov).value) $('[name=monto]', ov).value = App.cuotaMes() || ''; if (cs.value === 'Inscripción') $('[name=monto]', ov).value = App.cfg().cuotaInscripcion || ''; };
        upd();
      },
      actions: [{ label: 'Cancelar' }, {
        label: 'Guardar', cls: 'btn-primary', onClick: async ov => {
          if (!UI.validate(ov)) return false; const d = UI.readForm(ov);
          if (!(d.monto > 0)) { UI.toast('Ingrese un valor mayor a cero', 'warn'); return false; }
          const s = d.socioId && (S.data.socios || {})[d.socioId];
          const mov = { tipo, concepto: d.concepto, monto: d.monto, fecha: d.fecha, metodo: d.metodo, comprobante: d.comprobante || null, detalle: d.detalle || null, socioId: d.socioId || null, socio: s ? U.fullName(s) : null, periodo: d.concepto === 'Cuota mensual' ? d.periodo : null, por: S.me.nombre, creado: Date.now() };
          if (mov.periodo && mov.socioId && ((S.data.cuotas || {})[mov.socioId] || {})[mov.periodo]) { UI.toast('Ese mes ya figura como pagado para este socio', 'warn'); return false; }
          const id = await C.db.push('finanzas/movimientos', mov);
          if (mov.periodo && mov.socioId) await C.db.set('cuotas/' + mov.socioId + '/' + mov.periodo, { valor: mov.monto, fecha: mov.fecha, movId: id, metodo: mov.metodo });
          if (d.concepto === 'Inscripción' && mov.socioId) await C.db.update('socios/' + mov.socioId, { inscripcionPagada: true }).catch(() => { });
          App.audit('Registró ' + tipo, mov.concepto + ' ' + mov.monto);
          UI.toast(tipo === 'ingreso' ? 'Pago registrado ✅' : 'Egreso registrado');
          if (tipo === 'ingreso' && s && s.celular && await UI.confirm('¿Enviar comprobante de pago por WhatsApp a ' + s.nombres + '?', { title: 'Comprobante', ok: 'Enviar' })) {
            window.open(U.waLink(s.celular, '🧾 *COMPROBANTE DE PAGO*\n*Club Deportivo Calidosos Fútbol 11*\n\nSocio: ' + U.fullName(s) + '\nConcepto: ' + mov.concepto + (mov.periodo ? ' · ' + ymLabel(mov.periodo) : '') + '\nValor: *' + U.money(mov.monto) + '*\nFecha: ' + U.fdate(mov.fecha) + '\nMedio: ' + mov.metodo + (mov.comprobante ? '\nRef.: ' + mov.comprobante : '') + '\n\n¡Gracias por estar al día! 🧡💙'), '_blank');
          }
        }
      }]
    });
  };

  /* ═══════════════════════ PATROCINADORES ═══════════════════════ */
  const PAQUETES = [
    { id: 'titular', nombre: 'Patrocinador Titular', color: '#f5a524', items: ['Logo principal en el pecho de las camisetas (ambas categorías)', 'Naming: “Calidosos F11 presentado por…”', 'Presencia destacada en la app, redes y transmisiones', 'Pendón principal en cancha y eventos', 'Activaciones y beneficios exclusivos con los socios', 'Informe mensual de alcance e impacto'] },
    { id: 'oro', nombre: 'Oro', color: '#e8b64c', items: ['Logo en manga o espalda de la camiseta', 'Publicaciones mensuales en redes del club', 'Pendón en cancha los días de partido', 'Logo en la app y en piezas oficiales'] },
    { id: 'plata', nombre: 'Plata', color: '#c9d3de', items: ['Logo en pantaloneta o ropa de entrenamiento', 'Menciones en redes sociales', 'Logo en la sección de patrocinadores de la app'] },
    { id: 'aliado', nombre: 'Aliado Oficial', color: '#29b6e8', items: ['Convenio de descuentos para los socios', 'Presencia en la app y el portal del club', 'Difusión en el grupo oficial de socios'] }
  ];
  App.PAQUETES = PAQUETES;
  const nivel = id => CAT.NIVELES_PATROCINIO.find(n => n.id === id) || CAT.NIVELES_PATROCINIO[3];
  const vigente = p => !p.hasta || p.hasta >= U.today();

  App.sponsorCard = function (p, admin) {
    const n = nivel(p.nivel);
    const vence = p.hasta && p.hasta >= U.today() && (U.parseDate(p.hasta) - new Date()) / 86400000 < 30;
    return '<div class="sp" style="--tier:' + n.color + '"><div class="logo">' + (p.logo ? '<img src="' + p.logo + '" alt="' + esc(p.nombre) + '">' : '<div class="ph">' + esc(p.nombre) + '</div>') + '</div><div class="bd">' +
      '<div class="tier">★ ' + esc(n.nombre) + '</div><h5>' + esc(p.nombre) + '</h5>' + (p.sector ? '<div class="muted" style="font-size:12.5px">' + esc(p.sector) + '</div>' : '') +
      (p.descripcion ? '<div class="muted" style="font-size:13.5px;line-height:1.55">' + esc(p.descripcion) + '</div>' : '') +
      (p.beneficio ? '<div class="perk"><b>Beneficio exclusivo para socios</b>' + esc(p.beneficio) + '</div>' : '') +
      (admin ? '<div class="row-wrap" style="font-size:12.5px">' + (p.aporte ? '<span class="badge b-green">Aporte ' + U.money(p.aporte) + '</span>' : '') + (p.desde || p.hasta ? '<span class="badge ' + (!vigente(p) ? 'b-red' : vence ? 'b-orange' : '') + '">' + (p.desde ? U.fdate(p.desde, 'short') : '') + ' → ' + (p.hasta ? U.fdate(p.hasta, 'short') : '') + (!vigente(p) ? ' · Vencido' : vence ? ' · Por vencer' : '') + '</span>' : '') + (p.contacto ? '<span class="badge">👤 ' + esc(p.contacto) + '</span>' : '') + '</div>' : '') +
      '<div class="links">' + (p.web ? '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="' + esc(/^https?:/.test(p.web) ? p.web : 'https://' + p.web) + '">🌐 Web</a>' : '') + (p.instagram ? '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://instagram.com/' + esc(p.instagram.replace('@', '')) + '">📸 Instagram</a>' : '') + (p.whatsapp ? '<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="' + U.waLink(p.whatsapp, 'Hola, soy socio del Club Deportivo Calidosos Fútbol 11 ⚽ y quiero información' + (p.beneficio ? ' sobre el beneficio para socios' : '') + '.') + '">WhatsApp</a>' : '') +
      (admin ? '<button class="btn btn-ghost btn-sm" data-sp="' + p.id + '">Editar</button>' : '') + '</div></div></div>';
  };

  App.views.patrocinadores = {
    title: 'Patrocinadores', mod: 'patrocinadores', sub: 'Marcas aliadas y portafolio comercial',
    render(el) {
      const edit = App.can('patrocinadores', 'e');
      App.setActions(edit ? '<button class="btn btn-wa btn-sm" id="pf">' + ico('wa', 'width:16px') + '<span class="lbl">Enviar portafolio</span></button><button class="btn btn-primary btn-sm" id="nsp">' + ico('plus', 'width:16px') + '<span class="lbl">Nuevo patrocinador</span></button>' : '');
      if (edit) { $('#nsp').onclick = () => form(); $('#pf').onclick = () => window.open(U.waLink('', portafolioMsg()), '_blank'); }
      const draw = () => {
        const all = App.list('patrocinadores').filter(p => edit || (p.activo && vigente(p)));
        const real = all.filter(p => !p.demo);
        let html = '<div class="sp-hero"><img src="assets/escudo.png" alt=""><div class="kick" style="font-family:var(--display);color:var(--gold);letter-spacing:2px;font-weight:700">ALIADOS QUE JUEGAN CON NOSOTROS</div><h3>Nuestros <span class="grad-text">patrocinadores</span></h3><p class="muted mt-s" style="max-width:560px;line-height:1.6">Empresas que creen en el deporte y en la comunidad Calidosos. Apóyalas: cada compra es un gol para el club.' + (S.rol === 'socio' ? ' Presenta tu carné de socio para acceder a los beneficios exclusivos.' : '') + '</p>' +
          (edit ? '<div class="row-wrap mt"><span class="badge b-gold">' + real.filter(p => p.activo && vigente(p)).length + ' activos</span><span class="badge b-green">Aportes ' + U.money(real.filter(p => p.activo).reduce((a, p) => a + (+p.aporte || 0), 0)) + '</span>' + (real.filter(p => !vigente(p)).length ? '<span class="badge b-red">' + real.filter(p => !vigente(p)).length + ' vencidos</span>' : '') + '</div>' : '') + '</div>';
        CAT.NIVELES_PATROCINIO.forEach(n => {
          const g = all.filter(p => (p.nivel || 'aliado') === n.id);
          if (!g.length) return;
          html += '<div class="tier-h"><span class="dot" style="background:' + n.color + ';width:12px;height:12px"></span><h4 style="color:' + n.color + '">' + n.nombre + '</h4></div><div class="sp-grid ' + (n.id === 'titular' ? 'titular' : '') + '">' + g.map(p => App.sponsorCard(p, edit)).join('') + '</div>';
        });
        if (!all.length) html += '<div class="card empty mt"><div class="ico">🤝</div>Aún no hay patrocinadores registrados.</div>';
        if (edit) {
          html += '<div class="tier-h"><h4>Portafolio de patrocinio</h4></div><div class="grid g4">' + PAQUETES.map(k => { const pr = App.cfg()['precio_' + k.id]; return '<div class="pkg" style="border-top:3px solid ' + k.color + '"><h5 style="color:' + k.color + '">' + k.nombre + '</h5><div class="price">' + (pr ? U.money(pr) + '<span class="muted" style="font-size:13px"> / temporada</span>' : 'A convenir') + '</div><ul>' + k.items.map(i => '<li>' + esc(i) + '</li>').join('') + '</ul></div>'; }).join('') + '</div>';
          const pros = App.socios().filter(s => s.tieneNegocio === 'Sí' && s.interesPatrocinio !== 'No por ahora');
          html += '<div class="card mt"><div class="card-hd"><h3>🎯 Prospectos desde la base de socios</h3><span class="sub">Socios con negocio propio interesados en patrocinar</span></div>' + (pros.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>Socio</th><th>Negocio</th><th>Sector</th><th>Interés</th><th></th></tr></thead><tbody>' + pros.map(s => '<tr><td>' + esc(U.fullName(s)) + '</td><td><b>' + esc(s.negocioNombre || '—') + '</b></td><td>' + esc(s.negocioSector || '') + '</td><td>' + esc(s.interesPatrocinio || '—') + '</td><td>' + (s.celular ? '<a class="btn btn-wa btn-sm" target="_blank" href="' + U.waLink(s.celular, 'Hola ' + s.nombres.split(' ')[0] + ' 👋\n\n' + portafolioMsg(s.negocioNombre)) + '">Enviar propuesta</a>' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">Cuando los socios indiquen en el formulario que tienen negocio e interés en patrocinar, aparecerán aquí.</div>') + '</div>';
        }
        el.innerHTML = html;
        $$('[data-sp]', el).forEach(b => b.onclick = () => form(Object.assign({ id: b.dataset.sp }, S.data.patrocinadores[b.dataset.sp])));
      };
      function form(p) {
        const isNew = !p; p = p || { nivel: 'aliado', activo: true, desde: U.today() };
        UI.modal({
          title: isNew ? 'Nuevo patrocinador' : 'Editar patrocinador', size: 'lg',
          body: '<div class="row mb"><label for="lg" style="cursor:pointer;width:140px;height:90px;border-radius:14px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;border:2px dashed var(--line2);color:#0a1630;font-weight:700;font-size:12px;text-align:center" id="lgPrev">' + (p.logo ? '<img src="' + p.logo + '" style="max-width:90%;max-height:80px;object-fit:contain">' : 'Subir logo') + '</label><input type="file" id="lg" accept="image/*" class="hidden"><div class="muted" style="font-size:12.5px">Logo en PNG con fondo transparente o blanco.<br>Se mostrará sobre fondo blanco.</div></div>' +
            UI.formHTML([
              { k: 'nombre', l: 'Nombre de la marca', req: true }, { k: 'nivel', l: 'Nivel', t: 'select', opts: CAT.NIVELES_PATROCINIO.map(n => [n.id, n.nombre]), ph: false },
              { k: 'sector', l: 'Sector / actividad' }, { k: 'aporte', l: 'Aporte (COP)', t: 'number', min: 0, step: 10000 },
              { k: 'descripcion', l: 'Descripción', t: 'textarea', full: true, rows: 2 },
              { k: 'beneficio', l: 'Beneficio exclusivo para socios', full: true, ph: 'Ej: 15% de descuento presentando el carné de socio' },
              { k: 'contraprestaciones', l: 'Contraprestaciones acordadas', t: 'textarea', full: true, rows: 2, ph: 'Logo en camiseta, 2 publicaciones al mes…' },
              { k: 'desde', l: 'Vigencia desde', t: 'date' }, { k: 'hasta', l: 'Vigencia hasta', t: 'date' },
              { k: 'web', l: 'Sitio web' }, { k: 'instagram', l: 'Instagram', ph: '@marca' },
              { k: 'whatsapp', l: 'WhatsApp comercial', t: 'tel' }, { k: 'contacto', l: 'Persona de contacto' },
              { k: 'activo', l: '', t: 'check', text: 'Visible / activo', full: true }
            ], p),
          onOpen(ov) { $('#lg', ov).onchange = async e => { const f = e.target.files[0]; if (!f) return; ov._logo = await U.compressImage(f, 420, 'image/png'); $('#lgPrev', ov).innerHTML = '<img src="' + ov._logo + '" style="max-width:90%;max-height:80px;object-fit:contain">'; }; },
          actions: [{ label: 'Cancelar' }].concat(!isNew ? [{ label: 'Eliminar', cls: 'btn-danger', onClick: async () => { if (!await UI.confirm('¿Eliminar a ' + p.nombre + '?', { danger: true, ok: 'Eliminar' })) return false; await C.db.remove('patrocinadores/' + p.id); App.audit('Eliminó patrocinador', p.nombre); } }] : []).concat([{
            label: 'Guardar', cls: 'btn-primary', onClick: async ov => {
              if (!UI.validate(ov)) return false; const d = UI.readForm(ov); if (ov._logo) d.logo = ov._logo; d.demo = null;
              Object.keys(d).forEach(k => { if (d[k] === '') d[k] = null; });
              if (isNew) { d.creado = Date.now(); await C.db.push('patrocinadores', d); } else await C.db.update('patrocinadores/' + p.id, d);
              App.audit((isNew ? 'Creó' : 'Editó') + ' patrocinador', d.nombre); UI.toast('Patrocinador guardado');
            }
          }])
        });
      }
      draw(); return draw;
    }
  };

  function portafolioMsg(empresa) {
    const act = App.activos().length;
    return '⚽🔥 *PORTAFOLIO DE PATROCINIO 2026*\n*Club Deportivo Calidosos Fútbol 11* · Bogotá D.C.\n\n' + (empresa ? 'Queremos que *' + empresa + '* juegue con nosotros. ' : '') + 'Somos un club con ' + (act ? act + ' socios activos en ' : '') + 'categorías *Veteranos* y *Única*, sedes en el sur, norte y occidente de Bogotá, presencia en torneos de Bogotá, redes sociales y una app propia donde nuestros socios conocen y usan los beneficios de nuestros aliados.\n\n' +
      PAQUETES.map(k => '⭐ *' + k.nombre.toUpperCase() + '*\n' + k.items.map(i => '   • ' + i).join('\n')).join('\n\n') +
      '\n\n📲 Conversemos y armamos un plan a la medida de tu marca.\n🧡💙 #SomosCalidosos';
  }
})();
