import "dotenv/config";
import express from "express";
import cors from "cors";
import applicationRouter from "./routes/v1/application";
import webhookRouter from "./routes/v1/webhook";
import eventTypeRouter from "./routes/v1/event-type";
import { errorHandler } from "./middleware/error-handler";
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/v1/applications", applicationRouter);
app.use("/api/v1/webhooks", webhookRouter);
app.use("/api/v1/event-types", eventTypeRouter);
app.use(errorHandler);
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
