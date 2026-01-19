import express from "express";
import eventRoutes from "./routes/eventRoutes.js";

const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

app.use("/api", eventRoutes);

export default app;
