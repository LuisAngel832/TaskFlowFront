# syntax=docker/dockerfile:1

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY index.html vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json ./
COPY public ./public
COPY src ./src
# Misma dirección que la web: nginx reenvía /api a la API y no hace falta CORS.
ENV VITE_API_URL=/api/v1
RUN npm run build

# nginx sin privilegios: escucha en el 8080 y no se ejecuta como root.
FROM nginxinc/nginx-unprivileged:stable-alpine
ENV API_URL=http://host.docker.internal:8080
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
