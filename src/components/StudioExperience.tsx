"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { createJourney, type LightPreset, type SceneStatus } from "@/config/scene";
import { compareShot, daylightShot, details, facadeShot, sectionShot, type ExploreTool, type FacadeFinish } from "@/config/exploration";
import { parseStudy, studies, type StudyId } from "@/config/studies";
import { StudioNavigation } from "./navigation/StudioNavigation";
import { TourControls } from "./navigation/TourControls";
import { Chapter } from "./sections/Chapter";
import { Contact } from "./sections/Contact";
import { Exploration } from "./sections/Exploration";
import { Hero } from "./sections/Hero";
import { StudioLoader, useStudioIntro } from "./sections/StudioIntro";
import { useJourneyScroll } from "./useJourneyScroll";

const ExperienceCanvas = dynamic(() => import("./three/ExperienceCanvas"), { ssr: false });
const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(listener: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

export function StudioExperience({ studioEmail }: { studioEmail?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [journey] = useState(createJourney);
  const [active, setActive] = useState(-1);
  const [selection, setSelection] = useState<{ id: StudyId; status: SceneStatus; revision: number }>({
    id: "courtyard", status: "loading", revision: 0,
  });
  const [preset, setPreset] = useState<LightPreset>("golden");
  const [tool, setTool] = useState<ExploreTool | null>(null);
  const [cutHeight, setCutHeight] = useState(1.8);
  const [finish, setFinish] = useState<FacadeFinish>("original");
  const [daylight, setDaylight] = useState(12);
  const [detailIndex, setDetailIndex] = useState(0);
  const shots = { "section-cut": sectionShot, "material-lab": facadeShot, "daylight-study": daylightShot,
    "compare-designs": compareShot, "design-details": details[selection.id][detailIndex].shot };
  const [viewOnly, setViewOnly] = useState(false);
  const [doorClosed, setDoorClosed] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => matchMedia(motionQuery).matches, () => true);
  const study = studies[selection.id];
  const displayedStatus = reducedMotion ? "static" : selection.status;
  const intro = useStudioIntro(reducedMotion);

  const changeStudy = useCallback((id: StudyId) => {
    setSelection((current) => current.id === id ? current : { id, status: "loading", revision: current.revision + 1 });
  }, []);

  useEffect(() => {
    const restoreStudy = () => changeStudy(parseStudy(new URLSearchParams(location.search).get("design")));
    const frame = requestAnimationFrame(restoreStudy);
    window.addEventListener("popstate",restoreStudy);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate",restoreStudy);
    };
  }, [changeStudy]);

  const selectStudy = (id: StudyId) => {
    if (id === selection.id) return;
    const url = new URL(location.href);
    if (id === "courtyard") url.searchParams.delete("design");
    else url.searchParams.set("design",id);
    url.hash = "";
    history.replaceState(history.state,"",url);
    changeStudy(id);
    setDoorClosed(false);
    setViewOnly(false);
  };

  const setStatus = useCallback((status: SceneStatus) => {
    setSelection((current) => current.revision === selection.revision && current.status !== status
      ? { ...current, status } : current);
  }, [selection.revision]);

  useJourneyScroll(track, journey, study.id, reducedMotion, setActive, setTool);

  return (
    <div className="studio" ref={track} data-view-only={viewOnly} data-scene-status={displayedStatus} data-light={preset} data-intro={intro} data-study={study.id} data-exploration={tool ?? undefined}>
      <StudioLoader />
      <a className="skip-link" href="#approach">Skip to studio content</a>
      <StudioNavigation active={active} exploring={tool !== null} />
      <div className="journey-stage" data-poster="courtyard" aria-hidden="true">
        <div className="journey-stage__posters" key={study.id}>
          <Image src={study.images.exterior} alt="" fill sizes="100vw" className="stage-image stage-image--courtyard" />
          <Image src={study.images.materials} alt="" fill sizes="100vw" className="stage-image stage-image--materials" />
          <Image src={study.images.interior} alt="" fill sizes="100vw" className="stage-image stage-image--interior" />
        </div>
        {!reducedMotion && displayedStatus !== "static" && (
          <ExperienceCanvas journey={journey} study={study} preset={tool === "compare-designs" ? "noon" : preset}
            shot={tool ? shots[tool] : null} comparison={tool === "compare-designs"}
            cutHeight={tool === "section-cut" ? cutHeight : undefined} facade={tool === "material-lab" ? finish : "original"}
            daylight={tool === "daylight-study" ? daylight : undefined} closed={active === 0 && doorClosed} onStatus={setStatus} />
        )}
      </div>
      <main className="story">
        <div className="story-origin" data-camera={0} />
        <Hero study={study} replaced={selection.revision > 0} onSelect={selectStudy} />
        <section className="structure" id="walkthrough" aria-labelledby="structure-title" tabIndex={-1}>
          {reducedMotion && <Image src={study.images.exterior} alt="" fill sizes="100vw" className="static-study-image" />}
          <div className="structure__start" data-camera={0.045} />
          <div className="structure__middle" data-camera={0.145} />
          <div className="structure__copy">
            <p className="eyebrow">{study.name}</p>
            <h2 id="structure-title">A drawing takes form.</h2>
            <p>{study.note}</p>
            <a className="structure__link eyebrow" href="#approach">{study.entrance}</a>
          </div>
        </section>
        {study.chapters.map((chapter, index) => <Chapter chapter={chapter} key={chapter.id}
          doorClosed={doorClosed}
          onDoorToggle={study.door && index === 0 && displayedStatus === "ready" ? () => setDoorClosed(!doorClosed) : undefined} />)}
        <Exploration study={study} active={tool} status={displayedStatus} cutHeight={cutHeight} onCutHeight={setCutHeight}
          finish={finish} onFinish={setFinish} daylight={daylight} onDaylight={setDaylight} detailIndex={detailIndex} onDetail={setDetailIndex} />
        <Contact studioEmail={studioEmail} staticImage={reducedMotion ? study.images.exterior : undefined} />
      </main>
      {!reducedMotion && !tool && (
        <TourControls active={active} study={study} journey={journey} preset={preset} status={displayedStatus} viewOnly={viewOnly}
          onLightChange={setPreset} onViewChange={setViewOnly} />
      )}
    </div>
  );
}
