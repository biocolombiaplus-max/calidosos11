# ⚽ Club Deportivo Calidosos Fútbol 11 · Plataforma oficial

Aplicación web profesional (PWA) para la gestión integral del **Club Deportivo Calidosos Fútbol 11** (Bogotá D.C.), con categorías **Veteranos** (mayores de 40 años) y **Única** (18 a 39 años).

## Sedes y horarios

| Categoría | Sede | Horario |
|---|---|---|
| Veteranos | Sur · Clarelandia - Bosa | Sáb y dom 6:00–8:00 a.m. |
| Veteranos | Calle 80 · Portal de Cota | Sáb y dom 6:00–8:00 a.m. |
| Veteranos | Norte · Canchas San Rafael | Sáb y dom 6:00–8:00 a.m. |
| Veteranos | Marcella | Sáb y dom 6:00–8:00 a.m. |
| Única | Sur · Clarelandia - Bosa | Sáb y dom 8:00–10:00 a.m. |
| Única | Norte · Canchas San Rafael | Sáb y dom 8:00–10:00 a.m. |

Se editan en `js/config.js` (`CATEGORIAS[].sedes`).

| Página | Para quién | Qué hace |
|---|---|---|
| `registro.html` | Socios | Formulario oficial de registro en 6 pasos, con cláusulas legales, **firma digital**, **PDF firmado** y envío del soporte al **WhatsApp del club** (radicado, fecha y código de verificación). |
| `app.html` | Administración y socios | Plataforma con módulos y permisos por rol. Se puede instalar en el celular como app. |
| `index.html` | Público | Portal del club: categorías, calendario, resultados y patrocinadores. |

---

## 1. Módulos de la plataforma

- **Inicio**: indicadores (socios por categoría, registros por aprobar, recaudo, saldo en caja), próximo partido, agenda, resultados, acciones rápidas y cumpleaños del mes con felicitación por WhatsApp.
- **Socios**: base de datos completa con buscador y filtros (categoría, vinculación, línea). Vista de tabla o tarjetas. Ficha del socio (resumen, deportivo, salud, administrativo, cuotas y estadísticas), aprobación con número de socio y dorsal (avisa si el dorsal está ocupado), mensaje de bienvenida por WhatsApp, PDF y exportación a Excel con todos los campos.
- **Partidos**: calendario por categoría, convocatorias (se envían por WhatsApp), resultados para compartir.
- **Planilla en vivo**: los asistentes registran desde el celular goles (con asistencia), goles del rival, tarjetas, cambios y autogoles. El marcador se calcula solo. Al final se registran la figura del partido y el informe.
- **Entrenamientos**: sesiones con plan de trabajo y control de asistencia.
- **Estadísticas**: rendimiento (PJ, G, E, P, puntos, goles), goleadores, asistencias, disciplina y asistencia a entrenamientos.
- **Finanzas**: ingresos y egresos por concepto, matriz de cuotas mensuales, cartera por cobrar, recordatorios de pago y comprobantes por WhatsApp, y exportación a Excel.
- **Patrocinadores**: vitrina premium por niveles (Titular, Oro, Plata y Aliado), beneficios para socios, vigencias y aportes, portafolio comercial para enviar por WhatsApp y **prospectos** detectados entre los socios con negocio propio.
- **Usuarios y permisos**: el administrador crea perfiles y comparte el acceso por WhatsApp.
- **Configuración**: cuotas, WhatsApp del club, datos de pago, precios del portafolio, link de registro con **código QR** y copias de seguridad.

### Roles

| Rol | Acceso |
|---|---|
| **Administrador** | Todo: usuarios, permisos, configuración y todos los módulos. |
| **Director deportivo** | Socios (aprobar y editar), partidos, planilla en vivo, entrenamientos y estadísticas. |
| **Contador / Financiero** | Finanzas, cuotas, cartera y patrocinadores. Consulta socios. |
| **Asistente de partido** | Planilla en vivo (marcador, goles y tarjetas) y asistencia a entrenamientos. |
| **Entrenador** | Entrenamientos, convocatorias, planilla en vivo y consulta de la plantilla. |
| **Socio / Deportista** | Carné digital, estado de cuenta, agenda, estadísticas propias y beneficios de los patrocinadores. |

---

## 2. Probar ya (modo demostración)

Mientras `js/config.js` no tenga los datos de Firebase, la app funciona en **modo demostración**: guarda los datos solo en el navegador y trae datos de ejemplo. En la pantalla de ingreso hay accesos directos para cada rol (contraseña: `calidosos11`).

> ⚠️ **No envíe el link a los socios en modo demostración**: los registros no llegarían a la base de datos del club.

---

## 3. Puesta en producción (unos 20 minutos)

