import express from "express";
import { validateEvent } from "../utils/validateEvent.js";
import { publishEvent } from "../services/eventPublisher.js";

const router = express.Router();

router.post("/events", async (req, res) => {
  const error = validateEvent(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  try {
    await publishEvent(req.body);
    return res.status(202).json({ message: "Event accepted for processing" });
  } catch (err) {
    console.error("Failed to publish event:", err);
    return res.status(500).json({ error: "Failed to publish event" });
  }
});

export default router;
