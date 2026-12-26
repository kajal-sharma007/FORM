import { readFile } from "node:fs/promises";
import { createModelBuilder } from "./model-builder.mjs";

const plans = JSON.parse(await readFile(new URL("../src/config/additional-plans.json", import.meta.url), "utf8"));

function installShell(model, plan) {
  for (const wall of plan.walls) model.buildWall(wall);
  for (const { bounds, surface } of plan.areas) {
    const [x0,z0,x1,z1] = bounds;
    model.profiles("floor",surface,x0 + .009,z0 + .009,x1 - .009,z1 - .009,.014,.16,.005);
  }
}

function cabinetry(model, [x0,z0,x1,z1], front, island, finish) {
  const width = x1 - x0;
  const doors = Math.max(2,Math.round(width / .61));
  for (let i = 0; i < doors; i++) {
    const start = x0 + i * width / doors;
    const end = x0 + (i + 1) * width / doors;
    model.profiles("joinery",finish,start + .012,z0,end - .012,z1,.85,.76,.009);
    if (!island) model.profiles("joinery","bronze",start + .15,front,end - .15,front + .032,.74,.022,.004);
  }
  model.slab("joinery","limestone",model.chamfered(x0-.035,z0-.03,x1+.035,z1+.03,.035),.925,.076,.008);
}

function hangingStrip(model, [x0,z0,x1,z1], ceiling) {
  const x = (x0+x1)/2;
  for (const z of [z0,z1]) model.profiles("fixtures","bronze",x-.01,z-.01,x+.01,z+.01,ceiling,ceiling-2.29,.002);
  model.profiles("fixtures","bronze",x0-.07,z0-.09,x1+.07,z1+.09,2.31,.07,.008);
  model.profiles("fixtures","light",x0-.04,z0-.07,x1+.04,z1+.07,2.259,.017,.003);
}

function ridgeHouse(model) {
  const { profiles, rectangle, chamfered, slab, section } = model;
  slab("ground","ridge-terrain",chamfered(-45,-33,45,37,6),-.66,1.4,.02);
  slab("ground","slate",chamfered(-9.02,-4.12,8.85,5.97,.28),-.04,.62,.026);
  profiles("ground","oak",-8.54,3.414,.40,5.86,-.019,.12,.009);
  profiles("ground","oak",.40,1.61,8.8,5.86,-.019,.12,.009);
  for (let x=-8.38; x<8.76; x+=.26) {
    const z = x < .4 ? 3.42 : 1.64;
    profiles("ground","bronze",x,z,x+.009,5.842,-.008,.004,0);
  }
  for (let i=0; i<4; i++) {
    const edge = 5.94 + i*.38;
    profiles("ground","slate",-4.83-i*.15,edge,-1.58+i*.15,edge+.41,-.09-i*.145,.22,.012);
  }
  for (const [x,z] of [[-10.4,-2.1],[-11.6,5.7],[10.6,-.9],[11,6.16],[-7.1,8.3],[7.8,8.2]]) {
    slab("ground","slate",chamfered(x-.65,z-.55,x+.83,z+.59,.24),-.48,.24,.034);
  }

  const left=-8.73, ridge=-3.95, right=.83, low=3.18, high=5.82;
  for (const [start,startY,end,endY] of [[left,low,ridge,high],[ridge,high,right,low]]) {
    section("roof","zinc",[[start,startY],[end,endY],[end,endY+.155],[start,startY+.155]],-4.24,3.86,.01);
    section("roof","oak",[[start,startY-.063],[end,endY-.063],[end,endY],[start,startY]],-4.09,3.67,.005);
    for (let z=-4.12; z<3.83; z+=.51) {
      section("roof","zinc",[[start,startY+.144],[end,endY+.144],[end,endY+.181],[start,startY+.181]],z,z+.027,.003);
    }
    for (const z of [-3.56,-2.18,-.80,.58,1.96,3.24]) {
      section("roof","oak",[[start+.30,startY+.018],[end,endY-.026],[end,endY-.18],[start+.30,startY-.125]],z,z+.10,.007);
    }
  }
  section("roof","charred-timber",[[-8.25,3.153],[-3.95,5.69],[.35,3.153]],-3.87,-3.73,.006);
  section("roof","glass",[[-8.22,3.16],[-3.95,5.61],[.32,3.16]],3.38,3.41,.002);
  for (const [x,top] of [[-6.09,4.36],[-3.95,5.65],[-1.81,4.36]]) {
    profiles("roof","bronze",x-.025,3.346,x+.025,3.445,top,top-3.135,.004);
  }
  slab("roof","slate",rectangle(.49,-4.05,8.85,1.88),3.13,.26,.018);
  profiles("roof","plaster",.50,-3.82,8.57,1.63,2.884,.035,.003);
  for (let z=-3.63; z<-1.15; z+=.21) profiles("joinery","oak",8.28,z,8.39,z+.067,2.68,2.65,.005);

  cabinetry(model,[-7.92,-3.69,-2.65,-3.04],-3.045,false,"charred-timber");
  cabinetry(model,[-4.15,-2.51,-1.91,-1.62],-1.63,true,"oak");
  profiles("joinery","slate",-8.23,-.62,-7.65,1.11,2.88,2.86,.018);
  profiles("joinery","bronze",-7.64,-.19,-7.57,.68,1.18,.45,.01);
  profiles("fixtures","light",-7.563,-.13,-7.545,.62,.83,.055,.004);
  profiles("joinery","slate",-8.20,-.79,-6.88,1.29,.18,.17,.018);
  hangingStrip(model,[-3.69,-2.14,-2.42,-1.99],3.15);
  hangingStrip(model,[1.52,-.79,2.37,-.69],2.85);
  profiles("joinery","oak",7.41,-1.41,8.34,-1.02,.62,.58,.015);
}

