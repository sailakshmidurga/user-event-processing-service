import { publishEvent } from "../../src/services/eventPublisher.js";

jest.mock("amqplib", () => ({
  connect: jest.fn(() => ({
    createChannel: jest.fn(() => ({
      assertExchange: jest.fn(),
      publish: jest.fn(),
    })),
  })),
}));

describe("Event Publisher", () => {
  it("publishes event to RabbitMQ", async () => {
    const event = {
      eventId: "123",
      eventType: "user_registered",
      timestamp: new Date().toISOString(),
      payload: { email: "test@test.com" },
    };

    expect(() => publishEvent(event)).not.toThrow();
  });
});
