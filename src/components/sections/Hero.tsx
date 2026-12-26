import { ArrowDown, Plus } from "lucide-react";
import type { Study, StudyId } from "@/config/studies";
import { BlueprintPicker } from "./BlueprintPicker";
import { DrawingSheet } from "./DrawingSheet";

export function Hero({ study, replaced, onSelect }: { study: Study; replaced: boolean; onSelect: (id: StudyId) => void }) {
  return (
    <section id="top" className="hero" tabIndex={-1} aria-labelledby="hero-title">
      <div className="hero__layout">
        <div className="hero__copy">
          <div className="eyebrow hero__eyebrow"><span /> Architecture &amp; interior design</div>
          <h1 id="hero-title">
            <span className="hero__line"><span>From</span></span>{" "}
            <span className="hero__line"><span>imagination</span></span>{" "}
            <span className="hero__line hero__line--italic"><span>to existence.</span></span>
          </h1>
          <p className="hero__description">We design spaces that bring architecture, material, light and human experience together.</p>
          <a href="#walkthrough" className="primary-button hero__action">
            <span className="hero__action-icon"><ArrowDown aria-hidden="true" size={16} /></span>
            Enter the walkthrough
          </a>
        </div>
        <div className="hero__preview">
          <div className="hero__plate">
            <Plus className="hero__registration hero__registration--top" aria-hidden="true" size={18} strokeWidth={1} />
            <DrawingSheet key={study.id} study={study} replaced={replaced} />
            <Plus className="hero__registration hero__registration--bottom" aria-hidden="true" size={18} strokeWidth={1} />
          </div>
          <BlueprintPicker selected={study.id} onSelect={onSelect} />
        </div>
      </div>
      <div className="hero__foot">
        <span><span className="hero__foot-mark" /> {study.name}</span>
        <span>From drawing to dwelling</span>
        <a href="#walkthrough">Scroll to explore <ArrowDown aria-hidden="true" size={13} /></a>
      </div>
    </section>
  );
}
