class CreateBookingDTO {
    constructor(data) {
        this.userId = data.userId;
        this.movieId = data.movieId;
        this.seats = data.seats;
        this.totalPrice = data.totalPrice;
    }

    isValid() {
        return this.userId && this.movieId && this.seats && this.seats.length > 0 && this.totalPrice;
    }
}

module.exports = CreateBookingDTO;