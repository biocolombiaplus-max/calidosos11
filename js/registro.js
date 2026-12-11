/* ==========================================================================
   CALIDOSOS FÚTBOL 11 · Formulario público de registro de socios
   ========================================================================== */
(async function () {
  'use strict';
  const C = window.C; const { U, UI, CAT, CFG } = C;
  const $ = U.$, $$ = U.$$;
  const DRAFT = 'calidosos_registro_borrador';
  const SENT = 'calidosos_registro_enviado';
  await C.init();
  if (!C.HAS_FB) $('#demoNote').classList.remove('hidden');

  const form = $('#form');
  let clubPhone = U.onlyDigits(CFG.CLUB.whatsappAdmin);
  C.db.get('config/publico/whatsappAdmin').then(v => { if (v) clubPhone = U.onlyDigits(v); }).catch(() => { });

  /* ── Cláusulas legales ── */
  $('#clauses').innerHTML = C.LEGAL.CLAUSULAS.map(c =>
    '<div class="clause" data-c="' + c.id + '"><label class="check"><input type="checkbox" name="' + c.id + '"' + (c.req ? ' data-req="1"' : '') + '><span><b>' + U.esc(c.titulo) + (c.req ? ' <small>Obligatoria</small>' : ' <small class="opt">Opcional</small>') + '</b>' + U.esc(c.resumen) + '</span></label>' +
    '<details><summary>Leer cláusula completa</summary><p>' + U.esc(c.texto) + '</p></details></div>').join('');
  const syncClauses = () => $$('.clause').forEach(el => { const i = el.querySelector('input'); el.classList.toggle('ok', i.checked); if (i.checked) el.classList.remove('invalid'); });
  $('#clauses').addEventListener('change', syncClauses);
  $('#acceptAll').onclick = () => { $$('#clauses input').forEach(i => { i.checked = true; }); syncClauses(); saveDraft(); };

  const steps = $$('.step', form);
  let cur = 0, foto = null, saved = null, sigDirty = false;

  /* ── Opciones de listas ── */
  $$('select[data-opts]', form).forEach(sel => {
    const extra = Array.from(sel.options).map(o => o.outerHTML).join('');
    const opts = CAT[sel.dataset.opts].map(o => Array.isArray(o) ? '<option value="' + o[0] + '">' + U.esc(o[1]) + '</option>' : '<option>' + U.esc(o) + '</option>').join('');
    sel.innerHTML = '<option value="">Seleccione…</option>' + opts + extra;
    if (sel.dataset.def) sel.value = sel.dataset.def;
  });
  $$('[data-radio],[data-multi]', form).forEach(box => {
    const multi = !!box.dataset.multi; const name = box.dataset.multi || box.dataset.radio;
    box.innerHTML = CAT[box.dataset.opts].map(o => '<label class="chip-opt"><input type="' + (multi ? 'checkbox' : 'radio') + '" name="' + name + '" value="' + U.esc(o) + '"' + (o === box.dataset.def ? ' checked' : '') + '><span>' + U.esc(o) + '</span></label>').join('');
  });
  $('#catCards').innerHTML = CFG.CATEGORIAS.map(c =>
    '<label class="cat-card" data-cat="' + c.id + '"><input type="radio" name="categoria" value="' + c.id + '"><div class="in"><b style="color:' + c.color + '">' + U.esc(c.nombre) + '</b><span>' + U.esc(c.desc) + ' · ' + (c.sedes || []).length + ' sedes</span></div><span class="sug badge b-orange hidden" data-sug="' + c.id + '">Según su edad</span></label>').join('');

  function renderSedes() {
    const c = form.querySelector('input[name=categoria]:checked');
    const prev = (form.querySelector('input[name=sedeId]:checked') || {}).value;
    const list = c ? C.sedesDe(c.value) : [];
    $('#sedeCards').innerHTML = list.length ? list.map(x =>
      '<label class="sede-card"><input type="radio" name="sedeId" value="' + x.id + '"' + (x.id === prev ? ' checked' : '') + '><div class="in"><span class="pin">📍</span><div><div class="z">' + U.esc(x.zona) + '</div><b>' + U.esc(x.nombre) + '</b><small>🗓 ' + U.esc(x.horario) + '</small></div></div></label>').join('')
      : '<div class="sede-empty" style="grid-column:1/-1">Primero indique su fecha de nacimiento (paso 1) para ver las sedes y horarios de su categoría.</div>';
  }
  const esProfesor = () => (form.querySelector('input[name=vinculacion]:checked') || {}).value === 'Profesor';
  function applyPerfil() {
    const prof = esProfesor();
    $$('.solo-jug', form).forEach(e => e.classList.toggle('hidden', prof));
    form.posicion.required = !prof;
    $('#catTitle').textContent = prof ? 'Categoría que dirige' : 'Categoría';
    $('#catHint').innerHTML = prof ? 'Seleccione la categoría a la que dictará los entrenamientos.' : 'La categoría se asigna según su edad: <b>Veteranos</b> 40 años o más · <b>Única</b> de 18 a 39 años.';
    $('#sedeLbl').innerHTML = (prof ? 'Sede donde dirigirá' : 'Sede donde entrenará') + ' <b class="req">*</b>';
    suggestCategory();
  }
  form.addEventListener('change', e => { if (e.target.name === 'vinculacion') applyPerfil(); });
  function suggestCategory() {
    const a = U.age(form.fechaNacimiento.value);
    $$('[data-sug]').forEach(b => b.classList.add('hidden'));
    const id = esProfesor() ? '' : C.catPorEdad(a);
    if (!id) $$('#catCards input[name=categoria]').forEach(r => { r.disabled = false; r.closest('.cat-card').classList.remove('off'); });
    $$('#catCards input[name=categoria]').forEach(r => {
      const off = !!id && r.value !== id;
      r.disabled = off; r.closest('.cat-card').classList.toggle('off', off);
      if (off && r.checked) r.checked = false;
    });
    if (id) {
      const b = $('[data-sug="' + id + '"]'); if (b) b.classList.remove('hidden');
      const r = form.querySelector('input[name=categoria][value="' + id + '"]'); if (r) r.checked = true;
    }
    renderSedes();
  }
  $('#catCards').addEventListener('change', renderSedes);
  renderSedes();
  form.fechaNacimiento.addEventListener('change', suggestCategory);

  const toggle = (sel, cls, on) => $$(cls, form).forEach(e => e.classList.toggle('hidden', !on));
  $('#reqFact').addEventListener('change', e => toggle(e, '.fact', e.target.value === 'Sí'));
  $('#tieneNeg').addEventListener('change', e => toggle(e, '.neg', e.target.value === 'Sí'));

  /* ── Foto (recorte 4:5 tipo documento) ── */
  $('#fotoIn').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const url = await U.compressImage(f, 900);
      const img = await U.loadImage(url);
      const W = 320, H = 380, r = Math.max(W / img.width, H / img.height);
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      x.drawImage(img, (W - img.width * r) / 2, (H - img.height * r) / 2.4, img.width * r, img.height * r);
      foto = c.toDataURL('image/jpeg', 0.82);
      $('#photoBox').innerHTML = '<img src="' + foto + '" alt="Foto">';
      saveDraft();
    } catch (er) { UI.toast('No se pudo leer la imagen', 'err'); }
  });

  /* ── Firma ── */
  const cv = $('#sig'), ctx = cv.getContext('2d');
  function sizeSig() {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const data = sigDirty ? cv.toDataURL() : null;
    const d = window.devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d;
    ctx.scale(d, d); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a1630';
    if (data) U.loadImage(data).then(i => ctx.drawImage(i, 0, 0, r.width, r.height));
  }
  let drawing = false, last = null;
  const pt = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cv.addEventListener('pointerdown', e => { drawing = true; last = pt(e); cv.setPointerCapture(e.pointerId); $('#sigHint').style.display = 'none'; });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return; const p = pt(e);
    ctx.beginPath(); ctx.moveTo(last.x, last.y);
    const mx = (last.x + p.x) / 2, my = (last.y + p.y) / 2; ctx.quadraticCurveTo(last.x, last.y, mx, my); ctx.lineTo(p.x, p.y); ctx.stroke();
    last = p; sigDirty = true;
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => cv.addEventListener(ev, () => { drawing = false; }));
  $('#sigClear').onclick = () => { ctx.clearRect(0, 0, cv.width, cv.height); sigDirty = false; $('#sigHint').style.display = ''; };
  window.addEventListener('resize', U.debounce(sizeSig, 200));
  function sigData() {
    // Recorta la firma a su área útil para que se vea nítida en el PDF
    const d = window.devicePixelRatio || 1; const w = cv.width, h = cv.height;
    const px = ctx.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (px[(y * w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0) return null;
    const pad = 10 * d; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w, x1 + pad); y1 = Math.min(h, y1 + pad);
    // conserva proporción 4:1 aprox. del recuadro de firma del PDF
    let cw = x1 - x0, ch = y1 - y0; const ratio = 3.6;
    if (cw / ch > ratio) { const nh = cw / ratio; y0 = Math.max(0, y0 - (nh - ch) / 2); ch = nh; } else { const nw = ch * ratio; x0 = Math.max(0, x0 - (nw - cw) / 2); cw = nw; }
    const out = document.createElement('canvas'); out.width = 540; out.height = 150;
    out.getContext('2d').drawImage(cv, x0, y0, cw, ch, 0, 0, 540, 150);
    return out.toDataURL('image/png');
  }

  /* ── Datos del formulario ── */
  function collect() {
    const o = UI.readForm(form);
    o.diasDisponibles = $$('input[name=diasDisponibles]:checked', form).map(i => i.value);
    o.apoyo = $$('input[name=apoyo]:checked', form).map(i => i.value);
    const v = form.querySelector('input[name=vinculacion]:checked'); o.vinculacion = v ? v.value : '';
    const c = form.querySelector('input[name=categoria]:checked'); o.categoria = c ? c.value : '';
    const sd = form.querySelector('input[name=sedeId]:checked'); o.sedeId = sd ? sd.value : '';
    const sx = C.sedeById(o.sedeId); o.sede = sx ? C.sedeLabel(o.sedeId) : ''; o.horario = sx ? sx.horario : '';
    delete o.categoria_; return o;
  }
  function fill(o) {
    Object.entries(o || {}).forEach(([k, v]) => {
      if (Array.isArray(v)) { v.forEach(x => { const i = form.querySelector('input[name="' + k + '"][value="' + CSS.escape(x) + '"]'); if (i) i.checked = true; }); return; }
      const els = form.querySelectorAll('[name="' + k + '"]'); if (!els.length) return;
      if (els[0].type === 'radio') { els.forEach(e => { e.checked = e.value === v; }); return; }
      if (els[0].type === 'checkbox') { els[0].checked = !!v; return; }
      els[0].value = v;
    });
    $('#reqFact').dispatchEvent(new Event('change')); $('#tieneNeg').dispatchEvent(new Event('change'));
    applyPerfil();
    if (o && o.sedeId) { const r = form.querySelector('input[name=sedeId][value="' + o.sedeId + '"]'); if (r) r.checked = true; }
  }
  const saveDraft = U.debounce(() => { const d = collect(); d._foto = foto; d._step = cur; try { localStorage.setItem(DRAFT, JSON.stringify(d)); } catch (e) { } }, 400);
  form.addEventListener('input', saveDraft); form.addEventListener('change', saveDraft);

  /* ── Navegación por pasos ── */
  function show(i) {
    cur = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach((s, k) => s.classList.toggle('on', k === cur));
    $('#stepTitle').textContent = steps[cur].dataset.title;
    $('#stepCount').textContent = 'Paso ' + (cur + 1) + ' de ' + steps.length;
    $('#stepBar').style.width = ((cur + 1) / steps.length * 100) + '%';
    $('#prevBtn').textContent = cur === 0 ? '✕ Salir' : '← Atrás';
    $('#nextBtn').textContent = cur === steps.length - 1 ? '✍️ Firmar y enviar al club' : 'Siguiente →';
    window.scrollTo({ top: $('#form').offsetTop - 10, behavior: 'smooth' });
    if (cur === steps.length - 1) setTimeout(sizeSig, 50);
    saveDraft();
  }
  function validStep() {
    const s = steps[cur];
    if (!UI.validate(s)) return false;
    const d = collect();
    if (cur === 0) {
      d.documento = U.onlyDigits(d.documento); form.documento.value = d.documento;
      if (d.documento.length < 5) return err(form.documento, 'Número de documento no válido');
      const a = U.age(d.fechaNacimiento); if (a == null || a > 95) return err(form.fechaNacimiento, 'Revise la fecha de nacimiento');
      if (a < (CFG.EDAD_MINIMA || 18)) return err(form.fechaNacimiento, 'La edad mínima para inscribirse es ' + (CFG.EDAD_MINIMA || 18) + ' años');
    }
    if (cur === 1) {
      if (U.onlyDigits(d.celular).length < 10) return err(form.celular, 'El celular debe tener 10 dígitos');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return err(form.email, 'Correo electrónico no válido');
    }
    if (cur === 2) {
      if (!d.vinculacion) { UI.toast('Seleccione su perfil: Socio jugador o Profesor', 'warn'); return false; }
      if (!d.categoria) { UI.toast('Seleccione su categoría: Veteranos o Única', 'warn'); $('#catCards').scrollIntoView({ behavior: 'smooth', block: 'center' }); return false; }
      if (d.vinculacion !== 'Profesor' && C.catPorEdad(U.age(d.fechaNacimiento)) !== d.categoria) { UI.toast('La categoría no corresponde a su edad', 'warn'); return false; }
      if (!d.sedeId) { UI.toast('Seleccione la sede donde entrenará', 'warn'); $('#sedeCards').scrollIntoView({ behavior: 'smooth', block: 'center' }); return false; }
    }
    if (cur === 3 && U.onlyDigits(d.emergenciaTelefono).length < 7) return err(form.emergenciaTelefono, 'Teléfono de emergencia no válido');
    if (cur === 5) {
      const miss = $$('#clauses input[data-req]').filter(i => !i.checked);
      if (miss.length) { miss.forEach(i => i.closest('.clause').classList.add('invalid')); miss[0].closest('.clause').scrollIntoView({ behavior: 'smooth', block: 'center' }); UI.toast('Debes aceptar las cláusulas obligatorias para continuar', 'warn', 4000); return false; }
    }
    if (cur === 5 && !sigDirty) { UI.toast('Por favor firme en el recuadro', 'warn'); $('#sigWrap').scrollIntoView({ behavior: 'smooth', block: 'center' }); return false; }
    return true;
  }
  function err(el, msg) { el.closest('.field').classList.add('invalid'); el.focus(); UI.toast(msg, 'warn'); return false; }

  $('#nextBtn').onclick = () => {
    if (!validStep()) return;
    if (cur === steps.length - 1) {
      submit();
    } else show(cur + 1);
  };
  $('#prevBtn').onclick = () => {
    if (cur === 0) { form.classList.add('hidden'); $('#navbar').classList.add('hidden'); $('#intro').classList.remove('hidden'); return; }
    show(cur - 1);
  };
  $('#startBtn').onclick = () => { $('#intro').classList.add('hidden'); form.classList.remove('hidden'); $('#navbar').classList.remove('hidden'); show(cur); };
  $('#inviteBtn').onclick = () => C.Share.shareInvite();
  $('#invite2Btn').onclick = () => C.Share.shareInvite();

  // Borrador guardado
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT) || 'null');
    if (d && (d.nombres || d.documento)) {
      foto = d._foto || null; if (foto) $('#photoBox').innerHTML = '<img src="' + foto + '" alt="Foto">';
      cur = d._step || 0; fill(d); syncClauses(); $('#draftNote').classList.remove('hidden'); $('#startBtn').textContent = 'Continuar mi registro →';
    }
  } catch (e) { }

  /* ── Envío ── */
  function buildRecord(withSignature) {
    const d = collect();
    d.documento = U.onlyDigits(d.documento);
    d.celular = U.onlyDigits(d.celular);
    d.nombres = U.title(d.nombres); d.apellidos = U.title(d.apellidos);
    d.email = (d.email || '').toLowerCase();
    d.dorsal = d.dorsal ? Number(d.dorsal) : ''; d.dorsal2 = d.dorsal2 ? Number(d.dorsal2) : '';
    d.foto = foto || '';
    d.firma = withSignature ? (sigData() || '') : '';
    d.creado = Date.now();
    Object.keys(d).forEach(k => { if (d[k] === '' || d[k] == null) delete d[k]; });
    return d;
  }
  async function verifCode(txt) {
    try {
      const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
      const hex = Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
      return hex.slice(0, 4) + '-' + hex.slice(4, 8) + '-' + hex.slice(8, 12);
    } catch (e) { let x = 0; for (const ch of txt) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x.toString(16).toUpperCase().padStart(8, '0').replace(/(.{4})/, '$1-'); }
  }
  const fechaFirma = d => new Date(d.firmadoEn).toLocaleString('es-CO', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  function soporteMsg(d) {
    const cat = (CFG.CATEGORIAS.find(c => c.id === d.categoria) || {}).nombre || '';
    return (C.HAS_FB ? '' : '🧪 *[PRUEBA – NO VÁLIDO]*\n') + '✅ *FORMULARIO DE SOCIO FIRMADO*\n' +
      '*Club Deportivo Calidosos Fútbol 11*\n' +
      '━━━━━━━━━━━━━━━━\n' +
      '📄 Radicado: *' + d.radicado + '*\n' +
      '📅 Fecha y hora de firma: *' + fechaFirma(d) + '*\n' +
      '🔐 Código de verificación: *' + d.codigoVerificacion + '*\n' +
      '━━━━━━━━━━━━━━━━\n' +
      '👤 Socio: *' + U.fullName(d) + '*\n' +
      '🪪 ' + (d.tipoDoc || 'CC') + ' ' + U.num(d.documento) + '\n' +
      '⚽ Categoría: ' + cat + (d.posicion ? ' · ' + d.posicion : '') + '\n' +
      '📱 Celular: ' + d.celular + '\n' +
      '━━━━━━━━━━━━━━━━\n' +
      'Certifico que diligencié y firmé electrónicamente el *Formulario Oficial de Registro de Socio*, aceptando los estatutos y reglamento, la exoneración de responsabilidad por lesiones y situaciones extradeportivas y la autorización de tratamiento de datos (Ley 1581 de 2012). Firma electrónica conforme a la Ley 527 de 1999.\n\n' +
      '📎 Formulario firmado en PDF: ' + C.PDF.filename(d) + '\n' +
      '🧡💙 *#SomosCalidosos*';
  }

  async function submit() {
    const btn = $('#nextBtn'); btn.disabled = true; btn.textContent = 'Firmando y generando PDF…';
    const d = buildRecord(true);
    d.estado = 'pendiente'; d.origen = 'formulario-web';
    const t = new Date(); d.firmadoEn = t.getTime();
    d.radicado = 'CF11-' + String(t.getFullYear()).slice(2) + String(t.getMonth() + 1).padStart(2, '0') + String(t.getDate()).padStart(2, '0') + '-' + d.documento.slice(-4);
    d.codigoVerificacion = await verifCode([d.radicado, d.documento, d.firmadoEn, d.firma.length].join('|'));
    d.firmaElectronica = { fecha: d.firmadoEn, codigo: d.codigoVerificacion, dispositivo: navigator.userAgent.slice(0, 160), aceptaciones: C.LEGAL.CLAUSULAS.filter(c => d[c.id]).map(c => c.id) };
    d.archivoPdf = C.PDF.filename(d);
    try {
      // Versión de prueba (sin Firebase): no se guarda nada, solo se muestra el flujo completo
      if (C.HAS_FB) await C.db.create('socios/' + d.documento, d);
      saved = d; localStorage.removeItem(DRAFT);
      if (C.HAS_FB) try { localStorage.setItem(SENT, JSON.stringify(d)); } catch (e) { }
      done(d);
    } catch (e) {
      console.error(e);
      if (e.code === 'EXISTS') UI.modal({ title: 'Documento ya registrado', size: 'sm', body: '<p class="muted" style="line-height:1.6">El documento <b>' + U.esc(d.documento) + '</b> ya tiene un registro en el club. Si necesita actualizar sus datos, comuníquese con la administración.</p>', actions: [{ label: 'Entendido', cls: 'btn-primary' }] });
      else UI.toast('No se pudo enviar. Revise su conexión e intente de nuevo.', 'err', 5000);
    }
    btn.disabled = false; btn.textContent = '✍️ Firmar y enviar al club';
  }

  function done(d) {
    form.classList.add('hidden'); $('#navbar').classList.add('hidden'); $('#intro').classList.add('hidden');
    $('#done').classList.remove('hidden');
    $('#doneName').textContent = U.fullName(d) + ' · ' + (d.tipoDoc || 'CC') + ' ' + U.num(d.documento);
    $('#doneRad').textContent = d.radicado;
    $('#doneFecha').textContent = fechaFirma(d);
    $('#doneCode').textContent = d.codigoVerificacion;
    $('#clubNum').textContent = String(clubPhone || '').replace(/^57/, '').replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');
    $('#pdfName').textContent = C.PDF.filename(d);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    preparePdf(d);
  }
  // El PDF firmado se genera una sola vez, al terminar el proceso, y queda listo para adjuntar
  let pdfBlob = null;
  async function preparePdf(d) {
    pdfBlob = null; $('#waPdfBtn').disabled = true; $('#pdfState').textContent = 'Generando documento firmado…';
    try {
      pdfBlob = await C.PDF.blob(d);
      $('#pdfState').textContent = 'Firmado · ' + Math.max(1, Math.round(pdfBlob.size / 1024)) + ' KB · listo para enviar';
      $('#waPdfBtn').disabled = false;
    } catch (e) { console.error(e); $('#pdfState').textContent = 'No se pudo generar. Toque “Descargar”.'; }
  }
  const busy = async (btn, fn) => { const t = btn.innerHTML; btn.disabled = true; btn.innerHTML = 'Generando PDF…'; try { await fn(); } catch (e) { console.error(e); UI.toast('No se pudo generar el PDF', 'err'); } btn.disabled = false; btn.innerHTML = t; };
  $('#pdfBtn').onclick = e => busy(e.currentTarget, () => C.PDF.download(saved));
  // Se comparte el archivo ya generado en el mismo toque (requisito del celular para adjuntar archivos)
  $('#waPdfBtn').onclick = async () => {
    if (!pdfBlob) return;
    const ok = await C.Share.sharePdf(pdfBlob, C.PDF.filename(saved), saved, soporteMsg(saved), clubPhone);
    if (ok) $('#sentNote').classList.remove('hidden');
  };
  $('#waMsgBtn').onclick = () => { window.open(U.waLink(clubPhone, soporteMsg(saved)), '_blank'); };
  $('#newBtn').onclick = () => { localStorage.removeItem(SENT); location.reload(); };

  // Si ya se envió un registro desde este celular, muestra el soporte
  try { const sd = JSON.parse(localStorage.getItem(SENT) || 'null'); if (sd && sd.radicado) { saved = sd; done(sd); } } catch (e) { }
})();
