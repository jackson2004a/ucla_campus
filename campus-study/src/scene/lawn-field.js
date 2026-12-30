import * as THREE from 'three';

/**
 * Base lawn ground plane Y offset (meters) — sits naturally ~7.8cm below the 13cm stone curb top
 * so the turf meets the curb smoothly with zero sunken trench or rigid step.
 */
export const LAWN_BASE_Y = 0.052;

/**
 * Subtle natural UCLA Dickson Court lawn micro-undulation (meters).
 * Gently feathers to a soft organic ±1.2cm edge right against the stone curb (|x| = 10.36)
 * and brick planters (z = 3.35), then rolls softly (±0.052m) into the open lawns and
 * swells naturally around the foreground tree root flares.
 */
export function getLawnElevation(x, z) {
  const ax = Math.abs(x);
  const curbFade = THREE.MathUtils.smoothstep(ax, 10.36, 12.1);
  const frontFade = THREE.MathUtils.smoothstep(z, 3.35, 5.4);
  const mask = curbFade * frontFade;

  // Soft organic micro-rippling right along the curb edge so it never forms a ruler-straight shelf
  const edgeMicro =
    0.008 * Math.sin(z * 0.72 + (x > 0 ? 1.4 : 0.0)) +
    0.005 * Math.cos(z * 1.65 - x * 0.45);
  const edgeRamp = THREE.MathUtils.smoothstep(ax, 10.36, 10.85) * frontFade;

  const roll =
    0.030 * Math.sin(x * 0.21 + 0.7) * Math.cos(z * 0.19 - 0.4) +
    0.016 * Math.sin(x * 0.53 - z * 0.41) +
    0.011 * Math.cos((x + z) * 0.34);

  // Soft root-zone ground swell around the 3 foreground trees
  const treeCenters = [
    [-12.6, 9.6, 2.9, 0.075],
    [-17.6, 7.6, 2.4, 0.058],
    [15.6, 8.6, 3.0, 0.075],
  ];
  let rootSwell = 0.0;
  for (const [tx, tz, r, h] of treeCenters) {
    const d2 = (x - tx) * (x - tx) + (z - tz) * (z - tz);
    if (d2 < r * r) {
      const t = 1.0 - Math.sqrt(d2) / r;
      rootSwell = Math.max(rootSwell, h * t * t * (3.0 - 2.0 * t));
    }
  }

  return edgeRamp * edgeMicro + mask * (roll + rootSwell);
}

/**
 * Builds a lush, soft, GPU-instanced, wind-swaying, shadow-receiving 3D manicured campus
 * grass blade field + scattered 3-leaflet micro-clover clusters (v5-final):
 *  - ~150,000 gracefully arching 4-segment tapered grass blades in a SINGLE draw call
 *  - True DoubleSide sky-facing normal fix (NO gl_FrontFacing downward flip -> zero black spikes!)
 *  - Subtle backlit subsurface translucency aligned with sunDir
 *  - Linear-space color calibrated directly to Poly Haven grass_ground base + gentle root AO
 *  - Smooth camera-distance LOD height taper (zero popping between near 3D blades and midground)
 */
