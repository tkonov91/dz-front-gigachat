# GigaChat Chat Clone

Интерфейс в стиле ChatGPT с интеграцией GigaChat API (streaming, мультимодальность, управление чатами).

## Запуск для Linux

1. Клонируйте репозиторий, установите зависимости:
git clone <url-репозитория>
cd server && npm install
cd ../client && npm install

2. Создайте `server/.env` с `CLIENT_ID` и `CLIENT_SECRET` от GigaChat API, получите `AUTHORIZATION_KEY`.

3. Запустите сервер: `cd server && npm start` (порт 3001).

4. Запустите клиент: `cd client && npm run dev` (порт 5173).

5. Откройте http://localhost:5173

## Запуск для Windows

1. Установите Node.js (если ещё нет)

2. Клонируйте репозиторий, установите зависимости:

git clone <url-репозитория>
cd <папка-репозитория>

cd server
npm install

cd ..\client
npm install

2. Настройте переменные окружения:
В папке server создайте файл .env и добавьте в него:

CLIENT_ID=ваш_client_id
CLIENT_SECRET=ваш_client_secret
AUTHORIZATION_KEY=ваш_authorization_key

3. Запустите сервер:
cd ..\server
npm start
Сервер запустится на порту 3001.

4. Запустите клиент (в новом окне терминала):
cd client
npm run dev
Приложение откроется по адресу http://localhost:5173.

## Демо
