---
name: campus-scene
description: Guide empirical 3D modeling and visual/performance refinement of campus scenes (architectural facades, plazas, terrain, materials, lighting, vegetation, and real-time WebGL/Three.js rendering). Trigger only when building, refining, debugging, or optimizing 3D campus scenes; do not use for 2D maps, ordinary web pages, or non-3D tasks.
---

# Campus 3D Scene Modeling and Refinement

Turn real campus architecture and plazas into physically scaled, well-lit, verifiably performant real-time 3D scenes while keeping existing project features intact and changes isolated.

## 1. Metric Geometry, OSM Calibration, and Provenance

- **Use metric world scale**: Standardize `1 world unit = 1 meter` (right-handed Y-up). Query the target building `way` from the OSM Overpass API and project lat/lon into local tangent-plane meters using `cos(lat0)` for longitude to lock footprint dimensions, wing setbacks, and axis rotation; calibrate vertical proportions, facade rhythm, and paving grids against reference photographs.
- **Record licenses and separate measured vs. approximate elements**: Document data sources and licenses (e.g., OSM ODbL 1.0, Wikimedia Commons CC BY / CC BY-SA / Public Domain, Poly Haven CC0 1.0) and explicitly distinguish measured/photo-calibrated elements from approximate proxies (such as representative broadleaf tree models, simplified neighboring context massing, or parallax interior shaders).
- **Use true perforated geometry and local relief**: Cut real 3D openings for arches, portals, and windows (`Shape` + `absarc`/`holes` + subtly beveled `ExtrudeGeometry`) instead of flat dark stickers on solid walls so sunlight casts real reveal shadows. Pair openings with localized architectural relief (archivolts, sculpted columns/capitals, blind arcades, cornices, mullions) and vertex AO darkening recesses and crevices.

## 2. Poly Haven CC0 Acquisition and Physically Scaled PBR

- **Fetch reproducibly and optimize offline**: Query `https://api.polyhaven.com/files/<asset_id>` for CC0 PBR maps (`Diffuse`, `nor_gl`, `Rough`), HDRIs, and 3D botanical models with local caching and a provenance manifest. Simplify and quantize heavy raw 1K/2K botanical glTFs offline into compact `.glb` files (e.g., with `gltf-transform` and `meshoptimizer` when available) rather than shipping multi-tens-of-megabytes raw meshes to the browser.
- **Apply metric triplanar UVs**: Project world-space metric UVs (`1 UV = tileMeters`) onto architectural and paving meshes so brick courses, stone blocks, and pavers maintain consistent physical scale across different box dimensions.
- **Normalize albedo ratios and add macro weathering**: Multiplying a raw scanned diffuse map onto a tinted base color often double-darkens or shifts hue. Compute the scanned texture's linear mean and modulate the calibrated base color with a clamped ratio `clamp((tex + 0.03) / (mean + 0.03), 0.32, 1.95)` at controlled strength, then layer world-space low-frequency weathering, subtle brick/tile variation, and ground-contact grime to break tiling repetition.

## 3. Sky, Sun, Shadows, Indirect GI, and Reflections

- **Align sky and sun**: Match the HDRI sky dome azimuth and Mie solar glow to the directional sun vector. Keep PMREM IBL intensity restrained (`~0.5–0.7`) and tighten the directional shadow frustum with tuned `bias` and `normalBias` to avoid shadow acne and peter-panning.
- **Prevent dead-black recesses**: Keep `HemisphereLight` restrained and combine it with baked or approximated sky visibility plus warm ground-bounce indirect GI (3D voxel grid or localized warm bounce lights) to illuminate deep portals and shaded eaves.
- **Render realistic window reflections**: Avoid flat black glass. Capture the surrounding sky, canopy, and plaza from the facade using a `CubeCamera` (e.g., `256×256` half-float with mipmaps, baked once after static scene setup and refreshed only when sky/environment changes), combined with Fresnel reflection and optional interior parallax.

## 4. Vegetation Layering and Common Artifact Diagnostics

- **Layer by scale**: Use at least 2 distinct 3D tree silhouettes with varied height, lean, and subtle tint; render foliage with `alphaTest` (and `transparent = false`) to avoid alpha-sorting artifacts. Instance planter shrubs and edge tufts on the GPU, and render manicured lawns with a single-draw-call GPU-instanced arched grass-blade field whose height tapers smoothly with camera distance into the midground PBR turf.
- **Fix black spikes on `DoubleSide` grass blades**: Standard Three.js flips `vNormal` by `gl_FrontFacing` on `DoubleSide` backfaces, turning sky-facing blade normals downward into dark needles. Fix by constructing sky-facing dome normals in the vertex shader and overriding `#include <normal_fragment_begin>` to keep `normal = normalize(vNormal);` unflipped; set `castShadow = false` and `receiveShadow = true` on grass blades to eliminate self-shadow acne.
- **Diagnose curb and planter seams**: When a straight trench, rigid step, or floating edge appears between turf and stone curbs, verify three things: natural base height offset relative to the curb top, smooth elevation fade with subtle organic micro-undulation near the curb edge, and a noise-feathered soil/thatch transition mask paired with sparse overhanging edge tufts.

