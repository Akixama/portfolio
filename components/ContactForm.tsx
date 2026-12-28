"use client";

import { FormEvent, useState } from "react";
import { Indicator } from "./Indicators";

/**
 * The form posts straight to FormSubmit, which forwards it to my inbox. No database and no
 * third party keeping a copy: the only thing that happens to what you type is that I read it.
 */
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [about, setAbout] = useState("A product to build");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");

    const body = new FormData();
    body.append("name", name);
    body.append("email", email);
    body.append("about", about);
    body.append("message", message);
    body.append("_subject", `Portfolio enquiry from ${name}: ${about}`);
    body.append("_template", "table");

    try {
      const res = await fetch("https://formsubmit.co/ajax/allianjola@gmail.com", {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
        // FormSubmit sometimes never answers, and people were left staring at "Sending".
        signal: AbortSignal.timeout(20_000),
      });
      // It answers 200 even when it refuses the message, so the reply has to say it worked.
      const reply = await res.json();
      if (!res.ok || String(reply.success) !== "true") throw new Error("send failed");
      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="cform" onSubmit={send}>
      <div className="cform-grid">
        <label>
          <span>YOUR NAME</span>
          <input
            type="text"
            required
            autoComplete="name"
            placeholder="What should I call you?"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <label>
          <span>EMAIL</span>
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="Where should I reply?"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
      </div>

      <label>
        <span>WHAT IT IS ABOUT</span>
        <select value={about} onChange={(e) => setAbout(e.target.value)}>
          <option>A product to build</option>
          <option>Client work on an existing product</option>
          <option>Something onchain</option>
          <option>A role</option>
          <option>A question about one of the projects</option>
          <option>Something else</option>
        </select>
      </label>

      <label className="cform-msg">
        <span>MESSAGE</span>
        <textarea
          required
          placeholder="What are you trying to build, and by when?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>

      <div className="cform-foot">
        <button
          type="submit"
          className="btn btn-accent btn-xl"
          disabled={status === "sending" || status === "sent"}
        >
          {status === "sending" ? "Sending…" : status === "sent" ? "Sent" : "Send it"}
          <span aria-hidden="true">{status === "sent" ? "✓" : "→"}</span>
        </button>

        <p className={`cform-status ${status}`} aria-live="polite">
          {status === "idle" && (
            <>
              <Indicator status="live" /> It goes straight to my inbox. Nothing is stored
              anywhere else.
            </>
          )}
          {status === "sending" && (
            <>
              <Indicator status="building" /> Sending.
            </>
          )}
          {status === "sent" && (
            <>
              <Indicator status="live" /> It arrived. I usually reply within a day.
            </>
          )}
          {status === "error" && (
            <>
              <Indicator status="beta" />
              <span>
                That may not have reached me. Try again, or email{" "}
                <a href="mailto:allianjola@gmail.com" className="accent">
                  allianjola@gmail.com
                </a>{" "}
                directly.
              </span>
            </>
          )}
        </p>
      </div>
    </form>
  );
}
