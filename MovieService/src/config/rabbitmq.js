const amqp = require('amqplib');

let channel = null;

const connectRabbitMQ = async () => {
    try {
        const connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672');
        channel = await connection.createChannel();
        console.log('RabbitMQ connected');
    } catch (error) {
        console.error('RabbitMQ connection failed:', error.message);
    }
};

const getChannel = () => channel;

module.exports = { connectRabbitMQ, getChannel };
