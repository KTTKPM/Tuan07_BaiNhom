package iuh.fit.PaymentAndNotificationService.dto;

import java.math.BigDecimal;

public record BookingCreatedEvent(
        String bookingId,
        String userId,
        BigDecimal amount,
        String status
) {
}
