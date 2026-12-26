import { readFile } from "node:fs/promises";
import { LatheGeometry, Vector2 } from "three";
import { createModelBuilder } from "./model-builder.mjs";
import { buildAdditionalStudies } from "./build-studies.mjs";

const plan = JSON.parse(await readFile(new URL("../src/config/floor-plan.json", import.meta.url), "utf8"));
const { batch, buildWall, chamfered, profiles, rectangle, slab, save } = createModelBuilder(plan.ceiling);

for (const wall of plan.walls) buildWall(wall);

const footprint = [[-9,-5.58],[9.48,-5.58],[9.48,4.49],[4.29,4.49],[4.29,-2.38],[-.62,-2.38],[-.62,4.49],[-9,4.49]];
slab("roof","concrete",footprint,3.49,.37,.022);
const canopy = [[-9.08,3.82],[-.65,3.82],[-.65,4.96],[-.89,5.19],[-8.92,5.19],[-9.08,5.02]];
slab("roof","concrete",canopy,3.47,.32,.018);
slab("roof","plaster",footprint,3.124,.031,.003);
profiles("roof","bronze",-8.89,4.68,-.85,4.715,3.144,.029,.003);

const groundContour = chamfered(-44,-38,47,40,6);
slab("ground","terrain",groundContour,-.22,.8,.02);
const courtyardCutout = chamfered(.92,.46,3.08,2.65,.18);
const poolCutout = rectangle(...plan.pool);
const terrace = chamfered(-10.5,-6,10.65,9.2,.58);
slab("ground","limestone",terrace,-.035,.16,.006,[courtyardCutout,poolCutout]);
slab("ground","gravel",courtyardCutout,-.12,.07,.005);
slab("ground","water",poolCutout,-.083,.012,0);
slab("ground","limestone",rectangle(-2.7,5.55,9.08,5.8),.005,.13,.008);
slab("ground","limestone",rectangle(-2.7,8.10,9.08,8.35),.005,.13,.008);
slab("ground","limestone",rectangle(-2.70,5.80,-2.4,8.10),.005,.13,.008);
slab("ground","limestone",rectangle(8.8,5.80,9.08,8.10),.005,.13,.008);
for (let step=0; step<3; step++) profiles("ground","limestone",-2.39+step*.34,5.85,-2.07+step*.34,7.02,-.1-step*.05,.13,.002);

// Joint lines stop at the planted court and pool cutouts.
for (let z=-4.68; z<8.96; z+=.83) {
  if (z>=5.55 && z<=8.35) continue;
  const ranges = z>=.46 && z<=2.65 ? [[-10.2,.92],[3.08,10.3]] : [[-10.2,10.3]];
  for (const [a,b] of ranges) profiles("ground","gravel",a,z,b,z+.005,-.025,.006,.001);
}
for (const area of plan.areas) {
  const [x0,z0,x1,z1] = area.bounds;
  profiles("floor",area.surface,x0+.04,z0+.04,x1-.04,z1-.04,.012,.1,.004);

}

for (let i=0; i<19; i++) {
  const x = 4.77+i*.209;
  profiles("joinery","oak",x,4.35,x+.063,4.52,2.93,2.921,.006);
}
for (let i=0; i<21; i++) {
  const z = -2.22+i*.227;
  profiles("joinery","oak",8.88,z,9.01,z+.104,3.03,3.012,.005);
}
for (let i=0; i<8; i++) {
  const x=-8.03+i*.47;
  profiles("joinery","oak",x,-5.05,x+.459,-4.48,.89,.79,.012);
  profiles("joinery","bronze",x+.09,-4.483,x+.37,-4.45,.78,.025,.005);
}
profiles("joinery","bronze",-8.07,-5.06,-4.25,-4.51,.115,.10,.005);
profiles("joinery","limestone",-8.09,-5.09,-4.23,-4.43,.943,.06,.015);
slab("joinery","oak",chamfered(-4.85,-3.32,-2.91,-2.58,.055),.872,.792,.012);
slab("joinery","limestone",chamfered(-4.91,-3.39,-2.85,-2.50,.08),.955,.09,.018);
profiles("joinery","oak",6.6,-2.3,7.02,-1.85,.54,.46,.018);
profiles("joinery","oak",6.6,1.38,7.02,1.83,.54,.46,.018);

for (const [x,z] of [[-2.6,-3.6],[-2.6,-2.9],[-5.2,1.25],[6.72,1.62]]) {
  profiles("fixtures","bronze",x-.013,z-.014,x+.013,z+.014,3.10,.55,.003);
  const shade = new LatheGeometry([
    new Vector2(.252,0), new Vector2(.263,.024), new Vector2(.255,.07), new Vector2(.21,.12),
    new Vector2(.15,.167),new Vector2(.061,.198),new Vector2(.035,.205),
  ], 26);
  shade.translate(x,2.35,z);
  batch("fixtures","bronze",shade);
  profiles("fixtures","light",x-.13,z-.13,x+.13,z+.13,2.379,.025,.012);
}

slab("door","oak",rectangle(0,-.034,2.055,.038),2.747,2.727,.011);
profiles("door","bronze",1.83,.034,1.86,.124,1.13,.30,.007);
profiles("door","bronze",1.83,-.12,1.86,-.034,1.13,.30,.007);

for (const [x,z,angle] of [[-8.3,10.6,0],[-6.5,12.3,.1],[7.1,10.62,.12],[8.4,-7.6,.14],[-6.1,-7.51,.12]]) {
  const bounds = chamfered(x-1.12,z-.5,x+1.12,z+.5,angle || .07);
  slab("ground","gravel",bounds,-.169,.21,.023);
}

await save(new URL("../public/models/courtyard-house.glb", import.meta.url), "Courtyard House");
await buildAdditionalStudies();
