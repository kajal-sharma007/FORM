"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronUp, Sun } from "lucide-react";
import { lightPresets, type LightPreset } from "@/config/scene";

const presets = Object.keys(lightPresets) as LightPreset[];

export function LightingMenu({ preset, onChange }: { preset: LightPreset; onChange: (preset: LightPreset) => void }) {
  const menuId = useId();
  const control = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const label = lightPresets[preset].label;

  useEffect(() => {
    if (!open) return;
    const current = menu.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]');
    current?.focus({ preventScroll: true });
    current?.scrollIntoView({ block: "nearest" });

    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !control.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === "Tab") {
      close();
      return;
    }

    const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    const index = options.findIndex((option) => option === document.activeElement);
    let next: HTMLButtonElement;
    switch (event.key) {
      case "ArrowDown": next = options[(index + 1) % options.length]; break;
      case "ArrowUp": next = options[(index - 1 + options.length) % options.length]; break;
      case "Home": next = options[0]; break;
      case "End": next = options[options.length - 1]; break;
      default: return;
    }
    event.preventDefault();
    next?.focus({ preventScroll: true });
    next?.scrollIntoView({ block: "nearest" });
  }

  return (
    <div className="lighting-control" ref={control} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button className="lighting-trigger" type="button" ref={trigger}
        aria-label={`Lighting presets, ${label} selected`} aria-haspopup="menu" aria-expanded={open} aria-controls={menuId}
        onClick={() => setOpen(!open)} onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}>
        <Sun size={15} aria-hidden="true" />
        <span>{label}</span>
        <ChevronUp className="lighting-trigger__chevron" size={14} aria-hidden="true" />
      </button>
      <div className="lighting-menu" id={menuId} ref={menu} role="menu" aria-label="Lighting presets"
        data-lenis-prevent hidden={!open} onKeyDown={navigate}>
        {presets.map((id) => (
          <button className="lighting-menu__option" key={id} type="button" role="menuitemradio"
            aria-checked={id === preset} tabIndex={-1} onClick={() => {
              onChange(id);
              close();
            }}>
            <span className="lighting-menu__swatch" style={{ backgroundColor: lightPresets[id].swatch }} aria-hidden="true" />
            <span>{lightPresets[id].label}</span>
            {id === preset && <Check className="lighting-menu__check" size={15} aria-hidden="true" />}
          </button>
        ))}
      </div>
    </div>
  );
}
