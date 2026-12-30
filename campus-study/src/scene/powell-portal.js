import * as THREE from 'three';
import {
  applyMetricUV,
  createArchivoltMesh,
  createArchedWallGeometry,
  createBlindArcadeStrip,
  createSculptedColumn,
  createStarMedallion,
  makeBox,
  setVertexAO,
} from './geom-utils.js';

/**
 * Builds the UCLA Powell Library North Entrance Pavilion, Flanking Wing Bays,
 * Stepped Brick Entry Stairs, Deep Romanesque Gabled Portal, Triple Reading-Room Arched Windows,
 * Corner Turret Belvederes, and Distant Octagonal Rotunda Silhouette.
 *
 * Physical scale (meters, aligned to OSM Way 422876626):
 *  - Central pavilion width: 18.18 m (x in [-9.09, +9.09], z = 0.0)
 *  - Flanking wings setback: 1.70 m (z = -1.70)
 *  - Entry landing height: 1.28 m (8 brick risers from Dickson Court y = 0)
 *  - Rotunda lantern peak: 38.8 m (matching OSM height tag)
 */
export function buildPowellLibrary(mats, windowMat) {
  const root = new THREE.Group();
  root.name = 'PowellLibraryNorthEntrance';

  const LANDING_Y = 0.96;
  const BASE_TOP_Y = 7.42;
  const FRIEZE_TOP_Y = 9.35;
  const PAVILION_EAVE_Y = 17.6;
  const GABLE_PEAK_Y = 21.6;

  // =========================================================================
  // 1. WIDE BRICK ENTRY STEPS, LANDING & CHEEK WALLS (Calibrated to powell_front_ref.jpg)
  // =========================================================================
  const stepsGroup = new THREE.Group();
  const numRisers = 6;
  const riserH = LANDING_Y / numRisers;
  const treadD = 0.42;
  const stairW = 16.8;

  // Top landing platform
  const landing = makeBox(stairW + 0.4, LANDING_Y, 4.6, mats.brickPaving, 1.8, (_x, y) => 0.74 + 0.26 * (y / LANDING_Y));
  landing.position.set(0, LANDING_Y * 0.5, -0.65);
  stepsGroup.add(landing);

  // Individual brick risers with slim stone nosing edge
  for (let i = 0; i < numRisers; i++) {
    const h = (numRisers - i) * riserH;
    const zFront = 1.65 + i * treadD;
    const step = makeBox(stairW, riserH, treadD + 0.02, mats.brickPaving, 1.8, (_x, y) => (y < 0 ? 0.66 : 0.94));
    step.position.set(0, h - riserH * 0.5, zFront - treadD * 0.5);
    stepsGroup.add(step);

    const nosing = makeBox(stairW + 0.02, 0.026, 0.045, mats.castStone, 1.4, 0.95);
    nosing.position.set(0, h - 0.013, zFront);
    stepsGroup.add(nosing);
  }

  // Low, slim flanking brick cheek walls with crisp limestone coping (x = ±8.66)
  for (const side of [-1, 1]) {
    const cx = side * 8.66;
    const cheek = makeBox(0.56, 1.08, 4.25, mats.brick, 2.0, (_x, y) => 0.72 + 0.26 * ((y + 0.54) / 1.08));
    cheek.position.set(cx, 0.54, 2.15);
    stepsGroup.add(cheek);

    const coping = makeBox(0.66, 0.11, 4.38, mats.castStone, 1.6, 0.96);
    coping.position.set(cx, 1.12, 2.15);
    stepsGroup.add(coping);

    const pier = makeBox(0.72, 0.86, 0.76, mats.brick, 1.8, 0.86);
    pier.position.set(cx, 0.43, 4.28);
    stepsGroup.add(pier);

    const pierCap = makeBox(0.82, 0.11, 0.86, mats.castStone, 1.4, 0.96);
    pierCap.position.set(cx, 0.91, 4.28);
    stepsGroup.add(pierCap);
  }

  // Slender dark bronze handrails (4 runs)
  const railXs = [-7.95, -2.55, 2.55, 7.95];
  for (const rx of railXs) {
    const railGroup = new THREE.Group();
    const zStart = 1.62;
    const zEnd = 4.18;
    const yStart = LANDING_Y + 0.82;
    const yEnd = 0.08 + 0.82;
    const len = Math.hypot(zEnd - zStart, yEnd - yStart);
    const angle = Math.atan2(yStart - yEnd, zEnd - zStart);

    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, len + 0.2, 8), mats.bronze);
    topBar.rotation.x = Math.PI / 2 + angle;
    topBar.position.set(rx, (yStart + yEnd) * 0.5, (zStart + zEnd) * 0.5);
    topBar.castShadow = true;
    railGroup.add(topBar);

    for (let p = 0; p <= 3; p++) {
      const t = p / 3;
      const pz = zStart + t * (zEnd - zStart);
      const py = LANDING_Y * (1 - t);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.84, 8), mats.bronze);
      post.position.set(rx, py + 0.42, pz);
      post.castShadow = true;
      railGroup.add(post);
    }
    stepsGroup.add(railGroup);
  }
  root.add(stepsGroup);

  // =========================================================================
  // 2. LOWER STORY — POLYCHROME STRIPED CAST-STONE & BRICK BASE (y: 0..7.42)
  // =========================================================================
  // Left & right striped wall sections flanking the deep central portal (x: -9.09..-2.25 and +2.25..+9.09)
  for (const side of [-1, 1]) {
    const wallW = 6.84;
    const cx = side * (2.25 + wallW * 0.5);
    const lowerWall = makeBox(wallW, BASE_TOP_Y, 1.4, mats.stripedBase, 2.6, (_x, y) => 0.72 + 0.28 * Math.min(1, (y + BASE_TOP_Y * 0.5) / 2.5));
    lowerWall.position.set(cx, BASE_TOP_Y * 0.5, -0.7);
    root.add(lowerWall);

    // Molded cast-stone water-table plinth at landing height
    const plinth = makeBox(wallW + 0.08, 0.28, 0.22, mats.castStone, 1.8, 0.84);
    plinth.position.set(cx, LANDING_Y + 0.14, 0.08);
    root.add(plinth);

    // Flanking paired Romanesque arched windows (x = ±5.45, y = 2.65..5.35)
    const wx = side * 5.45;
    buildPairedLowerWindow(root, wx, 2.65, 0.02, mats, windowMat);
  }

  // Upper spandrel & solid frieze backing behind the portal pediment (x: -9.1..9.1, y: 6.75..9.45)
  // Cleared above the portal barrel vault apex (y=6.55) while sealing all gaps behind the pediment!
  const portalSpandrel = makeBox(18.2, 2.70, 1.55, mats.brick, 2.2, 0.80);
  portalSpandrel.position.set(0, 8.10, -0.82);
  root.add(portalSpandrel);

  const lowerSpandrel = makeBox(4.8, 0.90, 1.4, mats.stripedBase, 2.4, 0.84);
  lowerSpandrel.position.set(0, 7.12, -0.7);
  root.add(lowerSpandrel);

  // =========================================================================
  // 3. CENTRAL PROJECTING GABLED ROMANESQUE PORTAL PORCH (Refined to powell_front_ref.jpg)
  // =========================================================================
  const portalGroup = new THREE.Group();
  const porchW = 5.35;
  const porchProj = 1.38;
  const archR = 1.76;
  const archSpringY = LANDING_Y + 3.48; // y = 4.44m

  // Front projecting arched limestone porch wall (true 3D arched cutout!)
  const porchWallGeom = createArchedWallGeometry(porchW, 6.20, archR * 2, archSpringY - LANDING_Y, 0.68, 2.2);
  const porchWall = new THREE.Mesh(porchWallGeom, mats.castStone);
  porchWall.position.set(0, LANDING_Y, porchProj - 0.34);
  porchWall.castShadow = true;
  porchWall.receiveShadow = true;
  portalGroup.add(porchWall);

  // Side return walls of the projecting porch
  for (const side of [-1, 1]) {
    const returnWall = makeBox(0.72, 6.20, porchProj + 0.2, mats.castStone, 2.0, 0.84);
    returnWall.position.set(side * (porchW * 0.5 - 0.36), LANDING_Y + 3.10, porchProj * 0.5 - 0.08);
    portalGroup.add(returnWall);

    // Sculpted flanking Romanesque columns on stepped pedestals on outer porch face
    const ped = makeBox(0.56, 0.72, 0.56, mats.castStone, 1.4, 0.86);
    ped.position.set(side * 2.05, LANDING_Y + 0.36, porchProj + 0.12);
    portalGroup.add(ped);

    const col = createSculptedColumn(archSpringY - LANDING_Y - 0.72, 0.155, mats.castStone, mats.limestoneTrim);
    col.position.set(side * 2.05, LANDING_Y + 0.72, porchProj + 0.12);
    portalGroup.add(col);

    // Inner recessed order jamb colonnette inside the deep portal reveal
    const innerCol = createSculptedColumn(archSpringY - LANDING_Y - 0.42, 0.12, mats.castStone, mats.limestoneTrim);
    innerCol.position.set(side * 1.66, LANDING_Y + 0.42, porchProj - 0.42);
    portalGroup.add(innerCol);

    // Deep vestibule inner side walls (readable warm shaded stone, never crushed black)
    const vestSide = makeBox(0.32, 5.6, 3.6, mats.castStone, 2.0, (_x, _y, z) => 0.36 + 0.44 * ((z + 1.8) / 3.6));
    vestSide.position.set(side * 1.94, LANDING_Y + 2.8, -0.95);
    portalGroup.add(vestSide);
  }

  // Multi-order concentric stepped Romanesque archivolts with sculpted roll moldings (faithful to Powell photos!)
  const ring1 = createArchivoltMesh(archR - 0.02, archR + 0.22, 0.32, mats.castStone, 1.4, 0.94);
  ring1.position.set(0, archSpringY, porchProj + 0.10);
  portalGroup.add(ring1);

  const ring2 = createArchivoltMesh(archR + 0.20, archR + 0.44, 0.22, mats.limestoneTrim, 1.3, 0.92);
  ring2.position.set(0, archSpringY, porchProj + 0.18);
  portalGroup.add(ring2);

  // Carved Romanesque torus roll moldings catching crisp sunlit highlights along the portal arch
  for (const [rRad, tubeR, zOff, matRef] of [
    [archR + 0.01, 0.055, porchProj + 0.25, mats.limestoneTrim],
    [archR + 0.22, 0.048, porchProj + 0.28, mats.castStone],
    [archR + 0.43, 0.060, porchProj + 0.26, mats.limestoneTrim],
  ]) {
    const roll = new THREE.Mesh(new THREE.TorusGeometry(rRad, tubeR, 10, 32, Math.PI), matRef);
    setVertexAO(roll.geometry, 0.94);
    roll.position.set(0, archSpringY, zOff);
    roll.castShadow = true;
    roll.receiveShadow = true;
    portalGroup.add(roll);
  }

  const ring3 = createArchivoltMesh(archR - 0.16, archR + 0.02, 0.38, mats.castStone, 1.4, 0.56);
  ring3.position.set(0, archSpringY, porchProj - 0.26);
  portalGroup.add(ring3);

  const keystone = makeBox(0.30, 0.54, 0.38, mats.limestoneTrim, 1.2, 0.96);
  keystone.position.set(0, archSpringY + archR + 0.23, porchProj + 0.20);
  portalGroup.add(keystone);

  // Subtle carved limestone dentil corbel band directly beneath the portal pediment cornice
  const portalFriezeBand = makeBox(porchW + 0.08, 0.14, 0.14, mats.limestoneTrim, 1.4, 0.92);
  portalFriezeBand.position.set(0, LANDING_Y + 6.08, porchProj + 0.04);
  portalGroup.add(portalFriezeBand);
  for (let fx = -2.35; fx <= 2.36; fx += 0.26) {
    const dent = makeBox(0.11, 0.13, 0.16, mats.castStone, 1.0, 0.78);
    dent.position.set(fx, LANDING_Y + 5.95, porchProj + 0.06);
    portalGroup.add(dent);
  }

  // Refined shallow-pitched carved cast-stone gable / pediment crowning the portal porch
  const pedPeak = 0.96;
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-porchW * 0.53, 0);
  pedShape.lineTo(porchW * 0.53, 0);
  pedShape.lineTo(0, pedPeak);
  pedShape.closePath();
  const pedGeom = new THREE.ExtrudeGeometry(pedShape, {
    depth: porchProj + 0.28,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  applyMetricUV(pedGeom, 1.8);
  setVertexAO(pedGeom, 0.92);
  const pediment = new THREE.Mesh(pedGeom, mats.castStone);
  pediment.position.set(0, LANDING_Y + 6.18, -0.06);
  pediment.castShadow = true;
  pediment.receiveShadow = true;
  portalGroup.add(pediment);

  // Raking cornice molding along the porch gable slopes
  const slopeLen = Math.hypot(porchW * 0.55, pedPeak + 0.04);
  const slopeAng = Math.atan2(pedPeak + 0.04, porchW * 0.55);
  for (const side of [-1, 1]) {
    const rake = makeBox(slopeLen, 0.13, porchProj + 0.44, mats.limestoneTrim, 1.6, 0.96);
    rake.position.set(side * (porchW * 0.275), LANDING_Y + 6.18 + pedPeak * 0.54, porchProj * 0.5 + 0.08);
    rake.rotation.z = -side * slopeAng;
    portalGroup.add(rake);
  }

  // Deep Barrel-Vaulted Vestibule Ceiling (warm shaded plaster with transverse stone ribs)
  const vaultGeom = new THREE.CylinderGeometry(archR + 0.04, archR + 0.04, 3.65, 28, 1, true, 0, Math.PI);
  vaultGeom.rotateZ(Math.PI / 2);
  vaultGeom.rotateY(Math.PI / 2);
  applyMetricUV(vaultGeom, 1.8);
  setVertexAO(vaultGeom, (_x, _y, z) => 0.42 + 0.34 * ((z + 1.8) / 3.6));
  const vaultMesh = new THREE.Mesh(vaultGeom, mats.portalVault);
  vaultMesh.material.side = THREE.DoubleSide;
  vaultMesh.position.set(0, archSpringY, -0.95);
  vaultMesh.receiveShadow = true;
  portalGroup.add(vaultMesh);

  // Transverse stone vault ribs inside the vestibule
  for (const rz of [-2.1, -1.0, 0.15]) {
    const rib = createArchivoltMesh(archR - 0.10, archR + 0.06, 0.18, mats.castStone, 1.4, 0.62);
    rib.position.set(0, archSpringY, rz);
    portalGroup.add(rib);
  }

  // Recessed Heavy Oak & Bronze Double Entrance Doors (z = -2.65)
  const doorBackZ = -2.65;
  const doorBackWall = makeBox(4.0, 5.8, 0.35, mats.castStone, 1.8, 0.56);
  doorBackWall.position.set(0, LANDING_Y + 2.9, doorBackZ - 0.22);
  portalGroup.add(doorBackWall);

  // Carved cast-stone door frame
  const doorFrameTop = makeBox(2.95, 0.26, 0.28, mats.castStone, 1.4, 0.68);
  doorFrameTop.position.set(0, LANDING_Y + 3.12, doorBackZ + 0.06);
  portalGroup.add(doorFrameTop);

  for (const side of [-1, 1]) {
    const jamb = makeBox(0.24, 3.12, 0.28, mats.castStone, 1.4, 0.66);
    jamb.position.set(side * 1.35, LANDING_Y + 1.56, doorBackZ + 0.06);
    portalGroup.add(jamb);

    const leaf = makeBox(1.18, 2.96, 0.12, mats.oakDoor, 1.2, 0.78);
    leaf.position.set(side * 0.61, LANDING_Y + 1.48, doorBackZ);
    portalGroup.add(leaf);

    // Central vertical bronze astragal meeting stile
    if (side === 1) {
      const astragal = makeBox(0.055, 2.98, 0.06, mats.bronze, 1.0, 0.72);
      astragal.position.set(0, LANDING_Y + 1.49, doorBackZ + 0.07);
      portalGroup.add(astragal);
    }

    // Recessed molded oak stiles & raised panels
    for (let p = 0; p < 3; p++) {
      const outerFrame = makeBox(0.88, 0.78, 0.04, mats.oakDoor, 1.0, 0.56);
      outerFrame.position.set(side * 0.61, LANDING_Y + 0.60 + p * 0.88, doorBackZ + 0.055);
      portalGroup.add(outerFrame);

      const innerPanel = makeBox(0.72, 0.62, 0.055, mats.oakDoor, 1.0, 0.76);
      innerPanel.position.set(side * 0.61, LANDING_Y + 0.60 + p * 0.88, doorBackZ + 0.075);
      portalGroup.add(innerPanel);
    }

    // Brushed dark bronze bottom kickplate & ornate ring-pull escutcheon plate
    const kickplate = makeBox(1.12, 0.22, 0.025, mats.bronze, 1.0, 0.75);
    kickplate.position.set(side * 0.61, LANDING_Y + 0.12, doorBackZ + 0.068);
    portalGroup.add(kickplate);

    const escutcheon = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.022, 16), mats.bronze);
    escutcheon.rotation.x = Math.PI / 2;
    escutcheon.position.set(side * 0.17, LANDING_Y + 1.24, doorBackZ + 0.08);
    portalGroup.add(escutcheon);

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.017, 8, 16), mats.bronze);
    handle.position.set(side * 0.17, LANDING_Y + 1.18, doorBackZ + 0.105);
    portalGroup.add(handle);
  }

  // Arched transom window above the double doors with parallax interior & bronze grille
  const transomGeom = new THREE.CircleGeometry(1.26, 24, 0, Math.PI);
  const transomGlass = new THREE.Mesh(transomGeom, windowMat);
  transomGlass.position.set(0, LANDING_Y + 3.25, doorBackZ + 0.02);
  portalGroup.add(transomGlass);

  for (let spoke = 1; spoke < 6; spoke++) {
    const a = (spoke / 6) * Math.PI;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.26, 6), mats.bronze);
    bar.position.set(Math.cos(a) * 0.63, LANDING_Y + 3.25 + Math.sin(a) * 0.63, doorBackZ + 0.06);
    bar.rotation.z = a - Math.PI / 2;
    portalGroup.add(bar);
  }

  // Hanging Wrought-Iron Hexagonal Romanesque Lantern inside portal vault!
  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(0, 4.92, -0.82);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.68, 6), mats.bronze);
  chain.position.y = 0.95;
  lanternGroup.add(chain);
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.24, 6), mats.bronze);
  lanternCap.position.y = 0.22;
  lanternGroup.add(lanternCap);
  const lanternCore = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.42, 6), mats.lanternGlow);
  lanternGroup.add(lanternCore);
  const lanternBase = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 6), mats.bronze);
  lanternBase.rotation.x = Math.PI;
  lanternBase.position.y = -0.28;
  lanternGroup.add(lanternBase);
  portalGroup.add(lanternGroup);

  root.add(portalGroup);

  // =========================================================================
  // 4. ORNAMENTAL MIDDLE FRIEZE & CORBELLED CORNICE (y: 7.42..9.35)
  // =========================================================================
  // Flanking miniature blind arcades left/right of the portal gable
  for (const side of [-1, 1]) {
    const arcade = createBlindArcadeStrip(5.6, 1.75, 6, mats.castStone, mats.brickDark, mats.limestoneTrim);
    arcade.position.set(side * 6.0, BASE_TOP_Y, 0.04);
    root.add(arcade);
  }

  // Continuous projecting dentil cornice spanning the central pavilion (y = 9.25)
  const mainCornice = makeBox(18.6, 0.32, 0.62, mats.castStone, 1.8, 0.96);
  mainCornice.position.set(0, FRIEZE_TOP_Y - 0.12, 0.24);
  root.add(mainCornice);

  // Sculpted dentil blocks underneath the main cornice
  for (let x = -8.8; x <= 8.8; x += 0.44) {
    const dentil = makeBox(0.18, 0.16, 0.28, mats.limestoneTrim, 1.0, 0.72);
    dentil.position.set(x, FRIEZE_TOP_Y - 0.34, 0.14);
    root.add(dentil);
  }

  // =========================================================================
  // 5. UPPER STORY — ICONIC TRIPLE-ARCHED READING ROOM WINDOWS & BRICK GABLE
  // =========================================================================
  const upperH = PAVILION_EAVE_Y - FRIEZE_TOP_Y; // 8.25m
  // 3 monumental deeply recessed arched bays at x = -3.45, 0, +3.45
  const bayCenters = [-3.45, 0, 3.45];
  const winW = 2.28;
  const winSpringRel = 4.65; // Spring height above FRIEZE_TOP_Y

  // Build left/right outer brick piers (x: -9.09..-5.15 and +5.15..+9.09)
  for (const side of [-1, 1]) {
    const outerPier = makeBox(3.94, upperH, 1.6, mats.brick, 2.4, 0.95);
    outerPier.position.set(side * 7.12, FRIEZE_TOP_Y + upperH * 0.5, -0.8);
    root.add(outerPier);

    // Tall blind niche with carved buff-stone surround & Romanesque terracotta chevron relief (matches powell_facade_ref.jpg!)
    const nicheX = side * 7.12;
    const nicheBack = makeBox(1.18, 5.2, 0.22, mats.brickDark, 2.0, 0.62);
    nicheBack.position.set(nicheX, FRIEZE_TOP_Y + 3.1, -0.02);
    root.add(nicheBack);

    // Carved cast-stone side jambs & arched head framing each terracotta relief niche
    for (const s2 of [-1, 1]) {
      const nJamb = makeBox(0.16, 4.9, 0.18, mats.castStone, 1.4, 0.90);
      nJamb.position.set(nicheX + s2 * 0.64, FRIEZE_TOP_Y + 2.95, 0.04);
      root.add(nJamb);
    }
    const nArch = createArchivoltMesh(0.56, 0.74, 0.18, mats.castStone, 1.2, 0.92);
    nArch.position.set(nicheX, FRIEZE_TOP_Y + 5.38, 0.04);
    root.add(nArch);

    // Subtle warm brick-and-sandstone herringbone relief ribs inside the niche (faithful to powell_facade_ref.jpg)
    const nicheSill = makeBox(1.52, 0.20, 0.30, mats.castStone, 1.2, 0.90);
    nicheSill.position.set(nicheX, FRIEZE_TOP_Y + 0.42, 0.06);
    root.add(nicheSill);

    for (let ry = 0; ry < 8; ry++) {
      const cy = FRIEZE_TOP_Y + 0.92 + ry * 0.54;
      for (const s2 of [-1, 1]) {
        const chev = makeBox(0.42, 0.09, 0.07, ry % 2 === 0 ? mats.brick : mats.castStone, 1.0, 0.76);
        chev.position.set(nicheX + s2 * 0.19, cy, 0.06);
        chev.rotation.z = s2 * 0.38;
        root.add(chev);
      }
    }
    const nicheStar = createStarMedallion(0.30, mats.castStone, mats.brickDark);
    nicheStar.position.set(nicheX, FRIEZE_TOP_Y + 6.52, 0.05);
    root.add(nicheStar);
  }

  // Build the 3 true 3D arched window wall bays with recessed parallax library interior!
  for (let i = 0; i < 3; i++) {
    const bx = bayCenters[i];
    const bayW = 3.45;
    const archWallGeom = createArchedWallGeometry(bayW, upperH, winW, winSpringRel, 0.95, 2.4);
    const archWall = new THREE.Mesh(archWallGeom, mats.brick);
    archWall.position.set(bx, FRIEZE_TOP_Y, -0.48);
    archWall.castShadow = true;
    archWall.receiveShadow = true;
    root.add(archWall);

    // Bold buff cast-stone archivolt + outer terracotta hood molding framing each tall reading-room arch
    const archivolt = createArchivoltMesh(winW * 0.5, winW * 0.5 + 0.34, 0.24, mats.castStone, 1.4, 0.96);
    archivolt.position.set(bx, FRIEZE_TOP_Y + winSpringRel, 0.04);
    root.add(archivolt);

    const hoodMolding = createArchivoltMesh(winW * 0.5 + 0.34, winW * 0.5 + 0.50, 0.16, mats.limestoneTrim, 1.2, 0.92);
    hoodMolding.position.set(bx, FRIEZE_TOP_Y + winSpringRel, 0.08);
    root.add(hoodMolding);

    const archKey = makeBox(0.24, 0.42, 0.22, mats.limestoneTrim, 1.0, 0.96);
    archKey.position.set(bx, FRIEZE_TOP_Y + winSpringRel + winW * 0.5 + 0.32, 0.12);
    root.add(archKey);

    // Molded stone sill under each tall window
    const sill = makeBox(winW + 0.36, 0.22, 0.42, mats.castStone, 1.4, 0.92);
    sill.position.set(bx, FRIEZE_TOP_Y + 0.14, 0.06);
    root.add(sill);

    // Recessed multi-bay library interior parallax glass plane (set 0.62m back inside the reveal!)
    const glassZ = -0.62;
    const winShape = new THREE.Shape();
    const r = winW * 0.5 + 0.02;
    winShape.moveTo(-r, 0);
    winShape.lineTo(r, 0);
    winShape.lineTo(r, winSpringRel);
    winShape.absarc(0, winSpringRel, r, 0, Math.PI, false);
    winShape.closePath();
    const glassGeom = new THREE.ShapeGeometry(winShape, 24);
    // Normalize UVs to [0..1] for the parallax shader
    const gPos = glassGeom.attributes.position;
    const gUv = new Float32Array(gPos.count * 2);
    for (let k = 0; k < gPos.count; k++) {
      gUv[k * 2] = (gPos.getX(k) + r) / (2 * r);
      gUv[k * 2 + 1] = gPos.getY(k) / (winSpringRel + r);
    }
    glassGeom.setAttribute('uv', new THREE.BufferAttribute(gUv, 2));
    const glassMesh = new THREE.Mesh(glassGeom, windowMat);
    glassMesh.position.set(bx, FRIEZE_TOP_Y + 0.22, glassZ);
    root.add(glassMesh);

    // Fine dark bronze steel mullions & horizontal transoms in front of glass
    for (const mx of [-0.54, 0, 0.54]) {
      const mH = mx === 0 ? winSpringRel + r - 0.18 : winSpringRel + Math.sqrt(Math.max(0, r * r - mx * mx)) - 0.18;
      const mullion = makeBox(0.055, mH, 0.07, mats.bronze, 1.0, 0.85);
      mullion.position.set(bx + mx, FRIEZE_TOP_Y + 0.22 + mH * 0.5, glassZ + 0.05);
      root.add(mullion);
    }
    for (const ty of [1.25, 2.55, 3.85, winSpringRel]) {
      const transom = makeBox(winW, 0.06, 0.08, mats.bronze, 1.0, 0.85);
      transom.position.set(bx, FRIEZE_TOP_Y + 0.22 + ty, glassZ + 0.06);
      root.add(transom);
    }
  }

  // Pitched Brick Gable above the Triple Arches (y: 17.6..21.8)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-9.15, 0);
  gableShape.lineTo(9.15, 0);
  gableShape.lineTo(0, GABLE_PEAK_Y - PAVILION_EAVE_Y);
  gableShape.closePath();
  const gableGeom = new THREE.ExtrudeGeometry(gableShape, { depth: 1.5, bevelEnabled: false });
  gableGeom.translate(0, 0, -1.5);
  applyMetricUV(gableGeom, 2.4);
  setVertexAO(gableGeom, 0.96);
  const gableMesh = new THREE.Mesh(gableGeom, mats.brick);
  gableMesh.position.set(0, PAVILION_EAVE_Y, 0);
  gableMesh.castShadow = true;
  gableMesh.receiveShadow = true;
  root.add(gableMesh);

  // Carved Stone Rose Window (Oculus) centered in the brick gable (y = 18.45)
  const oculusGroup = new THREE.Group();
  oculusGroup.position.set(0, 18.55, 0.06);
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.14, 12, 32), mats.castStone);
  setVertexAO(oculusRing.geometry, 0.94);
  oculusGroup.add(oculusRing);
  const oculusGlass = new THREE.Mesh(new THREE.CircleGeometry(0.84, 24), windowMat);
  oculusGlass.position.z = -0.10;
  oculusGroup.add(oculusGlass);
  for (let s = 0; s < 12; s++) {
    const a = (s / 12) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.64, 6), mats.limestoneTrim);
    spoke.rotation.z = a;
    spoke.position.z = -0.02;
    oculusGroup.add(spoke);
  }
  const oculusHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 16), mats.castStone);
  oculusHub.rotation.x = Math.PI / 2;
  oculusGroup.add(oculusHub);
  root.add(oculusGroup);

  // Stepped Lombard Corbel-Table & Terracotta Roof Raking Eaves along Gable Slopes
  const gableSpan = 9.35;
  const gableRise = GABLE_PEAK_Y - PAVILION_EAVE_Y;
  const gableSlopeLen = Math.hypot(gableSpan, gableRise);
  const gableAng = Math.atan2(gableRise, gableSpan);
  for (const side of [-1, 1]) {
    // Terracotta barrel-tile roof slab behind gable
    const roofSlab = makeBox(gableSlopeLen + 0.4, 0.36, 12.0, mats.clayRoof, 2.0, 0.94);
    roofSlab.position.set(side * (gableSpan * 0.5), PAVILION_EAVE_Y + gableRise * 0.5 + 0.18, -5.6);
    roofSlab.rotation.z = -side * gableAng;
    root.add(roofSlab);

    // Corbelled brick & stone arches stepping up the gable rake
    const corbelCount = 12;
    for (let c = 0; c < corbelCount; c++) {
      const t = (c + 0.5) / corbelCount;
      const cx = side * (gableSpan * (1 - t) - 0.15);
      const cy = PAVILION_EAVE_Y + gableRise * t - 0.28;
      const bracket = makeBox(0.24, 0.34, 0.28, mats.castStone, 1.0, 0.80);
      bracket.position.set(cx, cy, 0.10);
      root.add(bracket);
    }
  }

  // GPU-instanced 3D Roman terracotta barrel roof tiles along both flanking wing eaves (authentic scalloped roofline!)
  const tileGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.82, 8, 1, false, 0, Math.PI);
  tileGeo.rotateX(Math.PI / 2);
  setVertexAO(tileGeo, 0.92);
  const tilePositions = [];
  for (const side of [-1, 1]) {
    for (let tx = 9.95; tx <= 25.1; tx += 0.34) {
      tilePositions.push([side * tx, 15.88, -1.28]);
    }
  }
  const tileInst = new THREE.InstancedMesh(tileGeo, mats.clayRoof, tilePositions.length);
  tileInst.castShadow = true;
  tileInst.receiveShadow = true;
  const tileDummy = new THREE.Object3D();
  tilePositions.forEach(([tx, ty, tz], idx) => {
    tileDummy.position.set(tx, ty, tz);
    tileDummy.rotation.set(0.28, 0, 0);
    tileDummy.updateMatrix();
    tileInst.setMatrixAt(idx, tileDummy.matrix);
  });
  tileInst.instanceMatrix.needsUpdate = true;
  root.add(tileInst);

  // =========================================================================
  // 6. CORNER STRIPED BUTTRESS PIERS & OCTAGONAL TURRET BELVEDERES (x = ±9.1)
  // =========================================================================
  for (const side of [-1, 1]) {
    const px = side * 9.08;
    const buttress = makeBox(1.38, 19.6, 2.15, mats.stripedBase, 2.2, 0.92);
    buttress.position.set(px, 9.8, -0.68);
    root.add(buttress);

    // Turret cornice base
    const tBase = makeBox(1.62, 0.35, 1.62, mats.castStone, 1.4, 0.96);
    tBase.position.set(px, 19.75, -0.35);
    root.add(tBase);

    // Open-arched belvedere turret (8 miniature colonnettes around a shaded core)
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.85, 8), mats.brickDark);
    setVertexAO(core.geometry, 0.48);
    core.position.set(px, 20.85, -0.35);
    root.add(core);

    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 1.85, 8), mats.limestoneTrim);
      setVertexAO(col.geometry, 0.92);
      col.position.set(px + Math.cos(a) * 0.62, 20.85, -0.35 + Math.sin(a) * 0.62);
      root.add(col);
    }

    // Conical terracotta tile turret spire
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.84, 2.05, 8), mats.clayRoof);
    applyMetricUV(spire.geometry, 1.4);
    setVertexAO(spire.geometry, 0.95);
    spire.position.set(px, 22.8, -0.35);
    spire.castShadow = true;
    root.add(spire);
  }

  // =========================================================================
  // 7. FLANKING EAST & WEST WINGS (z = -1.70, x = ±9.1..±25.5)
  // =========================================================================
  for (const side of [-1, 1]) {
    const wingW = 16.4;
    const wxCenter = side * (9.1 + wingW * 0.5);
    const wingZ = -1.70;

    // Lower striped story (extended back to z=-21.7m per OSM depth so flanks are solid 3D!)
    const wLower = makeBox(wingW, BASE_TOP_Y, 20.0, mats.stripedBase, 2.6, 0.90);
    wLower.position.set(wxCenter, BASE_TOP_Y * 0.5, wingZ - 10.0);
    root.add(wLower);

    // Lombard blind arcade frieze along the wing
    const wArcade = createBlindArcadeStrip(wingW - 0.6, 1.75, 14, mats.castStone, mats.brickDark, mats.limestoneTrim);
    wArcade.position.set(wxCenter, BASE_TOP_Y, wingZ + 0.02);
    root.add(wArcade);

    const wCornice = makeBox(wingW + 0.2, 0.30, 0.56, mats.castStone, 1.8, 0.95);
    wCornice.position.set(wxCenter, FRIEZE_TOP_Y - 0.12, wingZ + 0.20);
    root.add(wCornice);

    // Corner striped pilaster terminating each wing cleanly
    const endPilaster = makeBox(1.1, FRIEZE_TOP_Y + 7.4, 1.2, mats.stripedBase, 2.2, 0.92);
    endPilaster.position.set(side * (9.1 + wingW), (FRIEZE_TOP_Y + 7.4) * 0.5, wingZ - 0.35);
    root.add(endPilaster);

    // Upper brick wing wall (full 20m deep per OSM)
    const wingUpperH = 7.4;
    const wUpper = makeBox(wingW, wingUpperH, 20.0, mats.brick, 2.4, 0.94);
    wUpper.position.set(wxCenter, FRIEZE_TOP_Y + wingUpperH * 0.5, wingZ - 10.0);
    root.add(wUpper);

    // Wing terracotta pitched roof
    const wRoof = makeBox(wingW + 0.4, 0.35, 7.6, mats.clayRoof, 2.2, 0.94);
    wRoof.position.set(wxCenter, FRIEZE_TOP_Y + wingUpperH + 1.15, wingZ - 3.3);
    wRoof.rotation.x = 0.34;
    root.add(wRoof);

    // 4 arched windows + carved star medallions + lower ground triplet windows
    for (let b = 0; b < 4; b++) {
      const bx = side * (11.6 + b * 3.55);
      // Recessed upper arched window frame + parallax glass (properly proud of recess backing!)
      const recess = makeBox(1.92, 4.95, 0.24, mats.brickDark, 1.8, 0.58);
      recess.position.set(bx, FRIEZE_TOP_Y + 3.05, wingZ - 0.08);
      root.add(recess);

      const archTop = createArchivoltMesh(0.86, 1.14, 0.26, mats.castStone, 1.4, 0.94);
      archTop.position.set(bx, FRIEZE_TOP_Y + 4.45, wingZ + 0.10);
      root.add(archTop);

      const wSill = makeBox(2.05, 0.18, 0.30, mats.castStone, 1.4, 0.92);
      wSill.position.set(bx, FRIEZE_TOP_Y + 0.72, wingZ + 0.10);
      root.add(wSill);

      // Arched parallax glass matching the archivolt
      const wShape = new THREE.Shape();
      wShape.moveTo(-0.86, 0);
      wShape.lineTo(0.86, 0);
      wShape.lineTo(0.86, 3.65);
      wShape.absarc(0, 3.65, 0.86, 0, Math.PI, false);
      wShape.closePath();
      const wGlassGeom = new THREE.ShapeGeometry(wShape, 18);
      const wgPos = wGlassGeom.attributes.position;
      const wgUv = new Float32Array(wgPos.count * 2);
      for (let k = 0; k < wgPos.count; k++) {
        wgUv[k * 2] = (wgPos.getX(k) + 0.86) / 1.72;
        wgUv[k * 2 + 1] = wgPos.getY(k) / 4.51;
      }
      wGlassGeom.setAttribute('uv', new THREE.BufferAttribute(wgUv, 2));
      const gPlane = new THREE.Mesh(wGlassGeom, windowMat);
      gPlane.position.set(bx, FRIEZE_TOP_Y + 0.80, wingZ + 0.06);
      root.add(gPlane);

      // Bronze mullion grid
      for (const mx of [-0.36, 0.36]) {
        const vMul = makeBox(0.045, 4.15, 0.05, mats.bronze, 1.0, 0.85);
        vMul.position.set(bx + mx, FRIEZE_TOP_Y + 2.88, wingZ + 0.09);
        root.add(vMul);
      }
      for (const ty of [1.8, 2.9, 4.0]) {
        const hMul = makeBox(1.70, 0.045, 0.05, mats.bronze, 1.0, 0.85);
        hMul.position.set(bx, FRIEZE_TOP_Y + ty, wingZ + 0.09);
        root.add(hMul);
      }

      // Carved star medallion between arches
      if (b < 3) {
        const med = createStarMedallion(0.38, mats.castStone, mats.brickDark);
        med.position.set(bx + side * 1.775, FRIEZE_TOP_Y + 5.75, wingZ + 0.06);
        root.add(med);
      }

      // Ground-floor recessed triplet windows
      for (const ox of [-0.62, 0, 0.62]) {
        const gw = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 1.65), windowMat);
        gw.position.set(bx + ox, 3.65, wingZ + 0.04);
        root.add(gw);
        const gsill = makeBox(0.56, 0.12, 0.18, mats.castStone, 1.0, 0.90);
        gsill.position.set(bx + ox, 2.78, wingZ + 0.08);
        root.add(gsill);
      }
    }
  }

  // =========================================================================
  // 8. OCTAGONAL BRICK ROTUNDA DRUM, UPPER ARCHED GALLERY & VERDIGRIS SPIRE (OSM 38.8m)
  // =========================================================================
  const rotunda = new THREE.Group();
  rotunda.position.set(0, 0, -16.2);

  // Lower octagonal brick drum with terracotta cornice & blind pilasters
  const drum1 = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 11.6, 7.6, 8), mats.brick);
  applyMetricUV(drum1.geometry, 2.4);
  setVertexAO(drum1.geometry, 0.94);
  drum1.position.y = 22.0;
  drum1.rotation.y = Math.PI / 8;
  drum1.castShadow = true;
  rotunda.add(drum1);

  // Lower drum tiled skirt roof
  const drumRoof1 = new THREE.Mesh(new THREE.ConeGeometry(12.1, 2.1, 8), mats.clayRoof);
  applyMetricUV(drumRoof1.geometry, 2.2);
  setVertexAO(drumRoof1.geometry, 0.95);
  drumRoof1.position.y = 26.85;
  drumRoof1.rotation.y = Math.PI / 8;
  rotunda.add(drumRoof1);

  // Upper octagonal clerestory gallery with triple dark arched loggia openings on ALL 8 faces!
  const drum2R = 8.4;
  const drum2BaseY = 27.2;
  const drum2H = 5.4;
  const drum2 = new THREE.Mesh(new THREE.CylinderGeometry(drum2R, drum2R + 0.15, drum2H, 8), mats.brick);
  applyMetricUV(drum2.geometry, 2.2);
  setVertexAO(drum2.geometry, 0.94);
  drum2.position.y = drum2BaseY + drum2H * 0.5;
  drum2.rotation.y = Math.PI / 8;
  drum2.castShadow = true;
  rotunda.add(drum2);

  // Cast-stone cornice ring under upper roof eaves
  const drumCornice = new THREE.Mesh(new THREE.CylinderGeometry(drum2R + 0.35, drum2R + 0.2, 0.38, 8), mats.castStone);
  setVertexAO(drumCornice.geometry, 0.96);
  drumCornice.position.y = drum2BaseY + drum2H + 0.12;
  drumCornice.rotation.y = Math.PI / 8;
  rotunda.add(drumCornice);

  // Add Powell Library's signature triple semicircular arched loggia openings on each of the 8 faces
  const faceDist = drum2R * Math.cos(Math.PI / 8) + 0.06;
  for (let f = 0; f < 8; f++) {
    const angle = (f / 8) * Math.PI * 2;
    const faceGroup = new THREE.Group();
    faceGroup.rotation.y = angle;
    faceGroup.position.set(Math.sin(angle) * faceDist, drum2BaseY + 1.05, Math.cos(angle) * faceDist);

    // Molded sill ledge across the 3-arch gallery
    const gallerySill = makeBox(4.8, 0.22, 0.36, mats.castStone, 1.4, 0.92);
    gallerySill.position.set(0, 0, 0.08);
    faceGroup.add(gallerySill);

    for (const ox of [-1.42, 0.0, 1.42]) {
      // Deep dark loggia arch opening
      const archVoid = makeBox(0.96, 2.75, 0.22, mats.portalVault, 1.4, 0.22);
      archVoid.position.set(ox, 1.45, -0.02);
      faceGroup.add(archVoid);

      // Curved semicircular cast-stone archivolt crowning each loggia arch
      const archCap = createArchivoltMesh(0.46, 0.66, 0.24, mats.castStone, 1.2, 0.94);
      archCap.position.set(ox, 2.55, 0.08);
      faceGroup.add(archCap);
    }
    // Slender stone colonnettes dividing the triple gallery arches
    for (const cx of [-0.71, 0.71]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 2.55, 8), mats.limestoneTrim);
      setVertexAO(col.geometry, 0.92);
      col.position.set(cx, 1.38, 0.12);
      faceGroup.add(col);
    }
    rotunda.add(faceGroup);
  }

  // Low-pitched octagonal terracotta tile roof
  const drumRoof2 = new THREE.Mesh(new THREE.ConeGeometry(9.1, 2.6, 8), mats.clayRoof);
  applyMetricUV(drumRoof2.geometry, 2.2);
  setVertexAO(drumRoof2.geometry, 0.96);
  drumRoof2.position.y = drum2BaseY + drum2H + 1.55;
  drumRoof2.rotation.y = Math.PI / 8;
  rotunda.add(drumRoof2);

  // Slender verdigris-copper cupola lantern & needle spire reaching OSM peak height 38.8m+
  const cupolaBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.85, 8), mats.castStone);
  setVertexAO(cupolaBase.geometry, 0.95);
  cupolaBase.position.y = 35.4;
  rotunda.add(cupolaBase);

  const cupolaOpen = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.80, 1.85, 8), mats.portalVault);
  setVertexAO(cupolaOpen.geometry, 0.35);
  cupolaOpen.position.y = 36.6;
  rotunda.add(cupolaOpen);

  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.85, 6), mats.verdigrisCopper);
    p.position.set(Math.cos(a) * 0.96, 36.6, Math.sin(a) * 0.96);
    rotunda.add(p);
  }

  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.8, 8), mats.verdigrisCopper);
  setVertexAO(spire.geometry, 0.96);
  spire.position.y = 38.8;
  rotunda.add(spire);

  const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 1.4, 6), mats.verdigrisCopper);
  needle.position.y = 40.5;
  rotunda.add(needle);

  root.add(rotunda);

  return root;
}

