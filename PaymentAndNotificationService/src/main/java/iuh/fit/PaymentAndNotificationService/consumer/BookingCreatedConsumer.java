package iuh.fit.PaymentAndNotificationService.consumer;

import iuh.fit.PaymentAndNotificationService.constants.RabbitMQConstants;
import iuh.fit.PaymentAndNotificationService.dto.BookingCreatedEvent;
import iuh.fit.PaymentAndNotificationService.service.PaymentProcessingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class BookingCreatedConsumer {

    private static final Logger log = LoggerFactory.getLogger(BookingCreatedConsumer.class);

    private final PaymentProcessingService paymentProcessingService;

    public BookingCreatedConsumer(PaymentProcessingService paymentProcessingService) {
        this.paymentProcessingService = paymentProcessingService;
    }

    @RabbitListener(queues = RabbitMQConstants.QUEUE_BOOKING_CREATED)
    public void consumeBookingCreated(BookingCreatedEvent event) {
        log.info("Received BOOKING_CREATED bookingId={}, userId={}, amount={}, status={}",
                event.bookingId(), event.userId(), event.amount(), event.status());

        paymentProcessingService.processPayment(event);
    }
}
