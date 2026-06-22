import "dotenv/config";
import express from "express";
import { Request, Response } from "express";

import cors from "cors";
import applicationRouter from "./routes/v1/application";
import webhookRouter from "./routes/v1/webhook";
import endpointRouter from "./routes/v1/endpoint";
import eventTypeRouter from "./routes/v1/event-type";
import { errorHandler } from "./middleware/error-handler";
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(
  express.json({
    verify: (req: Request, res: Response, buf: Buffer, encoding: string) => {
      req.rawBody = buf.toString((encoding as BufferEncoding) || "utf8");
    },
  }),
);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/v1/applications", applicationRouter);
app.use("/api/v1/webhooks", webhookRouter);
app.use("/api/v1/event-types", eventTypeRouter);
app.use("/api/v1/endpoints", endpointRouter);
app.use(errorHandler);
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
