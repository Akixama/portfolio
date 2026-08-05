"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");

    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("message", message);
    formData.append("_subject", `Portfolio enquiry from ${name}`);
    formData.append("_template", "table");
    formData.append("_url", "https://akixama-portfolio.allianjola.chatgpt.site/contact");

    try {
      const response = await fetch("https://formsubmit.co/ajax/allianjola@gmail.com", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });

      if (!response.ok) throw new Error("Unable to send message");

      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <main className="contactPage">
      <div className="contactNoise" aria-hidden="true" />
      <nav className="contactNav">
        <Link className="brand" href="/">aki</Link>
        <Link className="backLink" href="/">← Back home</Link>
      </nav>

      <section className="contactShell">
        <header className="contactHeader">
          <p>CONTACT</p>
          <h1>Let&apos;s Connect</h1>
          <h2>Let&apos;s talk about your next project</h2>
        </header>

        <form className="contactForm" onSubmit={sendMessage}>
          <label>
            <span>NAME</span>
            <input
              type="text"
              required
              autoComplete="name"
              placeholder="What should I call you?"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          <label>
            <span>EMAIL</span>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="How can I contact you?"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label className="messageField">
            <span>MESSAGE</span>
            <textarea
              required
              placeholder="Tell me about your project..."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </label>

          <div className="formFooter">
            <button type="submit" disabled={status === "sending" || status === "sent"}>
              {status === "sending" ? "Sending..." : status === "sent" ? "Message Sent" : "Send Message"}
              <b>{status === "sent" ? "✓" : "→"}</b>
            </button>
            <p className={`formStatus ${status}`} aria-live="polite">
              {status === "sent" && "Thank you. Your message is on its way."}
              {status === "error" && "The message could not be sent. Please try again."}
              {status === "idle" && "Your message will be delivered directly to my inbox."}
              {status === "sending" && "Sending your message securely."}
            </p>
          </div>
        </form>
      </section>
    </main>
  );
}
