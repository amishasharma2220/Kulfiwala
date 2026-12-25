import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import API from "@/api";
import "./memoryForm.css";

/**
 * Contact page in memory mode (/contact?topic=memory). Posts to the same
 * /api/contact endpoint as the ordinary contact form, with topic "memory".
 * The server records the consent wording and time itself; this text is only
 * what the visitor reads.
 */
const CONSENT_TEXT =
  "I give Kulfiwala permission to publish my kulfi memory on its website, along with my first name and city (if provided). I understand that my email address will remain private and that I can request removal of my story through the Contact page at any time.";

const LIMITS = { name: 100, email: 200, city: 80, message: 2000 };

const MemoryForm = () => {
  const [form, setForm] = useState({ name: "", email: "", city: "", message: "", shareConsent: false, website: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const doneRef = useRef<HTMLParagraphElement>(null);

  // bring the confirmation into view and to screen readers once sent
  useEffect(() => {
    if (state !== "sent") return;
    doneRef.current?.focus({ preventScroll: true });
    doneRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [state]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setError("");
    try {
      await API.post("/api/contact", {
        topic: "memory",
        name: form.name,
        email: form.email,
        city: form.city,
        message: form.message,
        shareConsent: form.shareConsent,
        website: form.website,
      });
      setState("sent");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || "Your memory could not be sent. Please check your connection and try again.");
      setState("error");
    }
  };

  return (
    <div className="mf">
      <div className="mf-in">
        <p className="mf-eb">Sweet memories</p>
        <h1 className="mf-h">Share your kulfi memory.</h1>
        <p className="mf-intro">A childhood summer. A family celebration. A little moment just for you. We&rsquo;d love to hear your story.</p>

        {state === "sent" ? (
          <div className="mf-done" role="status">
            <p className="mf-done-h" ref={doneRef} tabIndex={-1}>
              Thank you for sharing your memory.
            </p>
            <p>It has reached us safely. We read every memory, and nothing is published without your permission.</p>
            <p className="mf-links">
              <Link to="/">Back to the homepage</Link>
              <Link to="/menu">Browse the menu</Link>
            </p>
          </div>
        ) : (
          <form className="mf-form" onSubmit={submit} noValidate={false}>
            <div className="mf-row2">
              <div className="mf-f">
                <label htmlFor="mf-name">Name</label>
                <input id="mf-name" name="name" autoComplete="name" required maxLength={LIMITS.name} value={form.name} onChange={set("name")} />
              </div>
              <div className="mf-f">
                <label htmlFor="mf-email">Email address</label>
                <input id="mf-email" name="email" type="email" autoComplete="email" required maxLength={LIMITS.email} value={form.email} onChange={set("email")} />
              </div>
            </div>
            <div className="mf-f">
              <label htmlFor="mf-city">
                City <span className="mf-opt">(optional)</span>
              </label>
              <input id="mf-city" name="city" autoComplete="address-level2" maxLength={LIMITS.city} value={form.city} onChange={set("city")} />
            </div>
            <div className="mf-f">
              <label htmlFor="mf-message">Your kulfi memory</label>
              <textarea
                id="mf-message"
                name="message"
                required
                maxLength={LIMITS.message}
                rows={7}
                placeholder="Tell us the kulfi moment you still remember."
                value={form.message}
                onChange={set("message")}
                aria-describedby="mf-count"
              />
              <span id="mf-count" className="mf-count">
                {form.message.length} / {LIMITS.message}
              </span>
            </div>
            {/* left empty by people; automated spam tends to fill it */}
            <div className="mf-hp" aria-hidden="true">
              <label htmlFor="mf-website">Website</label>
              <input id="mf-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
            </div>
            <label className="mf-consent" htmlFor="mf-consent">
              <input id="mf-consent" name="shareConsent" type="checkbox" checked={form.shareConsent} onChange={set("shareConsent")} />
              <span>
                {CONSENT_TEXT} <span className="mf-opt">(optional)</span>
              </span>
            </label>
            {state === "error" && (
              <p className="mf-err" role="alert">
                {error}
              </p>
            )}
            <div className="mf-actions">
              <button type="submit" className="mf-btn" disabled={state === "sending"}>
                {state === "sending" ? "Sending…" : "Send my memory"}
              </button>
              <Link to="/contact" className="mf-alt">
                Send a general message instead
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default MemoryForm;