function lanternHouse(model) {
  const { profiles, rectangle, chamfered, slab } = model;
  slab("ground","lantern-terrain",chamfered(-43,-35,43,34,5),-.23,.8,.02);
  slab("ground","limestone",chamfered(-9.6,-4.75,9.6,5.91,.35),-.046,.17,.008,[
    rectangle(-1.75,-4.30,1.75,-1.67), rectangle(-.64,2.73,1.82,5.43),
  ]);
  profiles("ground","gravel",-1.73,-4.28,1.73,-1.69,-.14,.08,.005);
  profiles("ground","gravel",-.61,2.76,1.79,5.40,-.14,.08,.005);
  for (let x=-8.9; x<8.9; x+=.66) {
    if (x>-.66 && x<1.82) continue;
    profiles("ground","bronze",x,4.31,x+.008,5.80,-.035,.004,0);
  }
  for (const [x0,x1,height] of [[-8.90,-1.72,3.64],[1.68,8.89,3.94]]) {
    slab("roof","brick",chamfered(x0,-4.29,x1,4.41,.08),height,.26,.013);
    profiles("roof","plaster",x0+.16,-4.12,x1-.16,4.25,height-.256,.031,.003);
  }
  profiles("roof","zinc",-2.03,-1.76,2.03,1.55,3.069,.113,.012);
  profiles("roof","plaster",-1.94,-1.64,1.94,1.45,2.961,.028,.004);
  for (let i=0;i<13;i++) {
    const x=4.23 + i*.31;
    profiles("joinery","brick",x,4.41,x+.10,4.83,2.98,2.97,.006);
  }
  profiles("joinery","brick",4.17,4.39,8.16,4.85,3.11,.13,.009);
  profiles("joinery","brick",4.17,4.39,8.16,4.85,.16,.16,.009);
  for (let z=-3.76; z<-1.67; z+=.26) profiles("joinery","brick",-1.76,z,-1.42,z+.085,2.84,2.80,.006);

  cabinetry(model,[-8.12,-4.0,-3.05,-3.45],-3.455,false,"oak");
  cabinetry(model,[-5.2,-2.42,-3.13,-1.57],-1.59,true,"brick");
  profiles("joinery","oak",5.93,-3.06,8.02,-2.15,.76,.065,.011);
  profiles("joinery","oak",5.96,-3.01,6.22,-2.2,.707,.686,.008);
  profiles("joinery","oak",7.73,-3.01,7.97,-2.2,.707,.686,.008);
  for (let y=.46; y<2.65; y+=.52) profiles("joinery","oak",8.1,-3.7,8.51,-.49,y,.055,.006);
  for (let z=-3.73; z<-.46; z+=.81) profiles("joinery","oak",8.15,z,8.52,z+.054,2.72,2.68,.006);
  profiles("joinery","oak",7.98,.53,8.44,1.03,.55,.50,.013);
  profiles("joinery","oak",7.98,3.53,8.44,4.02,.55,.50,.013);
  hangingStrip(model,[-4.96,-1.98,-3.31,-1.84],3.36);
  hangingStrip(model,[6.18,-2.61,7.74,-2.47],3.64);
  hangingStrip(model,[-.74,-.19,.71,-.05],2.93);
}

export async function buildAdditionalStudies() {
  const designs = [
    { id:"ridge",slug:"ridge-house",name:"Ridge House",finish:ridgeHouse },
    { id:"lantern",slug:"lantern-house",name:"Lantern House",finish:lanternHouse },
  ];
  for (const { id,slug,name,finish } of designs) {
    const model = createModelBuilder(plans[id].ceiling);
    installShell(model,plans[id]);
    finish(model);
    await model.save(new URL(`../public/models/${slug}.glb`,import.meta.url),name);
  }
}
