package iuh.fit.PaymentAndNotificationService.constants;

public final class RabbitMQConstants {

    private RabbitMQConstants() {
        // Constants holder
    }

    public static final String EXCHANGE_EVENTS = "movie.events.exchange";

    public static final String QUEUE_BOOKING_CREATED = "payment.booking.created.queue";
    public static final String QUEUE_PAYMENT_COMPLETED = "notification.payment.completed.queue";
    public static final String QUEUE_BOOKING_FAILED = "booking.failed.queue";

    public static final String ROUTING_KEY_BOOKING_CREATED = "booking.created";
    public static final String ROUTING_KEY_PAYMENT_COMPLETED = "payment.completed";
    public static final String ROUTING_KEY_BOOKING_FAILED = "booking.failed";
}
