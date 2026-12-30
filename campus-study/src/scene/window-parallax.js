import * as THREE from 'three';

/**
 * Multi-bay Library Reading Room Interior Parallax + Rich Multi-Pane Glass Reflection Shader.
 *
 * v3 upgrades (inspired by PlayUBC work/window-depth.js & work/atlas-reflection.js):
 *  - Per-pane subtle architectural glass bow/tilt perturbation (breaks monotonous mirror-flat glass!)
 *  - Richer sky + soft cloud + opposite courtyard / terracotta Royce Hall reflection hint
 *  - Visible warm reading-room coffered ceiling, arches, bookcases & subtle warm pendant depth
 */
export function createLibraryWindowMaterial(sunDir) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: { value: sunDir.clone().normalize() },
      uSkyTop: { value: new THREE.Color(0x3a76b8) },
      uSkyHorizon: { value: new THREE.Color(0xb8d7f0) },
      uSunColor: { value: new THREE.Color(0xfff4de) },
      uInteriorWarmth: { value: 0.72 },
      uEnvMap: { value: null },
      uHasEnvMap: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSunColor;
      uniform float uInteriorWarmth;
      uniform samplerCube uEnvMap;
      uniform float uHasEnvMap;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec3 baseN = normalize(vWorldNormal);
        // Per-pane subtle historic glass tilt + soft center bow (eliminates flat monotonous window reflections!)
        vec2 paneGrid = vec2(3.0, 5.0);
        vec2 paneId = floor(vUv * paneGrid) + floor(vWorldPos.xy * 0.35);
        vec2 paneLocal = fract(vUv * paneGrid) - 0.5;
        float tiltX = (hash21(paneId + 1.3) - 0.5) * 0.055 + paneLocal.x * 0.025;
        float tiltY = (hash21(paneId + 7.9) - 0.5) * 0.045 + paneLocal.y * 0.025;
        vec3 N = normalize(baseN + vec3(tiltX, tiltY, 0.0));

        vec3 V = normalize(cameraPosition - vWorldPos);
        float NdotV = max(dot(N, V), 0.001);

        vec3 T = vec3(1.0, 0.0, 0.0);
        vec3 B = vec3(0.0, 1.0, 0.0);
        vec3 rayIn = -V;
        vec3 refr = refract(rayIn, baseN, 1.0 / 1.48);
        if (length(refr) < 0.01) refr = rayIn;

        float rx = dot(refr, T);
        float ry = dot(refr, B);
        float rz = max(0.18, -dot(refr, baseN));

        vec2 p = vec2(vUv.x * 2.4 - 1.2, vUv.y * 5.2);
        float roomDepth = 4.8;
        float floorY = 0.0;
        float ceilY = 5.6;
        float halfW = 1.65;

        float tBack = roomDepth / rz;
        float tLeft = rx < -0.001 ? (-halfW - p.x) / rx : 1e5;
        float tRight = rx > 0.001 ? (halfW - p.x) / rx : 1e5;
        float tCeil = ry > 0.001 ? (ceilY - p.y) / ry : 1e5;
        float tFloor = ry < -0.001 ? (floorY - p.y) / ry : 1e5;

        float tHit = min(tBack, min(min(tLeft, tRight), min(tCeil, tFloor)));
        vec3 hit = vec3(p.x + rx * tHit, p.y + ry * tHit, tHit);

        vec3 interiorCol = vec3(0.04, 0.035, 0.03);
        if (tHit == tCeil) {
          vec2 cell = fract(vec2(hit.x * 0.9, hit.z * 0.75));
          float beam = step(0.12, cell.x) * step(cell.x, 0.88) * step(0.12, cell.y) * step(cell.y, 0.88);
          interiorCol = mix(vec3(0.14, 0.09, 0.06), vec3(0.28, 0.21, 0.14), beam);
          float lampDist = length(vec2(hit.x, mod(hit.z, 2.2) - 1.1));
          interiorCol += vec3(1.15, 0.78, 0.38) * exp(-lampDist * lampDist * 4.5) * 0.85 * uInteriorWarmth;
        } else if (tHit == tFloor) {
          float desk = step(0.25, fract(hit.z * 0.55));
          interiorCol = mix(vec3(0.14, 0.10, 0.07), vec3(0.22, 0.16, 0.11), desk);
        } else if (tHit == tBack) {
          if (hit.y < 3.1) {
            float shelf = smoothstep(0.05, 0.12, fract(hit.y * 2.4));
            float bookId = floor(hit.x * 9.0) + floor(hit.y * 2.4) * 19.0;
            float h = hash21(vec2(bookId, 3.1));
            vec3 bookCol = mix(vec3(0.20, 0.09, 0.06), vec3(0.32, 0.24, 0.14), h);
            if (h > 0.76) bookCol = vec3(0.11, 0.17, 0.24);
            interiorCol = bookCol * shelf * 0.90;
          } else {
            float arch = smoothstep(0.55, 0.95, sin(hit.x * 2.2) * 0.5 + 0.5);
            interiorCol = mix(vec3(0.24, 0.19, 0.14), vec3(0.36, 0.28, 0.20), arch);
          }
          float glow = exp(-length(vec2(hit.x * 0.8, (hit.y - 3.3) * 0.7)) * 1.5);
          interiorCol += vec3(0.95, 0.65, 0.30) * glow * 0.55 * uInteriorWarmth;
        } else {
          float pilaster = smoothstep(0.15, 0.25, fract(hit.z * 0.65));
          interiorCol = mix(vec3(0.15, 0.12, 0.10), vec3(0.26, 0.21, 0.16), pilaster);
        }

        float depthAtten = exp(-tHit * 0.20) * 0.56;
        float edgeAO = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x)
                     * smoothstep(0.0, 0.10, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
        interiorCol *= depthAtten * (0.38 + 0.62 * edgeAO);

        // Scene-baked CubeCamera environment reflection (real sky dome, 3D eucalyptus canopies & courtyard!)
        vec3 R = reflect(-V, N);
        vec3 envRefl;
        if (uHasEnvMap > 0.5) {
          // Sample real baked scene cubemap, desaturating overly bright grass-bounce on low windows
          vec3 cubeSample = textureCube(uEnvMap, R).rgb;
          float skyGrad = clamp(R.y * 0.9 + 0.22, 0.0, 1.0);
          vec3 skyFallback = mix(uSkyHorizon, uSkyTop, pow(skyGrad, 0.55));
          float lowHorizon = smoothstep(0.06, -0.18, R.y);
          vec3 balancedSample = mix(cubeSample * 1.12, vec3(dot(cubeSample, vec3(0.3, 0.55, 0.15))) * vec3(0.92, 0.96, 1.04), lowHorizon * 0.55);
          envRefl = mix(balancedSample, skyFallback, 0.28);
        } else {
          float skyGrad = clamp(R.y * 0.95 + 0.12, 0.0, 1.0);
          envRefl = mix(uSkyHorizon, uSkyTop, pow(skyGrad, 0.58));
          float cloud = smoothstep(0.45, 0.78, vnoise(R.xz / (max(0.12, R.y) + 0.25) * 1.8 + vec2(1.4, -0.8)));
          envRefl = mix(envRefl, vec3(0.92, 0.95, 0.98), cloud * 0.35 * smoothstep(0.02, 0.35, R.y));
        }

        // Crisp sun specular highlight
        float sunSpec = pow(max(dot(R, uSunDir), 0.0), 140.0);
        envRefl += uSunColor * sunSpec * 1.55;

        // Realistic daytime architectural glazing reflectance (eliminates dark/black windows, matches Powell photos!)
        float paneVar = 0.86 + 0.28 * hash21(paneId + 3.7);
        float fresnel = (0.34 + 0.56 * pow(1.0 - NdotV, 2.3)) * paneVar;
        vec3 finalCol = mix(interiorCol * 1.35, envRefl, clamp(fresnel, 0.28, 0.86));

        gl_FragColor = vec4(finalCol, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