/**
 * Helper: builds one of the two paired arched ground-story windows flanking the central portal.
 * Projects a carved cast-stone surround with genuine dark recessed reveal, parallax glass & colonnette.
 */
function buildPairedLowerWindow(parent, cx, baseY, zFace, mats, windowMat) {
  const g = new THREE.Group();
  g.position.set(cx, baseY, zFace);

  // Projecting cast-stone surround piers & sill
  const sill = makeBox(2.42, 0.20, 0.36, mats.castStone, 1.4, 0.90);
  sill.position.set(0, 0, 0.14);
  g.add(sill);

  for (const side of [-1, 1]) {
    const outerJamb = makeBox(0.24, 1.92, 0.24, mats.castStone, 1.4, 0.88);
    outerJamb.position.set(side * 1.06, 1.02, 0.12);
    g.add(outerJamb);
  }

  // Dark recessed reveal frame slightly forward of the striped wall face (z = +0.02..+0.06)
  for (const ox of [-0.48, 0.48]) {
    // Arched dark recess backing + parallax glass
    const winShape = new THREE.Shape();
    const r = 0.38;
    winShape.moveTo(-r, 0);
    winShape.lineTo(r, 0);
    winShape.lineTo(r, 1.72);
    winShape.absarc(0, 1.72, r, 0, Math.PI, false);
    winShape.closePath();
    const glassGeom = new THREE.ShapeGeometry(winShape, 18);
    const gPos = glassGeom.attributes.position;
    const gUv = new Float32Array(gPos.count * 2);
    for (let k = 0; k < gPos.count; k++) {
      gUv[k * 2] = (gPos.getX(k) + r) / (2 * r);
      gUv[k * 2 + 1] = gPos.getY(k) / (1.72 + r);
    }
    glassGeom.setAttribute('uv', new THREE.BufferAttribute(gUv, 2));
    const glass = new THREE.Mesh(glassGeom, windowMat);
    glass.position.set(ox, 0.10, 0.04);
    g.add(glass);

    // Mini stone archivolt over each twin arch
    const arch = createArchivoltMesh(0.37, 0.54, 0.26, mats.castStone, 1.2, 0.92);
    arch.position.set(ox, 1.82, 0.14);
    g.add(arch);

    // Bronze window frame & mullion cross
    const mullionV = makeBox(0.036, 2.02, 0.05, mats.bronze, 1.0, 0.85);
    mullionV.position.set(ox, 1.12, 0.07);
    g.add(mullionV);
    const mullionH = makeBox(0.74, 0.036, 0.05, mats.bronze, 1.0, 0.85);
    mullionH.position.set(ox, 1.18, 0.07);
    g.add(mullionH);
  }

  // Central sculpted colonnette dividing the paired arches
  const col = createSculptedColumn(1.76, 0.088, mats.castStone, mats.limestoneTrim);
  col.position.set(0, 0.10, 0.15);
  g.add(col);

  parent.add(g);
}
