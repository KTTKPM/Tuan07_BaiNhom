const express = require('express');
const cors = require('cors');
const { randomUUID } = require('node:crypto');
const { proxyJson } = require('./proxy');

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  req.requestId = req.headers['x-request-id'] || randomUUID();
  res.setHeader('x-request-id', req.requestId);
  next();
});

const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id'],
  }),
);

app.get('/health', (req, res) => {
  res.json({ success: true, service: 'api-gateway', requestId: req.requestId });
});

const services = {
  user: process.env.USER_SERVICE_URL || 'http://user-service:8081',
  movie: process.env.MOVIE_SERVICE_URL || 'http://movie-service:8082',
  booking: process.env.BOOKING_SERVICE_URL || 'http://booking-service:8083',
};

app.post('/api/auth/register', (req, res) => proxyJson(req, res, `${services.user}/api/users/register`, 'POST'));
app.post('/api/auth/login', (req, res) => proxyJson(req, res, `${services.user}/api/users/login`, 'POST'));

app.get('/api/movies', (req, res) => proxyJson(req, res, `${services.movie}/movies`, 'GET'));
app.post('/api/movies', (req, res) => proxyJson(req, res, `${services.movie}/movies`, 'POST'));
app.put('/api/movies/:id', (req, res) => proxyJson(req, res, `${services.movie}/movies/${req.params.id}`, 'PUT'));

app.get('/api/bookings', (req, res) => proxyJson(req, res, `${services.booking}/bookings`, 'GET'));
app.post('/api/bookings', (req, res) => proxyJson(req, res, `${services.booking}/bookings`, 'POST'));

const port = Number(process.env.PORT || 8085);
app.listen(port, '0.0.0.0', () => {
  console.log(`[api-gateway] listening on port ${port}`);
});
