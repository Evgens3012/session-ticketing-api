# Session Ticketing API (NestJS + Prisma + PostgreSQL)

Мини-API для управления сеансами и билетами.  
Подходит для тестового задания: бронирование мест на мероприятия, без дублей и без овербукинга.

---

## Возможности
- создание и просмотр сеансов (`/api/sessions`);
- бронирование билета пользователем (`/api/tickets/book`);
- невозможность двойного бронирования на один сеанс;
- защита от овербукинга с помощью транзакций (`SELECT ... FOR UPDATE`);
- обновление и отмена билетов;
- интерактивная документация Swagger (`/docs`).

---

## Технологический стек
- NestJS + TypeScript  
- Prisma ORM  
- PostgreSQL  
- Docker Compose  
- Swagger (OpenAPI)

---

## Установка и запуск

1. Поднять базу данных (Docker)
```bash
docker compose up -d db
# БД доступна на localhost:5433 (user/pass: postgres/postgres, DB: booking)

2. Создать файл окружения .env в корне проекта

Создайте файл .env рядом с package.json и вставьте:
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5433/booking?schema=public&sslmode=disable
PORT=3000

3. Применить миграции Prisma
npx prisma migrate dev --name init
npx prisma generate

4. Установить зависимости и запустить сервер
npm install
npm run start:dev

После запуска:
API: http://localhost:3000
Swagger: http://localhost:3000/docs

Основные маршруты:

Сеансы (/api/sessions)
Метод	Путь	Описание
GET	/api/sessions	Список всех сеансов
POST	/api/sessions	Создать новый сеанс
GET	/api/sessions/{id}/availability	Проверить доступные места

Пример тела запроса для создания сеанса: { "title": "Movie Night", "capacity": 30 }

Билеты (/api/tickets)
Метод	Путь	Описание
POST	/api/tickets/book	Забронировать билет
PATCH	/api/tickets/{id}	Обновить билет
DELETE	/api/tickets/{id}	Отменить билет

Пример тела запроса для бронирования: { "session_id": 1, "user_code": "user123" }


Быстрый запуск (кратко)

docker compose up -d db

создать .env (см. пример выше)

npx prisma migrate dev --name init && npx prisma generate

npm install && npm run start:dev

открыть http://localhost:3000/docs


