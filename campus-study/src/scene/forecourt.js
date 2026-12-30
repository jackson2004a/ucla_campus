import * as THREE from 'three';
import {
  placeBotanicalTree,
  scatterFallenLeaves,
  scatterInstancedAsset,
} from './botanical-assets.js';
import { applyMetricUV, makeBox, setVertexAO } from './geom-utils.js';
import { buildLayeredLawnField, getLawnElevation, LAWN_BASE_Y } from './lawn-field.js';

/**
 * Builds the Dickson Court Forecourt & Real 3D UCLA Campus Context (v4):
 *  - Tactile Dickson Court concrete-slab grid, herringbone brick runners, curbs & storm grates
 *  - Poly Haven CC0 scanned grass_ground lawns & leafy_grass soil/mulch transitions
 *  - Real Poly Haven CC0 3D botanical trees (island_tree_01 & island_tree_02) with natural
 *    gnarled trunks, exposed root flares seated into organic soil mounds & asymmetric canopies
 *  - GPU-instanced 3D Mediterranean shrubs (shrub_03), 3D curb/edge grass tufts (grass_bermuda_01
 *    & grass_medium_02), and scattered fallen leaves to break sterile uniformity
 *  - Real 3D UCLA campus perimeter: neighboring Romanesque brick halls & instanced 3D treeline
 */
