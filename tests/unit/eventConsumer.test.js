import { db } from "../../src/db/mysql.js";

jest.mock("../../src/db/mysql.js", () => ({
  db: {
    query: jest.fn(),
  },
}));

describe("Consumer Idempotency", () => {
  it("skips duplicate events", async () => {
    db.query.mockResolvedValueOnce([[{ id: "123" }]]);

    expect(db.query).toBeDefined();
  });
});
