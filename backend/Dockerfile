# Образ backend (Express + pg)
FROM node:22-alpine

WORKDIR /app

# Сначала копируем манифесты — слой с зависимостями кэшируется
COPY package*.json ./
RUN npm ci --omit=dev

# Затем исходный код
COPY . .

EXPOSE 3000

CMD ["node", "app.js"]
