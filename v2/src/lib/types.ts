export type ShapeType =
  | "wave"
  | "sphere"
  | "cube"
  | "torus"
  | "cone"
  | "octahedron";

export type ColorMode =
  | "ocean"
  | "thermal"
  | "neon"
  | "monochrome"
  | "sunset"
  | "forest"
  | "glacier";

export interface SceneShape {
  id: string;
  type: ShapeType;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  visible: boolean;
  waveInfluence: number;
}

export interface WaveParams {
  amplitude: number;
  frequency: number;
  speed: number;
  noiseScale: number;
  gridSize: number;
  colorMode: ColorMode;
  wireframe: boolean;
  isPlaying: boolean;
}

export const COLOR_MODES: { value: ColorMode; label: string }[] = [
  { value: "ocean", label: "Ocean Gradient" },
  { value: "thermal", label: "Thermal" },
  { value: "neon", label: "Neon" },
  { value: "monochrome", label: "Monochrome" },
  { value: "sunset", label: "Sunset" },
  { value: "forest", label: "Forest" },
  { value: "glacier", label: "Glacier" },
];

export const SHAPE_TYPES: { value: ShapeType; label: string }[] = [
  { value: "wave", label: "Wave Plane" },
  { value: "sphere", label: "Sphere" },
  { value: "cube", label: "Cube" },
  { value: "torus", label: "Torus" },
  { value: "cone", label: "Cone" },
  { value: "octahedron", label: "Octahedron" },
];

export const DEFAULT_WAVE_PARAMS: WaveParams = {
  amplitude: 1.0,
  frequency: 2.0,
  speed: 1.0,
  noiseScale: 0.5,
  gridSize: 128,
  colorMode: "ocean",
  wireframe: false,
  isPlaying: true,
};

export const DEFAULT_SHAPES: SceneShape[] = [
  {
    id: "wave-1",
    type: "wave",
    position: [0, -0.5, 0],
    rotation: [0, 0, 0],
    scale: 1,
    visible: true,
    waveInfluence: 1,
  },
  {
    id: "sphere-1",
    type: "sphere",
    position: [-2.2, 1.2, 0.5],
    rotation: [0, 0, 0],
    scale: 0.85,
    visible: true,
    waveInfluence: 0.75,
  },
  {
    id: "cube-1",
    type: "cube",
    position: [2.4, 0.8, -0.8],
    rotation: [0.4, 0.6, 0.2],
    scale: 1.1,
    visible: true,
    waveInfluence: 0.65,
  },
  {
    id: "torus-1",
    type: "torus",
    position: [0, 1.6, -2],
    rotation: [1.2, 0, 0.5],
    scale: 0.9,
    visible: true,
    waveInfluence: 0.55,
  },
];

export const SHAPE_TYPE_TO_UNIFORM: Record<ShapeType, number> = {
  wave: 0,
  sphere: 1,
  cube: 2,
  torus: 3,
  cone: 4,
  octahedron: 5,
};

export const COLOR_MODE_TO_UNIFORM: Record<ColorMode, number> = {
  ocean: 0,
  thermal: 1,
  neon: 2,
  monochrome: 3,
  sunset: 4,
  forest: 5,
  glacier: 6,
};
