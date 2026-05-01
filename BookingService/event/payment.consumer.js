const { getChannel, rabbitConstants } = require('../config/rabbitmq');
const bookingService = require('../service/booking.service');

async function startPaymentResultConsumer() {
    const channel = getChannel();
    if (!channel) {
        console.error('RabbitMQ channel is not initialized');
        return;
    }

    await channel.assertQueue(rabbitConstants.QUEUE_PAYMENT_RESULTS, { durable: true });
    await channel.bindQueue(rabbitConstants.QUEUE_PAYMENT_RESULTS, rabbitConstants.EXCHANGE, rabbitConstants.ROUTING_PAYMENT_COMPLETED);
    await channel.bindQueue(rabbitConstants.QUEUE_PAYMENT_RESULTS, rabbitConstants.EXCHANGE, rabbitConstants.ROUTING_BOOKING_FAILED);

    channel.consume(rabbitConstants.QUEUE_PAYMENT_RESULTS, async (msg) => {
        if (!msg) {
            return;
        }

        try {
            const key = msg.fields.routingKey;
            const payload = JSON.parse(msg.content.toString());

            if (key === rabbitConstants.ROUTING_PAYMENT_COMPLETED) {
                await bookingService.markBookingCompleted(payload.bookingId);
            }

            if (key === rabbitConstants.ROUTING_BOOKING_FAILED) {
                await bookingService.markBookingFailed(payload.bookingId, payload.reason);
            }

            channel.ack(msg);
        } catch (error) {
            console.error('Failed to process payment result event:', error);
            channel.nack(msg, false, false);
        }
    });
}

module.exports = { startPaymentResultConsumer };
