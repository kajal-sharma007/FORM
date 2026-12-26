"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
import { Color, DirectionalLight, HemisphereLight, MathUtils, PointLight, Vector3 } from "three";
import { daylightStops } from "@/config/exploration";
import { lightPresets, type LightPreset } from "@/config/scene";

function lightingGoal(preset: LightPreset, hour?: number) {
  const index = hour === undefined ? 0 : Math.max(0, daylightStops.findLastIndex((stop) => stop.hour <= hour));
  const stop = daylightStops[index];
  const next = daylightStops[Math.min(index + 1, daylightStops.length - 1)];
  const from = lightPresets[hour === undefined ? preset : stop.preset];
  const to = hour === undefined ? from : lightPresets[next.preset];
  const t = hour === undefined || next === stop ? 0 : (hour - stop.hour) / (next.hour - stop.hour);
  const interpolateColor = (a: string, b: string) => new Color(a).lerp(new Color(b), t);
  const lightPosition = hour === undefined
    ? new Vector3(...from.position)
    : new Vector3(...stop.sun).lerp(new Vector3(...next.sun), t);
  return {
    sunColor: interpolateColor(from.sun, to.sun),
    lampColor: interpolateColor(from.lamp, to.lamp),
    ambientSky: interpolateColor(from.sky, to.sky),
    ambientGround: interpolateColor(from.ground, to.ground),
    lightPosition,
    skyPosition: lightPosition.clone().multiply(new Vector3(1, .46, 1)),
    intensity: MathUtils.lerp(from.intensity, to.intensity, t),
    fill: MathUtils.lerp(from.fill, to.fill, t),
    reflections: MathUtils.lerp(from.reflections, to.reflections, t),
    interior: MathUtils.lerp(from.interior, to.interior, t),
    haze: from.haze !== null && to.haze !== null ? MathUtils.lerp(from.haze, to.haze, t) : (t < .8 ? from.haze : to.haze),
  };
}

export function LightingRig({ preset, daylight, positions }: {
  preset: LightPreset; daylight?: number; positions: readonly (readonly [number, number, number])[];
}) {
  const sun = useRef<DirectionalLight>(null);
  const fill = useRef<HemisphereLight>(null);
  const lamps = useRef<Array<PointLight | null>>([]);
  const invalidate = useThree((state) => state.invalidate);
  const size = useThree((state) => state.size.width);
  const mapSize = size < 850 ? 768 : 1536;
  const goal = useMemo(() => lightingGoal(preset, daylight), [preset, daylight]);

  useEffect(() => invalidate(), [goal, invalidate]);

  useFrame(({ scene, gl }, delta) => {
    if (!sun.current || !fill.current) return;
    const needsUpdate = sun.current.position.distanceToSquared(goal.lightPosition) > .0001
      || Math.abs(sun.current.intensity - goal.intensity) > .003;
    const reflectionsChanging = scene.environment && Math.abs(scene.environmentIntensity - goal.reflections) > .003;
    const alpha = needsUpdate ? 1 - Math.exp(-Math.min(delta || .016, .035) * 6) : 1;
    sun.current.position.lerp(goal.lightPosition, alpha);
    sun.current.color.lerp(goal.sunColor, alpha);
    sun.current.intensity = MathUtils.lerp(sun.current.intensity, goal.intensity, alpha);
    fill.current.color.lerp(goal.ambientSky, alpha);
    fill.current.groundColor.lerp(goal.ambientGround, alpha);
    fill.current.intensity = MathUtils.lerp(fill.current.intensity, goal.fill, alpha);
    scene.environmentIntensity = MathUtils.lerp(scene.environmentIntensity, goal.reflections, alpha);
    if (scene.background instanceof Color) scene.background.lerp(goal.ambientSky, alpha);
    for (const lamp of lamps.current) {
      if (lamp) {
        lamp.color.lerp(goal.lampColor, alpha);
        lamp.intensity = MathUtils.lerp(lamp.intensity, goal.interior, alpha);
      }
    }
    if (needsUpdate) gl.shadowMap.needsUpdate = true;
    if (needsUpdate || reflectionsChanging) invalidate();
  });

  return (
    <>
      <color attach="background" args={[lightPresets.golden.sky]} />
      {goal.haze !== null && <Sky distance={90} sunPosition={goal.skyPosition}
        turbidity={goal.haze} rayleigh={1.7} mieCoefficient={.004} mieDirectionalG={.73} />}
      <hemisphereLight ref={fill} args={[lightPresets.golden.sky, lightPresets.golden.ground, lightPresets.golden.fill]} />
      <directionalLight ref={sun} name="Daylight" color={lightPresets.golden.sun} intensity={lightPresets.golden.intensity}
        position={lightPresets.golden.position} castShadow shadow-mapSize={[mapSize,mapSize]}
        shadow-camera-near={0.5} shadow-camera-far={34} shadow-camera-left={-12} shadow-camera-right={12}
        shadow-camera-top={12} shadow-camera-bottom={-12} shadow-normalBias={.028} shadow-bias={-.00016} />
      {positions.map((position,index) =>
        <pointLight ref={(light) => { lamps.current[index]=light; }} key={index} position={position}
          intensity={lightPresets.golden.interior} color={lightPresets.golden.lamp} decay={2} distance={7} />,
      )}
    </>
  );
}
