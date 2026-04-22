package iuh.fit.PaymentAndNotificationService.service;

import iuh.fit.PaymentAndNotificationService.dto.BookingCreatedEvent;
import iuh.fit.PaymentAndNotificationService.dto.BookingFailedEvent;
import iuh.fit.PaymentAndNotificationService.dto.PaymentCompletedEvent;
import iuh.fit.PaymentAndNotificationService.producer.PaymentEventProducer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.concurrent.ThreadLocalRandom;

@Service
public class PaymentProcessingService {

    private static final Logger log = LoggerFactory.getLogger(PaymentProcessingService.class);
    private static final double SUCCESS_RATE = 0.8;

    private final PaymentEventProducer paymentEventProducer;

    public PaymentProcessingService(PaymentEventProducer paymentEventProducer) {
        this.paymentEventProducer = paymentEventProducer;
    }

    public void processPayment(BookingCreatedEvent event) {
        boolean successful = ThreadLocalRandom.current().nextDouble() < SUCCESS_RATE;

        if (successful) {
            PaymentCompletedEvent completedEvent = new PaymentCompletedEvent(event.bookingId(), event.userId());
            paymentEventProducer.publishPaymentCompleted(completedEvent);
            log.info("Payment success for bookingId={}, userId={}, amount={}",
                    event.bookingId(), event.userId(), event.amount());
            return;
        }

        String reason = randomFailureReason();
        BookingFailedEvent failedEvent = new BookingFailedEvent(event.bookingId(), reason);
        paymentEventProducer.publishBookingFailed(failedEvent);
        log.warn("Payment failed for bookingId={}, userId={}, reason={}",
                event.bookingId(), event.userId(), reason);
    }

    private String randomFailureReason() {
        String[] reasons = {
                "PAYMENT_GATEWAY_TIMEOUT",
                "INSUFFICIENT_FUNDS",
                "CARD_DECLINED"
        };
        int index = ThreadLocalRandom.current().nextInt(reasons.length);
        return reasons[index];
    }
}
