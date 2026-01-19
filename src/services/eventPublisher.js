import amqp from "amqplib";

let channel;
const EXCHANGE_NAME = "user_events_exchange";

export async function initRabbitMQ() {
  const connection = await amqp.connect({
    hostname: process.env.RABBITMQ_HOST,
    port: process.env.RABBITMQ_PORT,
    username: process.env.RABBITMQ_USERNAME,
    password: process.env.RABBITMQ_PASSWORD,
  });

  channel = await connection.createChannel();
  await channel.assertExchange(EXCHANGE_NAME, "topic", { durable: true });

  console.log("RabbitMQ connected and exchange created");
}

export async function publishEvent(event) {
  const routingKey = `event.user.${event.eventType}`;

  channel.publish(
    EXCHANGE_NAME,
    routingKey,
    Buffer.from(JSON.stringify(event)),
    { persistent: true }
  );
}
