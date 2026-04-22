package iuh.fit.PaymentAndNotificationService.consumer;

import iuh.fit.PaymentAndNotificationService.constants.RabbitMQConstants;
import iuh.fit.PaymentAndNotificationService.dto.PaymentCompletedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class PaymentCompletedConsumer {

    private static final Logger log = LoggerFactory.getLogger(PaymentCompletedConsumer.class);

    @RabbitListener(queues = RabbitMQConstants.QUEUE_PAYMENT_COMPLETED)
    public void consumePaymentCompleted(PaymentCompletedEvent event) {
        log.info("Booking #{} thành công!", event.bookingId());
        log.info("User {} đã đặt đơn #{} thành công", event.userId(), event.bookingId());
    }
}
