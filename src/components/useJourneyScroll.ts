"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { ExploreTool } from "@/config/exploration";
import type { Journey } from "@/config/scene";
import { studies, type StudyId } from "@/config/studies";

type ScrollMark = { y: number; at: number };

export function useJourneyScroll(
  root: RefObject<HTMLElement | null>,
  journey: Journey,
  studyId: StudyId,
  reducedMotion: boolean,
  onChapter: (chapter: number) => void,
  onTool: (tool: ExploreTool | null) => void,
) {
  useEffect(() => {
    const element = root.current;
    if (!element) return;

    gsap.registerPlugin(ScrollTrigger);
    const { chapters } = studies[studyId];
    const marks = Array.from(element.querySelectorAll<HTMLElement>("[data-camera]"));
    const chapterMarks = chapters.map(({ id }) => element.querySelector<HTMLElement>(`#${id}`)!);
    const tools = Array.from(element.querySelectorAll<HTMLElement>("[data-explore]"));
    const panels = Array.from(element.querySelectorAll<HTMLElement>(".chapter-card"));
    const contact = element.querySelector<HTMLElement>("#contact")!;
    const hero = element.querySelector<HTMLElement>(".hero")!;
    const stage = element.querySelector<HTMLElement>(".journey-stage")!;
    const pageY = (item: HTMLElement) => item.getBoundingClientRect().top + window.scrollY;
    let checkpoints: ScrollMark[] = [];
    let starts: number[] = [];
    let toolStarts: number[] = [];
    let previousTool: ExploreTool | null | undefined;
    let heroEnd = 0;
    let previousChapter = -2;
    let contactY = 0;

    function measure() {
      checkpoints = marks.map((item) => ({ y: pageY(item), at: Number(item.dataset.camera) }));
      starts = chapterMarks.map(pageY);
      toolStarts = tools.map(pageY);
      heroEnd = pageY(hero) + hero.offsetHeight;
      contactY = pageY(contact);
    }

    function update(currentScroll: number) {
      let position = 0;
      for (let index = 1; index < checkpoints.length; index++) {
        const previous = checkpoints[index - 1];
        const next = checkpoints[index];
        const fraction = Math.max(0, Math.min(1, (currentScroll - previous.y) / Math.max(1, next.y - previous.y)));
        position = previous.at + (next.at - previous.at) * fraction;
        if (fraction < 1) break;
      }
      journey.setProgress(position);

      const chapter = currentScroll >= contactY - 50
        ? chapters.length
        : starts.findLastIndex((start) => currentScroll >= start - Math.min(62, window.innerHeight * 0.08));

      if (chapter !== previousChapter) {
        previousChapter = chapter;
        onChapter(chapter);
      }

      const toolIndex = currentScroll >= contactY - 50 ? -1 : toolStarts.findLastIndex((start) => currentScroll >= start - 50);
      const tool = (tools[toolIndex]?.dataset.explore as ExploreTool | undefined) ?? null;
      if (tool !== previousTool) {
        previousTool = tool;
        onTool(tool);
      }

      const index = Math.max(0,Math.min(chapter,chapters.length-1));
      const cameraProgress = position.toFixed(4);
      const loadingPhase = currentScroll > heroEnd * 0.75 ? "entered" : "initial";
      const poster = tool === "design-details" ? "interior" : tool === "material-lab" ? "materials" : position < 0.41 ? "courtyard" : position < 0.56 ? "materials" : position < 0.7 ? "courtyard" : position < 0.82 ? "interior" : "courtyard";
      const atContact = chapter === chapters.length ? "true" : "false";
      if (stage.dataset.cameraProgress !== cameraProgress) stage.dataset.cameraProgress = cameraProgress;
      if (stage.dataset.loadingPhase !== loadingPhase) stage.dataset.loadingPhase = loadingPhase;
      if (stage.dataset.poster !== poster) stage.dataset.poster = poster;
      if (stage.dataset.contact !== atContact) stage.dataset.contact = atContact;
      if (!reducedMotion) {
        const start = starts[index] ?? 0;
        const reveal = String(Math.max(0, Math.min(1, (currentScroll - start + 70) / 140)));
        const panel = panels[index];
        if (panel && panel.style.getPropertyValue("--card-reveal") !== reveal) panel.style.setProperty("--card-reveal", reveal);
      }
    }

    measure();
    update(window.scrollY);

    const scrollTrigger = ScrollTrigger.create({
      trigger: element,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => update(self.scroll()),
      onRefresh: (self) => {
        measure();
        update(self.scroll());
      },
    });

    if (reducedMotion) return () => scrollTrigger.kill();

    const lenis = new Lenis({ autoRaf: false, lerp: 0.13, smoothWheel: true, anchors: false });
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    lenis.on("scroll", ScrollTrigger.update);

    function goToAnchor(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href^='#']");
      const hash = link?.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (location.hash !== hash) history.pushState(null, "", hash);
      target.focus({ preventScroll: true });
      lenis.reset();
      lenis.scrollTo(pageY(target), { duration: 1.1, easing: (t) => 1 - (1-t)**3 });
    }

    function restoreAnchor() {
      const target = document.getElementById(location.hash.slice(1));
      lenis.reset();
      lenis.scrollTo(target ? pageY(target) : 0, { immediate: true, force: true });
    }

    element.addEventListener("click", goToAnchor);
    window.addEventListener("popstate", restoreAnchor);
    return () => {
      element.removeEventListener("click", goToAnchor);
      window.removeEventListener("popstate", restoreAnchor);
      scrollTrigger.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [root, journey, studyId, reducedMotion, onChapter, onTool]);
}
