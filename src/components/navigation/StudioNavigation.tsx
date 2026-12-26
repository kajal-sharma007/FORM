"use client";

import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { chapters } from "@/config/story";

export function StudioNavigation({ active, exploring }: { active: number; exploring: boolean }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      <a href="#top" className="wordmark" aria-label="FORM. home" onClick={() => setOpen(false)}>FORM<span>.</span></a>
      <nav aria-label="Studio navigation" className="desktop-nav">
        {chapters.map(({ id, name }, index) => (
          <a key={id} href={`#${id}`} aria-current={!exploring && active === index ? "location" : undefined}>{name}</a>
        ))}
        <a href="#section-cut" aria-current={exploring ? "location" : undefined}>Explore</a>
      </nav>
      <a href="#contact" className="header-contact" aria-current={active === chapters.length ? "location" : undefined}>Start a project</a>
      <button ref={toggle} className="menu-button" type="button" aria-controls="mobile-navigation" aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        {open ? <X aria-hidden="true" size={19} /> : <Menu aria-hidden="true" size={19} />}
        <span>{open ? "Close" : "Menu"}</span>
      </button>
      <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobile studio navigation" hidden={!open}>
        {chapters.map(({ id, name }, index) => (
          <a key={id} href={`#${id}`} aria-current={!exploring && active === index ? "location" : undefined} onClick={() => setOpen(false)}>{name}</a>
        ))}
        <a href="#section-cut" aria-current={exploring ? "location" : undefined} onClick={() => setOpen(false)}>Explore</a>
        <a href="#contact" onClick={() => setOpen(false)}>Start a project</a>
      </nav>
    </header>
  );
}
