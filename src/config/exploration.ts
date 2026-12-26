import type { CameraKey } from "./camera-paths";
import type { LightPreset } from "./scene";
import type { StudyId } from "./studies";

export const explorationTools = [
  { id: "section-cut", label: "Section Cut" },
  { id: "material-lab", label: "Material Lab" },
  { id: "daylight-study", label: "Daylight Study" },
  { id: "compare-designs", label: "Compare Designs" },
  { id: "design-details", label: "Design Details" },
] as const;

export type ExploreTool = typeof explorationTools[number]["id"];
export type Shot = Omit<CameraKey, "at">;
export type PlanPoint = readonly [number, number];

export const roomPoints: Record<StudyId, readonly PlanPoint[]> = {
  courtyard: [[-5.2, 1.6], [-3.2, -3.6], [2.6, 1.8], [7.4, .4], [3.8, 6.9]],
  ridge: [[-5.4, 1], [-4.2, -2.7], [2.4, -.7], [7.05, .3], [-3, 4.7]],
  lantern: [[-6.3, 1.6], [-5, -2.65], [.1, 0], [6.7, 2.1], [.4, 4.55]],
};

export const roofHeight: Record<StudyId, number> = {
  courtyard: 3.55, ridge: 6.05, lantern: 4,
};

export const facadeFinishes = {
  original: { label: "Original" },
  concrete: { label: "Board-formed concrete", map: "concrete", normal: .34, roughness: .91 },
  limestone: { label: "Honed travertine", map: "limestone", normal: .23, roughness: .8 },
  oak: { label: "Natural oak", map: "oak", normal: .19, roughness: .82 },
} as const;
export type FacadeFinish = keyof typeof facadeFinishes;

type DesignDetail = {
  label: string;
  note: string;
  shot: Shot;
};

const shot = (position: Shot["position"], target: Shot["target"], fov: number, mobileFov: number): Shot => (
  { position, target, fov, mobileFov }
);

export const sectionShot = shot([10, 22, 15], [0, .45, 1.5], 39, 65);
export const facadeShot = shot([-12, 5.5, 16], [-2.7, 1.3, 2.35], 45, 68);
export const daylightShot = shot([12, 9, 20], [0, 1.1, 1.4], 46, 67);
export const compareShot = shot([13, 8.2, 21], [0, 1.5, 1.1], 37, 63);

export const details: Record<StudyId, readonly DesignDetail[]> = {
  courtyard: [
    { label: "Entry fins", note: "Thin oak fins screen the entrance. Their spacing keeps the approach visible as you walk past.",
      shot: shot([-5.4, 1.7, 7], [-3.25, 1.6, 4.4], 49, 66) },
    { label: "Courtyard glazing", note: "Full-height glass keeps the planted court in view from the gallery and the living room.",
      shot: shot([2.3, 1.65, 3.8], [-.8, 1.42, .6], 51, 69) },
    { label: "Pool coping", note: "A slim stone edge runs around the reflecting pool at terrace level.",
      shot: shot([1.6, 1.8, 8.8], [3.6, .01, 6.15], 50, 69) },
  ],
  ridge: [
    { label: "Standing seams", note: "Raised seams follow the roof pitch and channel rain toward the eaves.",
      shot: shot([-10.8, 7.5, 8.3], [-5.7, 4.95, 1.2], 43, 63) },
    { label: "Glazed gable", note: "A triangular pane fills the space above the living-room windows and brings light up to the ridge.",
      shot: shot([-4.8, 2.5, 8.8], [-4, 4.3, 3.4], 41, 60) },
    { label: "Slate hearth", note: "A low slate ledge extends from the chimney into the living room.",
      shot: shot([-5.15, 1.53, 2.37], [-7.85, .93, .19], 52, 70) },
  ],
  lantern: [
    { label: "Brick screen", note: "Spaced brick piers give the bedroom privacy and cast moving stripes of shadow.",
      shot: shot([7.5, 1.75, 7.35], [6.37, 1.2, 4.48], 51, 69) },
    { label: "Glazed link", note: "The glass passage keeps the planted slot visible from both brick pavilions.",
      shot: shot([-.6, 1.7, 4.3], [0, 1.33, 1.22], 50, 69) },
    { label: "Clerestory", note: "High glazing above the eastern wing carries daylight past the bedroom joinery.",
      shot: shot([6.3, 1.72, 1.42], [7.15, 3.38, -1.45], 54, 71) },
  ],
};

export const daylightStops: readonly { hour: number; preset: LightPreset; sun: Shot["position"] }[] = [
  { hour: 6, preset: "sunrise", sun: [14, 2.5, -7] },
  { hour: 9, preset: "morning", sun: [11, 9, 6] },
  { hour: 12, preset: "noon", sun: [0, 17, 8] },
  { hour: 17, preset: "golden", sun: [-12, 5.3, 7] },
  { hour: 19, preset: "blueHour", sun: [-16, 2, 4] },
  { hour: 21, preset: "night", sun: [-6, 12, -8] },
];
