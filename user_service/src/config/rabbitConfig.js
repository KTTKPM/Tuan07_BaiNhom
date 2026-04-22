const amqp = require('amqplib');

let channel = null;

async function connectRabbitMQ() {
    try {
        // Kết nối tới RabbitMQ Server
        const connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost:5672');
        channel = await connection.createChannel();

        // Khai báo Exchange loại 'topic' để hỗ trợ các kịch bản mở rộng sau này
        const exchange = process.env.EXCHANGE_USER_EVENTS || 'user_events';
        await channel.assertExchange(exchange, 'topic', { durable: true });

        console.log("[RabbitMQ] Kết nối thành công và đã khởi tạo Exchange:", exchange);
        
        // Xử lý khi kết nối bị đóng
        connection.on('close', () => {
            console.error("[RabbitMQ] Kết nối bị đóng, đang thử lại...");
            setTimeout(connectRabbitMQ, 5000);
        });
    } catch (error) {
        console.error("[RabbitMQ] Lỗi kết nối:", error.message);
        setTimeout(connectRabbitMQ, 5000);
    }
}

function getChannel() {
    return channel;
}

module.exports = { connectRabbitMQ, getChannel };