import type { CSSProperties } from "react";
import { roomPoints, type PlanPoint } from "@/config/exploration";
import type { Study } from "@/config/studies";

export function planPosition([x, z]: PlanPoint): CSSProperties {
  return { left: `${(280 + 24 * x) / 5.7}%`, top: `${(175 + 24 * z) / 4.05}%` };
}

export function PlanPin({ point, index, label, href, selected, onSelect }: {
  point: PlanPoint; index: number; label: string;
  href?: string; selected?: boolean; onSelect?: () => void;
}) {
  const style = planPosition(point);
  const content = <span aria-hidden="true">{index + 1}</span>;
  return href
    ? <a className="plan-pin" style={style} href={href} aria-label={label} aria-current={selected ? "location" : undefined}
        title={label} onClick={onSelect}>{content}</a>
    : <button className="plan-pin" style={style} type="button" aria-label={label} aria-pressed={selected}
        title={label} onClick={onSelect}>{content}</button>;
}

export function RoomPins({ study, active = -1, onSelect }: { study: Study; active?: number; onSelect?: () => void }) {
  return roomPoints[study.id].map((point, index) => {
    const chapter = study.chapters[index];
    return <PlanPin key={chapter.id} point={point} index={index} label={`Visit ${chapter.room.toLowerCase()}`}
      href={`#${chapter.id}`} selected={active === index} onSelect={onSelect} />;
  });
}

export function PlanMap({ study }: { study: Study }) {
  return (
    <svg className="plan-map" viewBox="55 58 570 405" aria-hidden="true">
      <polygon points={study.outline.map(([x, z]) => `${335 + 24 * x},${233 + 24 * z}`).join(" ")}
        className="plan-map__floor" />
      {study.walls.map(({ from, to }, index) => <line key={index}
        x1={335 + 24 * from[0]} x2={335 + 24 * to[0]} y1={233 + 24 * from[1]} y2={233 + 24 * to[1]} />)}
      {study.pool && <rect className="plan-map__pool" x={335 + 24 * study.pool[0]} y={233 + 24 * study.pool[1]}
        width={24 * (study.pool[2] - study.pool[0])} height={24 * (study.pool[3] - study.pool[1])} />}
    </svg>
  );
}