export function buildDicksonForecourt(mats, botanical, sunDir) {
  const group = new THREE.Group();
  group.name = 'DicksonCourtForecourt';

  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // =========================================================================
  // 1. DICKSON COURT PAVING — TACTILE CONCRETE SLABS + BRICK RUNNERS + CURBS
  // =========================================================================
  const brickBedGeom = new THREE.PlaneGeometry(20.6, 56.0);
  brickBedGeom.rotateX(-Math.PI / 2);
  applyMetricUV(brickBedGeom, 1.75);
  setVertexAO(brickBedGeom, 0.96);
  const brickBed = new THREE.Mesh(brickBedGeom, mats.brickPaving);
  brickBed.position.set(0, 0.0, 28.0);
  brickBed.receiveShadow = true;
  group.add(brickBed);

  const colXs = [-7.2, -3.6, 0.0, 3.6, 7.2];
  const slabW = 3.0;
  const slabD = 2.9;
  const slabPitchZ = 3.5;
  for (let row = 0; row < 13; row++) {
    const sz = 5.9 + row * slabPitchZ;
    for (const sx of colXs) {
      const slab = makeBox(slabW, 0.026, slabD, mats.stonePaving, 2.2, 0.98);
      slab.position.set(sx, 0.013, sz);
      slab.castShadow = false;
      slab.receiveShadow = true;
      group.add(slab);
    }
  }

  // Wide brick apron immediately at the foot of the entry stairs
  const apron = makeBox(20.0, 0.024, 1.85, mats.brickPaving, 1.7, (_x, _y, z) => (z < 0 ? 0.72 : 0.96));
  apron.position.set(0, 0.012, 4.7);
  apron.castShadow = false;
  group.add(apron);

  // Cast-iron storm drain grates near the foot of the cheek walls
  for (const side of [-1, 1]) {
    const grate = makeBox(0.55, 0.032, 0.36, mats.bronze, 0.5, 0.75);
    grate.position.set(side * 8.1, 0.016, 4.85);
    group.add(grate);
  }

  // Chamfered stone curbs + seamless undulating Poly Haven scanned grass lawns (zero straight trench!)
  for (const side of [-1, 1]) {
    const curb = makeBox(0.34, 0.13, 54.0, mats.castStone, 1.6, 0.92);
    curb.position.set(side * 10.22, 0.065, 28.5);
    group.add(curb);

    // Poly Haven scanned grass_ground Dickson Court lawn meeting the curb cleanly at LAWN_BASE_Y
    // (|x| inner edge = 45.36 - 35.0 = 10.36, tucked 3cm under outer curb face at 10.39)
    const lawnGeom = new THREE.PlaneGeometry(70.0, 84.0, 72, 80);
    lawnGeom.rotateX(-Math.PI / 2);
    const lPos = lawnGeom.attributes.position;
    const offsetX = side * 45.36;
    const offsetZ = 26.0;
    for (let i = 0; i < lPos.count; i++) {
      const wx = lPos.getX(i) + offsetX;
      const wz = lPos.getZ(i) + offsetZ;
      lPos.setY(i, getLawnElevation(wx, wz));
    }
    lawnGeom.computeVertexNormals();
    applyMetricUV(lawnGeom, 1.5);
    setVertexAO(lawnGeom, (vx, _vy, vz) => {
      const wx = vx + offsetX;
      const wz = vz + offsetZ;
      // Subtle contact shadow darkening beneath foreground tree crowns & right at stone curb crease
      const curbAO = 0.84 + 0.16 * THREE.MathUtils.smoothstep(Math.abs(wx), 10.36, 11.4);
      const d1 = Math.hypot(wx + 12.6, wz - 9.6);
      const d2 = Math.hypot(wx - 15.6, wz - 8.6);
      const d3 = Math.hypot(wx + 17.6, wz - 7.6);
      const treeAO = Math.min(
        0.68 + 0.32 * THREE.MathUtils.smoothstep(d1, 1.6, 5.8),
        0.68 + 0.32 * THREE.MathUtils.smoothstep(d2, 1.6, 6.2),
        0.74 + 0.26 * THREE.MathUtils.smoothstep(d3, 1.4, 4.8)
      );
      return curbAO * treeAO;
    });
    const lawn = new THREE.Mesh(lawnGeom, mats.lawn);
    lawn.position.set(offsetX, LAWN_BASE_Y, offsetZ);
    lawn.receiveShadow = true;
    group.add(lawn);
  }

  // Continuous textured campus ground extending to horizon
  const farGeom = new THREE.PlaneGeometry(1200, 1200);
  farGeom.rotateX(-Math.PI / 2);
  applyMetricUV(farGeom, 2.2);
  setVertexAO(farGeom, 0.98);
  const farGround = new THREE.Mesh(farGeom, mats.lawn);
  farGround.position.set(0, -0.02, 0);
  farGround.receiveShadow = true;
  group.add(farGround);

  // =========================================================================
  // 2. REAL 3D MEDITERRANEAN PLANTING BEDS (Poly Haven CC0 shrub_03)
  // =========================================================================
  const shrubPlacements = [];
  const shrubTints = [0xdce6c8, 0xc8d8b4, 0xe8eed4, 0xbcd0a8, 0xd4dec0];

  for (const side of [-1, 1]) {
    const planterEdge = makeBox(16.2, 0.34, 0.28, mats.brick, 1.8, 0.88);
    planterEdge.position.set(side * 16.8, 0.17, 3.25);
    group.add(planterEdge);

    const mulchBed = makeBox(16.0, 0.18, 3.8, mats.mulch, 1.5, 0.86);
    mulchBed.position.set(side * 16.8, 0.09, 1.25);
    mulchBed.castShadow = false;
    group.add(mulchBed);

    // Subtle dark recessed foliage core so no ground gaps show through the deep hedge
    const core = makeBox(15.0, 0.52, 2.1, mats.hedgeCore, 2.0, (_x, y) => 0.72 + 0.28 * ((y + 0.26) / 0.52));
    core.position.set(side * 16.8, 0.34, 1.05);
    group.add(core);

    // Dense staggered 3D Poly Haven shrub_03 bushes forming a full organic Mediterranean hedge
    for (let x = 9.9; x <= 24.4; x += 0.92) {
      for (const zBase of [0.35, 1.30, 2.20]) {
        const jx = (rand() - 0.5) * 0.32;
        const jz = (rand() - 0.5) * 0.34;
        shrubPlacements.push({
          x: side * (x + jx),
          y: 0.06,
          z: zBase + jz,
          height: 0.92 + rand() * 0.42,
          scaleXZ: 1.55 + rand() * 0.55,
          rotY: rand() * Math.PI * 2,
          tiltX: (rand() - 0.5) * 0.08,
          tiltZ: (rand() - 0.5) * 0.08,
          tint: shrubTints[Math.floor(rand() * shrubTints.length)],
        });
      }
    }
  }
  scatterInstancedAsset(group, botanical.shrub, shrubPlacements, { castShadow: true, receiveShadow: true });

  // =========================================================================
  // 3. REAL 3D POLY HAVEN CAMPUS TREES + ORGANIC ROOT-TO-SOIL GROUNDING
  //    (Replaces straight white poles & repeated leaf clumps with mature 3D trees!)
  // =========================================================================
  // Left hero pair: asymmetric tall spreading tree + lower companion tree framing left wing
  placeBotanicalTree(group, botanical.treeA, {
    x: -12.6,
    z: 9.6,
    targetHeight: 18.2,
    scaleXZ: 0.82,
    rotY: 0.65,
    tiltX: 0.025,
    tiltZ: 0.042,
    sinkY: 0.22,
    tintHex: 0xdbe6c8,
    castShadow: true,
  });
  addOrganicSoilMound(group, -12.6, 9.6, 2.35, 11, mats);

  placeBotanicalTree(group, botanical.treeB, {
    x: -16.4,
    z: 7.4,
    targetHeight: 13.4,
    scaleXZ: 0.88,
    rotY: 2.35,
    tiltX: -0.035,
    tiltZ: 0.02,
    sinkY: 0.78,
    tintHex: 0xcfdcb8,
    castShadow: true,
  });
  addOrganicSoilMound(group, -17.6, 7.6, 2.05, 29, mats);

  // Right hero tree: distinct species (island_tree_02) with broad sunlit crown framing right wing
  placeBotanicalTree(group, botanical.treeB, {
    x: 18.2,
    z: 8.2,
    targetHeight: 17.2,
    scaleXZ: 1.06,
    rotY: 1.15,
    tiltX: 0.015,
    tiltZ: -0.038,
    sinkY: 0.92,
    tintHex: 0xd5e2be,
    castShadow: true,
  });
  addOrganicSoilMound(group, 15.6, 8.6, 2.55, 47, mats);

  // =========================================================================
  // 4. LOCALIZED 3D GRASS TUFTS ALONG CURBS, TREE MOUNDS & PLANTER EDGES
  //    + FALLEN CAMPUS LEAVES (Breaks flat lawn & overly tidy ground!)
  // =========================================================================
  const grassPlacements = [];
  const grassTints = [0xcad9a6, 0xb8cc90, 0xd8e2b2, 0xa8be82, 0xc2d298];

  const pushGrass = (x, z, minH, maxH) => {
    grassPlacements.push({
      x,
      y: LAWN_BASE_Y - 0.015 + getLawnElevation(x, z),
      z,
      height: minH + rand() * (maxH - minH),
      scaleXZ: 1.05 + rand() * 0.55,
      rotY: rand() * Math.PI * 2,
      tiltX: (rand() - 0.5) * 0.12,
      tiltZ: (rand() - 0.5) * 0.12,
      tint: grassTints[Math.floor(rand() * grassTints.length)],
    });
  };

  // Along both Dickson Court stone curbs & soil edge strips (z = 4..34) — kept low & manicured
  for (const side of [-1, 1]) {
    for (let i = 0; i < 28; i++) {
      const z = 4.0 + rand() * 28.0;
      const x = side * (10.48 + rand() * 0.75);
      pushGrass(x, z, 0.11, 0.19);
    }
    // Along brick planter front edge
    for (let i = 0; i < 16; i++) {
      const x = side * (9.2 + rand() * 15.2);
      const z = 3.45 + rand() * 0.55;
      pushGrass(x, z, 0.13, 0.22);
    }
  }

  // Organic grass/clover ring softening the soil transition around each foreground tree mound
  const treeMounds = [
    { x: -12.6, z: 9.6, r: 2.35, n: 22 },
    { x: -17.6, z: 7.6, r: 1.95, n: 16 },
    { x: 15.6, z: 8.6, r: 2.45, n: 24 },
  ];
  for (const tm of treeMounds) {
    for (let i = 0; i < tm.n; i++) {
      const ang = (i / tm.n) * Math.PI * 2 + (rand() - 0.5) * 0.35;
      const rad = tm.r * (0.76 + rand() * 0.48);
      pushGrass(tm.x + Math.cos(ang) * rad, tm.z + Math.sin(ang) * rad, 0.14, 0.24);
    }
  }

  scatterInstancedAsset(group, botanical.grass, grassPlacements, { castShadow: false, receiveShadow: true });
  scatterFallenLeaves(group, 2026);

  // ~150,000 GPU-instanced manicured 3D campus grass blades + micro-clover patches (curb to midground!)
  const lawnField = buildLayeredLawnField(group, sunDir);

  // =========================================================================
  // 5. REAL 3D UCLA CAMPUS CONTEXT — INSTANCED 3D TREELINE & NEIGHBORING HALLS
  // =========================================================================
  buildCampusContext(group, mats, botanical, rand);

  // =========================================================================
  // 6. HISTORIC UCLA CAMPUS LAMP POSTS & COURTYARD BENCHES
  // =========================================================================
  group.add(buildUclaLampPost(-9.35, 5.65, mats));
  group.add(buildUclaLampPost(9.35, 5.65, mats));

  for (const side of [-1, 1]) {
    const bench = new THREE.Group();
    bench.position.set(side * 9.05, 0, 12.2);
    bench.rotation.y = side * -Math.PI * 0.5;
    const seat = makeBox(2.15, 0.11, 0.56, mats.castStone, 1.4, 0.96);
    seat.position.y = 0.46;
    bench.add(seat);
    for (const lx of [-0.76, 0.76]) {
      const leg = makeBox(0.18, 0.42, 0.48, mats.castStone, 1.2, 0.80);
      leg.position.set(lx, 0.21, 0);
      bench.add(leg);
    }
    group.add(bench);
  }

  group.userData.updateLawn = lawnField.update;
  group.userData.lawnStats = { blades: lawnField.bladeCount, clovers: lawnField.cloverCount };
  return group;
}

