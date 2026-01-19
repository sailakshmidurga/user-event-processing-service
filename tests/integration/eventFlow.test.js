import request from "supertest";
import app from "../../src/app.js";
import { db } from "../../src/db/mysql.js";

describe("End-to-End Event Flow", () => {
  it("stores event after publishing", async () => {
    const event = {
      eventId: "550e8400-e29b-41d4-a716-446655440001",
      eventType: "user_registered",
      timestamp: new Date().toISOString(),
      payload: { email: "integration@test.com" },
    };

    const res = await request(app)
      .post("/api/events")
      .send(event);

    expect(res.status).toBe(202);

    await new Promise((r) => setTimeout(r, 5000));

    const [rows] = await db.query(
      "SELECT * FROM processed_events WHERE id = ?",
      [event.eventId]
    );

    expect(rows.length).toBe(1);
  });
});
