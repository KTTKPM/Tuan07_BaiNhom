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
}

module.exports = new BookingService();