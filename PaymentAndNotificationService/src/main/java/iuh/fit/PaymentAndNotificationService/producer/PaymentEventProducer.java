package iuh.fit.PaymentAndNotificationService.producer;

import iuh.fit.PaymentAndNotificationService.constants.RabbitMQConstants;
import iuh.fit.PaymentAndNotificationService.dto.BookingFailedEvent;
import iuh.fit.PaymentAndNotificationService.dto.PaymentCompletedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class PaymentEventProducer {

    private static final Logger log = LoggerFactory.getLogger(PaymentEventProducer.class);

    private final RabbitTemplate rabbitTemplate;

    public PaymentEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishPaymentCompleted(PaymentCompletedEvent event) {
        rabbitTemplate.convertAndSend(
                RabbitMQConstants.EXCHANGE_EVENTS,
                RabbitMQConstants.ROUTING_KEY_PAYMENT_COMPLETED,
                event
        );
        log.info("Published PAYMENT_COMPLETED for bookingId={}, userId={}", event.bookingId(), event.userId());
    }

    public void publishBookingFailed(BookingFailedEvent event) {
        rabbitTemplate.convertAndSend(
                RabbitMQConstants.EXCHANGE_EVENTS,
                RabbitMQConstants.ROUTING_KEY_BOOKING_FAILED,
                event
        );
        log.info("Published BOOKING_FAILED for bookingId={}, reason={}", event.bookingId(), event.reason());
    }
}
