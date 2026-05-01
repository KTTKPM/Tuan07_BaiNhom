const { getChannel, rabbitConstants } = require('../config/rabbitmq');

class BookingEventPublisher {
    publishBookingCreated(booking) {
        const channel = getChannel();
        if (!channel) {
            console.error('RabbitMQ channel is not initialized');
            return;
        }

        const message = JSON.stringify({
            bookingId: booking.id,
            userId: booking.userId,
            amount: booking.totalPrice,
            status: booking.status
        });

        channel.publish(rabbitConstants.EXCHANGE, rabbitConstants.ROUTING_BOOKING_CREATED, Buffer.from(message));
        console.log(`[x] Published Event: ${rabbitConstants.ROUTING_BOOKING_CREATED} - Booking ID: ${booking.id}`);
    }
}

module.exports = new BookingEventPublisher();
