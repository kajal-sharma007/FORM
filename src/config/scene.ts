export const lightPresets = {
  sunrise: {
    label: "Sunrise", swatch: "#f3b184", sky: "#b9c5d6", ground: "#886a60", sun: "#ffc097",
    position: [13, 4.2, -4.2], intensity: 1.95, fill: .72, reflections: .52,
    interior: 1.5, lamp: "#ffcf9b", haze: 5.1,
  },
  morning: {
    label: "Morning", swatch: "#f8d9a7", sky: "#c8d7e1", ground: "#8c7b62", sun: "#ffe0bd",
    position: [-12, 9, 4], intensity: 2.25, fill: .8, reflections: .56,
    interior: .5, lamp: "#ffd3a3", haze: 2.4,
  },
  noon: {
    label: "Noon", swatch: "#f6ead1", sky: "#b9d2e5", ground: "#887659", sun: "#fff4e1",
    position: [-4, 17, 3], intensity: 2.7, fill: 1.03, reflections: .74,
    interior: .36, lamp: "#ffd3a3", haze: 2.4,
  },
  overcast: {
    label: "Overcast", swatch: "#abc3cf", sky: "#cad4db", ground: "#919397", sun: "#dfedff",
    position: [-2, 16, 9], intensity: .26, fill: 1.24, reflections: .47,
    interior: .75, lamp: "#ffe3be", haze: null,
  },
  golden: {
    label: "Golden hour", swatch: "#e9a467", sky: "#c3b7a6", ground: "#967c59", sun: "#ffca91",
    position: [-11, 7, 10], intensity: 2.64, fill: .82, reflections: .63,
    interior: 1.1, lamp: "#ffd3a3", haze: 3.5,
  },
  blueHour: {
    label: "Blue hour", swatch: "#809cdb", sky: "#607daf", ground: "#64697d", sun: "#9dbbff",
    position: [6, 7.5, -10], intensity: .71, fill: .77, reflections: .3,
    interior: 4.8, lamp: "#ffd4a6", haze: null,
  },
  night: {
    label: "Night", swatch: "#637eaa", sky: "#273849", ground: "#626072", sun: "#a1c0ec",
    position: [-6, 12, -8], intensity: .47, fill: .49, reflections: .17,
    interior: 8, lamp: "#ffd3a3", haze: null,
  },
  interiorGlow: {
    label: "Interior glow", swatch: "#ffac67", sky: "#26242c", ground: "#635157", sun: "#aac6fd",
    position: [-8, 10, -5], intensity: .13, fill: .61, reflections: .2,
    interior: 15, lamp: "#ffb677", haze: null,
  },
} as const;

export type LightPreset = keyof typeof lightPresets;
export type SceneStatus = "loading" | "ready" | "static";

export function createJourney() {
  return {
    progress: 0,
    render: new Set<() => void>(),
    setProgress(progress: number) {
      if (progress === this.progress) return;
      this.progress = progress;
      this.render.forEach((invalidate) => invalidate());
    },
  };
}

export type Journey = ReturnType<typeof createJourney>;