## 5. Static Batching and Shadow Cache Invalidation

- **Batch static geometry**: Bake world matrices and merge static non-instanced meshes by `(material, castShadow, receiveShadow, attribute layout)` to slash draw calls with zero visual or shadow change.
- **Order `CubeCamera` and shadow caching safely**: For static sun and static buildings, set `renderer.shadowMap.autoUpdate = false` to eliminate per-frame shadow-pass cost. **Never let the shadow map bake while the main building is hidden for a `CubeCamera` pass**—disable `autoUpdate` first, hide the building to capture reflections, restore `building.visible = true`, and only then set `renderer.shadowMap.needsUpdate = true`. Re-trigger `needsUpdate = true` whenever sun direction or static shadow-casters change.

## 6. Foreground Raw Frame-Time Measurement and Verification

- **Measure raw `rAF` deltas in a focused foreground window**:
  - Compute `avgFrameMs`, `p50`/`p95`, `drawCalls`, `triangles`, and `pixelRatio` from raw `requestAnimationFrame` timestamp deltas (`ts - lastTs`). Never derive FPS from a physics-clamped `dt = Math.min(0.05, ...)` (background 1 Hz throttling will be misreported as `1 / 0.05 = 20 FPS`).
  - Always record `document.visibilityState` and `document.hasFocus()`. Unfocused or occluded desktop browser windows throttle `rAF` to ~1 Hz even when `visibilityState === 'visible'`; accept only focused foreground samples and compare against same-device, same-viewport baselines rather than hardcoding machine-specific FPS targets.
- **Run same-angle ablations and lateral strafe checks**:
  - Expose deterministic camera hooks and live shader A/B toggles (scanned PBR, baked GI, macro weathering) to verify each visual layer from the exact same camera pose.
  - Inspect hero stills, portal/facade closeups, low grass/curb seams, upward canopy/sky views, a smooth lateral strafe pass, and zero WebGL console errors.

## 7. Compact Executable Snippets

### 7.1 Query Poly Haven CC0 Texture URLs (Zero Extra Dependencies)

```sh
curl -fsSL https://api.polyhaven.com/files/mixed_brick_wall \
  | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log({diffuse:d.Diffuse?.["1k"]?.jpg?.url, normal:d.nor_gl?.["1k"]?.jpg?.url, rough:d.Rough?.["1k"]?.jpg?.url});'
```

### 7.2 `DoubleSide` Sky-Facing Grass Normal Fix (Three.js `onBeforeCompile`)

```js
grassMat.side = THREE.DoubleSide;
grassMat.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader.replace(
    "#include <beginnormal_vertex>",
    "#include <beginnormal_vertex>\nobjectNormal = normalize( vec3( position.x * 0.25, 1.0, 0.25 ) );",
  );
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <normal_fragment_begin>",
    "#include <normal_fragment_begin>\nnormal = normalize( vNormal );",
  );
};
grassMesh.castShadow = false;
grassMesh.receiveShadow = true;
```

### 7.3 Safe `CubeCamera` + Static Shadow Cache Ordering

```js
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = false;

building.visible = false;
cubeCam.update(renderer, scene);
building.visible = true;

renderer.shadowMap.needsUpdate = true; // Set true again whenever sun or static casters change
```

### 7.4 Foreground Raw `rAF` Frame-Time Probe (Browser Console Ready)

```js
async function measureForegroundFrameTime(durationSec = 4, onFrame = null) {
  const dts = [];
  let start = null,
    last = null;
  await new Promise((resolve) => {
    const step = (ts) => {
      if (start === null) {
        start = last = ts;
      } else {
        dts.push(ts - last);
        last = ts;
      }
      const elapsed = (ts - start) / 1000;
      if (onFrame) onFrame(Math.min(1, elapsed / durationSec));
      if (elapsed < durationSec) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
  const sorted = [...dts].sort((a, b) => a - b);
  const avgMs = dts.reduce((a, b) => a + b, 0) / Math.max(1, dts.length);
  const p95Ms = sorted[Math.floor(sorted.length * 0.95)] ?? avgMs;
  return {
    visibilityState: document.visibilityState,
    hasFocus: document.hasFocus(),
    validForeground:
      document.visibilityState === "visible" && document.hasFocus(),
    frames: dts.length,
    avgFrameMs: Number(avgMs.toFixed(2)),
    p95FrameMs: Number(p95Ms.toFixed(2)),
    avgFps: Number((1000 / avgMs).toFixed(1)),
  };
}
```
