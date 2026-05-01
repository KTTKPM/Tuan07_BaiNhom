package iuh.fit.PaymentAndNotificationService;

import iuh.fit.PaymentAndNotificationService.constants.RabbitMQConstants;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

import static org.junit.jupiter.api.Assertions.assertEquals;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
class PaymentAndNotificationServiceApplicationTests {

	@Test
	void contextLoads() {
	}

	@Test
	void routingKeysMatchBookingContract() {
		assertEquals("booking.created", RabbitMQConstants.ROUTING_KEY_BOOKING_CREATED);
		assertEquals("payment.completed", RabbitMQConstants.ROUTING_KEY_PAYMENT_COMPLETED);
		assertEquals("booking.failed", RabbitMQConstants.ROUTING_KEY_BOOKING_FAILED);
	}

}
