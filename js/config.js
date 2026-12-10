/* ==========================================================================
   CALIDOSOS FÚTBOL 11 · Configuración general
   --------------------------------------------------------------------------
   1) Pegue aquí la configuración de su proyecto Firebase (ver README.md).
      Mientras FIREBASE esté vacío, la app funciona en MODO DEMO: los datos
      se guardan solo en el navegador de quien la usa (sirve para probar).
   2) Ajuste los datos del club (WhatsApp, cuotas, URL pública, etc.).
   ========================================================================== */

window.CALIDOSOS_CONFIG = {
  // ── Firebase (Realtime Database + Authentication email/contraseña) ──
  FIREBASE: {
    // apiKey: "AIza...",
    // authDomain: "calidosos11.firebaseapp.com",
    // databaseURL: "https://calidosos11-default-rtdb.firebaseio.com",
    // projectId: "calidosos11",
    // storageBucket: "calidosos11.appspot.com",
    // messagingSenderId: "...",
    // appId: "..."
  },

  // ── Datos del club ──
  CLUB: {
    nombre: "Club Deportivo Calidosos Fútbol 11",
    nombreCorto: "Calidosos F11",
    sigla: "CDC",
    ciudad: "Bogotá D.C.",
    pais: "Colombia",
    fundacion: "",                     // ej. "2015"
    nit: "",                           // ej. "901.234.567-8"
    email: "",                         // correo oficial del club
    whatsappAdmin: "573019072327",     // WhatsApp oficial del club (con indicativo 57, sin +)
    instagram: "",                     // ej. "calidososf11"
    sede: "Bogotá D.C.",
    // URL pública donde quedará publicada la app (GitHub Pages o dominio propio)
    urlPublica: "https://biocolombiaplus-max.github.io/calidosos11/"
  },

  // ── Categorías ──
  CATEGORIAS: [
    {
      id: "veteranos", nombre: "Veteranos", desc: "Mayores de 40 años", edad: "40+", color: "#f5a524",
      sedes: [
        { id: "vet-sur",    zona: "Sur",      nombre: "Clarelandia - Bosa",    horario: "Sábados y domingos · 6:00 a 8:00 a.m." },
        { id: "vet-80",     zona: "Calle 80", nombre: "Portal de Cota",        horario: "Sábados y domingos · 6:00 a 8:00 a.m." },
        { id: "vet-norte",  zona: "Norte",    nombre: "Canchas San Rafael",    horario: "Sábados y domingos · 6:00 a 8:00 a.m." },
        { id: "vet-marcella", zona: "Marcella", nombre: "Marcella",            horario: "Sábados y domingos · 6:00 a 8:00 a.m." }
      ]
    },
    {
      id: "unica", nombre: "Única", desc: "Entre 18 y 39 años", edad: "18–39", color: "#29b6e8",
      sedes: [
        { id: "uni-sur",   zona: "Sur",   nombre: "Clarelandia - Bosa", horario: "Sábados y domingos · 8:00 a 10:00 a.m." },
        { id: "uni-norte", zona: "Norte", nombre: "Canchas San Rafael", horario: "Sábados y domingos · 8:00 a 10:00 a.m." }
      ]
    }
  ],
  EDAD_VETERANOS: 40,   // desde esta edad: Veteranos
  EDAD_MINIMA: 18,      // edad mínima para inscribirse (categoría Única 18–39)

  // ── Finanzas (valores por defecto, editables desde Configuración) ──
  FINANZAS: {
    moneda: "COP",
    cuotaInscripcion: 0,
    cuotaMensual: 0
  }
};
