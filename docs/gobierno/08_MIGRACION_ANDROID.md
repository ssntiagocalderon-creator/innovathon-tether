# 08 · Plan de migración a Android

> Versión 1.0 · 23-11-2026 · D-083. Lo ejecuta el agente `.claude/agents/migracion-android.md` con la habilidad `.claude/skills/migrar-android/`.

## 1. Decisión: dos etapas

| Etapa | Cómo | Por qué |
|---|---|---|
| **A. Capacitor** (recomendada primero) | Se empaqueta la misma web (`app/web`) como app Android con [Capacitor](https://capacitorjs.com). La IA sigue en el servidor del MTPE. | Reutiliza el 100 % de la interfaz y la API; una sola base de código; publicable en Google Play en semanas |
| **B. React Native + Expo con QVAC en el celular** (después del piloto) | Reescribir las pantallas en React Native; correr QVAC en el dispositivo (el SDK soporta Android vía Expo, solo en dispositivo físico) | La IA y la voz funcionan sin internet y el relato nunca sale del celular. Requiere celulares con memoria suficiente para los modelos: se decide con datos del piloto |

## 2. Etapa A paso a paso

1. `cd app/web && npm i @capacitor/core @capacitor/cli @capacitor/android` (versiones fijadas).
2. `npx cap init PURICHAMBA pe.gob.trabajo.purichamba --web-dir dist` (el identificador final lo define el MTPE).
3. La web llama a `/api/...` relativo: en la app se configura la URL base de producción (`VITE_API_BASE`) y CORS en la API solo para ese origen.
4. **Sesión:** la cookie `SameSite=Strict` no viaja desde `capacitor://localhost`. Opción elegida: servir la app con `server.url` apuntando al dominio gob.pe (misma origen) o, si se empaqueta offline, agregar a la API un modo de token por cabecera `Authorization: Bearer` solo para el cliente Android.
5. Permisos: micrófono (voz) y ubicación aproximada (región). Declarar en `AndroidManifest.xml` y pedirlos solo al usarlos.
6. Plugins: `@capacitor/share` (compartir el pasaporte), `@capacitor/app` (botón atrás), `@capacitor/splash-screen`.
7. Accesibilidad: probar con TalkBack y con letra grande del sistema.
8. Firma con la clave del MTPE (custodiada por OGETIC) y publicación en Google Play con la cuenta institucional.
9. QR: el de `#/qr` puede apuntar a la ficha de Google Play o a un enlace que elija web o app.

## 3. Criterios de aceptación

- Mismo recorrido que la web en Android 10+ con 2 GB de RAM.
- Funciona con datos móviles lentos (3G): pantallas < 300 KB.
- TalkBack lee todas las pantallas; letra a 200 % sin cortes.
- Pruebas en dispositivo físico (no solo emulador).

## 4. Agentes y herramientas instaladas para la migración

| Recurso | Dónde | Para qué |
|---|---|---|
| Agente `migracion-android` | `.claude/agents/migracion-android.md` | Ejecuta las etapas A y B con estas reglas |
| Habilidad `migrar-android` | `.claude/skills/migrar-android/SKILL.md` | Lista de pasos y verificaciones |
| Agente `qa-accesibilidad` | `.claude/agents/qa-accesibilidad.md` | Prueba con TalkBack y WCAG 2.2 |
| Plugins sugeridos del directorio de Claude | `react-native-best-practices`, «Android Emulator QA Plugin» | Se instalan desde la app de Claude (Plugins) cuando empiece la etapa B |
