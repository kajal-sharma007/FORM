"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import {
  Color, EdgesGeometry, Group, LineBasicMaterial, LineSegments, MathUtils, Mesh,
  MeshStandardMaterial, Object3D, Plane, RepeatWrapping, SRGBColorSpace, Texture,
} from "three";
import { facadeFinishes, type FacadeFinish } from "@/config/exploration";
import type { Journey } from "@/config/scene";
import textureCatalog from "@/config/textures.json";

const textureEntries = Object.entries(textureCatalog).flatMap(([material, info]) => (
  info ? Object.entries(info.maps).map(([channel, file]) => ({ material, channel, url: `/textures/${file}` })) : []
));
const textureUrls = textureEntries.map(({ url }) => url);

function prepareTexture(map: Texture, channel: string, anisotropy: number) {
  map.wrapS = map.wrapT = RepeatWrapping;
  map.anisotropy = anisotropy;
  if (channel === "color") map.colorSpace = SRGBColorSpace;
  map.needsUpdate = true;
  return map;
}

const structural = new Set(["shell","frames","glazing","joinery","fixtures"]);
const easeIn = (value: number, start: number, end: number) => MathUtils.smoothstep(value,start,end);

function assembleLevels(levels: Object3D[], progress: number, rise: number) {
  for (const level of levels) {
    const amount = level.name === "shell" ? rise
      : level.name === "frames" || level.name === "glazing" ? easeIn(progress, .09, .204)
      : easeIn(progress, .116, .224);
    level.scale.setY(Math.max(.004, amount));
    level.visible = amount > .012;
  }
}

