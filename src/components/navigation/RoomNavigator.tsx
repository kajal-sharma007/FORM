"use client";

import { useEffect, useRef, useState } from "react";
import { Map } from "lucide-react";
import type { Study } from "@/config/studies";
import { PlanMap, RoomPins } from "../sections/PlanMap";

export function RoomNavigator({ study, active }: { study: Study; active: number }) {
  const [open, setOpen] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => { if (!area.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return (
    <div className="room-navigator" ref={area} onKeyDown={(event) => {
      if (open && event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
        trigger.current?.focus();
      }
    }}>
      <button className="tour-controls__room" ref={trigger} type="button" aria-expanded={open} aria-controls="tour-floor-plan"
        aria-label={`Floor plan, currently ${study.chapters[active].room.toLowerCase()}`} onClick={() => setOpen(!open)}>
        <span><Map size={13} aria-hidden="true" />{study.chapters[active].room}</span>
        <span className="tour-controls__progress" aria-hidden="true" />
      </button>
      <div className="room-navigator__panel" id="tour-floor-plan" hidden={!open}>
        <div className="room-navigator__head"><span>Floor plan</span><span>{study.sheet}</span></div>
        <div className="plan-interactive"><PlanMap study={study} /><RoomPins study={study} active={active} onSelect={() => setOpen(false)} /></div>
      </div>
    </div>
  );
}
