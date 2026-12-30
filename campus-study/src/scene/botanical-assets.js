import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getLawnElevation, LAWN_BASE_Y } from './lawn-field.js';

/**
 * Loads and normalizes our optimized Poly Haven CC0 3D botanical GLB assets (v4):
 *  - island_tree_01.glb: Mature spreading broadleaf tree (organic gnarled trunk, roots & foliage)
 *  - island_tree_02.glb: Second distinct broadleaf tree silhouette (breaks symmetry & repetition)
 *  - shrub_03.glb: Mediterranean planting-bed shrub
 *  - grass_bermuda_01.glb: 3D Bermuda grass clump for curb & tree-well edges
 *  - grass_medium_02.glb: 3D meadow grass tuft variety for organic lawn/soil transitions
 */
export async function loadBotanicalAssets() {
  const loader = new GLTFLoader();

  async function loadGlb(name, { isTree = false } = {}) {
    const url = `./assets/models/${name}.glb`;
    const gltf = await new Promise((resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    });
    const scene = gltf.scene;
    scene.updateMatrixWorld(true);

    // Measure raw bounds & extract mesh primitives with baked local transforms
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    // Shift root so min.y = 0 and X/Z centered at origin
    scene.position.set(-center.x, -box.min.y, -center.z);
    scene.updateMatrixWorld(true);

    const wrapper = new THREE.Group();
    wrapper.name = `BotanicalTemplate_${name}`;
    wrapper.add(scene);

    const parts = [];
    scene.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        // Tune Poly Haven materials for bright Southern California sunlight
        if (m.transparent || (m.alphaMap != null) || /leaf|leaves|foliage|grass|shrub/i.test(m.name || obj.name)) {
          m.transparent = false;
          m.alphaTest = isTree ? 0.22 : 0.26;
          m.side = THREE.DoubleSide;
          m.roughness = Math.max(m.roughness ?? 0.78, 0.76);
          m.metalness = 0.0;
          if (!isTree) {
            m.color.multiplyScalar(1.18);
            if (/grass/i.test(name)) {
              m.onBeforeCompile = (shader) => {
                shader.fragmentShader = shader.fragmentShader.replace(
                  '#include <normal_fragment_begin>',
                  `#include <normal_fragment_begin>
                  normal = normalize( vNormal );`
                );
              };
              m.customProgramCacheKey = () => `botanical-grass-soft-${m.uuid}`;
            }
          }
        } else {
          m.roughness = Math.max(m.roughness ?? 0.88, 0.84);
          m.metalness = 0.0;
        }
        m.needsUpdate = true;
      }

      // Bake local mesh transform relative to normalized wrapper for GPU instancing
      const geom = obj.geometry.clone();
      geom.applyMatrix4(obj.matrixWorld);
      parts.push({ geometry: geom, material: obj.material });
    });

    return {
      name,
      template: wrapper,
      parts,
      height: Math.max(0.01, size.y),
      width: Math.max(0.01, Math.max(size.x, size.z)),
    };
  }

  const [treeA, treeB, shrub, grass] = await Promise.all([
    loadGlb('island_tree_01', { isTree: true }),
    loadGlb('island_tree_02', { isTree: true }),
    loadGlb('shrub_03'),
    loadGlb('grass_medium_02'),
  ]);

  return { treeA, treeB, shrub, grass };
}

/**
 * Places an organic, grounded instance of a real 3D botanical tree asset with
 * varied height, crown spread, rotation, natural lean, and subtle foliage tinting.
 */
export function placeBotanicalTree(
  parent,
  asset,
  {
    x,
    z,
    targetHeight = 14.5,
    scaleXZ = 1.0,
    rotY = 0,
    tiltX = 0,
    tiltZ = 0,
    sinkY = 0.16,
    tintHex = 0xffffff,
    castShadow = true,
  }
) {
  const clone = asset.template.clone(true);
  const sY = targetHeight / asset.height;
  const sXZ = sY * scaleXZ;
  clone.scale.set(sXZ, sY, sXZ);
  clone.position.set(x, -sinkY, z);
  clone.rotation.set(tiltX, rotY, tiltZ);

  const tint = new THREE.Color(tintHex);
  clone.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.userData.noBatch = true;
    obj.castShadow = castShadow;
    obj.receiveShadow = true;
    if (tintHex !== 0xffffff && obj.material && /leaf|leaves|foliage/i.test(obj.material.name || obj.name)) {
      obj.material = obj.material.clone();
      obj.material.color.multiply(tint);
    }
  });

  parent.add(clone);
  return clone;
}

