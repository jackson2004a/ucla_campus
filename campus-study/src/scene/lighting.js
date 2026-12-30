import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

/**
 * Sets up physically balanced Southern California afternoon lighting & real HDRI sky (v5):
 *  - Poly Haven CC0 2K HDRI (kloofendal_48d_partly_cloudy_puresky_2k.hdr) used for BOTH:
 *      1) PMREM IBL environment lighting
 *      2) Sun-aligned photographic sky dome with real cirrus/cumulus clouds, Mie solar glow,
 *         and gentle Southern California coastal horizon aerial perspective
 *  - Directional afternoon sun casting 4096x4096 soft PCF shadows across arches, steps, trees & grass
 *  - Restrained HemisphereLight + soft warm portal vestibule bounce lights
 */
export async function setupLighting(scene, renderer, sunDir) {
  const rgbeLoader = new RGBELoader();
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  let envTex = null;
  let hdrTex = null;
  const hdriUrls = [
    './assets/hdri/kloofendal_48d_partly_cloudy_puresky_2k.hdr',
    './assets/hdri/kloofendal_48d_partly_cloudy_puresky_1k.hdr',
  ];
  for (const url of hdriUrls) {
    try {
      hdrTex = await rgbeLoader.loadAsync(url);
      hdrTex.mapping = THREE.EquirectangularReflectionMapping;
      hdrTex.minFilter = THREE.LinearFilter;
      hdrTex.magFilter = THREE.LinearFilter;
      hdrTex.generateMipmaps = false;
      envTex = pmrem.fromEquirectangular(hdrTex).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 0.58;
      break;
    } catch {
      // try next fallback
    }
  }
  pmrem.dispose();

  const sunNorm = sunDir.clone().normalize();
  // Rotate HDRI azimuth so its sunlit cloud glow aligns with our afternoon sun direction
  const hdriAzimuthOffset = Math.atan2(sunNorm.x, sunNorm.z) - 0.85;

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(520, 64, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uHdri: { value: hdrTex },
        uHasHdri: { value: hdrTex ? 1.0 : 0.0 },
        uAzimuth: { value: hdriAzimuthOffset },
        uSunDir: { value: sunNorm },
        uZenith: { value: new THREE.Color(0x2f6cb0) },
        uHorizon: { value: new THREE.Color(0xd6e6f5) },
        uGround: { value: new THREE.Color(0xb8c4b0) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uHdri;
        uniform float uHasHdri;
        uniform float uAzimuth;
        uniform vec3 uSunDir;
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        varying vec3 vDir;

        const float PI = 3.14159265359;

        float skyHash(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }
        float skyNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(skyHash(i), skyHash(i + vec2(1.0, 0.0)), f.x),
            mix(skyHash(i + vec2(0.0, 1.0)), skyHash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float skyFbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 4; i++) {
            v += a * skyNoise(p);
            p = rot * p * 2.08 + vec2(1.7, 3.1);
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;

          // Base Rayleigh atmospheric gradient (Southern California clear afternoon)
          vec3 rayleigh = mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.52));

          vec3 col = rayleigh;
          if (uHasHdri > 0.5 && h > -0.04) {
            // Sample real Poly Haven 2K partly-cloudy puresky HDRI aligned to sun azimuth
            float phi = atan(d.z, d.x) + uAzimuth;
            float u = fract(phi / (2.0 * PI) + 0.5);
            // Lift lower horizon slightly so HDRI's distant ground ridge stays below our aerial haze
            float theta = acos(clamp(max(h, 0.015), -1.0, 1.0));
            float v = 1.0 - theta / PI;
            vec3 hdr = texture2D(uHdri, vec2(u, v)).rgb;

            // Gentle soft-shoulder HDR compression so clouds stay bright & volumetric without clipping
            vec3 hdrBalanced = (hdr * 0.72) / (vec3(1.0) + hdr * 0.20);
            // Subtle Southern California sky clarity boost
            float aboveHorizon = smoothstep(0.015, 0.16, h);
            col = mix(rayleigh, hdrBalanced * vec3(1.02, 1.03, 1.06), 0.84 * aboveHorizon);
          }

          // Delicate sunlit high-altitude cirrus wisps & soft distant cumulus accents
          if (h > 0.03) {
            vec2 cloudUv = d.xz / (h + 0.18);
            float cirrus = skyFbm(cloudUv * vec2(1.35, 3.1) + vec2(2.4, -1.1));
            float cirrusMask = smoothstep(0.56, 0.82, cirrus) * smoothstep(0.03, 0.22, h) * (1.0 - smoothstep(0.68, 0.96, h));
            col = mix(col, vec3(0.96, 0.97, 0.99), cirrusMask * 0.26);
          }

          // Warm Mie solar scattering halo aligned with exact directional sun vector
          float sunDot = max(dot(d, uSunDir), 0.0);
          col += vec3(1.0, 0.92, 0.76) * pow(sunDot, 10.0) * 0.16 * smoothstep(-0.02, 0.15, h);
          col += vec3(1.0, 0.96, 0.86) * pow(sunDot, 180.0) * 0.85 * smoothstep(0.0, 0.08, h);

          // Gentle Westwood coastal aerial perspective haze right at horizon & clean ground blend
          float horizonHaze = exp(-abs(h) * 14.0);
          col = mix(col, uHorizon * 1.02, horizonHaze * 0.52);
          if (h < 0.0) {
            col = mix(uHorizon, uGround, smoothstep(0.0, -0.18, h));
          }

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );
  scene.add(skyDome);

  // Warm Southern California afternoon sun aligned with baked lighting sunDir
  const sun = new THREE.DirectionalLight(0xfff1dc, 3.25);
  sun.position.copy(sunNorm).multiplyScalar(44);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.camera.near = 6;
  sun.shadow.camera.far = 96;
  sun.shadow.camera.left = -26;
  sun.shadow.camera.right = 26;
  sun.shadow.camera.top = 26;
  sun.shadow.camera.bottom = -16;
  sun.shadow.bias = -0.00032;
  sun.shadow.normalBias = 0.024;
  sun.shadow.radius = 2.4;
  scene.add(sun);
  scene.add(sun.target);
  sun.target.position.set(0, 5.5, 1.5);

  // Restrained Hemisphere fill (let our baked 3D Sky Visibility + First-Bounce GI sculpt deep shadows)
  const hemi = new THREE.HemisphereLight(0xbad8f7, 0x8c735c, 0.36);
  scene.add(hemi);

  // Soft daytime hanging lantern + warm courtyard bounce inside the deep Romanesque portal
  const portalLanternLight = new THREE.PointLight(0xffcb88, 4.0, 8.5, 1.9);
  portalLanternLight.position.set(0, 4.65, -0.95);
  portalLanternLight.castShadow = false;
  scene.add(portalLanternLight);

  const doorGlow = new THREE.PointLight(0xf2c89c, 1.4, 7.2, 1.8);
  doorGlow.position.set(0, 2.85, -0.45);
  scene.add(doorGlow);

  // Delicate California sunlit aerial perspective haze blending distant halls & treeline into horizon
  scene.fog = new THREE.FogExp2(0xd2e2f2, 0.0029);

  return { sun, hemi, portalLanternLight, envTex };
}
