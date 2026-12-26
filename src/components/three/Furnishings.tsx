"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Group, InstancedMesh, Material, MathUtils, Matrix4, Mesh, Object3D, Plane, Texture, WebGLRenderer } from "three";
import type { Journey } from "@/config/scene";
import type { StudyId } from "@/config/studies";

const interiorIds = [
  "apartment-room","dining-table","dining-chair","double-bed","bathroom-vanity","shower-enclosure",
  "toilet","oak-kitchen-open-shelf","kitchen-base-unit-sink","cooker","carved-oak-armchair","ribbed-white-vase",
] as const;

const exteriorIds = ["olive-tree","olive-tree-distant","sun-lounger"] as const;

type Placement<T> = { id: T; position: [number,number,number]; rotation?: number; scale?: number };

const furniture: Placement<typeof interiorIds[number]>[] = [
  { id:"apartment-room",position:[-5.1,.035,1.17],scale:.96 },
  { id:"dining-table",position:[-2.17,.028,-3.57],rotation:Math.PI/2 },
  { id:"dining-chair",position:[-2.79,.028,-4.05],rotation:Math.PI/2 },
  { id:"dining-chair",position:[-2.79,.028,-3.24],rotation:Math.PI/2 },
  { id:"dining-chair",position:[-1.54,.028,-4.05],rotation:-Math.PI/2 },
  { id:"dining-chair",position:[-1.54,.028,-3.24],rotation:-Math.PI/2 },
  { id:"double-bed",position:[7.68,.034,.13],rotation:-Math.PI/2,scale:1.06 },
  { id:"bathroom-vanity",position:[7.11,.035,-4.92] },
  { id:"shower-enclosure",position:[8.51,.036,-4.62],rotation:Math.PI },
  { id:"toilet",position:[8.15,.035,-3.04],rotation:Math.PI },
  { id:"oak-kitchen-open-shelf",position:[-6.19,1.44,-5.04] },
  { id:"kitchen-base-unit-sink",position:[-2.92,.023,-4.76] },
  { id:"cooker",position:[-3.68,.023,-4.76] },
  { id:"carved-oak-armchair",position:[-3.0,.029,2.28],rotation:-2.15 },
  { id:"ribbed-white-vase",position:[-4.06,.975,-2.96],scale:1.22 },
  { id:"ribbed-white-vase",position:[6.8,.56,1.62],scale:.89 },
];

const landscape: Placement<typeof exteriorIds[number]>[] = [
  { id:"olive-tree",position:[2.0,-.14,1.55],rotation:.43,scale:.69 },
  { id:"olive-tree-distant",position:[-12.9,-.19,-1.28],rotation:2.4,scale:.91 },
  { id:"olive-tree-distant",position:[-11.8,-.2,8.36],rotation:-1.6,scale:.66 },
  { id:"olive-tree-distant",position:[12.72,-.2,-.2],rotation:-2.7,scale:.84 },
  { id:"olive-tree-distant",position:[13.84,-.2,10.01],rotation:-1.0,scale:.76 },
  { id:"olive-tree-distant",position:[-12.7,-.2,-10.4],rotation:2.7,scale:1.04 },
  { id:"olive-tree-distant",position:[-3.38,-.2,-13.8],rotation:-1.8,scale:.73 },
  { id:"olive-tree-distant",position:[4.9,-.2,-14.7],rotation:.87,scale:.89 },
  { id:"olive-tree-distant",position:[15,-.2,-11.7],rotation:1.12,scale:.93 },
  { id:"sun-lounger",position:[4.83,.005,4.95],rotation:Math.PI/2,scale:.94 },
  { id:"sun-lounger",position:[6.25,.005,4.95],rotation:Math.PI/2,scale:.94 },
];
const interiors: Record<StudyId, Placement<typeof interiorIds[number]>[]> = {
  courtyard: furniture,
  ridge: [
    { id:"apartment-room",position:[-5.46,.036,1.19],scale:.93 },
    { id:"double-bed",position:[7.29,.032,.15],rotation:-Math.PI/2,scale:.97 },
    { id:"carved-oak-armchair",position:[-3.72,.033,1.25],rotation:-2.41 },
    { id:"carved-oak-armchair",position:[3.08,.034,.05],rotation:-1.62 },
    { id:"dining-table",position:[1.84,.032,-.67],scale:.83 },
    { id:"dining-chair",position:[1.48,.033,-1.17],rotation:Math.PI,scale:.91 },
    { id:"dining-chair",position:[2.24,.033,-.16],scale:.91 },
    { id:"cooker",position:[-1.87,.025,-3.37] },
    { id:"kitchen-base-unit-sink",position:[-1.15,.025,-3.37] },
    { id:"oak-kitchen-open-shelf",position:[-6.14,1.49,-3.65],scale:.88 },
    { id:"ribbed-white-vase",position:[-3.60,.935,-1.96] },
    { id:"ribbed-white-vase",position:[7.97,.632,-1.22],scale:.74 },
  ],
  lantern: [
    { id:"apartment-room",position:[-6.67,.037,1.22],scale:.94 },
    { id:"carved-oak-armchair",position:[-4.09,.033,1.75],rotation:-2.24 },
    { id:"carved-oak-armchair",position:[5.60,.033,-1.72],rotation:.72 },
    { id:"dining-chair",position:[6.61,.032,-1.72],rotation:Math.PI },
    { id:"double-bed",position:[7.20,.033,2.38],rotation:-Math.PI/2,scale:.98 },
    { id:"kitchen-base-unit-sink",position:[-2.63,.024,-3.71] },
    { id:"oak-kitchen-open-shelf",position:[-6.14,1.55,-3.94] },
    { id:"ribbed-white-vase",position:[-4.59,.939,-1.83],scale:.78 },
    { id:"ribbed-white-vase",position:[8.19,.562,3.77] },
  ],
};

