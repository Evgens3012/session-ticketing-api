# -------- build stage --------
FROM node:20-alpine AS build
WORKDIR /app

# Устанавливаем зависимости
COPY package*.json ./
RUN npm ci

# Копируем исходники и схему Prisma
COPY . .
# Генерим Prisma Client и собираем Nest
RUN npx prisma generate
RUN npm run build
# Проверим, что dist реально есть (оставь строку — будет видно в логах сборки)
RUN ls -la dist

# -------- runtime stage --------
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Копируем то, что нужно в рантайме
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma

# Запуск: применяем миграции и стартуем сервер
CMD ["sh","-c","npx prisma migrate deploy && (node dist/main.js || node dist/src/main.js)"]

