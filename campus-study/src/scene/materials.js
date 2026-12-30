import * as THREE from 'three';

/**
 * Shared live debug/verification uniforms for A/B shader contribution testing:
 *  - uScanToggle:    1.0 = Poly Haven CC0 scanned PBR (diffuse ratio + normal + rough) ON, 0.0 = OFF
 *  - uBakeToggle:    1.0 = Baked 3D Sky Visibility + First-Bounce Indirect GI ON, 0.0 = OFF
 *  - uWeatherToggle: 1.0 = Macro weathering, ground grime & kiln variation ON, 0.0 = OFF
 */
export const SHADER_TOGGLES = {
  uScanToggle: { value: 1.0 },
  uBakeToggle: { value: 1.0 },
  uWeatherToggle: { value: 1.0 },
};

/**
 * Loads baked 3D Sky Visibility + First-Bounce Indirect GI grid into a WebGL2 Data3DTexture.
 */
export async function loadBakedLighting(url = './data/lighting-bake.json') {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load baked lighting: ${res.status}`);
  const bake = await res.json();
  const [nx, ny, nz] = bake.dims;
  const binStr = atob(bake.dataBase64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);

  const tex = new THREE.Data3DTexture(bytes, nx, ny, nz);
  tex.format = THREE.RGBAFormat;
  tex.type = THREE.UnsignedByteType;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.wrapR = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;

  return {
    texture: tex,
    boundsMin: new THREE.Vector3(bake.bounds.minX, bake.bounds.minY, bake.bounds.minZ),
    boundsMax: new THREE.Vector3(bake.bounds.maxX, bake.bounds.maxY, bake.bounds.maxZ),
    sunDir: new THREE.Vector3(...bake.sunDir),
    meta: bake,
  };
}

function computeImageMean(img) {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, 32, 32);
  const d = ctx.getImageData(0, 0, 32, 32).data;
  let r = 0, g = 0, b = 0;
  const n = 32 * 32;
  for (let i = 0; i < d.length; i += 4) {
    r += Math.pow(d[i] / 255, 2.2);
    g += Math.pow(d[i + 1] / 255, 2.2);
    b += Math.pow(d[i + 2] / 255, 2.2);
  }
  return new THREE.Vector3(
    Math.max(0.05, r / n),
    Math.max(0.05, g / n),
    Math.max(0.05, b / n)
  );
}

/**
 * Injects PlayUBC-inspired world-space architectural shading (independently implemented):
 *  - De-meaned scanned PBR ratio modulation + normal/roughness footprint anti-aliasing
 *  - World-space macro weathering, subtle kiln-brick course variation & ground-contact grime
 *  - Baked 3D Sky Visibility + sunlit warm ground-bounce indirect GI (prevents dead-black recesses!)
 *  - Live A/B uniforms (SHADER_TOGGLES) so scanned PBR and baked GI contributions can be verified directly
 */
export function enhanceArchitecturalMaterial(mat, opts = {}) {
  const {
    bake = null,
    deMeanColor = null,
    ratioStrength = 0.62,
    weatherStrength = 0.16,
    grimeHeight = 0.65,
    grimeStrength = 0.18,
    bounceStrength = 0.72,
    skyOcclusionMin = 0.16,
    stripedBand = false,
    kilnVariation = false,
    slabJoints = false,
    grassMacro = false,
  } = opts;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBakeTex = { value: bake ? bake.texture : null };
    shader.uniforms.uBakeMin = { value: bake ? bake.boundsMin : new THREE.Vector3(-24, -0.2, -4.5) };
    shader.uniforms.uBakeMax = { value: bake ? bake.boundsMax : new THREE.Vector3(24, 22.8, 19.5) };
    shader.uniforms.uHasBake = { value: bake ? 1.0 : 0.0 };
    shader.uniforms.uDeMean = { value: deMeanColor || new THREE.Vector3(1, 1, 1) };
    shader.uniforms.uUseDeMean = { value: deMeanColor ? 1.0 : 0.0 };
    shader.uniforms.uRatioStr = { value: ratioStrength };
    shader.uniforms.uWeatherStr = { value: weatherStrength };
    shader.uniforms.uGrimeH = { value: grimeHeight };
    shader.uniforms.uGrimeStr = { value: grimeStrength };
    shader.uniforms.uBounceStr = { value: bounceStrength };
    shader.uniforms.uSkyMin = { value: skyOcclusionMin };
    shader.uniforms.uStriped = { value: stripedBand ? 1.0 : 0.0 };
    shader.uniforms.uKiln = { value: kilnVariation ? 1.0 : 0.0 };
    shader.uniforms.uSlabJoints = { value: slabJoints ? 1.0 : 0.0 };
    shader.uniforms.uGrassMacro = { value: grassMacro ? 1.0 : 0.0 };
    shader.uniforms.uScanToggle = SHADER_TOGGLES.uScanToggle;
    shader.uniforms.uBakeToggle = SHADER_TOGGLES.uBakeToggle;
    shader.uniforms.uWeatherToggle = SHADER_TOGGLES.uWeatherToggle;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vArchWorldPos;
        varying vec3 vArchWorldNormal;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 archWp = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          archWp = instanceMatrix * archWp;
        #endif
        archWp = modelMatrix * archWp;
        vArchWorldPos = archWp.xyz;
        mat3 archNMat = mat3( modelMatrix );
        #ifdef USE_INSTANCING
          archNMat = archNMat * mat3( instanceMatrix );
        #endif
        vArchWorldNormal = normalize( archNMat * objectNormal );`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        precision highp sampler3D;
        uniform sampler3D uBakeTex;
        uniform vec3 uBakeMin;
        uniform vec3 uBakeMax;
        uniform float uHasBake;
        uniform vec3 uDeMean;
        uniform float uUseDeMean;
        uniform float uRatioStr;
        uniform float uWeatherStr;
        uniform float uGrimeH;
        uniform float uGrimeStr;
        uniform float uBounceStr;
        uniform float uSkyMin;
        uniform float uStriped;
        uniform float uKiln;
        uniform float uSlabJoints;
        uniform float uGrassMacro;
        uniform float uScanToggle;
        uniform float uBakeToggle;
        uniform float uWeatherToggle;
        varying vec3 vArchWorldPos;
        varying vec3 vArchWorldNormal;

        float archHash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        float archNoise(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(archHash(i + vec3(0,0,0)), archHash(i + vec3(1,0,0)), f.x),
                mix(archHash(i + vec3(0,1,0)), archHash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(archHash(i + vec3(0,0,1)), archHash(i + vec3(1,0,1)), f.x),
                mix(archHash(i + vec3(0,1,1)), archHash(i + vec3(1,1,1)), f.x), f.y),
            f.z
          );
        }
        float archFbm(vec3 p) {
          float v = 0.0;
          v += 0.55 * archNoise(p);
          v += 0.30 * archNoise(p * 2.13 + 3.7);
          v += 0.15 * archNoise(p * 4.41 + 9.2);
          return v;
        }`
      )
      .replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
          vec4 sampledDiffuseColor = texture2D( map, vMapUv );
          if (uUseDeMean > 0.5) {
            vec3 rawRatio = clamp((sampledDiffuseColor.rgb + 0.03) / (uDeMean + 0.03), 0.32, 1.95);
            vec3 ratio = mix(vec3(1.0), rawRatio, uRatioStr * uScanToggle);
            diffuseColor.rgb *= ratio;
          } else {
            diffuseColor *= sampledDiffuseColor;
          }
        #endif

        // Powell Library lower-story alternating warm buff limestone & muted terracotta courses
        if (uStriped > 0.5) {
          float course = mod(vArchWorldPos.y - 0.96, 0.70);
          float isBrickBand = smoothstep(0.47, 0.495, course) * (1.0 - smoothstep(0.675, 0.695, course));
          float seam = smoothstep(0.46, 0.48, course) * (1.0 - smoothstep(0.48, 0.50, course))
                     + smoothstep(0.68, 0.695, course) * (1.0 - smoothstep(0.695, 0.71, course));
          vec3 mutedBrick = vec3(0.39, 0.235, 0.175);
          diffuseColor.rgb = mix(diffuseColor.rgb, mutedBrick * (0.88 + 0.24 * archNoise(vArchWorldPos * 3.4)), isBrickBand * 0.80);
          diffuseColor.rgb *= (1.0 - 0.09 * clamp(seam, 0.0, 1.0));
        }

        // Authentic UCLA Romanesque tapestry brick course-by-course kiln variation
        if (uKiln > 0.5 && uWeatherToggle > 0.5) {
          float brickRow = floor(vArchWorldPos.y * 12.5);
          float brickCol = floor((vArchWorldPos.x + vArchWorldPos.z + mod(brickRow, 2.0) * 0.12) * 4.2);
          float bRand = archHash(vec3(brickCol, brickRow, 1.7));
          vec3 warmOchre = vec3(1.10, 1.02, 0.92);
          vec3 coolSmoked = vec3(0.86, 0.88, 0.92);
          diffuseColor.rgb *= mix(coolSmoked, warmOchre, bRand);
        }

        // Dickson Court concrete slab micro-scoring & tonal variation for ground scale
        if (uSlabJoints > 0.5 && uWeatherToggle > 0.5) {
          vec2 sub = fract(vArchWorldPos.xz * 0.68);
          float score = smoothstep(0.0, 0.022, sub.x) * smoothstep(1.0, 0.978, sub.x)
                      * smoothstep(0.0, 0.022, sub.y) * smoothstep(1.0, 0.978, sub.y);
          float tileVar = 0.91 + 0.14 * archHash(vec3(floor(vArchWorldPos.x * 0.28), 0.0, floor(vArchWorldPos.z * 0.28)));
          diffuseColor.rgb *= tileVar * (0.82 + 0.18 * score);
        }

        // Multi-scale California lawn variation (sunlit olive-green + shaded clover + dry thatch + organic curb soil blend)
        if (uGrassMacro > 0.5 && uWeatherToggle > 0.5) {
          float patchA = archFbm(vArchWorldPos * 0.14);
          float patchB = archFbm(vArchWorldPos * 0.52 + vec3(4.1, 0.0, 2.3));
          float bladeMicro = archNoise(vArchWorldPos * 3.8);
          float fineSpeck = archNoise(vArchWorldPos * 10.5);
          float mowerStripe = 0.96 + 0.04 * sin(vArchWorldPos.x * 1.35);

          vec3 warmSunGrass = vec3(1.12, 1.06, 0.76);
          vec3 deepOlive = vec3(0.70, 0.84, 0.68);
          vec3 dryThatch = vec3(1.02, 0.88, 0.58);

          vec3 turfMod = mix(deepOlive, warmSunGrass, patchA);
          turfMod = mix(turfMod, dryThatch, smoothstep(0.56, 0.84, patchB) * 0.34);
          diffuseColor.rgb *= turfMod * (0.82 + 0.32 * bladeMicro) * (0.90 + 0.20 * fineSpeck) * mowerStripe;

          // Organic noise-feathered soil/thatch transition right along the stone curb & brick planters (NO straight trench!)
          float curbEdgeNoise = (archFbm(vArchWorldPos * 1.35) - 0.5) * 0.34 + (archNoise(vArchWorldPos * 4.2) - 0.5) * 0.12;
          float distFromCurb = abs(vArchWorldPos.x) - 10.38 + curbEdgeNoise;
          float curbSoilMask = (1.0 - smoothstep(-0.04, 0.36, distFromCurb)) * step(3.30, vArchWorldPos.z);
          float distFromPlanter = vArchWorldPos.z - 3.38 + curbEdgeNoise * 0.8;
          float planterSoilMask = (1.0 - smoothstep(-0.04, 0.34, distFromPlanter)) * step(10.30, abs(vArchWorldPos.x));
          float edgeSoil = clamp(max(curbSoilMask, planterSoilMask), 0.0, 1.0);
          vec3 soilThatchCol = vec3(0.115, 0.095, 0.062) * (0.80 + 0.40 * fineSpeck);
          diffuseColor.rgb = mix(diffuseColor.rgb, soilThatchCol, edgeSoil * 0.68);
        }

        // Multi-scale world-space weathering & ground-contact grime
        if (uWeatherToggle > 0.5) {
          float macroN = archFbm(vArchWorldPos * 0.26);
          float microN = archNoise(vArchWorldPos * 1.9);
          float weatherMod = 1.0 + (macroN - 0.5) * uWeatherStr + (microN - 0.5) * (uWeatherStr * 0.35);
          diffuseColor.rgb *= weatherMod;

          float hAboveGround = max(0.0, vArchWorldPos.y);
          float grime = (1.0 - smoothstep(0.0, uGrimeH, hAboveGround)) * uGrimeStr * (0.65 + 0.7 * macroN);
          float underCornice = exp(-pow((vArchWorldPos.y - 8.75) / 0.45, 2.0)) * 0.11 * (1.0 - abs(vArchWorldNormal.y));
          diffuseColor.rgb *= (1.0 - grime - underCornice);
        }`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        if (uScanToggle < 0.5) {
          roughnessFactor = roughness;
        }
        float rVar = (archNoise(vArchWorldPos * 0.65) - 0.5) * 0.14 * uWeatherToggle;
        float footRough = clamp(length(fwidth(vArchWorldPos)) * 0.32, 0.0, 0.16);
        roughnessFactor = clamp(roughnessFactor + rVar + footRough, 0.14, 0.98);`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#ifdef USE_NORMALMAP
          if (uScanToggle > 0.5) {
            #include <normal_fragment_maps>
          }
        #endif`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        if (uHasBake > 0.5 && uBakeToggle > 0.5) {
          vec3 samplePos = vArchWorldPos + vArchWorldNormal * 0.22;
          vec3 uvw = clamp((samplePos - uBakeMin) / (uBakeMax - uBakeMin), vec3(0.005), vec3(0.995));
          vec4 bakeSample = texture(uBakeTex, uvw);
          float skyVis = mix(uSkyMin, 1.0, bakeSample.a);
          // Modulate sky/IBL ambient by baked hemispherical sky visibility
          reflectedLight.indirectDiffuse *= skyVis;
          reflectedLight.indirectSpecular *= mix(0.26, 1.0, bakeSample.a);
          // PlayUBC-inspired warm sunlit courtyard first-bounce GI (lifts overhangs, portal vault & shaded stone!)
          float downWeight = 0.55 + 0.65 * max(0.0, -vArchWorldNormal.y) + 0.35 * (1.0 - abs(vArchWorldNormal.y));
          vec3 warmCourtyardBounce = mix(bakeSample.rgb, vec3(0.68, 0.52, 0.38), 0.32);
          vec3 bounceGI = warmCourtyardBounce * diffuseColor.rgb * uBounceStr * downWeight;
          reflectedLight.indirectDiffuse += bounceGI;
        }`
      );
  };
  mat.customProgramCacheKey = () =>
    `arch3-${bake ? 1 : 0}-${deMeanColor ? 1 : 0}-${stripedBand ? 1 : 0}-${kilnVariation ? 1 : 0}-${slabJoints ? 1 : 0}-${grassMacro ? 1 : 0}-${ratioStrength.toFixed(2)}`;
  return mat;
}

/**
 * Loads all 10 Poly Haven CC0 scanned PBR texture sets (including grass_ground & leafy_grass)
 * and builds the v3 architectural & landscape material library.
 */
export async function createMaterialLibrary(bake, renderer) {
  const loader = new THREE.TextureLoader();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  async function loadPbrSet(key, repeatX = 1, repeatY = 1) {
    const base = `./assets/textures/${key}`;
    const loadTex = (file, isColor = false) =>
      new Promise((resolve) => {
        loader.load(
          `${base}/${file}`,
          (tex) => {
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(repeatX, repeatY);
            tex.anisotropy = maxAniso;
            if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
            resolve(tex);
          },
          undefined,
          () => resolve(null)
        );
      });

    const [map, normalMap, roughnessMap] = await Promise.all([
      loadTex('diffuse.jpg', true),
      loadTex('nor_gl.jpg', false).then((t) => t || loadTex('nor_gl.png', false)),
      loadTex('rough.jpg', false),
    ]);
    const mean = map?.image ? computeImageMean(map.image) : null;
    return { map, normalMap, roughnessMap, mean };
  }

  const [brick, _castStone, plaster, brickPave, stonePave, oak, roof, bark, lawnGrass, mulchGround] = await Promise.all([
    loadPbrSet('brick_wall'),
    loadPbrSet('cast_stone'),
    loadPbrSet('limestone_plaster'),
    loadPbrSet('brick_paving'),
    loadPbrSet('stone_paving'),
    loadPbrSet('oak_door'),
    loadPbrSet('clay_roof'),
    loadPbrSet('tree_bark'),
    loadPbrSet('lawn_grass'),
    loadPbrSet('mulch_ground'),
  ]);

  const makeMat = (pbr, colorHex, params, archOpts = {}) => {
    const m = new THREE.MeshStandardMaterial({
      color: colorHex,
      map: pbr.map,
      normalMap: pbr.normalMap,
      normalScale: new THREE.Vector2(params.normalScale ?? 0.75, params.normalScale ?? 0.75),
      roughnessMap: pbr.roughnessMap,
      roughness: params.roughness ?? 0.88,
      metalness: params.metalness ?? 0.0,
      vertexColors: params.vertexColors ?? true,
    });
    return enhanceArchitecturalMaterial(m, {
      bake,
      deMeanColor: pbr.mean,
      ...archOpts,
    });
  };

  const mats = {
    // Upper story sun-washed Southern California dusty rose-terracotta tapestry brick (calibrated to powell_front_ref.jpg)
    brick: makeMat(brick, 0x9c624e, { roughness: 0.90, normalScale: 0.82 }, { ratioStrength: 0.66, weatherStrength: 0.18, grimeHeight: 0.7, grimeStrength: 0.16, kilnVariation: true }),
    brickDark: makeMat(brick, 0x6f4335, { roughness: 0.93, normalScale: 0.72 }, { ratioStrength: 0.54, weatherStrength: 0.14, grimeHeight: 0.5, grimeStrength: 0.14 }),

    // Polychrome striped lower story (softer warm buff travertine + muted dusty rose-brick bands matching Powell photos)
    stripedBase: makeMat(plaster, 0xc8baa5, { roughness: 0.87, normalScale: 0.55 }, { ratioStrength: 0.46, weatherStrength: 0.13, grimeHeight: 0.72, grimeStrength: 0.16, stripedBand: true }),

    // Carved warm buff architectural cast limestone (matte, crisp micro-grain, never blotchy marble)
    castStone: makeMat(plaster, 0xc9bba4, { roughness: 0.84, normalScale: 0.58 }, { ratioStrength: 0.48, weatherStrength: 0.12, grimeHeight: 0.6, grimeStrength: 0.14, bounceStrength: 0.78 }),
    limestoneTrim: makeMat(plaster, 0xd0c2ac, { roughness: 0.80, normalScale: 0.44 }, { ratioStrength: 0.38, weatherStrength: 0.10, grimeHeight: 0.4, grimeStrength: 0.10, bounceStrength: 0.76 }),

    // Portal barrel vault: rich warm shaded plaster receiving strong sunlit courtyard bounce (NOT dead black!)
    portalVault: makeMat(plaster, 0x5a4637, { roughness: 0.92, normalScale: 0.48 }, { ratioStrength: 0.36, weatherStrength: 0.14, grimeHeight: 0.2, grimeStrength: 0.06, skyOcclusionMin: 0.18, bounceStrength: 1.05 }),

    // Recessed paneled oak entrance doors: rich dark walnut/oak with readable grain & panels in shadow
    oakDoor: makeMat(oak, 0x4e3221, { roughness: 0.86, normalScale: 0.85 }, { ratioStrength: 0.58, weatherStrength: 0.12, grimeHeight: 0.35, grimeStrength: 0.10, skyOcclusionMin: 0.22, bounceStrength: 0.98 }),

    // Dusty terracotta herringbone brick paving (steps, landings, runner bands)
    brickPaving: makeMat(brickPave, 0x895342, { roughness: 0.88, normalScale: 0.85 }, { ratioStrength: 0.64, weatherStrength: 0.18, grimeHeight: 0.2, grimeStrength: 0.10 }),

    // Dickson Court concrete plaza slabs (warm travertine-concrete with micro-scoring & tonal variation!)
    stonePaving: makeMat(stonePave, 0xb5a896, { roughness: 0.86, normalScale: 0.88 }, { ratioStrength: 0.78, weatherStrength: 0.20, grimeHeight: 0.15, grimeStrength: 0.10, slabJoints: true }),

    clayRoof: makeMat(roof, 0x884a38, { roughness: 0.84, normalScale: 0.92 }, { ratioStrength: 0.56, weatherStrength: 0.18, grimeHeight: 0.0, grimeStrength: 0.0 }),

    verdigrisCopper: enhanceArchitecturalMaterial(
      new THREE.MeshStandardMaterial({ color: 0x5c7f76, roughness: 0.62, metalness: 0.38, vertexColors: true }),
      { bake, weatherStrength: 0.15, grimeHeight: 0.0, grimeStrength: 0.0 }
    ),

    bronze: enhanceArchitecturalMaterial(
      new THREE.MeshStandardMaterial({ color: 0x2b2724, roughness: 0.44, metalness: 0.76, vertexColors: true }),
      { bake, weatherStrength: 0.08, grimeHeight: 0.25, grimeStrength: 0.08 }
    ),

    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xf2e4cc,
      emissive: 0xffc470,
      emissiveIntensity: 0.55,
      roughness: 0.38,
      metalness: 0.0,
    }),

    eucalyptusBark: makeMat(bark, 0xcac2b4, { roughness: 0.90, normalScale: 0.95 }, { ratioStrength: 0.55, weatherStrength: 0.22, grimeHeight: 0.7, grimeStrength: 0.16 }),

    // Real Poly Haven CC0 scanned grass PBR (grass_ground) calibrated in linear space to match 3D grass blades!
    lawn: makeMat(lawnGrass, 0x445e28, { roughness: 0.95, normalScale: 1.40 }, { ratioStrength: 0.94, weatherStrength: 0.24, grimeHeight: 0.0, grimeStrength: 0.0, bounceStrength: 0.26, grassMacro: true }),

    // Real Poly Haven CC0 scanned leafy mulch / soil PBR (leafy_grass) for tree wells & garden borders!
    mulch: makeMat(mulchGround, 0x5a4834, { roughness: 0.96, normalScale: 1.35 }, { ratioStrength: 0.95, weatherStrength: 0.22, grimeHeight: 0.0, grimeStrength: 0.0, bounceStrength: 0.30 }),

    hedgeFoliage: enhanceArchitecturalMaterial(
      new THREE.MeshStandardMaterial({
        color: 0xe6efd8,
        map: createBoxwoodLeafTexture(),
        alphaTest: 0.38,
        roughness: 0.84,
        metalness: 0.0,
        side: THREE.DoubleSide,
        vertexColors: true,
      }),
      { bake, weatherStrength: 0.16, grimeHeight: 0.35, grimeStrength: 0.08, bounceStrength: 0.55, skyOcclusionMin: 0.34 }
    ),

    hedgeCore: enhanceArchitecturalMaterial(
      new THREE.MeshStandardMaterial({ color: 0x3f5728, roughness: 0.94, metalness: 0.0, vertexColors: true }),
      { bake, weatherStrength: 0.14, grimeHeight: 0.3, grimeStrength: 0.08, bounceStrength: 0.38, skyOcclusionMin: 0.30 }
    ),

    eucalyptusLeaf: enhanceArchitecturalMaterial(
      new THREE.MeshStandardMaterial({
        color: 0xe4ead8,
        map: createEucalyptusSprayTexture(),
        alphaTest: 0.38,
        roughness: 0.78,
        metalness: 0.0,
        side: THREE.DoubleSide,
        vertexColors: true,
      }),
      { bake, weatherStrength: 0.16, grimeHeight: 0.0, grimeStrength: 0.0, bounceStrength: 0.52, skyOcclusionMin: 0.38 }
    ),

    // Distant neighboring UCLA Romanesque brick buildings (for authentic 3D campus horizon context)
    distantBrick: enhanceArchitecturalMaterial(
      new THREE.MeshStandardMaterial({ color: 0x99705d, roughness: 0.92, metalness: 0.0, vertexColors: true }),
      { bake: null, weatherStrength: 0.15, grimeHeight: 0.0, grimeStrength: 0.0 }
    ),
    distantRoof: enhanceArchitecturalMaterial(
      new THREE.MeshStandardMaterial({ color: 0x8f5b4a, roughness: 0.88, metalness: 0.0, vertexColors: true }),
      { bake: null, weatherStrength: 0.12, grimeHeight: 0.0, grimeStrength: 0.0 }
    ),
  };

  return mats;
}

function createEucalyptusSprayTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  let seed = 2026;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const stems = [
    { x0: 256, y0: 28, x1: 250, y1: 484 },
    { x0: 252, y0: 76, x1: 92, y1: 438 },
    { x0: 260, y0: 84, x1: 422, y1: 444 },
    { x0: 248, y0: 150, x1: 54, y1: 355 },
    { x0: 264, y0: 158, x1: 460, y1: 362 },
    { x0: 254, y0: 235, x1: 140, y1: 472 },
    { x0: 258, y0: 240, x1: 375, y1: 475 },
  ];
  ctx.lineCap = 'round';
  for (const st of stems) {
    ctx.strokeStyle = 'rgba(96, 88, 70, 0.92)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(st.x0, st.y0);
    ctx.quadraticCurveTo((st.x0 + st.x1) * 0.5, st.y0 + 82, st.x1, st.y1);
    ctx.stroke();

    const leafCount = 30;
    for (let i = 0; i < leafCount; i++) {
      const t = 0.05 + (i / leafCount) * 0.93;
      const mx = (st.x0 + st.x1) * 0.5;
      const my = st.y0 + 82;
      const px = (1 - t) * (1 - t) * st.x0 + 2 * (1 - t) * t * mx + t * t * st.x1 + (rand() - 0.5) * 32;
      const py = (1 - t) * (1 - t) * st.y0 + 2 * (1 - t) * t * my + t * t * st.y1 + (rand() - 0.5) * 26;
      const side = i % 2 === 0 ? 1 : -1;
      const ang = Math.PI * 0.5 + side * (0.28 + rand() * 0.62);
      const len = 38 + rand() * 34;
      const wid = 7.5 + rand() * 5.0;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      const g = Math.floor(110 + rand() * 40);
      const r = Math.floor(84 + rand() * 34);
      const b = Math.floor(66 + rand() * 24);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
      ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
      ctx.fill();

      ctx.strokeStyle = `rgba(${r + 26},${g + 26},${b + 16},0.5)`;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(len * 0.84, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBoxwoodLeafTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  let seed = 9001;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 240; i++) {
    const a = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * 205;
    const x = 256 + Math.cos(a) * dist;
    const y = 256 + Math.sin(a) * dist;
    const rx = 12 + rand() * 14;
    const ry = 7 + rand() * 8;
    const rot = rand() * Math.PI;
    const shade = 0.80 + 0.48 * (1 - dist / 220) + (rand() - 0.5) * 0.22;
    const r = Math.min(255, Math.floor(74 * shade));
    const g = Math.min(255, Math.floor(112 * shade));
    const b = Math.min(255, Math.floor(46 * shade));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
