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

    async updateStatus(id, status, failureReason = null) {
        const booking = await Booking.findByPk(id);
        if (!booking) {
            return null;
        }

        booking.status = status;
        if (failureReason && Object.prototype.hasOwnProperty.call(booking.dataValues, 'failureReason')) {
            booking.failureReason = failureReason;
        }

        await booking.save();
        return booking;
    }
}

module.exports = new BookingRepository();
