/* ==========================================================================
   CALIDOSOS FÚTBOL 11 · Ficha PDF oficial de registro de socio (jsPDF)
   ========================================================================== */
(function () {
  'use strict';
  const { CFG, U } = window.C;
  const JSPDF = 'vendor/jspdf.umd.min.js'; // jsPDF 2.5.1 (MIT)

  const NAVY = [10, 22, 48], NAVY2 = [19, 36, 74], ORANGE = [255, 122, 26], CYAN = [41, 182, 232], GOLD = [245, 165, 36];
  const INK = [22, 30, 46], GREY = [110, 122, 145], LINE = [220, 226, 236], SOFT = [246, 248, 252];

  let escudoData = null;
  async function assets() {
    await U.loadScript(JSPDF);
    if (!escudoData) escudoData = await U.imageToDataURL('assets/escudo.png');
  }

  const yesno = v => v === true || v === 'Sí' ? 'Sí' : v === false || v === 'No' ? 'No' : (v || '—');
  const val = v => { if (Array.isArray(v)) return v.length ? v.join(', ') : '—'; if (v === true) return 'Sí'; if (v === false) return 'No'; return v == null || v === '' ? '—' : String(v); };

  async function build(s) {
    await assets();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'letter', compress: true });
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
    const M = 14, CW = W - M * 2, BOTTOM = H - 20;
    const nombre = U.fullName(s).toUpperCase();
    const fechaReg = s.creado ? new Date(s.creado) : new Date();
    const fechaTxt = fechaReg.toLocaleDateString('es-CO', { day: '2-digit', month: 'long', year: 'numeric' });
    const cat = (CFG.CATEGORIAS.find(c => c.id === s.categoria) || {}).nombre || U.title(s.categoria) || '—';
    let y = 0;

    /* ───── Encabezado de página ───── */
    function header(first) {
      const hh = first ? 44 : 22;
      doc.setFillColor(...NAVY); doc.rect(0, 0, W, hh, 'F');
      // franjas diagonales decorativas
      doc.setFillColor(...NAVY2);
      doc.triangle(W - 95, 0, W, 0, W, hh, 'F');
      doc.setFillColor(...ORANGE); doc.triangle(W - 60, 0, W - 48, 0, W - 48 - hh * 0.55, hh, 'F');
      doc.setFillColor(...CYAN); doc.triangle(W - 44, 0, W - 40, 0, W - 40 - hh * 0.55, hh, 'F');
      doc.setFillColor(...ORANGE); doc.rect(0, hh, W, 1.4, 'F');
      doc.setFillColor(...CYAN); doc.rect(0, hh + 1.4, W, 0.6, 'F');
      if (first) {
        doc.addImage(escudoData, 'PNG', M, 4.5, 29, 35);
        doc.setTextColor(...CYAN); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
        doc.text('CLUB DEPORTIVO', M + 36, 14, { charSpace: 0.8 });
        doc.setTextColor(255, 255, 255); doc.setFontSize(21);
        doc.text('CALIDOSOS FÚTBOL 11', M + 36, 23);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(200, 212, 235);
        doc.text((CFG.CLUB.ciudad || 'Bogotá D.C.') + ' · Colombia' + (CFG.CLUB.nit ? '  ·  NIT ' + CFG.CLUB.nit : ''), M + 36, 29.5);
        doc.setTextColor(...GOLD); doc.setFont('helvetica', 'bold'); doc.setFontSize(8);
        doc.text('CATEGORÍAS VETERANOS · ÚNICA', M + 36, 35.5, { charSpace: 0.5 });
      } else {
        doc.addImage(escudoData, 'PNG', M, 2.5, 14, 17);
        doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
        doc.text('CALIDOSOS FÚTBOL 11', M + 18, 10.5);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(200, 212, 235);
        doc.text('Formulario de registro de socio · ' + nombre, M + 18, 16);
      }
      // marca de agua
      try {
        doc.setGState(new doc.GState({ opacity: 0.045 }));
        doc.addImage(escudoData, 'PNG', W / 2 - 42, H / 2 - 45, 84, 101);
        doc.setGState(new doc.GState({ opacity: 1 }));
      } catch (e) { /* GState no disponible */ }
      return hh + (first ? 8 : 6);
    }

    function ensure(h) { if (y + h > BOTTOM) { doc.addPage(); y = header(false); } }

    function section(num, title) {
      ensure(18);
      doc.setFillColor(...NAVY); doc.roundedRect(M, y, CW, 8, 1.5, 1.5, 'F');
      doc.setFillColor(...ORANGE); doc.roundedRect(M, y, 11, 8, 1.5, 1.5, 'F'); doc.rect(M + 6, y, 5, 8, 'F');
      doc.setTextColor(26, 13, 0); doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
      doc.text(String(num).padStart(2, '0'), M + 5.5, y + 5.5, { align: 'center' });
      doc.setTextColor(255, 255, 255); doc.setFontSize(9.5);
      doc.text(title.toUpperCase(), M + 15, y + 5.5, { charSpace: 0.4 });
      y += 10;
    }

    /* Rejilla de campos: [etiqueta, valor, columnas que ocupa] */
    function grid(fields, cols = 3) {
      const cw = CW / cols; let row = []; let used = 0;
      const flush = () => {
        if (!row.length) return;
        doc.setFontSize(9.3); doc.setFont('helvetica', 'bold');
        const heights = row.map(f => { const lines = doc.splitTextToSize(val(f[1]), cw * f[2] - 5); f._lines = lines; return 8.6 + (lines.length - 1) * 4; });
        const h = Math.max(...heights);
        ensure(h);
        let x = M;
        row.forEach(f => {
          const w = cw * f[2];
          doc.setFillColor(...SOFT); doc.setDrawColor(...LINE); doc.setLineWidth(0.2);
          doc.rect(x, y, w, h, 'FD');
          doc.setFont('helvetica', 'normal'); doc.setFontSize(6.6); doc.setTextColor(...GREY);
          doc.text(String(f[0]).toUpperCase(), x + 2.4, y + 3.4, { charSpace: 0.25 });
          doc.setFont('helvetica', 'bold'); doc.setFontSize(9.3); doc.setTextColor(...INK);
          doc.text(f._lines, x + 2.4, y + 7.4);
          x += w;
        });
        y += h; row = []; used = 0;
      };
      fields.forEach(f => {
        f = [f[0], f[1], Math.min(f[2] || 1, cols)];
        if (used + f[2] > cols) flush();
        row.push(f); used += f[2];
        if (used === cols) flush();
      });
      // completa la última fila
      if (row.length) { row[row.length - 1][2] += cols - used; flush(); }
      y += 4;
    }

    function clause(n, c, ok) {
      doc.setFontSize(7.3); doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(c.texto, CW - 9);
      const h = 5 + lines.length * 3.05 + 2.2; ensure(h);
      // casilla
      doc.setDrawColor(...(ok ? ORANGE : GREY)); doc.setLineWidth(0.4);
      doc.setFillColor(...(ok ? [255, 241, 230] : [255, 255, 255]));
      doc.roundedRect(M, y - 0.2, 4.4, 4.4, 0.8, 0.8, 'FD');
      if (ok) { doc.setDrawColor(...ORANGE); doc.setLineWidth(0.7); doc.line(M + 0.9, y + 2, M + 1.9, y + 3.1); doc.line(M + 1.9, y + 3.1, M + 3.5, y + 0.8); }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8.6); doc.setTextColor(...NAVY);
      doc.text(n + '. ' + c.titulo.toUpperCase(), M + 7, y + 3.1);
      const tag = ok ? 'ACEPTADA' : (c.req ? 'PENDIENTE' : 'NO AUTORIZADA');
      doc.setFontSize(6.6); doc.setTextColor(...(ok ? [21, 128, 61] : [185, 28, 28]));
      doc.text(tag, W - M, y + 3.1, { align: 'right' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.3); doc.setTextColor(...INK);
      doc.text(lines, M + 7, y + 7.1, { maxWidth: CW - 9, align: 'justify', lineHeightFactor: 1.18 });
      y += h;
    }

    /* ───── Página 1 ───── */
    y = header(true);

    // Título del documento
    doc.setTextColor(...NAVY); doc.setFont('helvetica', 'bold'); doc.setFontSize(14);
    doc.text('FORMULARIO OFICIAL DE REGISTRO DE SOCIO', M, y + 2);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...GREY);
    doc.text('Temporada ' + fechaReg.getFullYear() + '  ·  Fecha de registro: ' + fechaTxt, M, y + 7.5);
    // radicado (caja derecha)
    doc.setFillColor(255, 241, 230); doc.setDrawColor(...ORANGE); doc.setLineWidth(0.4);
    doc.roundedRect(W - M - 52, y - 4, 52, 13, 2, 2, 'FD');
    doc.setFontSize(6.6); doc.setTextColor(...GREY); doc.text('RADICADO N.º', W - M - 49, y + 0.5);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.setTextColor(...ORANGE);
    doc.text(s.radicado || '—', W - M - 49, y + 6.4);
    y += 13;

    // Tarjeta de perfil
    const ph = 46;
    doc.setFillColor(...NAVY); doc.roundedRect(M, y, CW, ph, 3, 3, 'F');
    doc.setFillColor(...ORANGE); doc.rect(M, y + 6, 1.6, ph - 12, 'F');
    // foto
    const fx = W - M - 36, fy = y + 4, fw = 32, fh = 38;
    doc.setFillColor(255, 255, 255); doc.roundedRect(fx - 1, fy - 1, fw + 2, fh + 2, 2, 2, 'F');
    if (s.foto) { try { doc.addImage(s.foto, 'JPEG', fx, fy, fw, fh); } catch (e) { } }
    else {
      doc.setFillColor(...SOFT); doc.rect(fx, fy, fw, fh, 'F');
      doc.setTextColor(...GREY); doc.setFontSize(7); doc.text('FOTO', fx + fw / 2, fy + fh / 2, { align: 'center' });
    }
    doc.setTextColor(...CYAN); doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5);
    doc.text((s.vinculacion || 'SOCIO').toUpperCase(), M + 7, y + 9, { charSpace: 0.6 });
    doc.setTextColor(255, 255, 255); doc.setFontSize(nombre.length > 30 ? 15 : 18);
    doc.text(doc.splitTextToSize(nombre, CW - 50), M + 7, y + 17);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(200, 212, 235);
    doc.text((s.tipoDoc || 'CC') + ' ' + U.num(s.documento) + (s.fechaNacimiento ? '   ·   ' + U.age(s.fechaNacimiento) + ' años' : ''), M + 7, y + 27);
    // pastillas
    let px = M + 7; const py = y + 33;
    const pill = (label, value, color) => {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8);
      const t = label + ': ' + value; const tw = doc.getTextWidth(t) + 7;
      doc.setFillColor(...color); doc.roundedRect(px, py, tw, 7, 3.5, 3.5, 'F');
      doc.setTextColor(...(color === CYAN ? [255, 255, 255] : [26, 13, 0])); doc.text(t, px + 3.5, py + 4.8);
      px += tw + 3;
    };
    pill('CATEGORÍA', cat.toUpperCase(), ORANGE);
    if (s.posicion) pill('POSICIÓN', s.posicion.toUpperCase(), CYAN);
    if (s.dorsal) pill('DORSAL', '#' + s.dorsal, GOLD);
    y += ph + 6;

    section(1, 'Datos personales');
    grid([
      ['Nombres', s.nombres], ['Apellidos', s.apellidos], ['Tipo y N.º de documento', (s.tipoDoc || 'CC') + ' ' + (s.documento || '')],
      ['Fecha de nacimiento', s.fechaNacimiento ? U.fdate(s.fechaNacimiento) : '—'], ['Edad', s.fechaNacimiento ? U.age(s.fechaNacimiento) + ' años' : '—'], ['Género', s.genero],
      ['Ocupación / profesión', s.ocupacion, 1], ['Empresa donde labora', s.empresaLabora, 2]
    ]);

    section(2, 'Contacto y ubicación');
    grid([
      ['Celular / WhatsApp', s.celular], ['Teléfono alterno', s.telefono2], ['Correo electrónico', s.email],
      ['Dirección de residencia', s.direccion, 2], ['Barrio', s.barrio],
      ['Localidad', s.localidad], ['Ciudad', s.ciudad || 'Bogotá D.C.'], ['Instagram / redes', s.instagram]
    ]);

    section(3, 'Perfil deportivo y dotación');
    grid([
      ['Tipo de vinculación', s.vinculacion], ['Categoría', cat], ['Posición principal', s.posicion],
      ['Posición alternativa', s.posicion2], ['Pie hábil', s.pieHabil], ['Experiencia', s.experiencia],
      ['Dorsal preferido', s.dorsal ? '#' + s.dorsal : '—'], ['Dorsal alternativo', s.dorsal2 ? '#' + s.dorsal2 : '—'], ['Estatura / peso', (s.estatura ? s.estatura + ' cm' : '—') + '  /  ' + (s.peso ? s.peso + ' kg' : '—')],
      ['Sede de entrenamiento', (window.C.sedeLabel(s.sedeId) || s.sede || '—'), 1], ['Horario de entrenamiento', ((window.C.sedeById(s.sedeId) || {}).horario || s.horario || '—'), 2],
      ['Días que puede asistir', s.diasDisponibles, 3],
      ['Clubes o torneos anteriores', s.clubesAnteriores, 3],
      ['Talla camiseta / pantaloneta', (s.tallaCamiseta || '—') + '  /  ' + (s.tallaPantaloneta || '—')], ['Talla de calzado', s.tallaCalzado], ['Nombre en la camiseta', s.nombreCamiseta]
    ]);

    section(4, 'Información de salud');
    grid([
      ['EPS', s.eps], ['Grupo sanguíneo (RH)', s.rh], ['Medicina prepagada / póliza', s.prepagada],
      ['Alergias', s.alergias || 'Ninguna', 3], ['Condiciones médicas / enfermedades', s.condiciones || 'Ninguna', 3],
      ['Lesiones o cirugías (últimos 12 meses)', s.lesiones || 'Ninguna', 2], ['Medicamentos permanentes', s.medicamentos || 'Ninguno'],
      ['Valoración médica deportiva en el último año', s.valoracionMedica, 3]
    ]);

    section(5, 'Contacto de emergencia');
    grid([['Nombre completo', s.emergenciaNombre], ['Parentesco', s.emergenciaParentesco], ['Teléfono', s.emergenciaTelefono]]);

    section(6, 'Información administrativa y financiera');
    grid([
      ['Medio de pago preferido', s.metodoPago], ['Requiere factura electrónica', yesno(s.requiereFactura)], ['¿Cómo conoció el club? / referido', s.referido],
      ...(s.requiereFactura === 'Sí' ? [['Razón social / nombre facturación', s.facturaNombre, 2], ['NIT / documento', s.facturaNit], ['Correo para factura', s.facturaEmail, 3]] : []),
      ['¿Tiene empresa o negocio propio?', yesno(s.tieneNegocio)], ['Nombre del negocio', s.negocioNombre], ['Sector', s.negocioSector],
      ['Interés en patrocinar / alianza', s.interesPatrocinio], ['Áreas en que puede apoyar al club', s.apoyo, 2],
      ['Observaciones', s.observaciones, 3]
    ]);

    /* ───── Términos legales (página propia) ───── */
    doc.addPage(); y = header(false);
    doc.setTextColor(...NAVY); doc.setFont('helvetica', 'bold'); doc.setFontSize(12.5);
    doc.text('TÉRMINOS, EXONERACIÓN DE RESPONSABILIDAD Y AUTORIZACIONES', M, y + 1);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor(...GREY);
    doc.text(doc.splitTextToSize('Yo, ' + nombre + ', identificado(a) con ' + (s.tipoDoc || 'CC') + ' ' + U.num(s.documento) + ', en calidad de socio del Club Deportivo Calidosos Fútbol 11, con domicilio en ' + (CFG.CLUB.ciudad || 'Bogotá D.C.') + ', declaro que he leído, comprendido y aceptado las siguientes cláusulas:', CW), M, y + 6);
    y += 14;
    const CL = (window.C.LEGAL && window.C.LEGAL.CLAUSULAS) || [];
    CL.forEach((c, i) => clause(i + 1, c, !!s[c.id]));
    y += 1;

    // Firma + uso exclusivo del club
    const bw = (CW - 6) / 2, bh = 42;
    ensure(bh + 1);
    doc.setDrawColor(...LINE); doc.setFillColor(255, 255, 255); doc.setLineWidth(0.3);
    doc.roundedRect(M, y, bw, bh, 2, 2, 'FD');
    doc.setFillColor(...ORANGE); doc.roundedRect(M, y, bw, 6, 2, 2, 'F'); doc.rect(M, y + 3, bw, 3, 'F');
    doc.setTextColor(26, 13, 0); doc.setFont('helvetica', 'bold'); doc.setFontSize(7.3);
    doc.text('FIRMA ELECTRÓNICA DEL SOCIO', M + bw / 2, y + 4.2, { align: 'center' });
    if (s.firma) { try { doc.addImage(s.firma, 'PNG', M + 6, y + 7, bw - 12, 19); } catch (e) { } }
    else { doc.setTextColor(200, 205, 215); doc.setFontSize(13); doc.text('PENDIENTE DE FIRMA', M + bw / 2, y + 19, { align: 'center' }); }
    doc.setDrawColor(...INK); doc.setLineWidth(0.3); doc.line(M + 6, y + 27, M + bw - 6, y + 27);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.8); doc.setTextColor(...INK);
    doc.text(nombre, M + bw / 2, y + 30.5, { align: 'center', maxWidth: bw - 8 });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6.6); doc.setTextColor(...GREY);
    doc.text((s.tipoDoc || 'CC') + ' ' + U.num(s.documento), M + bw / 2, y + 33.8, { align: 'center' });
    if (s.firmadoEn) {
      doc.setTextColor(...NAVY); doc.setFont('helvetica', 'bold');
      doc.text('Firmado el ' + new Date(s.firmadoEn).toLocaleString('es-CO', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }), M + bw / 2, y + 37.3, { align: 'center' });
      doc.setFont('helvetica', 'normal'); doc.setTextColor(...GREY);
      doc.text('Código de verificación: ' + (s.codigoVerificacion || '') + ' · Ley 527 de 1999', M + bw / 2, y + 40.3, { align: 'center' });
    }

    const bx = M + bw + 6;
    doc.setFillColor(...SOFT); doc.setDrawColor(...LINE); doc.roundedRect(bx, y, bw, bh, 2, 2, 'FD');
    doc.setFillColor(...NAVY); doc.roundedRect(bx, y, bw, 6, 2, 2, 'F'); doc.rect(bx, y + 3, bw, 3, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(7.3);
    doc.text('ESPACIO PARA USO EXCLUSIVO DEL CLUB', bx + bw / 2, y + 4.2, { align: 'center' });
    doc.setTextColor(...GREY); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5);
    const lines = [['Estado:', s.estado === 'activo' ? 'APROBADO' : 'PENDIENTE DE APROBACIÓN'], ['N.º de socio:', s.numeroSocio || ''], ['Aprobado por:', s.aprobadoPor || ''], ['Fecha de aprobación:', s.aprobadoEn ? U.fdate(new Date(s.aprobadoEn).toISOString()) : ''], ['Cuota de inscripción:', s.inscripcionPagada ? 'PAGADA' : ''], ['Radicado:', s.radicado || '']];
    lines.forEach((l, i) => {
      const ly = y + 11.5 + i * 5.2;
      doc.setTextColor(...GREY); doc.text(l[0], bx + 4, ly);
      doc.setDrawColor(...LINE); doc.line(bx + 34, ly + 0.8, bx + bw - 4, ly + 0.8);
      if (l[1]) { doc.setTextColor(...INK); doc.setFont('helvetica', 'bold'); doc.text(String(l[1]), bx + 35, ly); doc.setFont('helvetica', 'normal'); }
    });
    y += bh + 4;

    /* ───── Pie de página en todas las hojas ───── */
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.line(M, H - 13, W - M, H - 13);
      doc.setFillColor(...ORANGE); doc.rect(M, H - 13.3, 22, 0.9, 'F');
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(...GREY);
      doc.text('Club Deportivo Calidosos Fútbol 11 · ' + (CFG.CLUB.ciudad || 'Bogotá D.C.') + ' · Generado el ' + new Date().toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }) + ' · Radicado ' + (s.radicado || '') + (s.codigoVerificacion ? ' · Verif. ' + s.codigoVerificacion : ''), M, H - 8.5);
      if (s.radicado === 'BORRADOR' || !window.C.HAS_FB) {
        try { doc.setGState(new doc.GState({ opacity: 0.12 })); } catch (e) { }
        doc.setTextColor(220, 38, 38); doc.setFont('helvetica', 'bold'); doc.setFontSize(80);
        doc.text(s.radicado === 'BORRADOR' ? 'BORRADOR' : 'PRUEBA', W / 2, H / 2 + 20, { align: 'center', angle: 35 });
        try { doc.setGState(new doc.GState({ opacity: 1 })); } catch (e) { }
        doc.setFontSize(7);
      }
      doc.setFont('helvetica', 'bold'); doc.setTextColor(...NAVY);
      doc.text('Página ' + i + ' de ' + n, W - M, H - 8.5, { align: 'right' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(6.3); doc.setTextColor(150, 160, 180);
      doc.text('Información confidencial · Tratada conforme a la Ley 1581 de 2012 (Habeas Data).', M, H - 5);
    }
    return doc;
  }

  function filename(s) {
    const n = U.fullName(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_');
    return 'Calidosos_F11_' + (s.radicado && s.radicado !== 'BORRADOR' ? s.radicado + '_' : '') + n + '.pdf';
  }
  async function blob(s) { return (await build(s)).output('blob'); }
  async function download(s) { (await build(s)).save(filename(s)); }
  async function open(s) { const b = await blob(s); window.open(URL.createObjectURL(b), '_blank'); }

  window.C.PDF = { build, blob, download, open, filename };
})();
