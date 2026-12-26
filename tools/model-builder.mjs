import { writeFile } from "node:fs/promises";
import { ExtrudeGeometry, Group, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Path, Scene, Shape } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";

function countTriangles(object) {
  let count = 0;
  object.traverse((child) => {
    if (child.isMesh) count += child.geometry.getAttribute("position").count / 3;
  });
  return count;
}

export function createModelBuilder(ceiling) {
  const scene = new Scene();
  const materials = {
    slate: new MeshStandardMaterial({ name: "slate", color: "#5c605c", roughness: .94 }),
    "charred-timber": new MeshStandardMaterial({ name: "charred-timber", color: "#4e4840", roughness: .89 }),
    zinc: new MeshStandardMaterial({ name: "zinc", color: "#505756", metalness: .48, roughness: .57 }),
    brick: new MeshStandardMaterial({ name: "brick", color: "#ac6851", roughness: .91 }),
    "ridge-terrain": new MeshStandardMaterial({ name: "ridge-terrain", color: "#6b765d", roughness: 1 }),
    "lantern-terrain": new MeshStandardMaterial({ name: "lantern-terrain", color: "#8e866c", roughness: 1 }),
    concrete: new MeshStandardMaterial({ name: "concrete", color: "#c4ae95", roughness: 0.84 }),
    limestone: new MeshStandardMaterial({ name: "limestone", color: "#d5c6a6", roughness: 0.74 }),
    plaster: new MeshStandardMaterial({ name: "plaster", color: "#e6dfcf", roughness: 0.88 }),
    bronze: new MeshStandardMaterial({ name: "bronze", color: "#36322b", metalness: 0.72, roughness: 0.38 }),
    oak: new MeshStandardMaterial({ name: "oak", color: "#ae8b67", roughness: 0.79 }),
    gravel: new MeshStandardMaterial({ name: "gravel", color: "#9c8b71", roughness: 0.96 }),
    terrain: new MeshStandardMaterial({ name: "terrain", color: "#847859", roughness: 1 }),
    paper: new MeshStandardMaterial({ name: "paper", color: "#dfd6bc", roughness: 0.95 }),
    light: new MeshStandardMaterial({ name: "light", color: "#ffe7c5", emissive: "#ffd6a3", emissiveIntensity: 0.7 }),
    glass: new MeshPhysicalMaterial({ name: "glass", color: "#a8bdab", transparent: true,
      opacity: 0.19, roughness: 0.17, metalness: 0.12, depthWrite: false }),
    water: new MeshPhysicalMaterial({ name: "water", color: "#4c665a", metalness: 0.21,
      roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.14 }),
  };
  const batches = new Map();

  function polygon(points, ShapeClass = Shape) {
    const [first, ...rest] = points;
    const path = new ShapeClass();
    path.moveTo(...first);
    rest.forEach((point) => path.lineTo(...point));
    path.closePath();
    return path;
  }

  function rectangle(x0, z0, x1, z1) {
    return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  }

  function chamfered(x0, z0, x1, z1, c = 0.12) {
    return [[x0+c,z0],[x1-c,z0],[x1,z0+c],[x1,z1-c],[x1-c,z1],[x0+c,z1],[x0,z1-c],[x0,z0+c]];
  }

  function batch(group, material, geometry) {
    geometry.clearGroups();
    const uv = geometry.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .48, uv.getY(i) * .48);
    const key = group + ":" + material;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(geometry.index ? geometry.toNonIndexed() : geometry);
  }

  function slab(group, material, points, top, depth, bevel = 0.012, holes = []) {
    const shape = polygon(points.map(([x, z]) => [x, -z]));
    shape.holes = holes.map((hole) => polygon(hole.map(([x, z]) => [x, -z]), Path));
    const geometry = new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel,
      bevelThickness: bevel, bevelSegments: 1, steps: 1, curveSegments: 16 });
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, top - depth, 0);
    batch(group, material, geometry);
  }

  function profiles(group, material, x0, z0, x1, z1, top, depth, bevel) {
    slab(group, material, rectangle(x0,z0,x1,z1), top, depth, bevel);
  }

  function wallFace(wall, length, x0, x1, y0, y1, material, group = "shell", thickness = .23, setback = 0) {
    if (x1 - x0 < .002 || y1 - y0 < .002) return;
    const bevel = Math.min(.009, (x1-x0)*.12, (y1-y0)*.12, thickness*.16);
    const geometry = new ExtrudeGeometry(polygon(rectangle(x0, y0, x1, y1)), {
      depth: thickness, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, steps: 1,
    });
    const dx = (wall.to[0]-wall.from[0])/length;
    const dz = (wall.to[1]-wall.from[1])/length;
    geometry.translate(0,0,-thickness/2+setback);
    geometry.applyMatrix4(new Matrix4().set(
      dx,0,-dz,wall.from[0],
      0,1,0,0,
      dz,0,dx,wall.from[1],
      0,0,0,1
    ));
    batch(group, material, geometry);
  }

  function buildWall(wall) {
    const length = Math.hypot(wall.to[0]-wall.from[0],wall.to[1]-wall.from[1]);
    const height = wall.height ?? ceiling;
    let cursor = 0;
    for (const [from, to, bottom, top, kind, panes] of wall.openings) {
      wallFace(wall,length,cursor,from,0,height,wall.material);
      wallFace(wall,length,from,to,0,bottom,wall.material);
      wallFace(wall,length,from,to,top,height,wall.material);
      wallFace(wall,length,from,to,top-.055,top,"bronze","frames",.11);
      wallFace(wall,length,from,to,bottom,bottom+.032,"bronze","frames",.12);
      wallFace(wall,length,from,from+.05,bottom,top,"bronze","frames",.12);
      wallFace(wall,length,to-.05,to,bottom,top,"bronze","frames",.12);
      if (kind === "glass") {
        const width = (to-from) / panes;
        for (let i = 0; i < panes; i++) {
          const a = from + i*width;
          const b = a + width;
          wallFace(wall,length,a+.052,b-.042,bottom+.037,top-.055,"glass","glazing",.012);
          if (i < panes-1) wallFace(wall,length,b-.035,b+.028,bottom,top,"bronze","frames",.10);
        }
      }
      cursor = to;
    }
    wallFace(wall,length,cursor,length,0,height,wall.material);

  }

  function section(group, material, points, nearZ, farZ, bevel = .005) {
    const geometry = new ExtrudeGeometry(polygon(points), {
      depth: farZ - nearZ, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel,
      bevelSegments: 1, steps: 1, curveSegments: 8,
    });
    geometry.translate(0,0,nearZ);
    batch(group, material, geometry);
  }

  async function save(target, label) {
    for (const [key,geometries] of batches) {
      const [name, material] = key.split(":");
      let group = scene.getObjectByName(name);
      if (!group) {
        group = new Group();
        group.name = name;
        scene.add(group);
      }
      const geometry = mergeGeometries(geometries);
      const mesh = new Mesh(geometry, materials[material]);
      mesh.name = name + "_" + material;
      group.add(mesh);
      geometries.forEach((item)=>item.dispose());
    }

    globalThis.FileReader ??= class {
      async readAsArrayBuffer(blob) {
        this.result = await blob.arrayBuffer();
        this.onloadend?.();
      }
    };
    const binary = await new GLTFExporter().parseAsync(scene, { binary: true, onlyVisible: false });
    await writeFile(target, Buffer.from(binary));
    const triangles = scene.children.reduce((total, group) => total + countTriangles(group), 0);
    console.log(`${label}: ${triangles.toLocaleString()} triangles and ${Math.round(binary.byteLength/1024)} KiB`);
  }

  return { batch, buildWall, chamfered, profiles, rectangle, section, slab, save };
}
