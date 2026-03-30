import cors from "cors";
import express from "express";
import { healthRouter } from "./routes/health.js";
import { rankRouter } from "./routes/rank.js";
import { tailorRouter } from "./routes/tailor.js";

const app = express();
const port = Number(process.env.PORT) || 3001;

const JSON_BODY_LIMIT = "2mb";

app.use(cors());
app.use(express.json({ limit: JSON_BODY_LIMIT }));

app.use("/api", healthRouter);
app.use("/api", tailorRouter);
app.use("/api", rankRouter);

app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  },
);

app.listen(port, "0.0.0.0", () => {
  console.log(`Server listening on http://0.0.0.0:${port}`);
});
