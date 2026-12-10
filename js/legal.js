/* ==========================================================================
   CALIDOSOS FÚTBOL 11 · Cláusulas legales del formulario de inscripción
   Marco normativo de referencia (Colombia):
   - Ley 181 de 1995 (Ley del Deporte) y Decreto 1228 de 1995 (clubes deportivos).
   - Ley 100 de 1993 (Sistema General de Seguridad Social en Salud).
   - Ley 1581 de 2012 y Decreto 1377 de 2013, compilado en el Decreto 1074 de 2015 (datos personales).
   - Ley 23 de 1982 y art. 15 de la Constitución (imagen personal).
   - Ley 527 de 1999 y Decreto 2364 de 2012 (firma electrónica).
   - Ley 1752 de 2015 (actos de discriminación) y Código Civil, art. 1522 (no se condona dolo futuro).
   IMPORTANTE: es una plantilla profesional; se recomienda su revisión por el
   abogado del club y armonizarla con los estatutos aprobados.
   ========================================================================== */
(function () {
  'use strict';
  const CLUB = 'el CLUB DEPORTIVO CALIDOSOS FÚTBOL 11 (en adelante "EL CLUB")';

  const CLAUSULAS = [
    {
      id: 'veracidad', req: true, titulo: 'Veracidad de la información y afiliación a salud',
      resumen: 'Declaro que mis datos son verdaderos y que estoy afiliado(a) a una EPS (Ley 100 de 1993).',
      texto: 'Declaro bajo la gravedad de juramento que toda la información suministrada en este formulario es veraz, completa y actualizada, y me obligo a informar a ' + CLUB + ' cualquier cambio. Declaro que me encuentro afiliado(a) al Sistema General de Seguridad Social en Salud (Ley 100 de 1993) y que es mi exclusiva responsabilidad mantener vigente dicha afiliación y, si lo deseo, una póliza de accidentes o medicina prepagada. Entiendo que EL CLUB no es una entidad aseguradora ni prestadora de servicios de salud.'
    },
    {
      id: 'aptitudFisica', req: true, titulo: 'Aptitud física y asunción voluntaria del riesgo deportivo',
      resumen: 'Estoy en condiciones de salud para jugar fútbol y conozco y asumo sus riesgos.',
      texto: 'Declaro que me encuentro en condiciones físicas y de salud aptas para la práctica del fútbol y que no padezco enfermedad o condición que me lo impida, o que, de tenerla, la he informado en este formulario. Conozco que el fútbol es un deporte de contacto que implica riesgos inherentes, tales como lesiones musculares, ligamentarias, articulares y óseas, golpes, caídas, deshidratación y eventos cardiovasculares, y participo de manera libre, voluntaria y bajo mi propia responsabilidad. EL CLUB me recomienda realizar una valoración médica deportiva periódica, en especial a los socios de la categoría Veteranos. Me comprometo a suspender la actividad e informar al cuerpo técnico ante cualquier síntoma o molestia.'
    },
    {
      id: 'exoneracion', req: true, titulo: 'Exoneración de responsabilidad por lesiones y situaciones extradeportivas',
      resumen: 'El club no se hace responsable por lesiones deportivas ni por situaciones extradeportivas.',
      texto: 'En consecuencia de lo anterior, libero y exonero a EL CLUB, a sus directivos, cuerpo técnico, asistentes, patrocinadores y demás socios de toda responsabilidad civil, contractual o extracontractual, por lesiones, accidentes, enfermedades, incapacidades o daños que pueda sufrir con ocasión de entrenamientos, partidos, torneos y demás actividades deportivas, cuya atención estará a cargo de mi EPS, ARL o póliza personal. Igualmente, EL CLUB no responde por situaciones extradeportivas, entendidas como hechos ajenos a la actividad deportiva oficial o que ocurran fuera de ella, tales como: desplazamientos y medios de transporte, celebraciones o reuniones sociales, consumo de bebidas alcohólicas o sustancias psicoactivas, riñas o altercados, pérdida, daño o hurto de objetos personales o vehículos, ni por negocios o compromisos personales entre socios o con terceros. Esta exoneración no se extiende a los eventos de dolo o culpa grave de EL CLUB, conforme al artículo 1522 del Código Civil.'
    },
    {
      id: 'primerosAuxilios', req: true, titulo: 'Autorización de primeros auxilios y traslado',
      resumen: 'En una emergencia autorizo primeros auxilios, llamar al 123 y avisar a mi contacto.',
      texto: 'Autorizo a EL CLUB y a su personal para que, en caso de emergencia, me presten primeros auxilios básicos, activen la línea de emergencias 123, gestionen mi traslado al centro de atención más cercano y se comuniquen con mi contacto de emergencia. Los costos de atención, traslado y tratamiento no cubiertos por mi EPS o póliza serán asumidos por mí.'
    },
    {
      id: 'aceptaReglamento', req: true, titulo: 'Estatutos, reglamento, conducta y obligaciones económicas',
      resumen: 'Cumpliré los estatutos, el reglamento, el juego limpio y pagaré mis cuotas a tiempo.',
      texto: 'Me obligo a cumplir los estatutos de EL CLUB, su reglamento interno y código de conducta, así como los reglamentos de los torneos en que participe, en el marco de la Ley 181 de 1995 y el Decreto 1228 de 1995. Me comprometo a actuar con juego limpio y respeto hacia árbitros, rivales, compañeros, directivos y público, y rechazo toda forma de violencia o discriminación (Ley 1752 de 2015). Acepto el régimen disciplinario del club y respondo personalmente por las multas o sanciones económicas que imponga un organizador por mi conducta. Me obligo a pagar oportunamente la cuota de inscripción y las cuotas mensuales fijadas por EL CLUB; las sumas pagadas no son reembolsables, salvo decisión de la junta directiva, y la mora podrá implicar la suspensión de convocatorias y beneficios. Podré retirarme voluntariamente informándolo por escrito, estando a paz y salvo.'
    },
    {
      id: 'habeasData', req: true, titulo: 'Autorización de tratamiento de datos personales (Habeas Data)',
      resumen: 'Autorizo al club a usar mis datos, incluidos los de salud, solo para fines del club (Ley 1581 de 2012).',
      texto: 'En los términos de la Ley 1581 de 2012 y el Decreto 1377 de 2013 (compilado en el Decreto 1074 de 2015), autorizo de manera previa, expresa e informada a EL CLUB, como responsable del tratamiento, para recolectar, almacenar, usar, actualizar y suprimir mis datos personales con las siguientes finalidades: gestión deportiva, administrativa, contable y financiera; inscripción ante ligas y torneos; atención de emergencias; comunicación de actividades, convocatorias y beneficios de patrocinadores; y cumplimiento de obligaciones legales. Fui informado(a) de que los datos de salud son sensibles, que no estoy obligado(a) a suministrarlos y que los entrego voluntariamente para mi seguridad. Conozco mis derechos a conocer, actualizar, rectificar y suprimir mis datos y a revocar esta autorización, los cuales puedo ejercer a través de los canales oficiales del club (correo electrónico o WhatsApp de la administración).'
    },
    {
      id: 'usoImagen', req: false, titulo: 'Autorización de uso de imagen (opcional)',
      resumen: 'Autorizo el uso de mi imagen en fotos y videos del club y sus patrocinadores.',
      texto: 'Autorizo a EL CLUB, de forma gratuita, para captar, publicar y reproducir mi imagen, voz y nombre en fotografías y videos de las actividades del club, en redes sociales, página web, piezas publicitarias y material de sus patrocinadores, sin fines de lucro personal, por el tiempo de mi vinculación y hasta dos (2) años después, en concordancia con el artículo 15 de la Constitución Política y la Ley 23 de 1982. Puedo revocar esta autorización en cualquier momento.'
    },
    {
      id: 'firmaElectronica', req: true, titulo: 'Aceptación de firma electrónica',
      resumen: 'Acepto firmar este formulario electrónicamente, con plena validez legal (Ley 527 de 1999).',
      texto: 'Acepto que este formulario sea suscrito mediante firma electrónica (trazo de firma registrado en la plataforma del club, junto con la fecha, hora, número de radicado y código de verificación), la cual tiene la misma validez y efectos jurídicos que la firma manuscrita, de conformidad con la Ley 527 de 1999 y el Decreto 2364 de 2012.'
    }
  ];

  window.C.LEGAL = { CLAUSULAS };
})();
