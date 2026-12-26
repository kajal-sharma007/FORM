"use client";

import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Sun, Moon, MoveHorizontal } from "lucide-react";
import { details, explorationTools, facadeFinishes, roofHeight, type ExploreTool, type FacadeFinish } from "@/config/exploration";
import { studies, studyList, type Study, type StudyId } from "@/config/studies";
import type { SceneStatus } from "@/config/scene";
import { PlanMap, PlanPin } from "./PlanMap";

type Props = {
  study: Study;
  active: ExploreTool | null;
  status: SceneStatus;
  cutHeight: number;
  onCutHeight: (height: number) => void;
  finish: FacadeFinish;
  onFinish: (finish: FacadeFinish) => void;
  daylight: number;
  onDaylight: (hour: number) => void;
  detailIndex: number;
  onDetail: (index: number) => void;
};

function StudySection({ index, active, study, children }: {
  index: number; active: ExploreTool | null; study: Study; children: ReactNode;
}) {
  const { id, label } = explorationTools[index];
  const previous = explorationTools[index - 1];
  const next = explorationTools[index + 1];
  return (
    <section className="study-tool" id={id} data-explore={id} data-active={active === id}
      data-camera={index === 0 ? 1 : undefined} aria-labelledby={`${id}-title`} tabIndex={-1}>
      <div className="study-tool__card">
        <header className="study-tool__head">
          <p className="eyebrow">{study.name}</p>
          <h2 id={`${id}-title`}>{label}</h2>
        </header>
        {children}
        <nav className="study-tool__footer" aria-label={`${label} navigation`}>
          {previous ? <a href={`#${previous.id}`}><ArrowLeft size={14} aria-hidden="true" />{previous.label}</a>
            : <a href="#process"><ArrowLeft size={14} aria-hidden="true" />Walkthrough</a>}
          {next ? <a href={`#${next.id}`}>{next.label}<ArrowRight size={14} aria-hidden="true" /></a>
            : <a href="#contact">Start a project<ArrowRight size={14} aria-hidden="true" /></a>}
        </nav>
      </div>
    </section>
  );
}

function CompareDesigns({ study, active }: { study: Study; active: ExploreTool | null }) {
  const alternatives = studyList.filter(({ id }) => id !== study.id);
  const [other, setOther] = useState<StudyId>(alternatives[0].id);
  const [split, setSplit] = useState(50);
  const comparison = studies[other];
  return (
    <section className="design-compare" id="compare-designs" data-explore="compare-designs"
      data-active={active === "compare-designs"} aria-labelledby="compare-designs-title" tabIndex={-1}>
      <div className="design-compare__inner">
        <div className="design-compare__header">
          <div>
            <p className="eyebrow">Design studies</p>
            <h2 id="compare-designs-title">Compare Designs</h2>
            <p>Drag to compare the rooflines and footprints from the same viewpoint.</p>
          </div>
          <div className="design-compare__choices" role="group" aria-label="Choose a design to compare">
            {alternatives.map(({ id, label }) => <button key={id} type="button" aria-pressed={other === id}
              onClick={() => setOther(id)}>{label}</button>)}
          </div>
        </div>
        <div className="design-compare__image" style={{ "--compare-split": `${split}%` } as CSSProperties} data-comparison={comparison.id}>
          <Image src={`/images/${comparison.id}-compare.webp`} alt={comparison.name} fill sizes="(max-width: 800px) 100vw, 90vw" />
          <Image className="design-compare__overlay" src={`/images/${study.id}-compare.webp`} alt={study.name}
            fill sizes="(max-width: 800px) 100vw, 90vw" />
          <span className="design-compare__divider" aria-hidden="true"><i><MoveHorizontal size={18} /></i></span>
          <input className="design-compare__scrub" type="range" min="0" max="100" value={split} aria-label="Compare design split"
            aria-valuetext={`${split}% ${study.name}, ${100 - split}% ${comparison.name}`}
            onChange={(event) => setSplit(event.currentTarget.valueAsNumber)} />
        </div>
        <div className="design-compare__plans">
          {[study, comparison].map((design) => <figure key={design.id}>
            <figcaption><span className="eyebrow">{design.sheet}</span><strong>{design.name}</strong></figcaption>
            <PlanMap study={design} />
          </figure>)}
        </div>
        <nav className="study-tool__footer" aria-label="Compare Designs navigation">
          <a href="#daylight-study"><ArrowLeft size={14} aria-hidden="true" />Daylight Study</a>
          <a href="#design-details">Design Details<ArrowRight size={14} aria-hidden="true" /></a>
        </nav>
      </div>
    </section>
  );
}