const gardens: Record<StudyId, Placement<typeof exteriorIds[number]>[]> = {
  courtyard: landscape,
  ridge: [
    { id:"olive-tree",position:[-10.5,-.635,1.84],rotation:1.42,scale:.93 },
    { id:"olive-tree-distant",position:[-12.95,-.63,6.58],rotation:.82,scale:.83 },
    { id:"olive-tree-distant",position:[11.85,-.63,4.46],rotation:-1.21,scale:.77 },
    { id:"olive-tree-distant",position:[-4.9,-.63,-9.62],rotation:.27,scale:1.03 },
    { id:"olive-tree-distant",position:[7.7,-.63,-9.74],rotation:2.45,scale:.88 },
    { id:"sun-lounger",position:[-.65,.006,4.59],rotation:Math.PI,scale:.89 },
    { id:"sun-lounger",position:[.46,.006,4.69],rotation:Math.PI,scale:.89 },
  ],
  lantern: [
    { id:"olive-tree",position:[.08,-.13,-3.32],rotation:.74,scale:.39 },
    { id:"olive-tree",position:[.44,-.13,4.43],rotation:-1.63,scale:.33 },
    { id:"olive-tree-distant",position:[-11.41,-.21,3.26],rotation:-.57,scale:.91 },
    { id:"olive-tree-distant",position:[11.16,-.21,.40],rotation:1.14,scale:.98 },
    { id:"olive-tree-distant",position:[-7.16,-.21,-8.20],rotation:.74,scale:.77 },
    { id:"olive-tree-distant",position:[5.25,-.21,-9.02],rotation:-1.03,scale:.81 },
  ],
};

const assetFiles = [...interiorIds,...exteriorIds].map((id)=>`/models/${id}.glb`);
const decoders = new WeakMap<WebGLRenderer,KTX2Loader>();

function decoder(renderer: WebGLRenderer) {
  let loader = decoders.get(renderer);
  if (!loader) {
    loader = new KTX2Loader().setTranscoderPath("/decoders/basis/").setWorkerLimit(2).detectSupport(renderer);
    decoders.set(renderer,loader);
  }
  return loader;
}

function arrange<T extends string>(
  items: Placement<T>[],
  ids: readonly T[],
  assets: { scene: Object3D }[],
) {
  const group = new Group();
  group.visible = false;
  const itemTransform = new Object3D();
  const instanceMatrix = new Matrix4();

  for (const [assetIndex, id] of ids.entries()) {
    const placements = items.filter((item) => item.id === id);
    const source = assets[assetIndex].scene;
    const farTree = id === "olive-tree-distant";
    if (placements.length > 1 && (farTree || id === "dining-chair" || id === "sun-lounger")) {
      source.updateMatrixWorld(true);
      source.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        const instances = new InstancedMesh(object.geometry,object.material,placements.length);
        instances.name = id;
        instances.castShadow = !farTree;
        instances.receiveShadow = true;
        for (const [index, item] of placements.entries()) {
          itemTransform.position.set(...item.position);
          itemTransform.rotation.y = item.rotation || 0;
          itemTransform.scale.setScalar(item.scale || 1);
          itemTransform.updateMatrix();
          instanceMatrix.multiplyMatrices(itemTransform.matrix,object.matrixWorld);
          instances.setMatrixAt(index, instanceMatrix);
        }
        instances.instanceMatrix.needsUpdate = true;
        instances.computeBoundingSphere();
        group.add(instances);
      });
      continue;
    }

    for (const item of placements) {
      const model = source.clone(true);
      if (id === "apartment-room") {
        model.getObjectByName("room")?.removeFromParent();
        model.getObjectByName("wall_sconce")?.removeFromParent();
        model.getObjectByName("pendant_lamp")?.removeFromParent();
      }
      model.name = id;
      model.position.set(...item.position);
      model.rotation.y = item.rotation || 0;
      model.scale.setScalar(item.scale || 1);
      model.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        const materials = [object.material].flat();
        object.castShadow = !materials.every((material) => material.transparent);
        object.receiveShadow = true;
      });
      group.add(model);
    }
  }
  for (const object of group.children) object.visible = false;
  return group;
}

