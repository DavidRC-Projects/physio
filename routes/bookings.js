import { Router } from "express";
import pool from "../db/pool.js";
import {
  cleanEmail,
  cleanText,
  cleanTopic,
  cleanDate,
  cleanTime,
  optionalText,
  firstError,
} from "../middleware/validate.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ error: "Invalid JSON body" });
    }

    const name = cleanText(req.body.name, { max: 100, field: "name" });
    const email = cleanEmail(req.body.email);
    const topic = cleanTopic(req.body.topic);
    const preferredDate = cleanDate(req.body.preferredDate);
    const preferredTime = cleanTime(req.body.preferredTime);
    const message = optionalText(req.body.message, {
      max: 1000,
      field: "message",
    });

    const error = firstError(
      name,
      email,
      topic,
      preferredDate,
      preferredTime,
      message,
    );
    if (error) {
      return res.status(400).json({ error });
    }

    const result = await pool.query(
      `INSERT INTO bookings
        (name, email, topic, preferred_date, preferred_time, message)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, status, created_at, preferred_date, preferred_time, topic`,
      [
        name.value,
        email.value,
        topic.value,
        preferredDate.value,
        preferredTime.value,
        message.value,
      ],
    );

    res.status(201).json({ booking: result.rows[0] });
  } catch (err) {
    console.error("POST /api/bookings:", err);
    res.status(500).json({ error: "Could not save booking" });
  }
});

export default router;
