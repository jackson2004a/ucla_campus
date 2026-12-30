import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Projects clean metric UVs (1 UV unit = tileMeters) onto any BufferGeometry using triplanar box projection.
 * Ensures consistent brick/stone/wood physical scale across all boxes, extrusions, arches, and cylinders.
 */
export function applyMetricUV(geom, tileMeters = 2.0) {
  const pos = geom.attributes.position;
  let norm = geom.attributes.normal;
  if (!norm) {
    geom.computeVertexNormals();
    norm = geom.attributes.normal;
  }
  const uvs = new Float32Array(pos.count * 2);
  const inv = 1.0 / tileMeters;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));
    let u, v;
    if (ny >= nx && ny >= nz) {
      u = x * inv;
      v = z * inv;
    } else if (nx >= ny && nx >= nz) {
      u = z * inv;
      v = y * inv;
    } else {
      u = x * inv;
      v = y * inv;
    }
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geom;
}

/**
 * Applies uniform or custom per-vertex AO color multiplier (for crevice & contact shadowing).
 */
export function setVertexAO(geom, fnOrVal = 1.0) {
  const pos = geom.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const isFn = typeof fnOrVal === 'function';
  for (let i = 0; i < pos.count; i++) {
    const v = isFn ? fnOrVal(pos.getX(i), pos.getY(i), pos.getZ(i)) : fnOrVal;
    const c = Math.max(0.08, Math.min(1.0, v));
    colors[i * 3] = c;
    colors[i * 3 + 1] = c;
    colors[i * 3 + 2] = c;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geom;
}

/**
 * Helper to create a metric-UV shadowed Box mesh with optional vertex AO gradient.
 */
export function makeBox(w, h, d, mat, tileMeters = 2.0, ao = 1.0) {
  const g = new THREE.BoxGeometry(w, h, d);
  applyMetricUV(g, tileMeters);
  setVertexAO(g, ao);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/**
 * Builds a true 3D extruded wall panel with a semicircular arched cutout (zero fake flat arches!).
 * Wall spans x in [-width/2, width/2], y in [0, height], extruded along +Z by `depth` (centered or forward).
 */
export function createArchedWallGeometry(width, height, archW, archSpringY, depth, tileMeters = 2.2) {
  const hw = width * 0.5;
  const r = archW * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-r, 0);
  shape.lineTo(-r, archSpringY);
  shape.absarc(0, archSpringY, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height);
  shape.lineTo(-hw, height);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 28,
  });
  geom.translate(0, 0, -depth * 0.5);
  applyMetricUV(geom, tileMeters);
  // Subtle AO darkening toward the interior back edge of the arch reveal
  setVertexAO(geom, (_x, _y, z) => (z < 0 ? 0.72 : 0.98));
  return geom;
}

/**
 * Builds a projecting semicircular Romanesque stone archivolt ring (extruded annular arc with beveled profile).
 */
export function createArchivoltMesh(innerR, outerR, depth, mat, tileMeters = 1.6, ao = 0.95) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI, false);
  shape.lineTo(-innerR, 0);
  shape.absarc(0, 0, innerR, Math.PI, 0, true);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 2,
    curveSegments: 32,
  });
  geom.translate(0, 0, -depth * 0.5);
  applyMetricUV(geom, tileMeters);
  setVertexAO(geom, ao);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds a sculpted Romanesque column with stepped plinth, torus base, tapered shaft,
 * astragal ring, flared carved capital, and molded abacus.
 */
