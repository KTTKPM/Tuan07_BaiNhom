const Booking = require('../entity/Booking');

class BookingRepository {
    async create(bookingData) {
        return await Booking.create(bookingData);
    }

    async findAll() {
        return await Booking.findAll({
            order: [['createdAt', 'DESC']]
        });
    }

    async findById(id) {
        return await Booking.findByPk(id);
    }
}

module.exports = new BookingRepository();