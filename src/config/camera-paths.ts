type Point = [number, number, number];
export type CameraKey = {
  at: number;
  position: Point;
  target: Point;
  fov: number;
  mobileFov: number;
};

// Metres in the model coordinate system. The covered path reaches each room
// through the same doors that appear on the floor plan.
export const cameraKeys: CameraKey[] = [
  { at: 0, position: [0, 26, 1.9], target: [0, 0, 1.7], fov: 41, mobileFov: 62 },
  { at: 0.075, position: [9, 18.5, 20], target: [0, 0, 1.4], fov: 39, mobileFov: 53 },
  { at: 0.13, position: [12.8, 9, 22], target: [0, 0.9, 1], fov: 38, mobileFov: 51 },
  { at: 0.19, position: [-2.4, 3.5, 13.5], target: [-4.6, 1.5, 2.7], fov: 42, mobileFov: 52 },
  { at: 0.238, position: [-6.5, 1.72, 6.8], target: [-5.95, 1.39, 0.25], fov: 55, mobileFov: 65 },
  { at: 0.27, position: [-6.55, 1.68, 4.37], target: [-5.7, 1.38, -0.45], fov: 53, mobileFov: 62 },
  { at: 0.3, position: [-6.43, 1.49, 3.22], target: [-4.45, 1.16, -0.35], fov: 55, mobileFov: 63 },
  { at: 0.38, position: [-7.75, 1.66, 0.46], target: [-4.9, 1.28, -3], fov: 50, mobileFov: 61 },
  { at: 0.46, position: [-6.88, 1.55, -1.58], target: [-3.1, 1.12, -3.44], fov: 58, mobileFov: 67 },
  { at: 0.51, position: [-2.3, 1.63, -3.6], target: [1.6, 1.47, -3.45], fov: 53, mobileFov: 62 },
  { at: 0.55, position: [-0.04, 1.65, -3.41], target: [0.16, 1.47, 1.2], fov: 54, mobileFov: 64 },
  { at: 0.58, position: [-0.04, 1.68, -2.38], target: [2.2, 1.57, 1.53], fov: 53, mobileFov: 63 },
  { at: 0.61, position: [0.24, 1.66, -1.94], target: [2.49, 1.66, 1.67], fov: 56, mobileFov: 65 },
  { at: 0.67, position: [3.6, 1.65, -1.54], target: [7.6, 1.3, 0], fov: 58, mobileFov: 65 },
  { at: 0.7, position: [5.17, 1.64, -1.53], target: [7.6, 1.17, 1], fov: 55, mobileFov: 65 },
  { at: 0.75, position: [5.24, 1.70, 1.05], target: [7.85, 1.28, 0.14], fov: 60, mobileFov: 72 },
  { at: 0.79, position: [4.1, 1.71, -1.38], target: [1.65, 1.65, 3.5], fov: 56, mobileFov: 66 },
  { at: 0.82, position: [3.4, 1.82, 4.6], target: [2.9, 1.24, 7], fov: 53, mobileFov: 63 },
  { at: 0.87, position: [7.2, 2.28, 11.9], target: [1, 1.38, 2.0], fov: 49, mobileFov: 61 },
  { at: 0.93, position: [-1.4, 2.2, 11.6], target: [-5.2, 1.57, 3.6], fov: 51, mobileFov: 62 },
  { at: 1, position: [-6.6, 1.68, 6.45], target: [-6.53, 1.58, 3.79], fov: 61, mobileFov: 67 },
];