export function createSculptedColumn(totalHeight, radius, stoneMat, trimMat) {
  const group = new THREE.Group();
  const baseH = Math.min(0.42, totalHeight * 0.14);
  const capH = Math.min(0.46, totalHeight * 0.15);
  const shaftH = Math.max(0.2, totalHeight - baseH - capH);

  // Square plinth
  const plinth = makeBox(radius * 2.8, baseH * 0.52, radius * 2.8, stoneMat, 1.4, 0.85);
  plinth.position.y = baseH * 0.26;
  group.add(plinth);

  // Torus base molding
  const baseCyl = new THREE.CylinderGeometry(radius * 1.18, radius * 1.32, baseH * 0.48, 20);
  applyMetricUV(baseCyl, 1.2);
  setVertexAO(baseCyl, 0.88);
  const baseMesh = new THREE.Mesh(baseCyl, trimMat);
  baseMesh.position.y = baseH * 0.76;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Tapered column shaft
  const shaftGeom = new THREE.CylinderGeometry(radius * 0.92, radius * 1.0, shaftH, 22);
  applyMetricUV(shaftGeom, 1.5);
  setVertexAO(shaftGeom, 0.96);
  const shaft = new THREE.Mesh(shaftGeom, trimMat);
  shaft.position.y = baseH + shaftH * 0.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  // Astragal necking ring
  const ringGeom = new THREE.TorusGeometry(radius * 0.96, radius * 0.11, 8, 20);
  ringGeom.rotateX(Math.PI / 2);
  setVertexAO(ringGeom, 0.82);
  const ring = new THREE.Mesh(ringGeom, trimMat);
  ring.position.y = baseH + shaftH + 0.03;
  group.add(ring);

  // Flared Romanesque cushion/foliate capital (lathe profile)
  const capPts = [
    new THREE.Vector2(radius * 0.94, 0),
    new THREE.Vector2(radius * 1.08, capH * 0.25),
    new THREE.Vector2(radius * 1.34, capH * 0.62),
    new THREE.Vector2(radius * 1.48, capH * 0.82),
    new THREE.Vector2(radius * 1.42, capH * 0.85),
  ];
  const capGeom = new THREE.LatheGeometry(capPts, 16);
  applyMetricUV(capGeom, 1.2);
  setVertexAO(capGeom, (_x, y) => 0.76 + 0.22 * (y / capH));
  const cap = new THREE.Mesh(capGeom, stoneMat);
  cap.position.y = baseH + shaftH;
  cap.castShadow = true;
  cap.receiveShadow = true;
  group.add(cap);

  // Molded square abacus
  const abacus = makeBox(radius * 3.05, capH * 0.22, radius * 3.05, stoneMat, 1.4, 0.94);
  abacus.position.y = totalHeight - capH * 0.11;
  group.add(abacus);

  return group;
}

/**
 * Builds a Lombard Romanesque blind-arcade frieze strip (series of recessed miniature arches & colonnettes).
 */
export function createBlindArcadeStrip(totalWidth, height, archCount, stoneMat, brickDarkMat, trimMat) {
  const group = new THREE.Group();
  const bayW = totalWidth / archCount;

  // Recessed dark brick backing inside the blind arches
  const back = makeBox(totalWidth, height, 0.18, brickDarkMat, 1.8, 0.56);
  back.position.set(0, height * 0.5, -0.09);
  group.add(back);

  // Top & bottom molded stringcourses
  const sill = makeBox(totalWidth + 0.12, 0.14, 0.36, stoneMat, 1.6, 0.92);
  sill.position.set(0, 0.07, 0.08);
  group.add(sill);

  const cap = makeBox(totalWidth + 0.16, 0.16, 0.42, stoneMat, 1.6, 0.96);
  cap.position.set(0, height - 0.08, 0.10);
  group.add(cap);

  const colH = height - 0.30 - bayW * 0.42;
  const colGeom = new THREE.CylinderGeometry(0.055, 0.062, Math.max(0.3, colH), 10);
  applyMetricUV(colGeom, 1.2);
  setVertexAO(colGeom, 0.90);

  for (let i = 0; i <= archCount; i++) {
    const x = -totalWidth * 0.5 + i * bayW;
    const col = new THREE.Mesh(colGeom, trimMat);
    col.position.set(x, 0.14 + colH * 0.5, 0.10);
    col.castShadow = true;
    col.receiveShadow = true;
    group.add(col);

    // Miniature capital
    const miniCap = makeBox(0.18, 0.09, 0.20, stoneMat, 1.0, 0.88);
    miniCap.position.set(x, 0.14 + colH + 0.04, 0.10);
    group.add(miniCap);

    if (i < archCount) {
      const cx = x + bayW * 0.5;
      const arch = createArchivoltMesh(bayW * 0.36, bayW * 0.50, 0.22, stoneMat, 1.2, 0.90);
      arch.position.set(cx, 0.14 + colH + 0.04, 0.10);
      group.add(arch);
    }
  }
  return group;
}

