#!/usr/bin/env node
/**
 * Offline Hemispherical Sky Visibility, Contact AO & First-Bounce Indirect GI Baker
 * for UCLA Powell Library North Entrance & Dickson Court Forecourt.
 *
 * Outputs data/lighting-bake.json containing a 3D grid (RGBA8) ready to upload as a
 * WebGL2 THREE.Data3DTexture with hardware trilinear filtering:
 *   R, G, B = First-bounce warm/cool indirect irradiance (linear scaled [0..1])
 *   A       = Hemispherical sky visibility & contact occlusion [0..1]
 *
 * Coordinate convention (meters, matching OSM local frame):
 *   X: East-West along facade (0 = central portal axis)
 *   Y: Up (0 = Dickson Court plaza level, 1.28 = top landing of entry steps)
 *   Z: North-South (0 = central pavilion North face, +Z = Dickson Court, -Z = inside building)
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_PATH = path.join(ROOT, 'data', 'lighting-bake.json');

// Grid bounds in meters
const BOUNDS = {
  minX: -24, maxX: 24,
  minY: -0.2, maxY: 22.8,
  minZ: -4.5, maxZ: 19.5,
};
const NX = 48;
const NY = 28;
const NZ = 28;

// UCLA afternoon sun direction (from West-Southwest slightly North-raking across North facade,
// creating dramatic oblique shadows across arches, steps, and pilasters)
function normalize(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}
const SUN_DIR = normalize([-0.58, 0.62, 0.53]);

// Architectural AABB occluders with surface albedo for first-bounce GI
// Colors are linear-ish reflectance approximations for warm UCLA brick, cast stone, dark bronze, foliage
const BRICK = [0.46, 0.22, 0.14];
const STONE = [0.64, 0.56, 0.44];
const PAVING = [0.55, 0.47, 0.39];
const VAULT = [0.16, 0.12, 0.10];
const FOLIAGE = [0.14, 0.22, 0.11];

const BOXES = [
  // Central pavilion main mass (x: -9.1..9.1, z: -12..0)
  // Split around the deep central portal recess (x: -2.15..2.15, y: 1.25..6.85, z: -2.85..1.55)
  { min: [-9.1, 0, -12], max: [-2.15, 20.5, 0.0], albedo: BRICK },
  { min: [2.15, 0, -12], max: [9.1, 20.5, 0.0], albedo: BRICK },
  { min: [-2.15, 6.85, -12], max: [2.15, 20.5, 0.0], albedo: BRICK },
  // Back wall of deep portal recess (doors)
  { min: [-2.3, 1.25, -3.1], max: [2.3, 7.2, -2.65], albedo: VAULT },

  // Projecting central gabled porch piers & roof hood (z: 0..1.55)
  { min: [-2.95, 1.25, 0.0], max: [-2.05, 7.6, 1.55], albedo: STONE },
  { min: [2.05, 1.25, 0.0], max: [2.95, 7.6, 1.55], albedo: STONE },
  { min: [-3.05, 6.55, -2.65], max: [3.05, 8.65, 1.65], albedo: STONE },

  // Corner buttress piers (x: ±9.1)
  { min: [-9.65, 0, -1.9], max: [-8.45, 21.5, 0.55], albedo: STONE },
  { min: [8.45, 0, -1.9], max: [9.65, 21.5, 0.55], albedo: STONE },

  // Flanking East & West wings (z: -16..-1.7)
  { min: [-34, 0, -16], max: [-9.1, 17.8, -1.7], albedo: BRICK },
  { min: [9.1, 0, -16], max: [34, 17.8, -1.7], albedo: BRICK },

  // Entry landing & steps (x: -8.2..8.2, z: 0..4.2, y: 0..1.28)
  { min: [-8.2, 0, -2.8], max: [8.2, 1.28, 1.6], albedo: PAVING },
  { min: [-8.2, 0, 1.6], max: [8.2, 0.85, 2.7], albedo: PAVING },
  { min: [-8.2, 0, 2.7], max: [8.2, 0.42, 3.8], albedo: PAVING },

  // Step cheek walls
  { min: [-8.65, 0, 0.0], max: [-8.0, 1.85, 4.35], albedo: BRICK },
  { min: [8.0, 0, 0.0], max: [8.65, 1.85, 4.35], albedo: BRICK },

  // Flanking hedges along building base
  { min: [-24, 0, -1.6], max: [-8.7, 1.15, 3.2], albedo: FOLIAGE },
  { min: [8.7, 0, -1.6], max: [24, 1.15, 3.2], albedo: FOLIAGE },

  // Corbel / cornice overhang ledges
  { min: [-9.35, 8.95, 0.0], max: [9.35, 9.45, 0.52], albedo: STONE },
  { min: [-34, 8.95, -1.7], max: [-9.1, 9.45, -1.18], albedo: STONE },
  { min: [9.1, 8.95, -1.7], max: [34, 9.45, -1.18], albedo: STONE },
];

// Tree canopy soft occluders (Eucalyptus trees flanking the entrance, matching real photos)
const CANOPIES = [
  { c: [-9.8, 10.5, 6.2], r: 4.3, density: 0.62, albedo: FOLIAGE },
  { c: [-11.5, 14.5, 5.4], r: 3.6, density: 0.55, albedo: FOLIAGE },
  { c: [11.2, 9.2, 7.0], r: 4.6, density: 0.62, albedo: FOLIAGE },
  { c: [13.5, 12.2, 5.8], r: 3.8, density: 0.55, albedo: FOLIAGE },
];

// Ray-AABB intersection
function hitBox(ox, oy, oz, dx, dy, dz, b, maxT) {
  let tmin = 0.04;
  let tmax = maxT;
  const invX = dx !== 0 ? 1 / dx : 1e9;
  const invY = dy !== 0 ? 1 / dy : 1e9;
  const invZ = dz !== 0 ? 1 / dz : 1e9;

  let tx1 = (b.min[0] - ox) * invX;
  let tx2 = (b.max[0] - ox) * invX;
  let t0 = Math.min(tx1, tx2);
  let t1 = Math.max(tx1, tx2);
  tmin = Math.max(tmin, t0);
  tmax = Math.min(tmax, t1);
  if (tmax < tmin) return -1;

  let ty1 = (b.min[1] - oy) * invY;
  let ty2 = (b.max[1] - oy) * invY;
  t0 = Math.min(ty1, ty2);
  t1 = Math.max(ty1, ty2);
  tmin = Math.max(tmin, t0);
  tmax = Math.min(tmax, t1);
  if (tmax < tmin) return -1;

  let tz1 = (b.min[2] - oz) * invZ;
  let tz2 = (b.max[2] - oz) * invZ;
  t0 = Math.min(tz1, tz2);
  t1 = Math.max(tz1, tz2);
  tmin = Math.max(tmin, t0);
  tmax = Math.min(tmax, t1);
  if (tmax < tmin) return -1;

  return tmin;
}

function hitSphere(ox, oy, oz, dx, dy, dz, s, maxT) {
  const vx = ox - s.c[0];
  const vy = oy - s.c[1];
  const vz = oz - s.c[2];
  const b = vx * dx + vy * dy + vz * dz;
  const c = vx * vx + vy * vy + vz * vz - s.r * s.r;
  const disc = b * b - c;
  if (disc < 0) return -1;
  const t = -b - Math.sqrt(disc);
  return t > 0.05 && t < maxT ? t : -1;
}

// Check if a hit point is directly sunlit
function isSunlit(px, py, pz) {
  for (let i = 0; i < BOXES.length; i++) {
    if (hitBox(px, py, pz, SUN_DIR[0], SUN_DIR[1], SUN_DIR[2], BOXES[i], 45) > 0) {
      return 0.15;
    }
  }
  let trans = 1.0;
  for (let i = 0; i < CANOPIES.length; i++) {
    if (hitSphere(px, py, pz, SUN_DIR[0], SUN_DIR[1], SUN_DIR[2], CANOPIES[i], 45) > 0) {
      trans *= 1.0 - CANOPIES[i].density * 0.7;
    }
  }
  return trans;
}

// Generate 48 stratified Fibonacci hemisphere + lower bounce rays
const NUM_SKY_RAYS = 40;
const SKY_RAYS = [];
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < NUM_SKY_RAYS; i++) {
  const y = (i + 0.5) / NUM_SKY_RAYS; // 0..1 upper hemisphere
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = GOLDEN * i;
  SKY_RAYS.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
}

const LOWER_RAYS = [];
for (let i = 0; i < 16; i++) {
  const y = -((i + 0.5) / 16) * 0.85;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = GOLDEN * (i + 7);
  LOWER_RAYS.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
}

console.log(`Baking ${NX}x${NY}x${NZ} (${NX * NY * NZ} samples, ${NUM_SKY_RAYS + LOWER_RAYS.length} rays/sample) hemispherical sky visibility + first-bounce GI...`);
const tStart = Date.now();

const data = new Uint8Array(NX * NY * NZ * 4);
let idx = 0;

for (let iz = 0; iz < NZ; iz++) {
  const z = BOUNDS.minZ + (iz / (NZ - 1)) * (BOUNDS.maxZ - BOUNDS.minZ);
  for (let iy = 0; iy < NY; iy++) {
    const y = BOUNDS.minY + (iy / (NY - 1)) * (BOUNDS.maxY - BOUNDS.minY);
    for (let ix = 0; ix < NX; ix++) {
      const x = BOUNDS.minX + (ix / (NX - 1)) * (BOUNDS.maxX - BOUNDS.minX);

      // Push sample slightly outward if deep inside a solid box so boundary trilinear sampling stays clean
      let skySum = 0;
      let bR = 0, bG = 0, bB = 0;

      // Upper hemisphere: sky visibility + wall bounce
      for (let r = 0; r < SKY_RAYS.length; r++) {
        const [dx, dy, dz] = SKY_RAYS[r];
        let bestT = 36;
        let hitAlbedo = null;
        for (let b = 0; b < BOXES.length; b++) {
          const t = hitBox(x, y, z, dx, dy, dz, BOXES[b], bestT);
          if (t > 0) {
            bestT = t;
            hitAlbedo = BOXES[b].albedo;
          }
        }
        // Canopy transmission
        let canopyTrans = 1.0;
        for (let c = 0; c < CANOPIES.length; c++) {
          const t = hitSphere(x, y, z, dx, dy, dz, CANOPIES[c], bestT);
          if (t > 0) {
            canopyTrans *= 1.0 - CANOPIES[c].density;
            bR += CANOPIES[c].albedo[0] * 0.25 * CANOPIES[c].density;
            bG += CANOPIES[c].albedo[1] * 0.25 * CANOPIES[c].density;
            bB += CANOPIES[c].albedo[2] * 0.25 * CANOPIES[c].density;
          }
        }

        if (!hitAlbedo) {
          skySum += canopyTrans;
        } else {
          // Near-field contact occlusion + sunlit wall first-bounce GI
          const hx = x + dx * bestT;
          const hy = y + dy * bestT;
          const hz = z + dz * bestT;
          const sun = isSunlit(hx - dx * 0.08, hy - dy * 0.08, hz - dz * 0.08);
          const atten = 1.0 / (1.0 + bestT * 0.12);
          bR += hitAlbedo[0] * (0.18 + 0.82 * sun) * atten;
          bG += hitAlbedo[1] * (0.18 + 0.82 * sun) * atten;
          bB += hitAlbedo[2] * (0.18 + 0.82 * sun) * atten;
        }
      }

      // Lower hemisphere: ground / paving warm bounce
      for (let r = 0; r < LOWER_RAYS.length; r++) {
        const [dx, dy, dz] = LOWER_RAYS[r];
        let bestT = dy < -0.001 && y > 0 ? -y / dy : 20;
        bestT = Math.min(bestT, 24);
        let hitAlbedo = PAVING;
        for (let b = 0; b < BOXES.length; b++) {
          const t = hitBox(x, y, z, dx, dy, dz, BOXES[b], bestT);
          if (t > 0) {
            bestT = t;
            hitAlbedo = BOXES[b].albedo;
          }
        }
        const hx = x + dx * bestT;
        const hy = Math.max(0.05, y + dy * bestT);
        const hz = z + dz * bestT;
        const sun = isSunlit(hx, hy, hz);
        const atten = 1.0 / (1.0 + bestT * 0.15);
        bR += hitAlbedo[0] * (0.2 + 0.9 * sun) * atten * 0.85;
        bG += hitAlbedo[1] * (0.2 + 0.9 * sun) * atten * 0.85;
        bB += hitAlbedo[2] * (0.2 + 0.9 * sun) * atten * 0.85;
      }

      const skyVis = Math.max(0.04, Math.min(1.0, skySum / SKY_RAYS.length));
      const invRays = 1.0 / (SKY_RAYS.length * 0.65 + LOWER_RAYS.length);
      const rOut = Math.min(1.0, bR * invRays * 2.1);
      const gOut = Math.min(1.0, bG * invRays * 2.1);
      const bOut = Math.min(1.0, bB * invRays * 2.1);

      data[idx++] = Math.round(rOut * 255);
      data[idx++] = Math.round(gOut * 255);
      data[idx++] = Math.round(bOut * 255);
      data[idx++] = Math.round(skyVis * 255);
    }
  }
}

const out = {
  version: 1,
  bakedAt: new Date().toISOString(),
  bounds: BOUNDS,
  dims: [NX, NY, NZ],
  sunDir: SUN_DIR,
  encoding: 'base64-rgba8',
  dataBase64: Buffer.from(data).toString('base64'),
};

await fs.writeFile(OUT_PATH, JSON.stringify(out));
const elapsed = ((Date.now() - tStart) / 1000).toFixed(2);
console.log(`Baked data/lighting-bake.json in ${elapsed}s (${(Buffer.byteLength(JSON.stringify(out)) / 1024).toFixed(1)} KB)`);
