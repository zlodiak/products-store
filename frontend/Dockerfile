# --- Этап 1: сборка Angular ---
FROM node:22-alpine AS build

WORKDIR /app

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# --- Этап 2: раздача статики через nginx ---
FROM nginx:alpine

# Конфиг nginx (раздача SPA + проксирование /api на backend)
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

# Собранные файлы Angular (application builder кладёт их в dist/<project>/browser)
COPY --from=build /app/dist/products/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
