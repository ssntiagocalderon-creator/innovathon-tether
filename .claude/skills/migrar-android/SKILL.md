---
name: migrar-android
description: Pasos y verificaciones para llevar la web de PURICHAMBA (app/web) a una app Android con Capacitor, y criterios para pasar después a React Native + Expo con QVAC en el dispositivo. Úsala cuando se pida "pasar a Android", "app móvil", "APK", "Google Play" o "Capacitor".
---

# Migrar PURICHAMBA a Android

Fuente de verdad: `docs/gobierno/08_MIGRACION_ANDROID.md`.

## Etapa A · Capacitor

1. Requisitos: Node ≥ 22.17, JDK 17, Android Studio con SDK 34+, un celular Android físico con depuración USB.
2. En `app/web`:
   ```bash
   npm i --save-exact @capacitor/core @capacitor/cli @capacitor/android @capacitor/share @capacitor/app
   npx cap init PURICHAMBA pe.gob.trabajo.purichamba --web-dir dist
   npm run build && npx cap add android && npx cap sync android
   ```
3. URL de la API: si la app se sirve desde el dominio gob.pe (`server.url` en `capacitor.config`), las cookies funcionan sin cambios. Si se empaqueta offline, la web debe llamar a `${import.meta.env.VITE_API_BASE}/api/...` y la API necesita un modo de token por cabecera (proponerlo antes de implementarlo).
4. Permisos en `android/app/src/main/AndroidManifest.xml`: `RECORD_AUDIO` (voz) y `ACCESS_COARSE_LOCATION` (región). Pedirlos solo al tocar el botón.
5. Botón atrás de Android: con `@capacitor/app`, mapearlo a `volver()` de `App.jsx`.
6. Compartir el pasaporte: `@capacitor/share` en lugar de copiar el enlace.
7. Probar en el celular: `npx cap run android`.

## Verificación (no cerrar sin esto)

- [ ] Recorrido completo: ocupación → confirmar → mapa → detalle → crear cuenta → mi cuenta → QR.
- [ ] Recuperación de cuenta con `NOTIFICADOR=demo` contra la API de pruebas.
- [ ] Voz con el micrófono del celular (`IA_MODO=qvac` en el servidor).
- [ ] TalkBack lee todas las pantallas; letra del sistema al 200 % sin cortes.
- [ ] 3G lento: la primera pantalla carga en < 5 s.
- [ ] `npm test` en `app/api` y `app/web` siguen pasando.

## Etapa B · React Native + Expo con QVAC local

Solo con datos del piloto que lo justifiquen (memoria de los celulares, conectividad). QVAC corre en Android vía Expo **solo en dispositivo físico**. Mantener la API para cuentas, empresas y panel MTPE; mover al celular la voz y las propuestas. Antes de empezar, instalar desde Plugins de Claude: `react-native-best-practices` y el plugin de QA de emulador Android.
