"use client";

import { Environment } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, lazy, type ReactNode, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ACESFilmicToneMapping, MathUtils, PCFShadowMap, Plane, Vector3 } from "three";
import { lightPresets, type Journey, type LightPreset, type SceneStatus } from "@/config/scene";
import { roofHeight, type FacadeFinish, type Shot } from "@/config/exploration";
import type { Study } from "@/config/studies";
import { ArchitecturalModel } from "./ArchitecturalModel";
import { CameraRig } from "./CameraRig";
import { LightingRig } from "./LightingRig";
import { ReflectingPool } from "./ReflectingPool";

const Furnishings = lazy(() => import("./Furnishings"));

type Props = {
  study: Study; journey: Journey; preset: LightPreset; closed?: boolean;
  shot: Shot | null; comparison: boolean; cutHeight?: number; facade: FacadeFinish; daylight?: number;
  onStatus: (status: SceneStatus) => void;
};

class SceneBoundary extends Component<{ children: ReactNode; onStatus?: Props["onStatus"] }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onStatus?.("static"); }
  render() { return this.state.failed ? null : this.props.children; }
}

function Unavailable({ onStatus }: Pick<Props, "onStatus">) {
  useEffect(() => { onStatus("static"); }, [onStatus]);
  return null;
}

function SceneStatusReporter({ onStatus }: Pick<Props, "onStatus">) {
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    let disposed = false;
    function lost(event: Event) {
      event.preventDefault();
      onStatus("static");
    }
    gl.domElement.addEventListener("webglcontextlost", lost);
    const warmUp = requestAnimationFrame(() => {
      if (disposed) return;
      try {
        gl.compile(scene,camera);
        gl.shadowMap.needsUpdate = true;
        invalidate();
        onStatus("ready");
      } catch {
        onStatus("static");
      }
    });
    return () => {
      disposed = true;
      cancelAnimationFrame(warmUp);
      gl.domElement.removeEventListener("webglcontextlost", lost);
    };
  }, [gl,scene,camera,invalidate,onStatus]);
  return null;
}

function FrameBudget({ host, journey, limit, onResolutionChange }: {
  host: React.RefObject<HTMLDivElement | null>;
  journey: Journey;
  limit: number;
  onResolutionChange: (dpr: number) => void;
}) {
  const measurements = useRef({ previous: -1, slow: 0, fast: 0, frame: 0 });
  useFrame(({ gl, viewport }, delta) => {
    const data = measurements.current;
    const current = journey.progress;
    if (data.previous >= 0 && data.previous !== current) {
      const ceiling = Math.min(devicePixelRatio || 1, limit);
      data.slow = delta > .026 ? data.slow + 1 : Math.max(0, data.slow - 1);
      data.fast = delta < .019 ? data.fast + 1 : 0;
      if (data.slow >= 8 && viewport.dpr > .82) {
        onResolutionChange(Math.max(.8, viewport.dpr - .18));
        data.slow = 0;
      }
      if (data.fast >= 120 && viewport.dpr < ceiling) {
        onResolutionChange(Math.min(ceiling, viewport.dpr + .1));
        data.fast = 0;
      }
    }
    data.previous = current;
    if (host.current && (data.frame++ % 8 === 0)) {
      host.current.setAttribute("data-draw-calls", String(gl.info.render.calls));
      host.current.setAttribute("data-triangles", String(gl.info.render.triangles));
      host.current.setAttribute("data-textures", String(gl.info.memory.textures));
      host.current.setAttribute("data-programs", String(gl.info.programs?.length ?? 0));
      host.current.setAttribute("data-dpr", viewport.dpr.toFixed(2));
    }
  });
  return null;
}

const subscribeViewport = (listener: () => void) => {
  window.addEventListener("resize", listener);
  return () => window.removeEventListener("resize", listener);
};