/**
 * Creates an organic, irregular low soil/mulch mound around a tree's root flare
 * (replaces flat circular discs with natural landscaped root-to-ground transition).
 */
function addOrganicSoilMound(parent, x, z, radius, seedInit, mats) {
  const geo = new THREE.CylinderGeometry(radius * 0.65, radius * 1.12, 0.14, 24, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const wobble = 1.0 + 0.14 * Math.sin(ang * 3.0 + seedInit) + 0.09 * Math.cos(ang * 5.0 - seedInit * 0.7);
    pos.setX(i, vx * wobble);
    pos.setZ(i, vz * wobble);
    // Soft dome profile peaking at trunk base and tapering flush into the lawn
    const rNorm = Math.min(1.0, Math.hypot(vx, vz) / (radius * 1.12));
    if (vy > 0) {
      pos.setY(i, 0.11 * (1.0 - rNorm * rNorm) + 0.012);
    }
  }
  geo.computeVertexNormals();
  applyMetricUV(geo, 0.85);
  setVertexAO(geo, (vx, _vy, vz) => {
    const rNorm = Math.min(1.0, Math.hypot(vx, vz) / radius);
    return 0.68 + 0.26 * rNorm;
  });
  const mound = new THREE.Mesh(geo, mats.mulch);
  mound.position.set(x, LAWN_BASE_Y - 0.008 + getLawnElevation(x, z) * 0.5, z);
  mound.receiveShadow = true;
  parent.add(mound);
}

