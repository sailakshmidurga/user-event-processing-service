import app from "./app.js";
import { initRabbitMQ } from "./services/eventPublisher.js";
import { startConsumer } from "./consumer/eventConsumer.js";

const PORT = process.env.API_PORT || 8080;

async function start() {
  try {
    console.log("Starting application...");

    await initRabbitMQ();
    console.log("Producer initialized");

    await startConsumer();
    console.log("Consumer initialized");

    app.listen(PORT, () => {
      console.log(`App running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Startup error:", err);
    process.exit(1);
  }
}

start();
