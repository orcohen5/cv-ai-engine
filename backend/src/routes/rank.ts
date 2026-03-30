import { Router } from "express";
import { rankCvs } from "../cv-ranking/rankCvs.js";
import { getErrorMessage } from "../lib/errors.js";
import { validateRankRequest } from "./rankRequest.js";

export const rankRouter = Router();

rankRouter.post("/rank", async (req, res) => {
  const validation = validateRankRequest(req.body);
  if (!validation.ok) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const result = await rankCvs(validation.data);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ error: getErrorMessage(err) });
  }
});
