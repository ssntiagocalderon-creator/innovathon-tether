# Instrucciones para agentes (Codex, Claude y otros)

Proyecto de concurso universitario (Innovathon Ulima x Tether, octubre 2026). Lee `README.md` primero: ahí están el reto, las fechas y la rúbrica.

## Reglas del equipo

1. **Ninguna cifra sin fuente que se pueda abrir.** Todo número que vaya al pitch, al prototipo o a un documento lleva enlace a la fuente oficial (INEI, MTPE, bases del concurso). Si es un cálculo propio, se muestran los insumos y la fórmula. Si algo no se puede verificar, se dice; nunca se rellena con un valor plausible.
2. **`datos/fuentes/` no se edita.** Son los documentos oficiales tal como se descargaron. Los datos limpios salen de `datos/scripts/` hacia `datos/procesados/`.
3. **`spike-qvac/` es desechable.** Sirve para aprender cómo se comporta QVAC; no se le agregan funciones de producto. El prototipo del concurso va en una carpeta nueva.
4. **Privacidad por diseño.** La IA corre local con QVAC (`@qvac/sdk`); no se envían relatos ni datos de trabajadores a APIs externas.
5. **Personas de ejemplo siempre ficticias** y marcadas como tales.
6. Idioma del proyecto: español (código, comentarios y textos de interfaz).

## QVAC: lo que ya sabemos (SDK v0.22)

- Corre en Node.js/Bare (Mac, Linux, Windows) y en Android/iOS vía Expo (solo dispositivo físico, no emulador). No corre en el navegador: el front web habla con un backend Node.
- Voz a texto en español: `PARAKEET_TDT_0_6B_V3_Q8_0` (`modelType: 'parakeet-transcription'`) transcribió mejor y más rápido que `WHISPER_SMALL_Q8_0` en las pruebas (ver `spike-qvac/resultados/voz.json`).
- Búsqueda por significado: `EMBEDDINGGEMMA_300M_Q8_0` + `ragIngest`/`ragSearch` (base vectorial local incluida). Prefijos de EmbeddingGemma: documentos `title: ... | text: ...`, consultas `task: search result | query: ...`.
- Salida estructurada: `completion({ responseFormat: { type: 'json_schema', json_schema: { name, schema } } })`. Con Qwen3 agregar `/no_think` al mensaje de sistema.
- Docs: https://docs.qvac.tether.io (agregar `.md` a cualquier ruta para leerla en Markdown; índice en `/llms.txt`).
