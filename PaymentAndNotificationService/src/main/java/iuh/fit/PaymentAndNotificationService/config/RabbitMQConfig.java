package iuh.fit.PaymentAndNotificationService.config;

import iuh.fit.PaymentAndNotificationService.constants.RabbitMQConstants;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    @Bean
    public TopicExchange eventsExchange() {
        return new TopicExchange(RabbitMQConstants.EXCHANGE_EVENTS, true, false);
    }

    @Bean
    public Queue bookingCreatedQueue() {
        return new Queue(RabbitMQConstants.QUEUE_BOOKING_CREATED, true);
    }

    @Bean
    public Queue paymentCompletedQueue() {
        return new Queue(RabbitMQConstants.QUEUE_PAYMENT_COMPLETED, true);
    }

    @Bean
    public Queue bookingFailedQueue() {
        return new Queue(RabbitMQConstants.QUEUE_BOOKING_FAILED, true);
    }

    @Bean
    public Binding bookingCreatedBinding(TopicExchange eventsExchange, Queue bookingCreatedQueue) {
        return BindingBuilder.bind(bookingCreatedQueue)
                .to(eventsExchange)
                .with(RabbitMQConstants.ROUTING_KEY_BOOKING_CREATED);
    }

    @Bean
    public Binding paymentCompletedBinding(TopicExchange eventsExchange, Queue paymentCompletedQueue) {
        return BindingBuilder.bind(paymentCompletedQueue)
                .to(eventsExchange)
                .with(RabbitMQConstants.ROUTING_KEY_PAYMENT_COMPLETED);
    }

    @Bean
    public Binding bookingFailedBinding(TopicExchange eventsExchange, Queue bookingFailedQueue) {
        return BindingBuilder.bind(bookingFailedQueue)
                .to(eventsExchange)
                .with(RabbitMQConstants.ROUTING_KEY_BOOKING_FAILED);
    }

    @Bean
    public MessageConverter jacksonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}
