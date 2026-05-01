require('dotenv').config();
const express = require('express');
const { connectDB } = require('./config/db'); // Cập nhật import
const { connectRabbitMQ } = require('./config/rabbitmq');
const { startPaymentResultConsumer } = require('./event/payment.consumer');
const bookingController = require('./controller/booking.controller');

const app = express();
app.use(express.json());

// Khởi tạo kết nối DB và RabbitMQ
connectDB();
connectRabbitMQ().then(() => startPaymentResultConsumer());

// Định nghĩa Routes
app.post('/bookings', bookingController.createBooking);
app.get('/bookings', bookingController.getBookings);

const PORT = process.env.PORT || 8083;
app.listen(PORT, () => {
    console.log(`Booking Service is running on port ${PORT}`);
});
