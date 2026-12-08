# Pastify para iOS

App de cuidado pastoral (asistencia, personas y amigos, reuniones, informes, respaldo local, tema día/noche).
Hecha con [Capacitor](https://capacitorjs.com): las pantallas son HTML locales dentro de una app nativa de iOS. Funciona sin internet.

- **Bundle ID:** `com.digitalcreative92.pastify` (no lo cambies: es lo que permite actualizar sin perder datos)
- **iOS mínimo:** 14

## Versión web (PWA)

La misma app se publica como página web instalable en GitHub Pages: `https://digitalcreative92.github.io/pastify-ios-/`

Activarlo una sola vez: repositorio **Settings > Pages > Source: GitHub Actions**. Después cada push a `main` la actualiza.

Instalar en el teléfono: ábrela en **Safari** (iPhone) o **Chrome** (Android) > Compartir > **Agregar a pantalla de inicio**. Funciona sin internet. En iPhone, la app de la pantalla de inicio guarda sus datos aparte de Safari: configura ahí tu nombre y respaldos.

## Compilar en un Mac

```bash
npm install
npm run sync      # genera www/ y sincroniza con ios/
npm run open      # abre Xcode
```

En Xcode: **App > Signing & Capabilities**, elige tu *Team* y ejecuta en tu iPhone o simulador.

## Compilar sin Mac (GitHub Actions)

Cada push a `main` ejecuta `.github/workflows/ios.yml` y genera `Pastify-sin-firmar.ipa` (pestaña Actions > Artifacts).
Ese `.ipa` **no está firmado**: para instalarlo hay que firmarlo con tu Apple ID (AltStore, Sideloadly) o subir una versión firmada a TestFlight desde Xcode.

## Actualizar sin perder datos

Los datos viven en el almacenamiento local de la app. Al instalar una versión nueva **con el mismo Bundle ID y el mismo certificado/equipo**, iOS conserva los datos. Además, al abrir una versión nueva Pastify guarda una copia automática ("Actualización") en Respaldo. Sube `CURRENT_PROJECT_VERSION` en Xcode en cada versión.

## Estructura

- `web-src/screens/` pantallas (`*.dc.html`), `web-src/dc-lite.js` motor mínimo que las ejecuta
- `scripts/build-www.mjs` genera `www/` (pantallas + motor + fuentes + logo)
- `ios/` proyecto de Xcode generado por Capacitor
- Respaldo y descargas usan los plugins `@capacitor/filesystem` y `@capacitor/share` (se guarda con "Guardar en Archivos")

## Datos y avisos

- Personas, reuniones, listas de asistencia y cumpleaños se guardan en el dispositivo (claves `mr_*` en el almacenamiento local; no las renombres: así se conservan al actualizar).
- Ajustes > *Cargar ejemplo* llena la app con datos de prueba; *Borrar todo* la vacía (guarda antes una copia en Respaldo).
- **Avisos reales** (app iOS): cumpleaños un día antes a la hora elegida y recordatorio de cada reunión, con `@capacitor/local-notifications`. iOS pide permiso la primera vez que guardas una persona con cumpleaños o agendas una reunión. iOS permite hasta 64 avisos pendientes; se programan los 60 más cercanos.
- **Versión web (PWA):** no hay avisos con la app cerrada; los cumpleaños se ven al abrirla (Inicio y Mi día).
- *Equipo* lista a quien tenga un servicio escrito en su ficha ("Cómo sirve en la iglesia") y marca "Por animar" a quien faltó a la última Celebración.