/**
 * Scatters a loaded GLB asset (shrub or 3D grass clump) using GPU InstancedMesh
 * with per-instance transform & natural sunlit/shaded color variation.
 */
export function scatterInstancedAsset(parent, asset, placements, { castShadow = false, receiveShadow = true } = {}) {
  if (!placements.length || !asset.parts.length) return;
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  for (const part of asset.parts) {
    const mat = Array.isArray(part.material) ? part.material[0].clone() : part.material.clone();
    const inst = new THREE.InstancedMesh(part.geometry, mat, placements.length);
    inst.castShadow = castShadow;
    inst.receiveShadow = receiveShadow;

    for (let i = 0; i < placements.length; i++) {
      const p = placements[i];
      const sY = (p.height ?? asset.height) / asset.height;
      const sXZ = sY * (p.scaleXZ ?? 1.0);
      dummy.position.set(p.x, p.y ?? -0.02, p.z);
      dummy.rotation.set(p.tiltX ?? 0, p.rotY ?? 0, p.tiltZ ?? 0);
      dummy.scale.set(sXZ, sY, sXZ);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);

      col.setHex(p.tint ?? 0xffffff);
      inst.setColorAt(i, col);
    }

    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    parent.add(inst);
  }
}

/**
 * Scatters subtle fallen eucalyptus / campus leaves along curb edges, tree wells & stair corners
 * so Dickson Court feels naturally lived-in instead of artificially sterile.
 */
export function scatterFallenLeaves(parent, seedInit = 31415) {
  let seed = seedInit;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Slender curved leaf geometry
  const leafGeo = new THREE.PlaneGeometry(0.11, 0.036, 2, 1);
  leafGeo.rotateX(-Math.PI / 2);
  const pos = leafGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setY(i, Math.abs(x) * 0.16);
  }
  leafGeo.computeVertexNormals();

  const leafMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const spots = [];
  // Clusters around left & right foreground trees, curbs, and stair corners
  const centers = [
    { x: -11.4, z: 8.8, r: 4.8, n: 85 },
    { x: 18.2, z: 8.4, r: 5.5, n: 95 },
    { x: -9.8, z: 16.5, r: 3.2, n: 40 },
    { x: 9.8, z: 15.8, r: 3.2, n: 40 },
    { x: -8.6, z: 5.0, r: 2.0, n: 25 },
    { x: 8.6, z: 5.0, r: 2.0, n: 25 },
  ];
  for (const c of centers) {
    for (let i = 0; i < c.n; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.pow(rand(), 0.72) * c.r;
      spots.push({
        x: c.x + Math.cos(a) * d,
        z: c.z + Math.sin(a) * d,
        rotY: rand() * Math.PI * 2,
        scale: 0.75 + rand() * 0.85,
        tone: rand(),
      });
    }
  }

  const inst = new THREE.InstancedMesh(leafGeo, leafMat, spots.length);
  inst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const palette = [0x8f7344, 0x76683c, 0xa18452, 0x625a34, 0x805d38];

  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    const leafY = Math.abs(s.x) > 10.38 ? LAWN_BASE_Y + 0.012 + getLawnElevation(s.x, s.z) : 0.032;
    dummy.position.set(s.x, leafY, s.z);
    dummy.rotation.set((rand() - 0.5) * 0.12, s.rotY, (rand() - 0.5) * 0.12);
    dummy.scale.set(s.scale, 1.0, s.scale);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);

    col.setHex(palette[Math.floor(s.tone * palette.length) % palette.length]);
    inst.setColorAt(i, col);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.instanceColor.needsUpdate = true;
  parent.add(inst);
}