/**
 * Builds real 3D UCLA Campus Context around Powell Library (NOT a flat 2D backdrop):
 *  - Flanking brick walkways, low brick campus walls, and 4 neighboring Romanesque brick halls
 *  - 14 GPU-instanced real 3D Poly Haven campus trees (alternating species, heights & tilts)
 */
function buildCampusContext(parent, mats, botanical, rand) {
  const ctx = new THREE.Group();
  ctx.name = 'UCLACampusContext3D';

  for (const side of [-1, 1]) {
    const sidePath = makeBox(26.0, 0.03, 3.6, mats.stonePaving, 2.4, 0.94);
    sidePath.position.set(side * 38.0, 0.015, 2.5);
    sidePath.castShadow = false;
    ctx.add(sidePath);

    const lowWall = makeBox(24.0, 0.65, 0.42, mats.brick, 2.0, 0.88);
    lowWall.position.set(side * 38.0, 0.325, -2.5);
    ctx.add(lowWall);

    const wallCap = makeBox(24.2, 0.12, 0.52, mats.castStone, 1.6, 0.95);
    wallCap.position.set(side * 38.0, 0.70, -2.5);
    ctx.add(wallCap);
  }

  // Neighboring 3D UCLA Romanesque brick buildings (left & right background context)
  const neighbors = [
    { x: -58, z: -22, w: 28, h: 15.5, d: 24, faceDir: 1 },
    { x: 60, z: -20, w: 30, h: 16.0, d: 24, faceDir: -1 },
    { x: -54, z: 16, w: 22, h: 13.5, d: 26, faceDir: 1 },
    { x: 56, z: 18, w: 22, h: 14.0, d: 26, faceDir: -1 },
  ];
  for (const b of neighbors) {
    const body = makeBox(b.w, b.h, b.d, mats.brick, 2.8, 0.90);
    body.position.set(b.x, b.h * 0.5, b.z);
    body.castShadow = false;
    ctx.add(body);

    const plinth = makeBox(b.w + 0.25, 3.6, b.d + 0.25, mats.castStone, 2.2, 0.88);
    plinth.position.set(b.x, 1.8, b.z);
    plinth.castShadow = false;
    ctx.add(plinth);

    const cornice = makeBox(b.w + 0.8, 0.65, b.d + 0.8, mats.limestoneTrim, 2.0, 0.95);
    cornice.position.set(b.x, b.h - 0.15, b.z);
    cornice.castShadow = false;
    ctx.add(cornice);

    const faceX = b.x + b.faceDir * (b.w * 0.5 + 0.04);
    for (let wz = -b.d * 0.36; wz <= b.d * 0.36; wz += 4.2) {
      for (const wy of [6.8, 11.2]) {
        const win = makeBox(0.14, 2.8, 1.6, mats.bronze, 1.0, 0.72);
        win.position.set(faceX, wy, b.z + wz);
        win.castShadow = false;
        ctx.add(win);
        const sill = makeBox(0.28, 0.22, 1.9, mats.limestoneTrim, 1.0, 0.92);
        sill.position.set(faceX, wy - 1.48, b.z + wz);
        sill.castShadow = false;
        ctx.add(sill);
      }
    }

    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.74, 4.4, 4), mats.clayRoof);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(b.x, b.h + 2.2, b.z);
    setVertexAO(roof.geometry, 0.94);
    ctx.add(roof);
  }

  // 10 real 3D Poly Haven campus trees framing left/right flanks & distant Westwood horizon
  const bgTreeSpecs = [
    { x: -30.5, z: -4.5, h: 16.0, species: 'A' },
    { x: -37.5, z: -12.0, h: 18.5, species: 'B' },
    { x: -33.0, z: 12.5, h: 14.2, species: 'A' },
    { x: -42.5, z: 19.0, h: 16.4, species: 'B' },
    { x: -26.0, z: -26.5, h: 17.5, species: 'A' },
    { x: 30.0, z: -4.0, h: 16.5, species: 'B' },
    { x: 37.5, z: -11.0, h: 18.8, species: 'A' },
    { x: 34.0, z: 13.0, h: 14.6, species: 'B' },
    { x: 43.0, z: 20.0, h: 16.8, species: 'A' },
    { x: 26.5, z: -26.5, h: 17.8, species: 'B' },
  ];

  const tints = [0xd6e2c2, 0xc4d4b0, 0xe0e8cc, 0xb8c9a4];
  for (const t of bgTreeSpecs) {
    placeBotanicalTree(ctx, t.species === 'A' ? botanical.treeA : botanical.treeB, {
      x: t.x,
      z: t.z,
      targetHeight: t.h,
      scaleXZ: 0.90 + rand() * 0.25,
      rotY: rand() * Math.PI * 2,
      tiltX: (rand() - 0.5) * 0.05,
      tiltZ: (rand() - 0.5) * 0.05,
      sinkY: t.species === 'B' ? 0.95 : 0.30,
      tintHex: tints[Math.floor(rand() * tints.length)],
      castShadow: false,
    });
  }

  parent.add(ctx);
}

function buildUclaLampPost(x, z, mats) {
  const lamp = new THREE.Group();
  lamp.position.set(x, 0, z);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, 0.85, 10), mats.bronze);
  base.position.y = 0.425;
  base.castShadow = true;
  lamp.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 4.15, 10), mats.bronze);
  pole.position.y = 2.9;
  pole.castShadow = true;
  lamp.add(pole);

  for (const side of [-1, 1]) {
    const arm = makeBox(0.55, 0.04, 0.04, mats.bronze, 1.0, 0.9);
    arm.position.set(side * 0.28, 4.82, 0);
    lamp.add(arm);

    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), mats.lanternGlow);
    globe.position.set(side * 0.54, 4.98, 0);
    lamp.add(globe);
  }
  return lamp;
}
