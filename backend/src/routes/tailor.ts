import { Router } from "express";
import { tailorCv } from "../cv-tailoring/tailorCv.js";
import { getErrorMessage } from "../lib/errors.js";
import { validateTailorRequest } from "./tailorRequest.js";

export const tailorRouter = Router();

tailorRouter.post("/tailor", async (req, res) => {
  const validation = validateTailorRequest(req.body);
  if (!validation.ok) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const result = await tailorCv(validation.data);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ error: getErrorMessage(err) });
  }
});
