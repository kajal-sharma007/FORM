"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, MathUtils, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from "three";
import type { CameraKey } from "@/config/camera-paths";
import type { Shot } from "@/config/exploration";
import type { Journey } from "@/config/scene";

export function CameraRig({ journey, cameraKeys, shot, comparison }: {
  journey: Journey; cameraKeys: readonly CameraKey[]; shot: Shot | null; comparison: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const transition = useRef({
    shot: null as Shot | null,
    elapsed: 1,
    position: new Vector3(),
    rotation: new Quaternion(),
    fov: 41,
    offset: new Vector3(),
    fromOffset: new Vector3(),
  });
  const rig = useMemo(() => ({
    positions: new CatmullRomCurve3(cameraKeys.map(({ position }) => new Vector3(...position))),
    targets: new CatmullRomCurve3(cameraKeys.map(({ target }) => new Vector3(...target))),
    eye: new Vector3(),
    aim: new Vector3(),
    up: new Vector3(0,1,0),
    rotation: new Matrix4(),
    start: new Quaternion(),
    end: new Quaternion(),
    output: new Quaternion(),
    priorEye: new Vector3(),
    priorAim: new Vector3(),
  }), [cameraKeys]);

  useEffect(() => {
    journey.render.add(invalidate);
    invalidate();
    return () => { journey.render.delete(invalidate); };
  }, [journey, invalidate]);

  useEffect(() => invalidate(), [shot, comparison, invalidate]);

  useFrame(({ camera, size }, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const progress = journey.progress;
    const endIndex = cameraKeys.findIndex((key, index) => index > 0 && key.at >= progress);
    const index = (endIndex > 0 ? endIndex : cameraKeys.length - 1) - 1;
    const from = cameraKeys[index];
    const to = cameraKeys[index + 1];
    const t = MathUtils.clamp((progress - from.at) / (to.at - from.at), 0, 1);
    const distance = (index + t) / (cameraKeys.length - 1);
    const isPortrait = size.width / size.height < 1.05;
    rig.positions.getPoint(distance, rig.eye);
    rig.targets.getPoint(distance, rig.aim);


    // Sample the unknown rotation on both sides of the requested position, then
    // bisect using quaternions to stabilize steep changes in pitch at the plan.
    const step = 0.00015;
    rig.positions.getPoint(Math.max(0, distance - step), rig.priorEye);
    rig.targets.getPoint(Math.max(0, distance - step), rig.priorAim);
    rig.start.setFromRotationMatrix(rig.rotation.lookAt(rig.priorEye, rig.priorAim, rig.up));
    rig.positions.getPoint(Math.min(1, distance + step), rig.priorEye);
    rig.targets.getPoint(Math.min(1, distance + step), rig.priorAim);
    rig.end.setFromRotationMatrix(rig.rotation.lookAt(rig.priorEye, rig.priorAim, rig.up));
    rig.output.slerpQuaternions(rig.start, rig.end, 0.5);
    let fov = isPortrait ? MathUtils.lerp(from.mobileFov, to.mobileFov, t) : MathUtils.lerp(from.fov, to.fov, t);
    const move = transition.current;
    if (move.shot !== shot) {
      move.shot = shot;
      move.elapsed = 0;
      move.position.copy(camera.position);
      move.rotation.copy(camera.quaternion);
      move.fov = camera.fov;
      move.fromOffset.copy(move.offset);
    }
    if (shot) {
      rig.eye.set(...shot.position);
      rig.aim.set(...shot.target);
      rig.output.setFromRotationMatrix(rig.rotation.lookAt(rig.eye, rig.aim, rig.up));
      fov = isPortrait ? shot.mobileFov : shot.fov;
    }
    move.elapsed = Math.min(1, move.elapsed + Math.min(delta || .016, .08) / .65);
    const blend = MathUtils.smootherstep(move.elapsed, 0, 1);
    camera.position.lerpVectors(move.position, rig.eye, blend);
    camera.quaternion.slerpQuaternions(move.rotation, rig.output, blend);
    camera.fov = MathUtils.lerp(move.fov, fov, blend);

    const usePanelOffset = shot && !comparison;
    move.offset.set(
      MathUtils.lerp(move.fromOffset.x, usePanelOffset && size.width > 900 ? .15 : 0, blend),
      MathUtils.lerp(move.fromOffset.y, usePanelOffset && size.width <= 900 ? .14 : 0, blend),
      0,
    );
    if (move.offset.lengthSq() > .0000001) {
      camera.setViewOffset(size.width, size.height, size.width * move.offset.x, size.height * move.offset.y, size.width, size.height);
    } else if (camera.view?.enabled) {
      camera.clearViewOffset();
    } else {
      camera.updateProjectionMatrix();
    }
    if (move.elapsed < 1) invalidate();
  }, -2);

  return null;
}
