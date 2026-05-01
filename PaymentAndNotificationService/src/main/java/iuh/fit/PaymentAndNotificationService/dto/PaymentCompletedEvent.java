package iuh.fit.PaymentAndNotificationService.dto;

public record PaymentCompletedEvent(
        String bookingId,
        String userId
) {
}
