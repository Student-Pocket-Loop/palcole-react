# syntax=docker/dockerfile:1

# ---------- Etapa 1: compilación con Vite ----------
FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite inyecta las variables VITE_* en tiempo de compilación.
ARG VITE_PALCOLE_BACKEND

RUN test -n "$VITE_PALCOLE_BACKEND" \
    && printf 'VITE_PALCOLE_BACKEND=%s\nVITE_PALCOLE_MOCK_MODE=false\n' "$VITE_PALCOLE_BACKEND" > .env \
    && npm run build

# ---------- Etapa 2: servidor web ----------
FROM nginx:1.29-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
