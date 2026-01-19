import amqp from "amqplib";
import { db } from "../db/mysql.js";

console.log("eventConsumer.js file loaded");

const EXCHANGE = "user_events_exchange";
const QUEUE = "user_events_queue";
const DLX = "user_events_dlx";
const DLQ = "user_events_dlq";

export async function startConsumer() {
  console.log("startConsumer() invoked");

  const connection = await amqp.connect({
    hostname: process.env.RABBITMQ_HOST,
    port: process.env.RABBITMQ_PORT,
    username: process.env.RABBITMQ_USERNAME,
    password: process.env.RABBITMQ_PASSWORD,
  });

  console.log("RabbitMQ connection established for consumer");

  const channel = await connection.createChannel();
  console.log("RabbitMQ channel created");

  // Main exchange
  await channel.assertExchange(EXCHANGE, "topic", { durable: true });

  // Dead-letter exchange
  await channel.assertExchange(DLX, "direct", { durable: true });

  // Dead-letter queue
  await channel.assertQueue(DLQ, { durable: true });
  await channel.bindQueue(DLQ, DLX, "dead.user.event");

  // Main queue with DLQ configuration
  await channel.assertQueue(QUEUE, {
    durable: true,
    arguments: {
      "x-dead-letter-exchange": DLX,
      "x-dead-letter-routing-key": "dead.user.event",
    },
  });

  await channel.bindQueue(QUEUE, EXCHANGE, "event.user.*");

  console.log("Consumer waiting for messages...");

  channel.consume(QUEUE, async (msg) => {
    if (!msg) return;

    try {
      const event = JSON.parse(msg.content.toString());
      const { eventId, eventType, payload } = event;

      // 1️⃣ Idempotency check
      const [rows] = await db.query(
        "SELECT id FROM processed_events WHERE id = ?",
        [eventId]
      );

      if (rows.length > 0) {
        console.log(`Duplicate event ${eventId}, skipping`);
        channel.ack(msg);
        return;
      }

      // 2️⃣ Persist event
      await db.query(
        `INSERT INTO processed_events 
         (id, event_type, payload, processing_status) 
         VALUES (?, ?, ?, ?)`,
        [eventId, eventType, JSON.stringify(payload), "SUCCESS"]
      );

      // 3️⃣ ACK only after DB success
      channel.ack(msg);
      console.log(`Processed event ${eventId}`);
    } catch (err) {
      console.error("Processing failed:", err);

      // ❌ Send to DLQ
      channel.nack(msg, false, false);
    }
  });
}
