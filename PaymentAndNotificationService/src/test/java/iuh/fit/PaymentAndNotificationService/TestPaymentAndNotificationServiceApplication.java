package iuh.fit.PaymentAndNotificationService;

import org.springframework.boot.SpringApplication;

public class TestPaymentAndNotificationServiceApplication {

	public static void main(String[] args) {
		SpringApplication.from(PaymentAndNotificationServiceApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
