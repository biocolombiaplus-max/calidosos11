/* ==========================================================================
   CALIDOSOS FÚTBOL 11 · Compartir por WhatsApp (invitación y PDF)
   ========================================================================== */
(function () {
  'use strict';
  const { CFG, U, UI } = window.C;

  function baseUrl() {
    // Usa la URL real donde está abierta la app; si es local, la configurada.
    const here = location.href.replace(/[^/]*([?#].*)?$/, '');
    return /^https?:/.test(here) && !/localhost|127\.0\.0\.1/.test(here) ? here : CFG.CLUB.urlPublica;
  }
  const registroUrl = () => baseUrl() + 'registro.html';

  function inviteMessage(url) {
    url = url || registroUrl();
    return '⚽🔥 *CLUB DEPORTIVO CALIDOSOS FÚTBOL 11* 🔥⚽\n\n' +
      'Hola, socio 👋\n' +
      'El club está implementando su *nueva aplicación web oficial* 📲 para organizarnos como un club profesional: ' +
      'categorías *Veteranos* (40+) y *Única* (18 a 39 años), sedes y horarios, partidos, entrenamientos, uniformes, cuotas, estadísticas y beneficios de nuestros patrocinadores.\n\n' +
      '📝 Como primer paso necesitamos que diligencies tu *Formulario Oficial de Registro de Socio*. Es fácil y toma unos 5 minutos:\n' +
      '👉 ' + url + '\n\n' +
      '✅ Al finalizar se genera tu ficha de inscripción en PDF.\n' +
      '🔒 Tus datos se tratan conforme a la Ley 1581 de 2012 (Habeas Data).\n\n' +
      '¡Gracias por hacer parte de esta familia! 🧡💙\n' +
      '*#SomosCalidosos* · Bogotá D.C.';
  }

  let _escudoFile = null;
  async function escudoFile() {
    if (_escudoFile) return _escudoFile;
    const r = await fetch('assets/escudo.png'); const b = await r.blob();
    _escudoFile = new File([b], 'Escudo-Calidosos-F11.png', { type: 'image/png' });
    return _escudoFile;
  }

  /* Comparte la invitación: en celular abre el menú nativo (WhatsApp) con el
     escudo + mensaje; en computador abre WhatsApp Web con el mensaje y el link
     (la vista previa del link muestra el escudo). */
  async function shareInvite(phone) {
    const text = inviteMessage();
    if (!phone && navigator.canShare) {
      try {
        const f = await escudoFile();
        if (navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], text, title: 'Registro de socios · Calidosos F11' });
          return true;
        }
      } catch (e) { if (e && e.name === 'AbortError') return false; }
    }
    window.open(U.waLink(phone || '', text), '_blank');
    return true;
  }

  async function copyInvite() {
    const text = inviteMessage();
    try { await navigator.clipboard.writeText(text); UI.toast('Mensaje copiado. Péguelo en WhatsApp ✅'); }
    catch (e) { UI.toast('No se pudo copiar', 'err'); }
  }

  /* Comparte la ficha PDF del socio por WhatsApp */
  async function sharePdf(blob, filename, socio, customText, phone) {
    const nombre = U.fullName(socio);
    const text = customText || '📄 *Formulario de Registro de Socio*\n*Club Deportivo Calidosos Fútbol 11*\n\n' +
      'Socio: *' + nombre + '*\nDocumento: ' + (socio.tipoDoc || 'CC') + ' ' + socio.documento + '\n' +
      'Categoría: ' + U.title(socio.categoria || '') + '\nRadicado: ' + (socio.radicado || '') + '\n\n' +
      'Registro realizado en la nueva aplicación web oficial del club ⚽🧡💙';
    const file = new File([blob], filename, { type: 'application/pdf' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text, title: filename }); return true; }
      catch (e) {
        if (e && e.name === 'AbortError') return false;
        // Algunos celulares no aceptan texto + archivo juntos: se reintenta solo con el archivo
        try { await navigator.share({ files: [file], title: filename }); return true; } catch (e2) { if (e2 && e2.name === 'AbortError') return false; }
      }
    }
    // Computador: descarga el PDF y abre WhatsApp con el mensaje para adjuntarlo
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
    setTimeout(() => window.open(U.waLink(phone || CFG.CLUB.whatsappAdmin || '', text), '_blank'), 400);
    UI.toast('PDF descargado. Adjúntelo en el chat de WhatsApp', 'ok', 5000);
    return true;
  }

  window.C.Share = { baseUrl, registroUrl, inviteMessage, shareInvite, copyInvite, sharePdf, escudoFile };
})();
