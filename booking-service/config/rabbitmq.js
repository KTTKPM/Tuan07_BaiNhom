const amqp = require('amqplib');

let channel = null;

const connectRabbitMQ = async () => {
    try {
        const connection = await amqp.connect(process.env.RABBITMQ_URL);
        channel = await connection.createChannel();

        const exchangeName = 'booking_exchange';
        const queueName = 'test_queue'; // Tên hòm thư
        const routingKey = 'BOOKING_CREATED'; // Từ khóa định tuyến

        // 1. Tạo Exchange (Trạm phân loại)
        await channel.assertExchange(exchangeName, 'direct', { durable: true });

        // 2. Tự động tạo Queue (Hòm thư) nếu chưa có
        await channel.assertQueue(queueName, { durable: true });

        // 3. Tự động nối Queue vào Exchange (Bind Queue)
        await channel.bindQueue(queueName, exchangeName, routingKey);

        console.log(`RabbitMQ Connected: Auto-created and bound queue '${queueName}' to exchange '${exchangeName}'`);
    } catch (error) {
        console.error('RabbitMQ connection failed:', error);
    }
};

const getChannel = () => channel;

module.exports = { connectRabbitMQ, getChannel };