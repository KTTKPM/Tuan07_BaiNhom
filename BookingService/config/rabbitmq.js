const amqp = require('amqplib');

let channel = null;

const rabbitConstants = {
    EXCHANGE: process.env.RABBITMQ_EXCHANGE || 'movie.events.exchange',
    ROUTING_BOOKING_CREATED: process.env.RABBITMQ_ROUTING_BOOKING_CREATED || 'booking.created',
    ROUTING_PAYMENT_COMPLETED: process.env.RABBITMQ_ROUTING_PAYMENT_COMPLETED || 'payment.completed',
    ROUTING_BOOKING_FAILED: process.env.RABBITMQ_ROUTING_BOOKING_FAILED || 'booking.failed',
    QUEUE_PAYMENT_RESULTS: process.env.RABBITMQ_QUEUE_PAYMENT_RESULTS || 'booking.payment.results.queue'
};

const connectRabbitMQ = async () => {
    try {
        const connection = await amqp.connect(process.env.RABBITMQ_URL);
        channel = await connection.createChannel();

        await channel.assertExchange(rabbitConstants.EXCHANGE, 'topic', { durable: true });
        await channel.assertQueue(rabbitConstants.QUEUE_PAYMENT_RESULTS, { durable: true });
        await channel.bindQueue(
            rabbitConstants.QUEUE_PAYMENT_RESULTS,
            rabbitConstants.EXCHANGE,
            rabbitConstants.ROUTING_PAYMENT_COMPLETED
        );
        await channel.bindQueue(
            rabbitConstants.QUEUE_PAYMENT_RESULTS,
            rabbitConstants.EXCHANGE,
            rabbitConstants.ROUTING_BOOKING_FAILED
        );

        console.log(`RabbitMQ Connected: exchange='${rabbitConstants.EXCHANGE}', queue='${rabbitConstants.QUEUE_PAYMENT_RESULTS}'`);
    } catch (error) {
        console.error('RabbitMQ connection failed:', error);
    }
};

const getChannel = () => channel;

module.exports = { connectRabbitMQ, getChannel, rabbitConstants };
