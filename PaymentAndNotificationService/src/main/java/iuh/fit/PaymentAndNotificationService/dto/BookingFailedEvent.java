package iuh.fit.PaymentAndNotificationService.dto;

public record BookingFailedEvent(
        String bookingId,
        String reason
) {
}
