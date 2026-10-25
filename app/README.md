# Pasaporte de Oficio · prototipo

Prototipo del concurso, construido sobre la base técnica D-049 (Plan, sección 10): API en Node.js con Fastify, Postgres con pgvector y QVAC para la IA local. `spike-qvac/` sigue siendo desechable; el producto vive aquí.

```
app/
  api/                 API (Fastify) + scripts de datos
    sql/               esquema de la base de datos
    src/
      cobertura.js     fórmula fija de transiciones (sin IA)
      ia.js            capa de IA: QVAC o modo sin IA
      rutas/           ocupaciones, transiciones, perfiles, vacantes
    scripts/           aplicar esquema, cargar datos, precalcular transiciones
    test/              pruebas (npm test)
  web/                 web pensada para el celular (Vite + React)
  datos/               lo que edita el equipo (sin tocar código)
  docker-compose.yml   solo Postgres; QVAC corre fuera de Docker
```

## Cómo correrlo

Requisitos: Node.js ≥ 22.17 y Docker (para Postgres).

```bash
# 1. Base de datos
cd app && docker compose up -d

# 2. API: esquema, datos y transiciones precalculadas
cd api
cp .env.example .env          # IA_MODO=sin_ia para empezar sin descargar modelos
npm install
npm run preparar
npm run dev                   # http://127.0.0.1:3000/api/salud

# 3. Web (otra terminal)
cd ../web
npm install
npm run dev                   # http://localhost:5173 (redirige /api a la API)
```

### Demo para mostrar (opción 01 de Tether: web + servidor + ngrok)

Un solo proceso: la API construye y sirve la web, y QVAC corre dentro de la API sin exponerse.

```bash
cd app/web && npm install          # una vez
cd ../api
# en .env: ACCESO_CLAVE=<una clave para el equipo y el jurado>  (obligatoria con ngrok, la pidió Tether)
npm run demo                       # http://127.0.0.1:3000
ngrok http 3000                    # otra terminal: da un enlace https para abrir en cualquier celular
```

El navegador pide usuario y clave una sola vez; el usuario puede ser cualquiera. Sin `ACCESO_CLAVE`, la API avisa al arrancar y no pide nada: así solo debe usarse en la propia máquina.

**Recorrido que funciona hoy (modo sin IA):** Cajero de tienda → escribir "Atiendo a los clientes, cobro en caja con efectivo y tarjeta, y al cerrar cuadro la caja con mi supervisora" → la app reconoce 2 competencias con la frase de cada una → responder "Sí" a esas dos → mapa: **Cajero de banco o financiera, 2 de 3 competencias · 67 %** → detalle con lo que tiene, lo que falta y su pasaporte. Es el mismo ejemplo de la cajera que usó el MTPE.

### Con QVAC (IA local)

En `api/.env`, `IA_MODO=qvac`. La API carga `@qvac/sdk` en su propio proceso (dependencia opcional: se instala con `npm install`). Modelos por defecto, los de la prueba técnica: EmbeddingGemma 300M (768 dimensiones, D-054) y Qwen3 4B; se cambian con `QVAC_MODELO_*`. La primera vez se descargan a `~/.qvac`.

Luego `npm run datos:precalcular` vuelve a calcular las coincidencias con embeddings e imprime los pares más parecidos para calibrar `UMBRAL_EMBEDDINGS`.

**Por qué el SDK y no `qvac serve --openai`:** según la documentación del servidor HTTP, `/v1/chat/completions` acepta `response_format` pero lo ignora. Para proponer competencias necesitamos JSON garantizado, y el SDK sí lo da (`responseFormat`, AGENTS.md). Además, así no hay que exponer el servidor fuera de 127.0.0.1.

## Qué hace la IA y qué no

| Paso | Quién decide |
|---|---|
| Proponer qué competencias describe la persona, con la frase textual que lo respalda | IA (QVAC) o reglas; se descartan códigos fuera de la lista y citas que no están en el texto |
| Confirmar cada competencia (Sí / A veces / No / No estoy seguro, nada marcado de antemano) | La persona (D-004, D-012) |
| Si dos competencias son equivalentes | Equipo (`datos/equivalencias.csv`) y, si no hay revisión, similitud sobre un umbral |
| "Tienes 3 de 4 competencias · 75 %" | Fórmula fija, pesos iguales (D-052) |
| Explicar la transición en lenguaje simple | Plantilla; con QVAC, el LLM solo reformula los mismos datos |

## Lo que edita el equipo (`app/datos/`)

Después de editar, `npm run preparar` en `api/`.

| Archivo | Qué es | Quién |
|---|---|---|
| `ocupaciones.json` | Ocupaciones y los estándares (ECL) de la matriz que componen cada una | Producto y datos |
| `textos_simples.csv` | Cada estándar en palabras de todos los días (D-043) | Diseño de la experiencia |
| `equivalencias.csv` | Pares de estándares revisados a mano: "es la misma" o no (D-053). Mandan sobre el umbral | Investigación |
| `vacantes.csv` | 5 o 6 vacantes reales de Empleos Perú por ocupación de destino, con enlace y fecha (D-050) | Negocio |
| `cursos.csv` | Primer paso verificable: cursos CAPACITA-T o certificación (D-041) | Economía |

## Estado y pendientes

Funciona de punta a punta en modo sin IA: elegir ocupación, escribir, confirmar competencias, mapa de transiciones, detalle con sustento oficial, pasaporte compartible de solo lectura y acceso con clave para la demo.

- **Datos (lo más importante):** hoy cada competencia es un estándar (ECL) de la matriz, de 2 a 4 por ocupación. Con tan poco detalle, almacén y vendedor no muestran conexiones. Hay que estructurar las **unidades de competencia** del Catálogo Nacional de Perfiles Ocupacionales (Plan, R26) en un CSV: ocupación, código, texto.
- **Equivalencias:** `datos/equivalencias.csv` trae sugerencias comentadas para que el equipo las revise y active.
- **Textos simples:** `datos/textos_simples.csv` es un borrador de Claude; revisarlo con Diseño de la experiencia.
- **Umbral:** el modo sin IA usa 0,4 (con 0,3 salían conexiones dudosas, como supervisar almacén ↔ atender huéspedes). Con QVAC, calibrar `UMBRAL_EMBEDDINGS` con pares marcados a mano (Plan, sección 10.3).
- **Auxiliar administrativo:** sin perfil en la matriz; aparece deshabilitado hasta tener el mapa funcional.
- **Por probar con QVAC en la Mac:** `IA_MODO=qvac` (embeddings y propuestas).
- **Voz:** no incluida todavía (D-013). Parakeet ya funcionó en el spike; falta subir audio desde el navegador.
- **Vacantes y cursos:** los CSV están vacíos; los llena el equipo con enlaces reales.
- **Estilo gob.pe:** colores provisionales; ajustar a la guía oficial (Plan, sección 10.1).