function renderResolutionLimit() {
  const viewportPixels = Math.max(1, innerWidth * innerHeight);
  const displayLimit = innerWidth <= 800 ? 1.18 : 1.65;
  return Math.max(.8, Math.min(displayLimit, Math.sqrt(2_300_000 / viewportPixels)));
}

function SectionHeight({ plane, height }: { plane: Plane; height: number }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [height, invalidate]);

  useFrame(({ gl }, delta) => {
    const remaining = Math.abs(plane.constant - height);
    if (remaining === 0) return;
    const next = remaining < .01 ? height : MathUtils.damp(plane.constant, height, 9, Math.min(delta || .016, .065));
    plane.set(plane.normal, next);
    gl.shadowMap.needsUpdate = true;
    if (plane.constant !== height) invalidate();
  }, -3);

  return null;
}

function Scene({ journey, study, preset, closed = false, shot, comparison, cutHeight, facade, daylight, onStatus }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const sectionPlane = useMemo(() => new Plane(new Vector3(0, -1, 0), 6.5), []);
  const resolutionLimit = useSyncExternalStore(subscribeViewport, renderResolutionLimit, () => 1);
  const [adaptiveDpr, setAdaptiveDpr] = useState(1.65);
  const [loadDetails, setLoadDetails] = useState(false);
  const reportStatus = useCallback((status: SceneStatus) => {
    onStatus(status);
    if (status === "ready") setLoadDetails(true);
  }, [onStatus]);

  return (
    <div className="experience-canvas" ref={host} data-testid="experience-canvas" data-model={study.model}>
      <Canvas frameloop="demand" dpr={[.8, Math.min(resolutionLimit, adaptiveDpr)]} shadows={{ type: PCFShadowMap }}
        camera={{ position: [0, 26, 1.9], fov: 41, near: .07, far: 120 }}
        gl={{ alpha: false, antialias: true, powerPreference: "high-performance", toneMapping: ACESFilmicToneMapping }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true;
          gl.toneMappingExposure = 1.13;
          gl.transmissionResolutionScale = .64;
          gl.shadowMap.autoUpdate = false;
          gl.shadowMap.needsUpdate = true;
        }}>
        <CameraRig journey={journey} cameraKeys={study.route} shot={shot} comparison={comparison} />
        <SectionHeight plane={sectionPlane} height={cutHeight === undefined ? 6.5 : Math.min(cutHeight, roofHeight[study.id])} />
        <FrameBudget host={host} journey={journey} limit={resolutionLimit} onResolutionChange={setAdaptiveDpr} />
        <LightingRig preset={preset} daylight={daylight} positions={study.lighting} />
        <Suspense key={study.id} fallback={null}>
          <ArchitecturalModel journey={journey} model={study.model} doorPosition={study.door} closed={closed} sectionPlane={sectionPlane} facade={facade} />
          {study.pool && <ReflectingPool journey={journey} bounds={study.pool} />}
          <SceneStatusReporter onStatus={reportStatus} />
          {loadDetails && (
            <SceneBoundary>
              <Suspense fallback={null}>
                <Furnishings journey={journey} study={study.id} sectionPlane={sectionPlane} />
              </Suspense>
            </SceneBoundary>
          )}
        </Suspense>
        {loadDetails && (
          <SceneBoundary>
            <Suspense fallback={null}>
              <Environment files="/environments/autumn-field.hdr" environmentIntensity={lightPresets.golden.reflections} />
            </Suspense>
          </SceneBoundary>
        )}
      </Canvas>
    </div>
  );
}

function canRenderWebGL() {
  try { return typeof WebGL2RenderingContext !== "undefined" && Boolean(document.createElement("canvas").getContext("webgl2")); }
  catch { return false; }
}

export default function ExperienceCanvas(props: Props) {
  const [supported] = useState(canRenderWebGL);
  return supported ? <SceneBoundary onStatus={props.onStatus}><Scene {...props} /></SceneBoundary>
    : <Unavailable onStatus={props.onStatus} />;
}