export function ArchitecturalModel({ journey, model, doorPosition, closed, sectionPlane, facade }: {
  journey: Journey; model: string; doorPosition?: readonly [number, number, number]; closed: boolean;
  sectionPlane: Plane; facade: FacadeFinish;
}) {
  // Start the texture requests before the model read can suspend this render.
  useTexture.preload(textureUrls);
  const { scene } = useGLTF(model, false, false);
  const textures = useTexture(textureUrls);
  const invalidate = useThree((state) => state.invalidate);
  const anisotropy = useThree(({ gl }) => Math.min(8, gl.capabilities.getMaxAnisotropy()));
  const last = useRef({ progress: -1, door: 0 });
  const house = useMemo(() => {
    const root = scene.clone(true);
    const graphite = new Group();
    const outline = new LineBasicMaterial({ color: "#3d3a2e", transparent: true, depthWrite: false, opacity: 1 });
    const finish = { value: -1 };
    const materials = new Map<string, MeshStandardMaterial>();
    const labActive = { value: 0 };
    const facades: { material: MeshStandardMaterial; original: MeshStandardMaterial }[] = [];
    const lineMeshes: LineSegments[] = [];
    const assembly = new Group();
    const levels: Object3D[] = [];

    root.traverse((object) => {
      if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return;
      const source = object.material;
      const facadeWall = object.parent?.name === "shell" && source.name !== "plaster";
      const key = facadeWall ? `${source.uuid}-facade` : source.uuid;
      let material = materials.get(key);
      if (!material) {
        material = source.clone();
        if (object.parent?.name !== "ground") {
          material.clippingPlanes = [sectionPlane];
          material.clipShadows = true;
        }
        const terrain = material.name.endsWith("terrain");
        const timber = material.name === "charred-timber";
        const slate = material.name === "slate";
        const set = terrain ? "gravel" : timber ? "oak" : slate ? "concrete" : material.name;
        for (const [index, entry] of textureEntries.entries()) {
          if (entry.material !== set) continue;
          const texture = prepareTexture(textures[index], entry.channel, anisotropy);
          if (entry.channel === "color" && !terrain) {
            material.map = texture;
            material.color.lerp(new Color("white"), timber || slate ? .10 : .48);
          }
          if (entry.channel === "normal") {
            material.normalMap = texture;
            material.normalScale.setScalar(material.name === "limestone" ? .31 : material.name === "oak" ? .18 : .36);
          }
          if (entry.channel === "roughness" && material.name !== "oak" && !timber) material.roughnessMap = texture;
        }
        if (material.name !== "glass" && material.name !== "light" && material.name !== "water") {
          material.onBeforeCompile = (shader) => {
            shader.uniforms.formFinish = finish;
            shader.uniforms.formLabActive = facadeWall ? labActive : { value: 0 };
            shader.uniforms.formStone = { value: source.name === "limestone" ? 1 : 0 };
            shader.uniforms.formConcrete = { value: source.name === "concrete" ? 1 : 0 };
            shader.uniforms.formOak = { value: source.name === "oak" ? 1 : 0 };
            shader.uniforms.formBrick = { value: source.name === "brick" ? 1 : 0 };
            shader.uniforms.formTimber = { value: timber ? 1 : 0 };
            shader.uniforms.formCourtyard = { value: doorPosition ? 1 : 0 };
            shader.vertexShader = "varying vec3 formSurface;\n" + shader.vertexShader;
            shader.vertexShader = shader.vertexShader.replace("#include <worldpos_vertex>",
              "#include <worldpos_vertex>\nformSurface=(modelMatrix*vec4(transformed,1.0)).xyz;");
            shader.fragmentShader = "uniform float formFinish;\nuniform float formLabActive;\nuniform float formStone;\nuniform float formConcrete;\nuniform float formOak;\nuniform float formBrick;\nuniform float formTimber;\nuniform float formCourtyard;\nvarying vec3 formSurface;\n" + shader.fragmentShader;
            shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>", `
              #include <color_fragment>
              float finishBlend = smoothstep(formSurface.z-1.6,formSurface.z+3.2,formFinish);
              vec2 paver = formSurface.xz / vec2(.98,.69);
              paver.x += mod(floor(paver.y),2.0)*.5;
              vec2 cell = abs(fract(paver)-.5);
              float mortar = smoothstep(.486,.5,max(cell.x,cell.y));
              float variation = fract(sin(dot(floor(paver),vec2(12.9898,78.233)))*43758.5453);
              float floorMask = (1.0-step(.045,abs(formSurface.y)))*formStone;
              diffuseColor.rgb *= 1.0 + floorMask*((variation-.5)*.075 - .19*mortar);
              float course = smoothstep(.476,.5,abs(fract(formSurface.y/.285)-.5));
              float board = smoothstep(.48,.5,abs(fract(formSurface.x/.23)-.5));
              diffuseColor.rgb *= 1.0 - course*formConcrete*.09*(1.0-formLabActive);
              diffuseColor.rgb *= 1.0 - board*formOak*(1.0-step(.036,abs(formSurface.y)))*.14;
              vec2 brick = vec2((formSurface.x+formSurface.z)/.27,formSurface.y/.084);
              brick.x += mod(floor(brick.y),2.0)*.5;
              vec2 brickCell = abs(fract(brick)-.5);
              float joint = smoothstep(.46,.5,max(brickCell.x,brickCell.y));
              float brickTone = fract(sin(dot(floor(brick),vec2(41.17,27.31)))*23456.74);
              diffuseColor.rgb *= 1.0 + (1.0-formLabActive)*formBrick*((brickTone-.5)*.16-joint*.20);
              float cladding = smoothstep(.46,.5,abs(fract((formSurface.x+formSurface.z)/.172)-.5));
              diffuseColor.rgb *= 1.0 - cladding*formTimber*.21*(1.0-formLabActive);
              vec2 sofaDist = (formSurface.xz-vec2(-5.12,-.2))/vec2(1.46,.67);
              vec2 bedDist = (formSurface.xz-vec2(7.65,.11))/vec2(1.03,1.04);
              float contact = max(exp(-dot(sofaDist,sofaDist)*1.7),exp(-dot(bedDist,bedDist)*1.9));
              diffuseColor.rgb *= 1.0 - contact*.29*formCourtyard*(1.0-step(.047,abs(formSurface.y)));
              diffuseColor.rgb = mix(vec3(.74,.70,.60),diffuseColor.rgb,finishBlend);
            `);
          };
          material.customProgramCacheKey = () => "form-material-reveal-v3";
        }
        if (facadeWall) facades.push({ material, original: material.clone() });
        materials.set(key, material);
      }
      object.material = material;
      object.castShadow = !["glass","water","terrain"].includes(material.name) && object.parent?.name !== "ground";
      object.receiveShadow = material.name !== "glass";
      if (object.parent?.name === "shell" || object.parent?.name === "floor") {
        const line = new LineSegments(new EdgesGeometry(object.geometry,46), outline);
        line.renderOrder = 2;
        lineMeshes.push(line);
      }
    });

    for (const name of structural) {
      const group = root.getObjectByName(name);
      if (group) {
        levels.push(group);
        assembly.add(group);
      }
    }
    root.add(assembly);
    graphite.add(...lineMeshes);
    root.add(graphite);
    const roof = root.getObjectByName("roof");
    const door = root.getObjectByName("door");
    if (door && doorPosition) door.position.set(...doorPosition);
    function setFacade(facade: FacadeFinish) {
      const finish = facadeFinishes[facade];
      labActive.value = facade === "original" ? 0 : 1;
      const mapFor = (id: string, channel: string) => {
        const index = textureEntries.findIndex((entry) => entry.material === id && entry.channel === channel);
        return prepareTexture(textures[index], channel, anisotropy);
      };
      for (const { material, original } of facades) {
        if ("map" in finish) {
          material.color.set("white");
          material.map = mapFor(finish.map, "color");
          material.normalMap = mapFor(finish.map, "normal");
          material.normalScale.setScalar(finish.normal);
          material.roughnessMap = mapFor(finish.map, "roughness");
          material.roughness = finish.roughness;
        } else {
          material.color.copy(original.color);
          material.map = original.map;
          material.normalMap = original.normalMap;
          material.normalScale.copy(original.normalScale);
          material.roughnessMap = original.roughnessMap;
          material.roughness = original.roughness;
        }
        material.needsUpdate = true;
      }
    }

    return { root, finish, outline, graphite, roof, door, materials, facades, setFacade, lineMeshes, levels };
  }, [scene, textures, anisotropy, doorPosition, sectionPlane]);

  const currentHouse = useRef<typeof house | null>(null);
  useLayoutEffect(() => {
    currentHouse.current = house;
    return () => { currentHouse.current = null; };
  }, [house]);

  useEffect(() => {
    invalidate();
  }, [closed,invalidate]);

  useLayoutEffect(() => {
    const current = currentHouse.current;
    if (!current) return;
    current.setFacade(facade);
    invalidate();
  }, [house, facade, invalidate]);

  useEffect(() => () => {
    house.facades.forEach(({ original }) => original.dispose());
    house.materials.forEach((material) => material.dispose());
    house.lineMeshes.forEach((line) => line.geometry.dispose());
    house.outline.dispose();
  }, [house]);

  useFrame(({ gl }, delta) => {
    const house = currentHouse.current;
    if (!house) return;
    const progress = journey.progress;
    const targetGate = (1 - easeIn(progress,.92,1)) * easeIn(progress,.22,.266) * (closed && progress > .27 && progress < .38 ? 0 : 1);
    const settled = Math.abs(last.current.door - targetGate) < .002;
    const gate = last.current.progress !== progress || settled
      ? targetGate : MathUtils.damp(last.current.door,targetGate,7,Math.min(delta,.03));
    if (!settled && gate !== targetGate) invalidate();
    if (last.current.progress === progress && last.current.door === gate) return;
    const rise = Math.max(.004, easeIn(progress,.044,.201));
    const revealed = easeIn(progress,.085,.38);
    const roof = easeIn(progress, .162, .241);
    house.finish.value = -9 + revealed * 24;
    assembleLevels(house.levels,progress,rise);
    house.graphite.scale.y = rise;
    house.outline.opacity = 1 - easeIn(progress,.13,.25);
    house.graphite.visible = house.outline.opacity > .004;
    if (house.roof) {
      house.roof.visible = roof > .05;
      house.roof.position.y = 1.6 * (1-roof);
    }
    if (house.door) {
      house.door.visible = progress > .155;
      house.door.rotation.y = -gate * 1.5;
    }
    const prev = last.current.progress;
    if (prev < .27 || progress < .27 || last.current.door !== gate) gl.shadowMap.needsUpdate = true;
    last.current.progress = progress;
    last.current.door = gate;
  }, -1);

  return <primitive object={house.root} dispose={null} />;
}
