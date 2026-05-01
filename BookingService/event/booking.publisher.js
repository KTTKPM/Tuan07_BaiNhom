const { getChannel } = require('../config/rabbitmq');

class BookingEventPublisher {
    publishBookingCreated(booking) {
        const channel = getChannel();
        if (!channel) {
            console.error('RabbitMQ channel is not initialized');
            return;
        }

        const routingKey = 'BOOKING_CREATED';
        // Sequelize model cần gọi .toJSON() hoặc stringify trực tiếp để lấy plain object
        const message = JSON.stringify(booking);

        channel.publish('booking_exchange', routingKey, Buffer.from(message));
        console.log(`[x] Published Event: ${routingKey} - Booking ID: ${booking.id}`);
    }
}

module.exports = new BookingEventPublisher();