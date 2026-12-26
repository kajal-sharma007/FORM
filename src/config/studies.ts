import { cameraKeys, type CameraKey } from "./camera-paths";
import courtyard from "./floor-plan.json";
import additional from "./additional-plans.json";
import { chapters, poster } from "./story";
import { lanternCamera, ridgeCamera } from "./study-cameras";

export type StudyId = "courtyard" | "ridge" | "lantern";
type Point = readonly [number, number];
type Bounds = readonly [number, number, number, number];
export type PlanWall = {
  from: readonly number[];
  to: readonly number[];
  openings: readonly (readonly (number | string)[])[];
};
export type StudyPlan = {
  site: readonly number[];
  outline: readonly (readonly number[])[];
  areas: readonly { name: string; bounds: readonly number[]; label: readonly number[]; surface: string }[];
  yards: readonly { name: string; bounds: readonly number[]; label: readonly number[] }[];
  symbols: readonly { kind: string; bounds: readonly number[] }[];
  walls: readonly PlanWall[];
};
export type ChapterDetails = {
  id: typeof chapters[number]["id"];
  name: string;
  room: string;
  title: string;
  description: string;
  detail: string;
  image: string;
  imageAlt: string;
  side: typeof chapters[number]["side"];
  tone: typeof chapters[number]["tone"];
  camera: number;
};
type ChapterContent = Pick<ChapterDetails, "room" | "title" | "description" | "detail" | "imageAlt">;
export type Study = {
  id: StudyId;
  label: string;
  name: string;
  sheet: string;
  note: string;
  entrance: string;
  model: string;
  outline: readonly (readonly number[])[];
  walls: readonly PlanWall[];
  pool?: Bounds;
  plan?: StudyPlan;
  route: readonly CameraKey[];
  lighting: readonly (readonly [number, number, number])[];
  door?: readonly [number, number, number];
  images: { exterior: string; materials: string; interior: string };
  chapters: readonly ChapterDetails[];
};

function chapterSet(content: readonly ChapterContent[], images: Study["images"]) {
  const cards = [images.exterior,images.materials,images.exterior,images.interior,images.exterior];
  return chapters.map((base,index) => ({ ...base, ...content[index], image: cards[index] }));
}

const ridgeImages = { exterior: "/images/ridge-exterior.webp", materials: "/images/ridge-materials.webp", interior: "/images/ridge-interior.webp" };
const lanternImages = { exterior: "/images/lantern-exterior.webp", materials: "/images/lantern-materials.webp", interior: "/images/lantern-interior.webp" };
const courtyardOutline: Point[] = [[-8.6,-5.2],[9.1,-5.2],[9.1,4.2],[4.5,4.2],[4.5,-2.55],[-.8,-2.55],[-.8,4.2],[-8.6,4.2]];

