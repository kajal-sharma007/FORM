"use client";

import { type FormEvent, useState } from "react";
import Image from "next/image";
import { chapters } from "@/config/story";

export function Contact({ studioEmail, staticImage }: { studioEmail?: string; staticImage?: string }) {
  const [message, setMessage] = useState("");

  function prepareBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const brief = [
      "FORM. project enquiry",
      "",
      `Name: ${values.get("name")}`,
      `Email: ${values.get("email")}`,
      `Scope: ${values.get("scope")}`,
      `Location: ${values.get("location") || "To be discussed"}`,
      "",
      String(values.get("brief") || ""),
    ].join("\n");
    if (studioEmail) {
      window.location.href = `mailto:${studioEmail}?subject=${encodeURIComponent("FORM. project enquiry")}&body=${encodeURIComponent(brief)}`;
      setMessage("Your enquiry is ready to send in your email app.");
      return;
    }
    const url = URL.createObjectURL(new Blob([brief], { type: "text/plain;charset=utf-8" }));
    const download = document.createElement("a");
    download.href = url;
    download.download = "form-project-brief.txt";
    download.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Your project brief is ready to share.");
  }

  return (
    <section id="contact" className="contact" data-camera={1} tabIndex={-1} aria-labelledby="contact-title">
      {staticImage && <Image src={staticImage} alt="" fill sizes="100vw" className="static-study-image" />}
      <div className="contact__sheet">
        <div className="contact__intro">
          <p className="eyebrow">Project enquiries</p>
          <h2 id="contact-title">Let’s bring it<br /><em>into focus.</em></h2>
          <p>Tell us what you’re imagining, where it might live and what matters most to you.</p>
        </div>
        <form onSubmit={prepareBrief} className="brief-form">
          <label> Name <input name="name" autoComplete="name" required maxLength={100} /></label>
          <label> Email <input name="email" type="email" autoComplete="email" required maxLength={160} /></label>
          <label> Scope <select name="scope" defaultValue="Architecture">
            <option>Architecture</option><option>Interior design</option><option>Architecture and interiors</option><option>Other enquiry</option>
          </select></label>
          <label> Project location <input name="location" maxLength={160} /></label>
          <label className="brief-form__full"> A few words about your project <textarea name="brief" rows={3} maxLength={1500} /></label>
          <div className="brief-form__full brief-form__actions">
            <button className="primary-button" type="submit">{studioEmail ? "Compose enquiry" : "Download project brief"}</button>
            <p role="status">{message}</p>
          </div>
        </form>
        <footer className="contact__footer">
          <a href="#top" className="wordmark" aria-label="FORM. home">FORM<span>.</span></a>
          <nav aria-label="Footer navigation">
            {chapters.map(({ id, name }) => <a href={`#${id}`} key={id}>{name}</a>)}
          </nav>
          <a href="#top" className="replay-link">Replay walkthrough</a>
        </footer>
      </div>
    </section>
  );
}
