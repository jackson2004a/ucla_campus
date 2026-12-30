import * as THREE from 'three';
import { CampusExplorer } from './controls/explorer.js';
import { CAMERA_PRESETS, PRESET_ORDER } from './controls/presets.js';
import { loadBotanicalAssets } from './scene/botanical-assets.js';
import { buildDicksonForecourt } from './scene/forecourt.js';
import { batchStaticMeshes } from './scene/geom-utils.js';
import { setupLighting } from './scene/lighting.js';
import { createMaterialLibrary, loadBakedLighting, SHADER_TOGGLES } from './scene/materials.js';
import { buildPowellLibrary } from './scene/powell-portal.js';
import { createLibraryWindowMaterial } from './scene/window-parallax.js';

async function init() {
  const params = new URLSearchParams(window.location.search);
  const initialPresetKey = params.get('preset') || 'pedestrian';
  let uiVisible = params.get('ui') !== '0';

  const container = document.getElementById('viewport');
  const hud = document.getElementById('hud');
  const statusEl = document.getElementById('status');
  const telemetryEl = document.getElementById('telemetry');
  const loadingEl = document.getElementById('loading');

  hud.style.display = uiVisible ? 'flex' : 'none';

  // High-precision ACES Filmic PBR WebGLRenderer
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true, // Enables clean canvas capture for verification
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.15, 900);
  const explorer = new CampusExplorer(camera, renderer.domElement);

  // 1. Load baked 3D Sky Visibility + First-Bounce Indirect GI + OSM metadata
  statusEl.textContent = 'Loading baked GI & Poly Haven PBR...';
  const [bake, osmMeta] = await Promise.all([
    loadBakedLighting('./data/lighting-bake.json'),
    fetch('./data/osm-powell.json').then((r) => r.json()).catch(() => null),
  ]);

  // 2. Lighting (HDRI IBL + UCLA Afternoon Sun + Portal Lantern)
  await setupLighting(scene, renderer, bake.sunDir);

  // 3. Load Poly Haven CC0 scanned PBR material library, 3D botanical GLB assets & window shader
  statusEl.textContent = 'Loading Poly Haven CC0 PBR & 3D botanical models...';
  const [mats, botanical] = await Promise.all([
    createMaterialLibrary(bake, renderer),
    loadBotanicalAssets(),
  ]);
  const windowMat = createLibraryWindowMaterial(bake.sunDir);

  // 4. Construct Powell Library North Entrance + Dickson Court Forecourt (with real 3D botanical assets)
  const powell = buildPowellLibrary(mats, windowMat);
  const forecourt = buildDicksonForecourt(mats, botanical, bake.sunDir);
  scene.add(powell);
  scene.add(forecourt);

  // 4b. Static geometry batching (merges static architectural & courtyard meshes by material + shadow flags,
  //     slashing draw calls with zero visual or shadow quality change)
  const powellBatch = batchStaticMeshes(powell);
  const forecourtBatch = batchStaticMeshes(forecourt);

  // 4c. Shadow map caching: disable per-frame shadow re-rendering during CubeCamera bake & runtime,
  //     then bake the full 4096x4096 PCFSoftShadowMap once with Powell visible!
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = false;

  // 5. Bake real scene CubeCamera environment reflection from Powell's facade looking over Dickson Court
  //    (Gives windows authentic California sky, 3D eucalyptus canopy & courtyard reflections — zero flat black glass!)
  const cubeRT = new THREE.WebGLCubeRenderTarget(256, {
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    type: THREE.HalfFloatType,
  });
  const cubeCam = new THREE.CubeCamera(0.5, 450, cubeRT);
  cubeCam.position.set(0, 12.0, 2.2);
  powell.visible = false;
  cubeCam.update(renderer, scene);
  powell.visible = true;
  windowMat.uniforms.uEnvMap.value = cubeRT.texture;
  windowMat.uniforms.uHasEnvMap.value = 1.0;

  // Now bake the complete cached 4K shadow map with Powell Library + all trees & shrubs visible
  renderer.shadowMap.needsUpdate = true;

  // Set initial camera preset
  const startPreset = CAMERA_PRESETS[initialPresetKey] || CAMERA_PRESETS.hero;
  explorer.jumpTo(startPreset, true);

  loadingEl.classList.add('hidden');
  if (osmMeta) {
    statusEl.textContent = `OSM Way ${osmMeta.wayId} · ${osmMeta.measuredDimensionsMeters.totalWidthEastWest}m × ${osmMeta.measuredDimensionsMeters.totalDepthNorthSouth}m · Peak ${osmMeta.measuredDimensionsMeters.osmPeakHeightMeters}m`;
  } else {
    statusEl.textContent = 'UCLA Powell Library North Entrance · 1 unit = 1 meter';
  }

  // Build preset buttons
  const presetBar = document.getElementById('preset-bar');
  const setPreset = (key, instant = false) => {
    const p = CAMERA_PRESETS[key];
    if (!p) return;
    explorer.jumpTo(p, instant);
    presetBar.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.preset === key);
    });
  };

  for (const key of PRESET_ORDER) {
    const p = CAMERA_PRESETS[key];
    const btn = document.createElement('button');
    btn.textContent = p.label;
    btn.dataset.preset = key;
    if (key === startPreset.id) btn.classList.add('active');
    btn.addEventListener('click', () => setPreset(key, false));
    presetBar.appendChild(btn);
  }

  // Walk mode toggle button
  const walkBtn = document.getElementById('walk-toggle');
  walkBtn.addEventListener('click', () => {
    const next = !explorer.walkMode;
    explorer.setWalkMode(next);
    walkBtn.textContent = next ? 'Walk Mode: ON (G)' : 'Walk Mode: OFF (G)';
    walkBtn.classList.toggle('active', next);
  });

  // Keyboard shortcuts: 1-5 presets, H toggle UI, G toggle Walk Mode
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyH') {
      uiVisible = !uiVisible;
      hud.style.display = uiVisible ? 'flex' : 'none';
    } else if (e.code === 'KeyG') {
      walkBtn.click();
    } else if (e.key >= '1' && e.key <= '7') {
      const idx = Number(e.key) - 1;
      if (PRESET_ORDER[idx]) setPreset(PRESET_ORDER[idx], false);
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Expose deterministic inspection & strafe API (both on window and via cross-world postMessage)
  let strafeState = null;
  let frameCount = 0;
  let fpsAccum = 0;
  let lastFps = 60;

  const api = {
    ready: true,
    setPreset: (key) => {
      strafeState = null;
      setPreset(key, true);
      renderer.render(scene, camera);
    },
    setUI: (visible) => {
      uiVisible = visible;
      hud.style.display = visible ? 'flex' : 'none';
    },
    setCamera: (pos, target, fov = 45) => {
      strafeState = null;
      explorer.jumpTo({ pos, target, fov }, true);
      renderer.render(scene, camera);
    },
    setStrafeFrame: (u) => {
      strafeState = null;
      const s = 0.5 - 0.5 * Math.cos(u * Math.PI);
      const x = -8.2 + 16.4 * s;
      const z = 13.0 - 1.6 * Math.sin(u * Math.PI);
      const y = 3.2 + 0.55 * Math.sin(u * Math.PI);
      camera.position.set(x, y, z);
      explorer.controls.target.set(0.0, 5.9, -0.8);
      camera.fov = 44;
      camera.updateProjectionMatrix();
      explorer.controls.update();
      renderer.render(scene, camera);
    },
    setToggles: ({ scan = true, bake = true, weather = true } = {}) => {
      SHADER_TOGGLES.uScanToggle.value = scan ? 1.0 : 0.0;
      SHADER_TOGGLES.uBakeToggle.value = bake ? 1.0 : 0.0;
      SHADER_TOGGLES.uWeatherToggle.value = weather ? 1.0 : 0.0;
      renderer.render(scene, camera);
    },
    startStrafe: (durationSec = 6.0) => {
      strafeState = { t: 0, dur: durationSec };
    },
    measureRoamingFps: (durationSec = 4.0) =>
      new Promise((resolve) => {
        const frameDts = [];
        let startTs = null;
        let lastTs = null;
        const step = (ts) => {
          if (startTs === null) {
            startTs = ts;
            lastTs = ts;
          } else {
            frameDts.push(ts - lastTs);
            lastTs = ts;
          }
          const elapsed = (ts - startTs) / 1000;
          const u = Math.min(1, elapsed / durationSec);
          api.setStrafeFrame(u);
          if (elapsed < durationSec) {
            requestAnimationFrame(step);
          } else {
            const sorted = [...frameDts].sort((a, b) => a - b);
            const sum = frameDts.reduce((a, b) => a + b, 0);
            const avgMs = sum / Math.max(1, frameDts.length);
            const p50Ms = sorted[Math.floor(sorted.length * 0.5)] || avgMs;
            const p95Ms = sorted[Math.floor(sorted.length * 0.95)] || avgMs;
            const minFps = 1000 / (sorted[sorted.length - 1] || avgMs);
            const maxFps = 1000 / (sorted[0] || avgMs);
            resolve({
              visibilityState: document.visibilityState,
              hasFocus: document.hasFocus(),
              frames: frameDts.length,
              durationSec: Number(elapsed.toFixed(2)),
              avgFps: Number((1000 / avgMs).toFixed(1)),
              p50Fps: Number((1000 / p50Ms).toFixed(1)),
              p95Fps: Number((1000 / p95Ms).toFixed(1)),
              minFps: Number(minFps.toFixed(1)),
              maxFps: Number(maxFps.toFixed(1)),
              avgFrameMs: Number(avgMs.toFixed(2)),
              p95FrameMs: Number(p95Ms.toFixed(2)),
              drawCalls: renderer.info.render.calls,
              triangles: renderer.info.render.triangles,
              pixelRatio: renderer.getPixelRatio(),
              resolution: [window.innerWidth, window.innerHeight],
            });
          }
        };
        requestAnimationFrame(step);
      }),
    getMetrics: () => ({
      fps: Number(lastFps.toFixed(1)),
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      pixelRatio: renderer.getPixelRatio(),
      resolution: [window.innerWidth, window.innerHeight],
      shadowMapCached: !renderer.shadowMap.autoUpdate,
      batchedMeshes: {
        powell: powellBatch,
        forecourt: forecourtBatch,
      },
      lawnStats: forecourt.userData.lawnStats,
    }),
  };
  window.__CAMPUS_STUDY__ = api;
  document.body.dataset.studyReady = '1';

  window.addEventListener('message', (ev) => {
    const d = ev.data;
    if (!d || d.type !== 'campus-cmd') return;
    if (d.cmd === 'setPreset') api.setPreset(d.preset);
    else if (d.cmd === 'setUI') api.setUI(d.visible);
    else if (d.cmd === 'setCamera') api.setCamera(d.pos, d.target, d.fov);
    else if (d.cmd === 'setStrafeFrame') api.setStrafeFrame(d.u);
    else if (d.cmd === 'setToggles') api.setToggles(d);
    else if (d.cmd === 'measureFps') {
      document.body.dataset.fpsResult = '';
      api.measureRoamingFps(d.duration || 4.5).then((r) => {
        document.body.dataset.fpsResult = JSON.stringify(r);
      });
    }
    document.body.dataset.metrics = JSON.stringify(api.getMetrics());
  });

  // Main render loop
  let prev = performance.now();
  const startTime = prev;
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;

    if (forecourt.userData.updateLawn) {
      forecourt.userData.updateLawn((now - startTime) * 0.001);
    }

    if (strafeState) {
      strafeState.t += dt;
      const u = Math.min(1, strafeState.t / strafeState.dur);
      api.setStrafeFrame(u);
      if (u >= 1) strafeState = null;
    } else {
      explorer.update(dt);
    }

    renderer.render(scene, camera);

    frameCount++;
    fpsAccum += dt;
    if (fpsAccum >= 0.5) {
      lastFps = frameCount / fpsAccum;
      frameCount = 0;
      fpsAccum = 0;
      const m = api.getMetrics();
      document.body.dataset.metrics = JSON.stringify(m);
      if (uiVisible) {
        telemetryEl.textContent = `${lastFps.toFixed(0)} FPS · ${m.drawCalls} calls · ${(m.triangles / 1000).toFixed(1)}k tris`;
      }
    }
  }
  requestAnimationFrame(animate);
}

init().catch((err) => {
  console.error('Campus study init failed:', err);
  const el = document.getElementById('loading');
  if (el) el.textContent = `Init error: ${err.message}`;
});