/**
 * Builds a carved 8-point Romanesque star/rosette terracotta & stone medallion (as seen on Powell facade).
 */
export function createStarMedallion(radius, stoneMat, brickMat) {
  const group = new THREE.Group();
  const outer = new THREE.CylinderGeometry(radius, radius * 1.04, 0.12, 16);
  outer.rotateX(Math.PI / 2);
  applyMetricUV(outer, 1.0);
  setVertexAO(outer, 0.85);
  group.add(new THREE.Mesh(outer, stoneMat));

  const inner = new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, 0.15, 8);
  inner.rotateX(Math.PI / 2);
  applyMetricUV(inner, 1.0);
  setVertexAO(inner, 0.72);
  group.add(new THREE.Mesh(inner, brickMat));

  const boss = new THREE.SphereGeometry(radius * 0.24, 12, 8);
  setVertexAO(boss, 0.95);
  const bossMesh = new THREE.Mesh(boss, stoneMat);
  bossMesh.position.z = 0.06;
  group.add(bossMesh);

  return group;
}

/**
 * Merges static non-instanced THREE.Mesh children under `root` by (material, castShadow, receiveShadow, attribute layout)
 * after baking world matrices. Dramatically reduces WebGL draw calls with zero visual or shadow change.
 */
export function batchStaticMeshes(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map();

  root.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || obj.isSkinnedMesh) return;
    if (!obj.visible || obj.userData?.noBatch) return;
    if (!obj.geometry || obj.geometry.isInstancedBufferGeometry) return;
    if (!obj.material || Array.isArray(obj.material)) return;
    if (!obj.geometry.attributes.position) return;

    const hasUv = Boolean(obj.geometry.attributes.uv);
    const hasColor = Boolean(obj.geometry.attributes.color);
    const key = `${obj.material.uuid}|${obj.castShadow ? 1 : 0}|${obj.receiveShadow ? 1 : 0}|${hasUv ? 1 : 0}|${hasColor ? 1 : 0}`;
    if (!buckets.has(key)) {
      buckets.set(key, {
        material: obj.material,
        castShadow: obj.castShadow,
        receiveShadow: obj.receiveShadow,
        hasUv,
        hasColor,
        meshes: [],
      });
    }
    buckets.get(key).meshes.push(obj);
  });

  const batchedGroup = new THREE.Group();
  batchedGroup.name = `${root.name || 'Static'}_Batched`;
  let mergedSourceCount = 0;
  let createdBatches = 0;

  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) continue;

    const geoms = [];
    for (const m of bucket.meshes) {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(m.matrixWorld);
      if (!g.attributes.normal) g.computeVertexNormals();

      // Normalize attribute set so mergeGeometries never fails on mismatched optional attributes
      const keep = new Set(['position', 'normal']);
      if (bucket.hasUv) keep.add('uv');
      if (bucket.hasColor) keep.add('color');
      for (const attrName of Object.keys(g.attributes)) {
        if (!keep.has(attrName)) g.deleteAttribute(attrName);
      }
      // Ensure uniform 3-component float color attribute if vertexColors used
      if (bucket.hasColor && g.attributes.color.itemSize !== 3) {
        const src = g.attributes.color;
        const arr = new Float32Array(src.count * 3);
        for (let i = 0; i < src.count; i++) {
          arr[i * 3] = src.getX(i);
          arr[i * 3 + 1] = src.getY(i);
          arr[i * 3 + 2] = src.getZ(i);
        }
        g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
      }
      geoms.push(g);
    }

    const merged = mergeGeometries(geoms, false);
    for (const g of geoms) g.dispose();
    if (!merged) continue;

    const mergedMesh = new THREE.Mesh(merged, bucket.material);
    mergedMesh.castShadow = bucket.castShadow;
    mergedMesh.receiveShadow = bucket.receiveShadow;
    batchedGroup.add(mergedMesh);

    for (const m of bucket.meshes) {
      m.parent?.remove(m);
      m.geometry.dispose();
    }
    mergedSourceCount += bucket.meshes.length;
    createdBatches += 1;
  }

  if (createdBatches > 0) {
    root.add(batchedGroup);
  }
  return { mergedSourceCount, createdBatches };
}