type FurnitureLayer = { group: Group; next: number; from: number; to: number };

function revealFurniture(layer: FurnitureLayer, progress: number) {
  const { group } = layer;
  const rise = MathUtils.smoothstep(progress, layer.from, layer.to);
  group.visible = rise > .025;
  group.scale.y = Math.max(.01, rise);
  if (!group.visible || layer.next >= group.children.length) return false;

  // Spread first draw calls across frames while the assembly is still rising.
  group.children[layer.next++].visible = true;
  return true;
}

export default function Furnishings({ journey, study, sectionPlane }: { journey: Journey; study: StudyId; sectionPlane: Plane }) {
  const renderer = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);
  const assets = useLoader(GLTFLoader,assetFiles,(loader) => {
    loader.setKTX2Loader(decoder(renderer));
    loader.setMeshoptDecoder(MeshoptDecoder);
  });
  const { interior, sectionMaterials } = useMemo(() => {
    const interior = arrange(interiors[study], interiorIds, assets.slice(0, interiorIds.length));
    const sectionMaterials = new Map<Material, Material>();
    function clipped(source: Material) {
      const existing = sectionMaterials.get(source);
      if (existing) return existing;
      const material = source.clone();
      material.clippingPlanes = [sectionPlane];
      material.clipShadows = true;
      sectionMaterials.set(source, material);
      return material;
    }
    interior.traverse((object) => {
      if (object instanceof Mesh) object.material = Array.isArray(object.material) ? object.material.map(clipped) : clipped(object.material);
    });
    return { interior, sectionMaterials };
  }, [assets, study, sectionPlane]);
  const exterior = useMemo(() => arrange(gardens[study],exteriorIds,assets.slice(interiorIds.length)),[assets,study]);
  useEffect(() => () => {
    decoders.get(renderer)?.dispose();
    decoders.delete(renderer);
  }, [renderer]);
  useEffect(() => () => {
    for (const group of [interior, exterior]) {
      group.traverse((object) => { if (object instanceof InstancedMesh) object.dispose(); });
    }
    sectionMaterials.forEach((material) => material.dispose());
  }, [interior, exterior, sectionMaterials]);
  const lastProgress = useRef(-1);
  const groups = useRef<{ layers: FurnitureLayer[]; prepared: boolean } | null>(null);
  useLayoutEffect(() => {
    groups.current = { prepared: false, layers: [
      { group: exterior, next: 0, from: .07, to: .19 },
      { group: interior, next: 0, from: .115, to: .214 },
    ] };
    lastProgress.current = -1;
    return () => { groups.current = null; };
  }, [interior, exterior]);

  useEffect(() => {
    const current = groups.current;
    if (!current) return;
    const textures = new Set<Texture>();
    for (const group of [exterior, interior]) {
      group.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        for (const material of [object.material].flat()) {
          for (const value of Object.values(material)) {
            if (value instanceof Texture) textures.add(value);
          }
        }
      });
    }
    const jobs = [
      () => renderer.compile(exterior, camera, scene),
      () => renderer.compile(interior, camera, scene),
      ...Array.from(textures, (texture) => () => renderer.initTexture(texture)),
    ];

    // Prepare hidden meshes in short batches so their first visible frame does not upload everything.
    let nextJob = 0;
    const prepare = () => {
      const deadline = performance.now() + 4;
      try {
        do { jobs[nextJob++](); } while (nextJob < jobs.length && performance.now() < deadline);
      } catch {
        nextJob = jobs.length;
      }
      if (nextJob < jobs.length) {
        frame = requestAnimationFrame(prepare);
        return;
      }
      current.prepared = true;
      invalidate();
    };
    let frame = requestAnimationFrame(prepare);
    return () => cancelAnimationFrame(frame);
  }, [renderer, camera, scene, invalidate, exterior, interior]);

  useFrame(({ gl }) => {
    if (!groups.current?.prepared) return;
    const progress = journey.progress;
    for (const layer of groups.current.layers) {
      if (!revealFurniture(layer, progress)) continue;
      gl.shadowMap.needsUpdate = true;
      if (layer.next < layer.group.children.length) invalidate();
    }
    if (progress !== lastProgress.current && (progress < .23 || lastProgress.current < .23)) gl.shadowMap.needsUpdate = true;
    lastProgress.current = progress;
  }, -1);

  return <>
    <primitive object={interior} dispose={null} />
    <primitive object={exterior} dispose={null} />
  </>;
}