export const studies: Record<StudyId, Study> = {
  courtyard: {
    id: "courtyard", label: "Courtyard", name: "The Courtyard House", sheet: "A–01",
    note: "A continuous walk through an original residential concept.", entrance: "Continue to the threshold",
    model: "/models/courtyard-house.glb", outline: courtyardOutline, walls: courtyard.walls,
    pool: [courtyard.pool[0],courtyard.pool[1],courtyard.pool[2],courtyard.pool[3]],
    route: cameraKeys, door: [-7.56,0,4.19],
    lighting: [[-5.63,2.47,1.1],[-2.7,2.32,-3.22],[6.8,2.32,1.52],[1.44,2.47,-3.26]],
    images: { exterior: poster.src, materials: chapters[1].image, interior: chapters[3].image },
    chapters,
  },
  ridge: {
    id: "ridge", label: "Ridge", name: "The Ridge House", sheet: "A–02",
    note: "A steep timber roof and a low stone wing meet above a deck cut into the ridge.", entrance: "Continue to the hearth",
    model: "/models/ridge-house.glb", outline: additional.ridge.outline, walls: additional.ridge.walls, plan: additional.ridge,
    route: ridgeCamera, lighting: [[-6.2,2.46,.55],[-3.05,2.32,-2.08],[2.0,2.31,-.72],[7.51,2.33,-.51]],
    images: ridgeImages,
    chapters: chapterSet([
      { room:"The hearth", title:"A room under the ridge.", description:"An open gable gathers the living room around a stone hearth. Full-height glazing faces the deck, where the roof continues to shelter the approach.", detail:"Pitched roof · Charred timber · Hearth", imageAlt:"Model of a pitched timber house with a slate wing and timber terrace" },
      { room:"The kitchen", title:"Timber meets stone.", description:"Dark boards line the gable. A lighter oak island and a honed stone counter bring the room back to hand scale.", detail:"Charred timber · Honed stone · Oak", imageAlt:"The Ridge House kitchen with stone counters, an oak island and a dark timber wall" },
      { room:"The reading gallery", title:"A quieter roofline.", description:"The stone wing drops below the gable. A reading table sits where the two volumes meet, with an open passage onto the deck.", detail:"Stone wing · Reading table · Deck access", imageAlt:"The pitched living volume alongside the lower stone wing of the Ridge House" },
      { room:"The ridge suite", title:"Rest beside the slope.", description:"Oak boards warm the bedroom. A wide, low window frames the timber terrace and the landscape beyond it.", detail:"Oak floor · Low window · Built-in bedside joinery", imageAlt:"The Ridge House bedroom with an oak floor and slate framing a view to the deck" },
      { room:"The ridge terrace", title:"A wide step into daylight.", description:"The living room and bedroom share a long deck. Broad stone steps take the terrace down to the lower ground.", detail:"Timber deck · Slate steps · Sheltered seating", imageAlt:"Timber deck and stone steps below the Ridge House gable" },
    ],ridgeImages),
  },
  lantern: {
    id: "lantern", label: "Lantern", name: "The Lantern House", sheet: "A–03",
    note: "Two brick pavilions meet at a glazed bridge between a light garden and an open court.", entrance: "Continue to the brick salon",
    model: "/models/lantern-house.glb", outline: additional.lantern.outline, walls: additional.lantern.walls, plan: additional.lantern,
    route: lanternCamera, lighting: [[-6.8,2.45,.8],[-4.16,2.37,-1.9],[0,2.34,.13],[7.2,2.51,1.32]],
    images: lanternImages,
    chapters: chapterSet([
      { room:"The brick salon", title:"Sheltered by brick.", description:"Deep brick reveals open onto the forecourt. Inside, pale stone and a low seating arrangement soften the long west pavilion.", detail:"Clay brick · Pale stone · Deep reveals", imageAlt:"Two terracotta brick volumes linked by a glazed bridge at the Lantern House" },
      { room:"The galley", title:"The texture of clay.", description:"An island faced in the same clay as the exterior sits beneath a slim bronze light. The northern windows keep daylight even across the counter.", detail:"Terracotta · Bronze · Oak cabinet fronts", imageAlt:"The Lantern House galley with terracotta and oak joinery under northern glazing" },
      { room:"The glazed link", title:"A garden between rooms.", description:"The passage opens a view into the light garden. Clear glazing lets visitors see the planting from both wings and the open court.", detail:"Glazed bridge · Light garden · Open court", imageAlt:"The glass connection and the planted slot between the two brick wings" },
      { room:"The lantern suite", title:"Light above the joinery.", description:"Clerestory glazing raises the roof of the eastern pavilion. A brick screen gives the suite privacy while daylight reaches the oak floor.", detail:"Clerestory · Oak boards · Brick screen", imageAlt:"The Lantern House suite with warm oak floors and screened brick glazing" },
      { room:"The entry court", title:"The two volumes in view.", description:"The court brings the glazed link, planted edges and layered brick screens into a single view.", detail:"Terracotta screen · Paved court · Entry path", imageAlt:"The Lantern House forecourt framed by terracotta screens and two brick pavilions" },
    ],lanternImages),
  },
};

export const studyList = Object.values(studies);

export function parseStudy(value: string | null): StudyId {
  return value === "ridge" || value === "lantern" ? value : "courtyard";
}
