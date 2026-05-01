const bookingService = require('../service/booking.service');
const CreateBookingDTO = require('../dto/booking.dto');

class BookingController {
    async createBooking(req, res) {
        try {
            const dto = new CreateBookingDTO(req.body);
            
            if (!dto.isValid()) {
                return res.status(400).json({ message: 'Thiếu thông tin bắt buộc' });
            }

            const result = await bookingService.createBooking(dto);
            res.status(201).json({
                message: 'Tạo booking thành công, đang chờ thanh toán',
                data: result
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getBookings(req, res) {
        try {
            const bookings = await bookingService.getAllBookings();
            res.status(200).json(bookings);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new BookingController();