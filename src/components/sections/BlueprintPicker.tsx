import { studyList, type Study, type StudyId } from "@/config/studies";

function PlanThumbnail({ study }: { study: Study }) {
  const perimeter = study.outline.map(([x,z]) => `${x},${z}`).join(" ");
  return (
    <svg viewBox="-10 -5.8 20 13.9" className="blueprint-option__plan" fill="none" aria-hidden="true" focusable="false">
      <polygon points={perimeter} fill="currentColor" fillOpacity=".08" stroke="currentColor" strokeWidth=".37" strokeLinejoin="round" />
      {study.walls.map(({from,to},index) => (
        <path key={index} d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} stroke="currentColor" strokeWidth=".19" />
      ))}
      {study.pool && <rect x={study.pool[0]} y={study.pool[1]} width={study.pool[2] - study.pool[0]}
        height={study.pool[3] - study.pool[1]} stroke="currentColor" strokeWidth=".23" />}
    </svg>
  );
}

export function BlueprintPicker({ selected, onSelect }: { selected: StudyId; onSelect: (id: StudyId) => void }) {
  return (
    <div className="blueprint-picker">
      <p className="eyebrow blueprint-picker__label" id="blueprint-picker-label">Choose a blueprint</p>
      <div className="blueprint-picker__options" role="group" aria-labelledby="blueprint-picker-label">
        {studyList.map((study) => (
          <button className="blueprint-option" type="button" key={study.id} aria-pressed={selected === study.id}
            aria-label={study.name} onClick={() => onSelect(study.id)}>
            <PlanThumbnail study={study} />
            <span>{study.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
