# PURICHAMBA en un contenedor para Google Cloud Run: la API sirve la web compilada y carga QVAC en su proceso (D-055).
# Modo rápido (D-084/D-086): Laya propone y compara, Parakeet transcribe, la explicación sale de la plantilla.
# La base de datos es Neon: DATABASE_URL se pasa como secreto al desplegar, nunca va en la imagen.
#
#   docker build -t purichamba .                     (desde app/)
#   docker run --rm -p 8080:8080 -e DATABASE_URL=... purichamba

# 1) La web (React + Vite)
FROM node:22-bookworm-slim AS web
WORKDIR /app/web
COPY web/package.json web/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY web/ ./
RUN npm run build

# 2) La API con QVAC
FROM node:22-bookworm-slim
ENV NODE_ENV=production \
    IA_MODO=qvac \
    PROPUESTAS=decision \
    EQUIVALENCIAS=decision \
    EXPLICACION=plantilla \
    NOTIFICADOR=demo \
    HOST=0.0.0.0 \
    PUERTO=8080
WORKDIR /app/api
COPY api/package.json api/package-lock.json ./
# Las dependencias opcionales (@qvac/sdk) sí se instalan; solo se omiten las de desarrollo.
# Después se quita la caché de npm (~1,5 GB). Los motores de QVAC que la app no usa (imágenes, texto a voz…) se
# quedan: el SDK v0.22 los importa todos al iniciar y sin ellos falla con MODULE_NOT_FOUND.
RUN npm ci --omit=dev --no-audit --no-fund \
 && npm cache clean --force
COPY api/ ./
COPY datos/ /app/datos/
COPY --from=web /app/web/dist /app/web/dist
# Los modelos (Laya ~330 MB y Parakeet ~715 MB) quedan en la imagen, en /root/.qvac/models.
# registry-corestore es la copia de la descarga (~700 MB): los modelos ya quedaron en /root/.qvac/models.
RUN node scripts/descargar_modelos.js && rm -rf /root/.qvac/registry-corestore
EXPOSE 8080
CMD ["node", "src/server.js"]
