import express from "express";
import Contact from "../models/Contact.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

// The exact wording a visitor agrees to on /contact?topic=memory. Stored by
// the server with each consenting submission; client text is never trusted.
export const MEMORY_CONSENT_TEXT =
  "I give Kulfiwala permission to publish my kulfi memory on its website, along with my first name and city (if provided). I understand that my email address will remain private and that I can request removal of my story through the Contact page at any time.";

const LIMITS = { name: 100, email: 200, message: 2000, city: 80 };
const TOPICS = ["general", "memory"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// control characters other than tab, line feed and carriage return
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const clean = (s) => s.replace(CONTROL, "").trim();

// At most 5 messages per visitor in 10 minutes (see middleware/rateLimit.js).
const limiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 5 });

router.post("/", async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    const { name, email, message, topic, city, shareConsent, website } = body;

    // Honeypot: people never see this field. Pretend success, store nothing.
    if (website !== undefined && website !== "") {
      return res.status(201).json({ message: "Message received" });
    }

    if (limiter.hit(req)) {
      return res.status(429).json({ message: "Too many messages. Please try again in a few minutes." });
    }

    const required = [name, email, message];
    if (required.some((f) => typeof f !== "string" || !clean(f))) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (topic !== undefined && !TOPICS.includes(topic)) {
      return res.status(400).json({ message: "Invalid topic" });
    }
    if (city !== undefined && city !== null && typeof city !== "string") {
      return res.status(400).json({ message: "Invalid city" });
    }
    if (shareConsent !== undefined && typeof shareConsent !== "boolean") {
      return res.status(400).json({ message: "Invalid consent value" });
    }

    const doc = {
      name: clean(name),
      email: clean(email),
      message: clean(message),
      topic: topic || "general",
    };
    const cityText = typeof city === "string" ? clean(city) : "";

    if (
      doc.name.length > LIMITS.name ||
      doc.email.length > LIMITS.email ||
      doc.message.length > LIMITS.message ||
      cityText.length > LIMITS.city
    ) {
      return res.status(400).json({ message: "Message is too long" });
    }
    if (!EMAIL.test(doc.email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    if (doc.topic === "memory") {
      if (cityText) doc.city = cityText;
      // Consent is recorded only for memories, only when explicitly true,
      // and with the server's own time and wording.
      doc.shareConsent = shareConsent === true;
      if (doc.shareConsent) {
        doc.consentAt = new Date();
        doc.consentText = MEMORY_CONSENT_TEXT;
      }
    } else if (shareConsent === true || cityText) {
      return res.status(400).json({ message: "City and consent apply only to shared memories" });
    }

    await Contact.create(doc);

    // Submissions are private: the response confirms receipt and echoes
    // nothing back. There is no route that lists contact messages.
    res.status(201).json({ message: "Message received" });
  } catch (error) {
    console.error("CONTACT ERROR:", error);
    res.status(500).json({ message: "Could not send message" });
  }
});

export default router;
