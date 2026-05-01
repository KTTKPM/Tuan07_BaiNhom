const bookingRepository = require('../repository/booking.repository');
const bookingPublisher = require('../event/booking.publisher');

class BookingService {
    async createBooking(dto) {
        // 1. Lưu booking vào MariaDB
        const newBooking = await bookingRepository.create({
            userId: dto.userId,
            movieId: dto.movieId,
            seats: dto.seats,
            totalPrice: dto.totalPrice,
            status: 'PENDING'
        });

        // 2. Bắn event ra RabbitMQ
        bookingPublisher.publishBookingCreated(newBooking);

        return newBooking;
    }

    async getAllBookings() {
        return await bookingRepository.findAll();
    }

    async markBookingCompleted(bookingId) {
        return await bookingRepository.updateStatus(bookingId, 'COMPLETED');
    }

    async markBookingFailed(bookingId, reason) {
        return await bookingRepository.updateStatus(bookingId, 'FAILED', reason);
    }
}

module.exports = new BookingService();