export function buildLayeredLawnField(parent, sunDir = new THREE.Vector3(0.55, 0.65, 0.52)) {
  const uniforms = {
    uTime: { value: 0.0 },
    uSunDir: { value: sunDir.clone().normalize() },
  };

  let seed = 71828;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // =========================================================================
  // 1. ~150,000 GRACEFULLY ARCHING 4-SEGMENT GRASS BLADES (1 DRAW CALL!)
  // =========================================================================
  const baseBlade = createArchedGrassBladeGeometry();
  const instGeo = new THREE.InstancedBufferGeometry();
  instGeo.index = baseBlade.index;
  instGeo.attributes.position = baseBlade.attributes.position;
  instGeo.attributes.normal = baseBlade.attributes.normal;
  instGeo.attributes.uv = baseBlade.attributes.uv;

  const treeExclusion = [
    [-12.6, 9.6, 1.32],
    [-17.6, 7.6, 1.12],
    [15.6, 8.6, 1.42],
  ];

  const offsets = [];
  const params = []; // [height, width, yaw, bendRad]
  const tints = [];

  const addBlade = (x, z, minH, maxH, shadeBoost = 1.0) => {
    // Keep bare mulch directly against tree trunks, soften density around root collar
    let treeShade = 1.0;
    for (const [tx, tz, tr] of treeExclusion) {
      const d = Math.hypot(x - tx, z - tz);
      if (d < tr) return;
      if (d < tr + 1.9) {
        const t = (d - tr) / 1.9;
        if (rand() > 0.22 + 0.78 * t) return;
        treeShade = Math.min(treeShade, 0.78 + 0.22 * t);
      }
    }

    const y = LAWN_BASE_Y - 0.004 + getLawnElevation(x, z);
    const h = minH + rand() * (maxH - minH);
    // Fine natural fescue/bermuda blade width (7-12mm) so close-ups read soft & velvety
    const w = 0.0075 + rand() * 0.0055;
    const yaw = rand() * Math.PI * 2;
    // True arching bend angle in radians (0.65..1.50 rad) so blades drape gracefully & softly
    const bendRad = 0.65 + rand() * 0.85;

    // Linear-space palette calibrated directly to mats.lawn (0x445e28 -> linear ~0.058, 0.112, 0.021)
    const macroPatch =
      0.5 +
      0.30 * Math.sin(x * 0.21 + 1.1) * Math.cos(z * 0.19 - 0.4) +
      0.20 * Math.sin((x - z) * 0.48);
    const mowerStripe = 0.94 + 0.06 * Math.sin(x * 1.35);
    const dryStraw = rand() < 0.07 ? 1.0 : 0.0;
    const freshTip = rand() < 0.18 ? 1.08 : 1.0;

    let r = THREE.MathUtils.lerp(0.056, 0.098, macroPatch) + (rand() - 0.5) * 0.014;
    let g = THREE.MathUtils.lerp(0.108, 0.168, macroPatch) + (rand() - 0.5) * 0.020;
    let b = THREE.MathUtils.lerp(0.020, 0.038, macroPatch) + (rand() - 0.5) * 0.006;
    if (dryStraw > 0.5) {
      // Subtle sun-dried golden thatch blades mixed into SoCal turf
      r = 0.16 + rand() * 0.04;
      g = 0.13 + rand() * 0.03;
      b = 0.042 + rand() * 0.015;
    }

    const k = mowerStripe * treeShade * shadeBoost * freshTip;
    offsets.push(x, y, z);
    params.push(h, w, yaw, bendRad);
    tints.push(r * k, g * k, b * k);
  };

  // Spawns a soft multi-blade turf tuft with varied directions so blades interlock organically
  const addClump = (cx, cz, bladeCount, spread, minH, maxH, shadeBoost = 1.0) => {
    for (let b = 0; b < bladeCount; b++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * spread;
      addBlade(cx + Math.cos(a) * r, cz + Math.sin(a) * r, minH, maxH, shadeBoost);
    }
  };

  for (const side of [-1, 1]) {
    // Band A: Ultra-dense velvety foreground turf along the curb & hero close-up zone
    // (|x| 10.36..16.8, z 3.45..26.5) — ~48,000 blades per side
    for (let i = 0; i < 10200; i++) {
      const u = Math.pow(rand(), 1.32);
      const x = side * (10.36 + u * 6.5);
      const z = 3.45 + Math.pow(rand(), 0.92) * 23.5;
      const nearCurb = Math.abs(x) < 10.95 ? 1.12 : 1.0;
      addClump(x, z, 5, 0.055, 0.058 * nearCurb, 0.105 * nearCurb, 1.0);
    }

    // Band B: Dense inner-to-midground turf (|x| 16.0..23.5, z 3.6..32.0) — ~18,000 blades per side
    for (let i = 0; i < 4500; i++) {
      const x = side * (16.0 + rand() * 7.5);
      const z = 3.6 + rand() * 28.4;
      addClump(x, z, 4, 0.075, 0.064, 0.116, 0.98);
    }

    // Band C: Outer mid-ground extension (|x| 22.8..30.5, z 3.8..34.0) — ~6,600 blades per side
    for (let i = 0; i < 2200; i++) {
      const x = side * (22.8 + rand() * 7.7);
      const z = 3.8 + rand() * 30.2;
      addClump(x, z, 3, 0.09, 0.072, 0.125, 0.96);
    }

    // Band D: Soft overhanging edge tufts hugging the stone curb & brick planters
    // (Breaks the straight geometric edge of the stone curb naturally!)
    for (let i = 0; i < 1300; i++) {
      const x = side * (10.34 + Math.pow(rand(), 1.6) * 0.48);
      const z = 3.45 + rand() * 28.5;
      addClump(x, z, 4, 0.04, 0.078, 0.132, 0.94);
    }
  }

  const count = offsets.length / 3;
  instGeo.instanceCount = count;
  instGeo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(new Float32Array(offsets), 3));
  instGeo.setAttribute('aParam', new THREE.InstancedBufferAttribute(new Float32Array(params), 4));
  instGeo.setAttribute('aTint', new THREE.InstancedBufferAttribute(new Float32Array(tints), 3));
  instGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 18), 58);

  const grassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  grassMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uSunDir = uniforms.uSunDir;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec3 aOffset;
        attribute vec4 aParam;
        attribute vec3 aTint;
        uniform float uTime;
        varying vec3 vGrassTint;
        varying float vBladeH;
        varying vec3 vGrassWorldPos;`
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        float gYaw = aParam.z;
        float gC = cos(gYaw);
        float gS = sin(gYaw);
        float gBend = aParam.w;
        // Smooth sky-facing dome normal along the arching blade (always points predominantly +Y!)
        float archTilt = uv.y * gBend * 0.35;
        vec3 bladeN = normalize(vec3(
          position.x * 0.25,
          cos(archTilt) + 0.85,
          sin(archTilt) * 0.45
        ));
        objectNormal = normalize(vec3(
          bladeN.x * gC - bladeN.z * gS,
          bladeN.y,
          bladeN.x * gS + bladeN.z * gC
        ));`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vGrassTint = aTint;
        vBladeH = uv.y;

        // Smooth distance-based LOD taper (near 3D blades melt seamlessly into mid-ground PBR lawn)
        float camDist = length(cameraPosition.xz - aOffset.xz);
        float lodScale = 1.0 - smoothstep(19.0, 36.0, camDist);

        float bH = aParam.x * lodScale;
        float bW = aParam.y * (0.78 + 0.22 * lodScale);
        float bBend = aParam.w;

        // True circular-arc droop so grass blades arch gracefully instead of standing stiffly vertical
        float t = uv.y;
        float theta = t * bBend;
        float windPhase = uTime * 1.3 + aOffset.x * 0.52 + aOffset.z * 0.44;
        float windGust = (sin(windPhase) * 0.022 + sin(windPhase * 2.1 + 1.3) * 0.008) * t * t;

        float arcY = (bBend > 0.001) ? (sin(theta) / bBend) * bH : t * bH;
        float arcZ = (bBend > 0.001) ? ((1.0 - cos(theta)) / bBend) * bH : 0.0;

        vec3 localP = vec3(position.x * bW, arcY, arcZ + windGust);
        transformed = vec3(
          localP.x * gC - localP.z * gS,
          localP.y,
          localP.x * gS + localP.z * gC
        ) + aOffset;
        vGrassWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uSunDir;
        varying vec3 vGrassTint;
        varying float vBladeH;
        varying vec3 vGrassWorldPos;`
      )
      .replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
        // CRITICAL FIX: Never flip sky-facing grass normals downward on DoubleSide backfaces!
        normal = normalize( vNormal );`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Soft natural root AO calibrated to match underlying grass_ground (never crushed black!)
        float rootAO = mix(0.68, 1.04, pow(vBladeH, 0.65));
        vec3 tipWarmth = mix(vec3(0.92, 0.96, 0.88), vec3(1.10, 1.08, 0.86), vBladeH);
        diffuseColor.rgb *= vGrassTint * rootAO * tipWarmth;`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        // Soft backlit subsurface grass translucency so sunlit blades look airy & natural
        vec3 viewWorld = normalize(cameraPosition - vGrassWorldPos);
        float backLight = pow(clamp(dot(viewWorld, -uSunDir), 0.0, 1.0), 3.0);
        float wrapLight = 0.22 + 0.78 * backLight;
        reflectedLight.directDiffuse += vGrassTint * vec3(1.15, 1.10, 0.72) * (0.14 * wrapLight * vBladeH);`
      );
  };
  grassMat.customProgramCacheKey = () => 'ucla-lawn-blades-v5-final';

  const grassMesh = new THREE.Mesh(instGeo, grassMat);
  grassMesh.name = 'InstancedCampusLawnBlades';
  grassMesh.castShadow = false; // Receives crisp cached 4K tree shadows with zero self-shadow acne
  grassMesh.receiveShadow = true;
  grassMesh.frustumCulled = false;
  parent.add(grassMesh);

  // =========================================================================
  // 2. SCATTERED 3-LEAFLET MICRO-CLOVER CLUSTERS (1 DRAW CALL!)
  // =========================================================================
  const cloverGeo = createCloverClusterGeometry();
  const cloverMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  cloverMat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
      normal = normalize( vNormal );`
    );
  };
  cloverMat.customProgramCacheKey = () => 'ucla-clover-v5-final';

  const cloverSpots = [];
  for (const side of [-1, 1]) {
    for (let patch = 0; patch < 18; patch++) {
      const px = side * (10.65 + rand() * 8.5);
      const pz = 4.0 + rand() * 24.0;
      const nInPatch = 18 + Math.floor(rand() * 18);
      for (let k = 0; k < nInPatch; k++) {
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand()) * 1.45;
        const cx = px + Math.cos(a) * r;
        const cz = pz + Math.sin(a) * r;
        if (Math.abs(cx) < 10.40 || cz < 3.5) continue;
        cloverSpots.push({
          x: cx,
          y: LAWN_BASE_Y + 0.014 + getLawnElevation(cx, cz) + rand() * 0.022,
          z: cz,
          s: 0.72 + rand() * 0.68,
          rotY: rand() * Math.PI * 2,
          tone: rand(),
        });
      }
    }
  }

  const cloverInst = new THREE.InstancedMesh(cloverGeo, cloverMat, cloverSpots.length);
  cloverInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const cloverPalette = [0x3d5c2d, 0x476835, 0x355128, 0x4f703b];
  for (let i = 0; i < cloverSpots.length; i++) {
    const c = cloverSpots[i];
    dummy.position.set(c.x, c.y, c.z);
    dummy.rotation.set((rand() - 0.5) * 0.22, c.rotY, (rand() - 0.5) * 0.22);
    dummy.scale.set(c.s, c.s, c.s);
    dummy.updateMatrix();
    cloverInst.setMatrixAt(i, dummy.matrix);
    col.setHex(cloverPalette[Math.floor(c.tone * cloverPalette.length) % cloverPalette.length]);
    cloverInst.setColorAt(i, col);
  }
  cloverInst.instanceMatrix.needsUpdate = true;
  if (cloverInst.instanceColor) cloverInst.instanceColor.needsUpdate = true;
  parent.add(cloverInst);

  return {
    bladeCount: count,
    cloverCount: cloverSpots.length,
    update: (elapsedSec) => {
      uniforms.uTime.value = elapsedSec;
    },
  };
}

/**
 * 4-segment tapered grass blade (9 vertices, 7 triangles) for smooth curved arching up close.
 * X in [-0.5, 0.5] scaled by width, Y in [0, 1] scaled by arc height.
 */
function createArchedGrassBladeGeometry() {
  const positions = new Float32Array([
    // row 0 (root)
    -0.50, 0.00, 0.0,
     0.50, 0.00, 0.0,
    // row 1
    -0.44, 0.26, 0.0,
     0.44, 0.26, 0.0,
    // row 2
    -0.34, 0.54, 0.0,
     0.34, 0.54, 0.0,
    // row 3
    -0.18, 0.80, 0.0,
     0.18, 0.80, 0.0,
    // tip
     0.00, 1.00, 0.0,
  ]);
  const uvs = new Float32Array([
    0, 0.00, 1, 0.00,
    0, 0.26, 1, 0.26,
    0, 0.54, 1, 0.54,
    0, 0.80, 1, 0.80,
    0.5, 1.00,
  ]);
  const indices = [
    0, 1, 2,  1, 3, 2,
    2, 3, 4,  3, 5, 4,
    4, 5, 6,  5, 7, 6,
    6, 7, 8,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Tiny 3-leaflet clover cluster (3 angled diamond leaflets, 12 vertices, 6 triangles).
 */
function createCloverClusterGeometry() {
  const pos = [];
  const idx = [];
  let v = 0;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const r = 0.036;
    const w = 0.022;
    const lift = 0.014;
    pos.push(
      0, 0, 0,
      ca * r * 0.55 - sa * w, lift * 0.7, sa * r * 0.55 + ca * w,
      ca * r, lift, sa * r,
      ca * r * 0.55 + sa * w, lift * 0.7, sa * r * 0.55 - ca * w
    );
    idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
    v += 4;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
