"use client";

import { ChevronLeft, ChevronRight, Layers3 } from "lucide-react";
import type { Journey, LightPreset, SceneStatus } from "@/config/scene";
import type { Study } from "@/config/studies";
import { LightingMenu } from "./LightingMenu";
import { RoomNavigator } from "./RoomNavigator";

type Props = {
  study: Study;
  journey: Journey;
  active: number;
  preset: LightPreset;
  status: SceneStatus;
  viewOnly: boolean;
  onLightChange: (light: LightPreset) => void;
  onViewChange: (viewOnly: boolean) => void;
};

export function TourControls({ active, study, journey, preset, status, viewOnly, onLightChange, onViewChange }: Props) {
  const { chapters } = study;
  const chapter = chapters[active];
  if (!chapter) return null;
  const previous = active > 0 ? chapters[active - 1].id : "top";
  const next = active < chapters.length - 1 ? chapters[active + 1].id : "section-cut";

  return (
    <div className="tour-controls">
      {status === "loading" && <span className="tour-controls__light-status" role="status">Preparing the 3D scene</span>}
      {status === "ready" && <LightingMenu preset={preset} onChange={onLightChange} />}
      <nav className="tour-controls__chapters" aria-label="Walkthrough stops">
        <a href={`#${previous}`} aria-label="Previous stop"><ChevronLeft size={18} aria-hidden="true" /></a>
        <RoomNavigator study={study} active={active} journey={journey} />
        <a href={`#${next}`} aria-label="Next stop"><ChevronRight size={18} aria-hidden="true" /></a>
      </nav>
      <button className="tour-controls__toggle" type="button" aria-label={viewOnly ? "Show chapter" : "View room"} aria-pressed={viewOnly} onClick={() => onViewChange(!viewOnly)}>
        <Layers3 size={14} aria-hidden="true" /><span>{viewOnly ? "Show chapter" : "View room"}</span>
      </button>
    </div>
  );
}
