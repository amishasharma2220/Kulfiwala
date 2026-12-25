import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    message: String,
    // Added for "Share your kulfi memory". Every field is optional with a
    // safe default, so earlier contact documents stay valid as they are.
    topic: { type: String, enum: ["general", "memory"], default: "general" },
    city: { type: String, maxlength: 80 },
    // Permission to publish is never assumed: false unless the visitor
    // ticked the box. The time and wording are set by the server.
    shareConsent: { type: Boolean, default: false },
    consentAt: Date,
    consentText: String,
  },
  { timestamps: true }
);

export default mongoose.model("Contact", contactSchema);
