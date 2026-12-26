"use client";

import { useEffect, useState } from "react";

type IntroPhase = "loading" | "playing" | "skipped";

export function useStudioIntro(reducedMotion: boolean) {
  const [phase, setPhase] = useState<IntroPhase>("loading");

  useEffect(() => {
    const followAnchor = location.hash && location.hash !== "#top";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || followAnchor || window.scrollY > 24) {
      const frame = requestAnimationFrame(() => setPhase("skipped"));
      return () => cancelAnimationFrame(frame);
    }

    const interactions = new AbortController();
    let fontReady = false;
    let traceFinished = false;
    let disposed = false;

    function finish(nextPhase: IntroPhase) {
      if (disposed) return;
      disposed = true;
      interactions.abort();
      clearTimeout(minimum);
      clearTimeout(deadline);
      setPhase(nextPhase);
    }

    const minimum = window.setTimeout(() => {
      traceFinished = true;
      if (fontReady) finish("playing");
    }, 760);
    const deadline = window.setTimeout(() => finish("playing"), 1300);

    void document.fonts.ready.then(() => {
      fontReady = true;
      if (traceFinished) finish("playing");
    });

    const skip = () => finish("skipped");
    for (const event of ["pointerdown", "keydown", "wheel", "touchstart", "hashchange"]) {
      window.addEventListener(event, skip, { passive: true, once: true, signal: interactions.signal });
    }

    return () => {
      disposed = true;
      interactions.abort();
      clearTimeout(minimum);
      clearTimeout(deadline);
    };
  }, []);

  return reducedMotion && phase !== "loading" ? "skipped" : phase;
}

export function StudioLoader() {
  return (
    <div className="studio-loader" aria-hidden="true">
      <div className="studio-loader__mark">
        <svg viewBox="0 0 104 104" fill="none" focusable="false">
          <path className="studio-loader__guides" d="M1 52h102M52 1v102M17 17h70v70H17z" />
          <path className="studio-loader__corners" d="M1 14V1h13M90 1h13v13m0 76v13H90m-76 0H1V90" pathLength="1" />
          <path className="studio-loader__trace" d="M37 75V29h33M37 50h25" pathLength="1" />
          <circle className="studio-loader__dot" cx="69" cy="71" r="4.2" fill="currentColor" />
        </svg>
        <p>Preparing the studio</p>
        <div className="studio-loader__rule"><span /></div>
      </div>
    </div>
  );
}
