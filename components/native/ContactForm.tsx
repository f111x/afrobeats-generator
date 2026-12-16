"use client";

import { useState, type FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type Subject = { value: string; label: string };

export function ContactForm({
  strings: t,
  subjects,
  endpoint,
}: {
  strings: UiStrings;
  subjects: Subject[];
  endpoint: string;
}) {
  const [status, setStatus] = useState<"idle" | "working" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("working");
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          subject: String(data.get("subject") ?? ""),
          message: String(data.get("message") ?? ""),
        }),
      });
      if (!response.ok) throw new Error(`status ${response.status}`);
      setStatus("success");
      setMessage(t.contactSent);
      form.reset();
    } catch {
      setStatus("error");
      setMessage(t.contactFailed);
    }
  }

  return (
    <form
      className="contact-form"
      data-shipsite-contact=""
      data-state={status}
      onSubmit={submit}
      noValidate
    >
      <label htmlFor="contact-name">{t.contactNameLabel}</label>
      <input id="contact-name" name="name" type="text" autoComplete="name" required />

      <label htmlFor="contact-email">{t.contactEmailLabel}</label>
      <input id="contact-email" name="email" type="email" autoComplete="email" required />

      <label htmlFor="contact-subject">{t.contactSubjectLabel}</label>
      <select id="contact-subject" name="subject" className="groove-select" defaultValue={subjects[0]?.value}>
        {subjects.map((subject) => (
          <option key={subject.value} value={subject.value}>
            {subject.label}
          </option>
        ))}
      </select>

      <label htmlFor="contact-message">{t.contactMessageLabel}</label>
      <textarea id="contact-message" name="message" required />

      <button type="submit" aria-busy={status === "working"}>
        {status === "working" ? t.contactSending : t.contactSend}
      </button>
      <p className="contact-status" data-shipsite-status="" role="status" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