function clockTime(hour: number) {
  const minutes = Math.round(hour * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function Exploration({ study, active, status, cutHeight, onCutHeight, finish, onFinish, daylight, onDaylight,
  detailIndex, onDetail }: Props) {
  const live = status === "ready";
  const studyDetails = details[study.id];
  const cutMax = roofHeight[study.id];
  const cut = Math.min(cutHeight, cutMax);
  return (
    <Fragment>
      <StudySection index={0} active={active} study={study}>
        <div className="study-tool__nav">
          <nav aria-label="Explore the design">
            {explorationTools.slice(1).map(({ id, label }) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
        </div>
        <div className="study-tool__body">
          <p>Lower a horizontal cut through the model to see how the rooms connect.</p>
          <label className="study-tool__range-label" htmlFor="cut-height"><span>Cut height</span><output aria-hidden="true">{cut.toFixed(2)} m</output></label>
          <input className="study-tool__range" id="cut-height" type="range" min=".75" max={cutMax} step=".05"
            disabled={!live} value={cut} aria-valuetext={`${cut.toFixed(2)} metres`} onChange={(event) => onCutHeight(event.currentTarget.valueAsNumber)} />
          <div className="study-tool__ticks"><span>0.75 m</span><span>Roof · {cutMax.toFixed(2)} m</span></div>
          {status === "static" && <p className="study-tool__notice">Adjusting the cut requires the live 3D view.</p>}
        </div>
      </StudySection>
      <StudySection index={1} active={active} study={study}>
        <div className="study-tool__body">
          <p>Try a finish on the exterior walls.</p>
          <div className="finish-options" role="group" aria-label="Facade finish">
            {(Object.keys(facadeFinishes) as FacadeFinish[]).map((id) => {
              const material = facadeFinishes[id];
              return <button key={id} type="button" className="finish-option" data-finish={id} aria-pressed={finish === id}
                onClick={() => onFinish(id)}>
                <span className="finish-option__sample" aria-hidden="true"
                  style={"map" in material ? { backgroundImage: `url("/textures/${material.map}-color.jpg")` } : undefined} />
                <span>{material.label}</span>
              </button>;
            })}
          </div>
          {status === "static" && <p className="study-tool__notice">The wall preview requires the live 3D view.</p>}
        </div>
      </StudySection>
      <StudySection index={2} active={active} study={study}>
        <div className="study-tool__body">
          <p>Move from sunrise to night to see how the shadows and interior lights change.</p>
          <label className="study-tool__range-label" htmlFor="daylight-time"><span>Time of day</span><output aria-hidden="true">{clockTime(daylight)}</output></label>
          <input className="study-tool__range study-tool__range--daylight" id="daylight-time" type="range" min="6" max="21" step=".25"
            disabled={!live} value={daylight} aria-valuetext={clockTime(daylight)} onChange={(event) => onDaylight(event.currentTarget.valueAsNumber)} />
          <div className="study-tool__ticks">
            <span><Sun size={13} aria-hidden="true" />06:00</span><span><Moon size={13} aria-hidden="true" />21:00</span>
          </div>
          <p className="study-tool__notice">{status === "static" ? "Adjusting daylight requires the live 3D view." : "Illustrative daylight study"}</p>
        </div>
      </StudySection>
      <CompareDesigns key={study.id} study={study} active={active} />
      <StudySection index={4} active={active} study={study}>
        <div className="study-tool__body">
          <div className="plan-interactive detail-plan">
            <PlanMap study={study} />
            {studyDetails.map(({ label, shot }, index) => <PlanPin key={label} point={[shot.target[0], shot.target[2]]}
              index={index} label={label} selected={index === detailIndex} onSelect={() => onDetail(index)} />)}
          </div>
          <div className="detail-note" aria-live="polite">
            <div key={detailIndex}>
              <h3>{studyDetails[detailIndex].label}</h3>
              <p>{studyDetails[detailIndex].note}</p>
            </div>
          </div>
        </div>
      </StudySection>
    </Fragment>
  );
}
