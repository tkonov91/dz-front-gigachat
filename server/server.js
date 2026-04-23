require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const https = require('https');   // <-- важно!

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Игнорируем самоподписанные сертификаты GigaChat
const httpsAgent = new https.Agent({ rejectUnauthorized: false });

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const AUTHORIZATION_KEY = process.env.AUTHORIZATION_KEY;

// Кеш токена
let cachedToken = { access_token: null, expires_at: 0 };

async function getAccessToken() {
  if (Date.now() < cachedToken.expires_at) {
    return cachedToken.access_token;
  }
  try {
    console.log('Получение нового токена...');
    const res = await fetch('https://ngw.devices.sberbank.ru:9443/api/v2/oauth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': 'Basic ' + AUTHORIZATION_KEY,
        'RqUID': '6f0b1290-c183-4f8a-b21b-8e9e7e3c5f4e',
      },
      body: 'scope=GIGACHAT_API_PERS',
      agent: httpsAgent,
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Ошибка получения токена: ${res.status} ${err}`);
    }

    const data = await res.json();
    cachedToken = {
      access_token: data.access_token,
      expires_at: Date.now() + (data.expires_in - 60) * 1000,
    };
    console.log('Токен получен, истекает', new Date(cachedToken.expires_at).toLocaleTimeString());
    return data.access_token;
  } catch (err) {
    console.error('Ошибка в getAccessToken:', err);
    throw err;
  }
}

// Прокси /api/chat
app.post('/api/chat', async (req, res) => {
  try {
    const token = await getAccessToken();
    const { stream, ...body } = req.body;

    console.log('Проксируем запрос к /chat/completions, stream =', stream);
    const response = await fetch('https://gigachat.devices.sberbank.ru/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...(stream ? { Accept: 'text/event-stream' } : {}),
      },
      body: JSON.stringify({ ...body, stream }),
      agent: httpsAgent,
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Ошибка от GigaChat: ${response.status} ${err}`);
    }

    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      response.body.pipe(res);
    } else {
      const data = await response.json();
      res.json(data);
    }
  } catch (err) {
    console.error('Ошибка в /api/chat:', err);
    res.status(500).json({ error: err.message });
  }
});

// Список моделей
app.get('/api/models', async (req, res) => {
  try {
    const token = await getAccessToken();
    const response = await fetch('https://gigachat.devices.sberbank.ru/api/v1/models', {
      headers: { Authorization: `Bearer ${token}` },
      agent: httpsAgent,
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ Proxy server running on http://localhost:${PORT}`);
});