### 3.1 Crear la base de datos en Firebase (gratis)
1. Entre a <https://console.firebase.google.com> y cree un proyecto (por ejemplo, `calidosos11`).
2. **Compilación → Realtime Database → Crear base de datos** (ubicación `us-central1`, modo bloqueado).
3. **Compilación → Authentication → Comenzar → Correo electrónico/contraseña → Habilitar**.
4. **Configuración del proyecto (⚙️) → Tus apps → Web (`</>`)**: registre la app y copie el objeto `firebaseConfig`.
5. Pegue esos valores en `js/config.js`, dentro de `FIREBASE: { ... }`.
6. **Realtime Database → Reglas**: pegue el contenido de `database.rules.json` y pulse **Publicar**.
7. **Authentication → Configuración → Dominios autorizados**: agregue `biocolombiaplus-max.github.io` (o su dominio propio).

### 3.2 Publicar la app (GitHub Pages)
1. En GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**, elija la rama y la carpeta `/ (root)`.
2. La app quedará en `https://biocolombiaplus-max.github.io/calidosos11/`.
   - Si usa otro dominio, actualice `urlPublica` en `js/config.js` y las etiquetas `og:` de `index.html`, `registro.html` y `app.html` (son las que muestran el escudo al compartir el link por WhatsApp).

### 3.3 Primer ingreso
1. Abra `app.html` y pulse **“Crear administrador principal”** (solo aparece la primera vez).
2. En **Configuración**, escriba el **WhatsApp del club** (formato `573001234567`), la cuota mensual, la cuota de inscripción y los datos de pago.
3. En **Usuarios y permisos**, cree los perfiles: director deportivo, contador, asistentes y entrenadores.
4. En **Configuración** o **Socios**, pulse **“Compartir invitación”**. Se envía el escudo con el mensaje oficial y el link del formulario.

---

## 4. Flujo del registro de socios

1. El socio abre el link, que tiene letra grande y diseño claro, fácil de leer para todas las edades.
2. Diligencia 6 pasos: datos personales, contacto, perfil deportivo y dotación, salud y emergencia, información administrativa y financiera, y **revisión y firma**.
3. Puede **ver su formulario en PDF** (marcado como *borrador*) antes de firmar.
4. Acepta las cláusulas legales y **firma con el dedo**.
5. Al firmar:
   - el registro queda en la base de datos como **Por aprobar**;
   - se genera el **radicado**, la **fecha y hora de firma** y un **código de verificación**;
   - se abre WhatsApp con el **soporte dirigido al número del club**;
   - el socio puede **enviar el PDF firmado** por WhatsApp o descargarlo.
6. El administrador o el director deportivo aprueba el registro, asigna el número de socio y el dorsal, y envía la bienvenida.

### Marco legal incluido en el formulario (`js/legal.js`)
- Veracidad de la información y afiliación a salud (Ley 100 de 1993).
- Aptitud física y asunción voluntaria del riesgo deportivo.
- **Exoneración de responsabilidad por lesiones y por situaciones extradeportivas** (transporte, celebraciones, alcohol, riñas, objetos personales, negocios entre socios). Se exceptúan el dolo y la culpa grave, según el art. 1522 del Código Civil.
- Autorización de primeros auxilios y traslado (línea 123).
- Estatutos, reglamento, juego limpio, régimen disciplinario y cuotas (Ley 181 de 1995, Decreto 1228 de 1995 y Ley 1752 de 2015).
- Tratamiento de datos personales y datos sensibles de salud (Ley 1581 de 2012 y Decreto 1377 de 2013, compilado en el Decreto 1074 de 2015).
- Uso de imagen, que es opcional (art. 15 de la Constitución y Ley 23 de 1982).
- Firma electrónica (Ley 527 de 1999 y Decreto 2364 de 2012).

> 📌 Es una plantilla profesional. Se recomienda que el abogado del club la revise y la armonice con los **estatutos aprobados** y con el reconocimiento deportivo ante el **IDRD**. El club también debe publicar su **política de tratamiento de datos personales**.

---

## 5. Estructura del proyecto

```
index.html          Portal público
registro.html       Formulario de registro de socios (tema claro)
app.html            Plataforma (requiere ingreso)
css/theme.css       Sistema visual (colores del escudo, tema claro y oscuro)
css/app.css         Estilos de la plataforma
js/config.js        ← Configuración de Firebase y datos del club
js/core.js          Datos (Firebase o demo), autenticación, roles, permisos y utilidades
js/legal.js         Cláusulas legales del formulario
js/pdf.js           Ficha PDF oficial del socio
js/share.js         Mensajes y envíos por WhatsApp
js/registro.js      Lógica del formulario
js/app*.js          Módulos de la plataforma
database.rules.json Reglas de seguridad de Firebase (permisos por rol)
vendor/             jsPDF y qrcode-generator (licencia MIT)
assets/             Escudo, íconos y la imagen que se ve al compartir
```

Seguridad: la clave `apiKey` de Firebase es pública por diseño. Lo que protege la información son las **reglas** de `database.rules.json`: el público solo puede *crear* su propio registro; la lectura de datos personales y financieros queda restringida según el rol.
