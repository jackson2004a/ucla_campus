/**
 * Curated architectural camera presets for Powell Library North Entrance Study (v3).
 * Primary focus: Pedestrian Eye-Level Dickson Court view + matched Panorama + Close-ups.
 */
export const CAMERA_PRESETS = {
  pedestrian: {
    id: 'pedestrian',
    label: '1 · Pedestrian Hero (Eye Level)',
    pos: [-4.6, 1.72, 27.5],
    target: [1.2, 8.2, -2.0],
    fov: 48,
  },
  hero: {
    id: 'hero',
    label: '2 · Dickson Court Panorama',
    pos: [0.0, 2.25, 53.5],
    target: [0.0, 14.5, -4.0],
    fov: 45,
  },
  portal: {
    id: 'portal',
    label: '3 · Romanesque Portal Close-Up',
    pos: [-2.35, 2.45, 8.6],
    target: [0.15, 4.05, -0.6],
    fov: 42,
  },
  oblique: {
    id: 'oblique',
    label: '4 · Oblique Steps & Striping',
    pos: [-8.2, 2.85, 13.8],
    target: [1.8, 5.8, -0.8],
    fov: 46,
  },
  windows: {
    id: 'windows',
    label: '5 · Reading Room Arches & Parallax',
    pos: [4.8, 9.6, 12.8],
    target: [-0.4, 13.0, -0.6],
    fov: 40,
  },
  lawn: {
    id: 'lawn',
    label: '6 · Low Lawn, Curb & Roots',
    pos: [-8.8, 0.68, 22.8],
    target: [-13.6, 0.72, 10.6],
    fov: 44,
  },
  sky: {
    id: 'sky',
    label: '7 · Sky, Clouds & Rotunda Upward',
    pos: [-6.8, 1.75, 29.5],
    target: [0.5, 19.5, -2.0],
    fov: 54,
  },
};

export const PRESET_ORDER = ['pedestrian', 'hero', 'portal', 'oblique', 'windows', 'lawn', 'sky'];
