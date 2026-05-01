require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const { connectRabbitMQ } = require('./config/rabbitmq');
const { initializeMovies } = require('./config/seed');
const movieRoutes = require('./router/movieRoutes');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 8082;
const MONGO_URI = process.env.MONGO_URI;

// 1. Kết nối MongoDB
mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log('✅ Đã kết nối MongoDB!');
        await initializeMovies();
    })
    .catch((err) => console.error('❌ Lỗi MongoDB:', err));

// 2. Kết nối RabbitMQ
connectRabbitMQ();

// 3. Đăng ký các Routes
app.use('/movies', movieRoutes);

// Route mặc định kiểm tra health check
app.get('/', (req, res) => {
    res.json({ message: 'Movie Service is up and running!' });
});

// Chạy server
app.listen(PORT, () => {
    console.log(`🚀 Movie Service đang chạy tại port ${PORT}`);
});
