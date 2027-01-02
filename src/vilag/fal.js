// Falfelület: egyenetlen, kézzel húzott vakolat több festékréteggel; helyenként megrepedt és lepattogzott, a mennyezetnél, a sarkoknál és a lábazatnál poros.
import * as THREE from 'three';
import { kepTextura } from './anyagok.js';
// Mennyire kopott a fal: szobánként 0–1
const KOR = { porta: 0.5, foldszint: 0.55, lepcso: 0.62, emelet: 0.42, iroda: 0.3, targyalo: 0.35, ertekesites: 0.34, grafika: 0.38, teakonyha: 0.5, olvasoszoba: 0.36, ruhatar: 0.52, folyoso: 0.8, oltozo: 0.78, titkarsag: 0.35 };
const lap = {}; const kep = n => { if (!lap[n]) { lap[n] = kepTextura(`/assets/ph/${n}.webp`); lap[n].colorSpace = THREE.NoColorSpace; lap[n].wrapS = lap[n].wrapT = THREE.RepeatWrapping; } return lap[n]; };
// Sima, ismétlődő zaj: 128 × 128 véletlen érték, négy képpontos átmenettel. Képből olvasva nincs kerekítési varrat, és olcsóbb is.
let zajT; const zaj = () => zajT ||= (() => { const C = 128, N = 512, v = Float32Array.from({ length: C * C }, (_, i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); }), d = new Uint8Array(N * N), s = t => t * t * (3 - 2 * t); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = x >> 2, b = y >> 2, f = s((x & 3) / 4), g = s((y & 3) / 4), q = (i, j) => v[(b + j) % C * C + (a + i) % C]; d[y * N + x] = 255 * ((q(0, 0) * (1 - f) + q(1, 0) * f) * (1 - g) + (q(0, 1) * (1 - f) + q(1, 1) * f) * g); } const t = new THREE.DataTexture(d, N, N, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
export function falReszlet(a, szoba, mag, felso) {
  const u = { malK: { value: kep('mallas_diff') }, malN: { value: kep('mallas_nor') }, zajK: { value: zaj() }, falA: { value: new THREE.Vector4(KOR[szoba] ?? 0.45, mag * 3.7 % 17, felso, a.userData.m) } };
  a.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D malK, malN; uniform vec4 falA;
uniform sampler2D zajK; float fZ(vec2 p){return texture2D(zajK,p/128.).r;}`)
      .replace('#include <map_fragment>', `vec2 fP = vMapUv * falA.w + falA.y, fB = fP / 2.3, fX = dFdx(fB), fY = dFdy(fB); vec3 fF = texture2D(map, vMapUv).rgb;
float fN = fZ(fP * 0.75) * 0.62 + fZ(fP * 2.3) * 0.28 + fZ(fP * 9.0) * 0.1, fM = smoothstep(0.86 - falA.x * 0.6, 0.94 - falA.x * 0.6, fN), fL = mix(1.0, min(fF.r * 2.0, 1.12), 0.45), fR = 0.0;
vec3 fSz = diffuseColor.rgb * fL * 0.5;
if (fM > 0.0) { vec3 q = textureGrad(malK, fB, fX, fY).rgb; fR = q.g * fM; vec3 v = vec3(0.36, 0.32, 0.26) * mix(1.0, 0.55, step(dot(diffuseColor.rgb, vec3(0.33)), 0.12)); float lk = smoothstep(0.1, 0.32, textureLod(malK, fB, 4.5).g); fSz = mix(fSz, mix(diffuseColor.rgb * min(pow(q.r, 2.6) * 1.32, 0.56), mix(diffuseColor.rgb * 0.13, v * pow(q.b, 2.2) * 1.5, lk), q.g), fM); }
// foltosság, por, lefolyt víznyom
float fO = fZ(fP * 0.42 + 7.0), fC = fZ(vec2(fP.x * 7.0, fP.y * 0.6)) * fZ(fP * 0.9 + 3.0), fT = vFalY / falA.z;
fSz *= mix(0.93, 1.06, fO) * (1.0 - 0.2 * falA.x * smoothstep(0.35, 0.75, fC)) * (1.0 - 0.12 * smoothstep(0.86, 1.0, fT + fN * 0.08)) * (1.0 - 0.16 * smoothstep(0.16, 0.0, fT + fN * 0.06 - 0.03));
diffuseColor.rgb = fSz;`)
      .replace('#include <normal_fragment_maps>', `vec3 mapN = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0; mapN.xy *= normalScale * (1.0 - fM);
if (fM > 0.0) { vec3 q = textureGrad(malN, fB, fX, fY).xyz * 2.0 - 1.0; mapN.xy += q.xy * 2.4 * fM; }
// kézi húzás hullámai: a súrlódó fény kirajzolja
float fE = 0.035; vec2 fG = vec2(fZ((fP + vec2(fE, 0.0)) * 3.1) - fZ((fP - vec2(fE, 0.0)) * 3.1), fZ((fP + vec2(0.0, fE)) * 3.1) - fZ((fP - vec2(0.0, fE)) * 3.1)); mapN.xy -= fG * 0.26; float fK = 0.02; mapN.xy -= vec2(fZ((fP + vec2(fK, 0.0)) * vec2(5.0, 9.0) + 31.0) - fZ((fP - vec2(fK, 0.0)) * vec2(5.0, 9.0) + 31.0), fZ((fP + vec2(0.0, fK)) * vec2(5.0, 9.0) + 31.0) - fZ((fP - vec2(0.0, fK)) * vec2(5.0, 9.0) + 31.0)) * 0.3;
normal = normalize(tbn * mapN);`)
      .replace('#include <common>', '#include <common>\nvarying float vFalY;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(max(roughnessFactor, 0.62) + 0.3 * fR, 0.0, 1.0);');
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFalY; attribute float falY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFalY = falY;');
  };
  a.customProgramCacheKey = () => 'fal'; a.metalness = 0; a.metalnessMap = null; return a;
}
