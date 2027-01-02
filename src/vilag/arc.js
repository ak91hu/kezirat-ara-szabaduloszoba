// A szereplők bőre, ruhája és arca: lágy, a szoba lámpáihoz igazodó derítés, átderengő bőr, pislogás és a hang erejét követő száj.
import * as THREE from 'three';
import { ARCADAT, TERKEP } from './arcadat.js';
// Orrhegy a modell alaphelyzetében (x, y, z méter); szemek: bal x, jobb x, y; száj: x, y (centiméter az orrhegytől)
export const ARC = {
  portas: [[-0.0026, 1.5954, 0.0958], [-3.2, 3.8, 4.3], [0.2, -3.0]], takarito: [[-0.0042, 1.628, 0.0907], [-3.1, 3.6, 3.8], [0.4, -3.3]], iren: [[0.0027, 1.6158, 0.1378], [-3.8, 3.2, 4.0], [-0.4, -3.3]],
  tibor: [[-0.0021, 1.6271, 0.1533], [-3.1, 3.3, 3.8], [0, -2.5]], bori: [[-0.0018, 1.6385, 0.103], [-3.2, 3.6, 4.0], [0.2, -2.9]], judit: [[-0.0009, 1.5955, 0.1349], [-3.3, 3.3, 4.1], [0, -2.9]],
  futo: [[-0.001, 1.6305, 0.1212], [-3.2, 3.6, 4.0], [0.2, -3.6]], hangmester: [[0.0005, 1.629, 0.1266], [-3.4, 3.6, 4.2], [0.2, -3.4]], gyakornok: [[0.0025, 1.6329, 0.1213], [-3.6, 2.9, 3.5], [-0.1, -3.3]],
  amina: [[-0.003, 1.6307, 0.1283], [-3.0, 3.75, 3.65], [0.1, -2.8]], dorka: [[0.0028, 1.6305, 0.103], [-3.3, 3.2, 3.9], [-0.1, -2.9]], sara: [[0.0032, 1.5974, 0.1423], [-3.6, 3.3, 4.1], [-0.1, -2.8]],
  kristof: [[-0.0049, 1.6082, 0.1241], [-3.1, 3.9, 3.7], [0.5, -3.7]], zoltan: [[-0.0048, 1.6499, 0.0307], [-3.0, 3.7, 3.6], [0.1, -3.8]],
  rita: [[-0.0052, 1.6171, 0.1094], [-3.2, 3.6, 3.0], [0.5, -2.9]], andras: [[0.0005, 1.6262, 0.1263], [-3.4, 3.1, 3.9], [0, -2.7]],
  adam: [[0.0006, 1.6282, 0.0906], [-3.5, 3.3, 4.5], [0, -2.6]], petra: [[0.0051, 1.6311, 0.09], [-3.6, 2.95, 3.5], [-0.2, -3.5]],
  mori: [[-0.0003, 1.5984, 0.1349], [-3.85, 3.2, 4.4], [0, -2.6]],
  bela: [[-0.0065, 1.6259, 0.1453], [-2.9, 4.2, 3.75], [0.5, -3.55]], dezi: [[-0.0014, 1.5791, 0.1425], [-3.15, 3.7, 1.55], [0.1, -4.95]], sanyi: [[-0.0006, 1.6284, 0.1392], [-3.75, 3.5, 3.7], [0.1, -3.25]],
  samuel: [[-0.0021, 1.6453, 0.1168], [-3.25, 3.9, 3.6], [0.3, -3.25]], ede: [[-0.0005, 1.6235, 0.1361], [-3.6, 3.5, 4.45], [0, -4.1]], tarik: [[0.0028, 1.6186, 0.1382], [-3.1, 2.7, 4.1], [0, -2.5]],
  somi: [[-0.003, 1.653, 0.1166], [-3.25, 4.1, 3.6], [0.4, -4.2]], hari: [[-0.0063, 1.6017, 0.1472], [-3.7, 3.6, 4.4], [0.1, -2.7]], arjun: [[-0.0017, 1.612, 0.154], [-3.2, 3.5, 3.85], [0.1, -2.7]]
};
// ruhaszín: szorzó a bőrön és hajon kívüli részekre
// bőrárnyalat: aki a képén túl sápadt, annak az arca és a keze kap egy kis meleget
const BOR = { takarito: [1.1, 0.95, 0.82] };
const RUHA = { takarito: [0.6, 0.8, 1.02] };
// a modellek apró hibái: doboz az orrhegyhez képest (x0, x1, y0, y1 centiméter) és a javítás módja (1: a környező bőr színe, 2: haj takarja, 3: a fémszínű rész sötét garbó)
const JAVIT = { bori: [-4.4, -1.1, -3.7, -1.1, 1], sara: [-17, -8.4, -5, 9, 2], andras: [-12, -7.1, -4.5, 4, 2], rita: [-7, 7, -14, -5.2, 3] };
const v = new THREE.Vector3(), w = new THREE.Vector3();
// A csukott szemek és a szájvonal képe az arcok saját bőréből készül: tools/render/arcterkep.mjs
let terkep; const terkepe = () => { if (!terkep) { terkep = new THREE.TextureLoader().load('/assets/szereplo/arcok.webp'); terkep.colorSpace = THREE.SRGBColorSpace; terkep.anisotropy = 4; } return terkep; };
export function arc(m, id) {
  const a = m.material, [o, s, sz] = ARC[id], p = m.geometry.attributes.position; m.getVertexPosition(0, w); v.fromBufferAttribute(p, 0); let j = 0, d = 0; for (let i = 1; i < p.count; i += 97) if (Math.abs(p.getY(i) - v.y) > d) { d = Math.abs(p.getY(i) - v.y); j = i; }
  const e = new THREE.Vector3(); m.getVertexPosition(j, e); const sk = (e.y - w.y) / (p.getY(j) - v.y), T = w.clone().addScaledVector(v, -sk); // a tömörített háló saját egysége és a méter közti váltás
  const D = ARCADAT[id] || { sor: 0, szaj: [sz[1] / 100, 0, 0], sz: 0.022, mely: [-0.03, -0.03] };
  const u = { arT: { value: new THREE.Vector4(T.x, T.y, T.z, sk) }, arO: { value: new THREE.Vector3(...o) }, arS: { value: new THREE.Vector3(s[0] / 100, s[1] / 100, s[2] / 100) }, arM: { value: new THREE.Vector2(sz[0] / 100, sz[1] / 100) }, arB: { value: terkepe() }, arT2: { value: new THREE.Vector4(TERKEP.w, TERKEP.h, D.sor, TERKEP.db) }, arV: { value: new THREE.Vector4(...D.szaj, D.sz) }, arE: { value: new THREE.Vector2(...D.mely) }, arF: { value: new THREE.Vector4(...(JAVIT[id] || [0, 0, 0, 0]).slice(0, 4).map(x => x / 100)) }, arFm: { value: JAVIT[id]?.[4] || 0 }, arBo: { value: new THREE.Color().setRGB(...(D.bor || [0.7, 0.5, 0.4]), THREE.SRGBColorSpace) }, pisl: { value: 0 }, szaj: { value: 0 }, ruha: { value: new THREE.Vector3(...(RUHA[id] || [1, 1, 1])) }, bor: { value: new THREE.Vector3(...(BOR[id] || [1, 1, 1])) }, derit: { value: new THREE.Color(0.4, 0.37, 0.33) } };
  a.aoMap = null; a.metalnessMap = null; a.metalness = 0; a.envMapIntensity = 0.55; a.normalScale.setScalar(0.8); a.onBeforeCompile = S => {
    Object.assign(S.uniforms, u);
    S.vertexShader = S.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 arT; uniform vec3 arO; uniform vec2 arM; uniform vec4 arV; uniform float szaj; varying vec3 vArc;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vArc = position * arT.w + arT.xyz - arO; { vec2 q = vec2(vArc.x - arM.x, vArc.y - (arV.x + arV.y * vArc.x + arV.z * vArc.x * vArc.x)); float k = smoothstep(0.0006, -0.0045, q.y) * smoothstep(-0.062, -0.03, q.y) * smoothstep(0.056, 0.02, abs(q.x)) * smoothstep(-0.085, -0.03, vArc.z); transformed.y -= k * szaj * 0.0062 / arT.w; transformed.z -= k * szaj * 0.0022 / arT.w; float f = smoothstep(-0.006, 0.0, q.y) * smoothstep(0.012, 0.002, q.y) * smoothstep(0.03, 0.01, abs(q.x)) * smoothstep(-0.05, -0.02, vArc.z); transformed.y += f * szaj * 0.0015 / arT.w; }`);
    S.fragmentShader = S.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 arS, derit, ruha, bor; uniform vec2 arM, arE; uniform vec4 arV, arT2; uniform sampler2D arB; uniform vec4 arF; uniform vec3 arBo; uniform float pisl, szaj, arFm; varying vec3 vArc;')
      .replace('#include <map_fragment>', `#include <map_fragment>
float arH = 0.0;
if (arFm > 0.5) { vec2 a = smoothstep(vec2(0.0), vec2(0.005), vArc.xy - arF.xz) * smoothstep(vec2(0.0), vec2(0.005), arF.yw - vArc.xy); float fm = a.x * a.y * smoothstep(-0.2, -0.17, vArc.z), mx = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), mn = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)); vec3 c = arFm < 1.5 ? arBo : vec3(0.02, 0.013, 0.01) + 0.12 * diffuseColor.rgb; if (arFm < 1.5) { c *= 1.16; fm *= smoothstep(1.0, 0.86, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)) / dot(c, vec3(0.3, 0.6, 0.1))) * smoothstep(-0.0012, 0.0008, vArc.y + 0.0268 - 0.9 * min(0.0, vArc.x + 0.0185)); } if (arFm > 2.5) fm *= smoothstep(0.42, 0.3, (mx - mn) / max(mx, 0.001)); diffuseColor.rgb = mix(diffuseColor.rgb, c, fm); if (arFm > 2.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.017, 0.013, 0.012), smoothstep(0.0, 0.002, vArc.x - 0.0165 - (0.099 - vArc.y) * 0.92) * smoothstep(0.054, 0.058, vArc.y) * smoothstep(-0.12, -0.1, vArc.z) * smoothstep(0.03, 0.09, diffuseColor.r)); }
if (vArc.z > -0.06 && vArc.y < 0.07 && vArc.y > -0.07) {
  // pislogás: a szemhéj a saját bőrének színével csúszik le, az alsó szélén a szempillával
  float jo = step(0.5 * (arS.x + arS.y), vArc.x); vec2 q = vec2(vArc.x - mix(arS.x, arS.y, jo), vArc.y - arS.z); float me = smoothstep(0.013, 0.008, abs(vArc.z - mix(arE.x, arE.y, jo))) * smoothstep(1.0, 0.72, length(q / vec2(0.0215, 0.0125)));
  if (pisl > 0.0 && me > 0.0) { float hat = mix(0.0085, -0.0036, pisl) - 14.0 * q.x * q.x * (1.0 - 1.6 * pisl), lep = hat + 0.0036; vec2 uv = vec2((vArc.x - mix(arS.x, arS.y, jo)) / arT2.x * 0.5 + 0.25 + 0.5 * jo, (arT2.z + 0.5 - (q.y - lep * step(pisl, 0.98)) / arT2.y) / arT2.w); vec3 h = texture2D(arB, vec2(uv.x, 1.0 - uv.y)).rgb; diffuseColor.rgb = mix(diffuseColor.rgb, h, me * smoothstep(hat - 0.0011, hat - 0.0003, q.y + 0.0004)); }
  // beszéd: a száj a saját vonalán nyílik, belül sötétvörös, fent a fogak halvány sora
  vec2 r = vec2(vArc.x - arM.x, vArc.y - (arV.x + arV.y * vArc.x + arV.z * vArc.x * vArc.x)); float sze = max(0.0, 1.0 - r.x * r.x / (arV.w * arV.w)), ny = 0.0021 * min(szaj * 1.4, 1.0) * sze; if (ny > 0.00015) { vec3 be = mix(vec3(0.075, 0.018, 0.014), vec3(0.2, 0.15, 0.12), smoothstep(-0.0002, 0.0007, r.y) * smoothstep(0.35, 0.8, szaj) * sze); diffuseColor.rgb = mix(diffuseColor.rgb, be, smoothstep(ny + 0.0002, ny - 0.0007, abs(r.y + 0.0006 * szaj))); }
}
{ vec3 c = diffuseColor.rgb; arH = smoothstep(1.12, 1.34, c.r / max(c.g, 0.001)) * smoothstep(1.0, 1.14, c.g / max(c.b, 0.001)) * smoothstep(0.06, 0.16, c.r); c = max(mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 1.22), 0.0) * 0.86; diffuseColor.rgb = c * mix(ruha, bor, max(arH, step(-0.13, vArc.y))); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(max(roughnessFactor, 0.82), 0.5, arH);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ // derítés a néző felől, fentről-balról; a bőrnél a fény-árnyék határ vörösesen átdereng, a ruha széle bolyhosan világosodik
  float f = dot(normal, normalize(vec3(-0.16, 0.42, 0.9))), t = clamp((f + 0.4) / 1.4, 0.0, 1.0), pe = pow(1.0 - clamp(dot(normal, geometryViewDir), 0.0, 1.0), 3.0);
  vec3 b = mix(vec3(t), vec3(clamp((f + 0.55) / 1.55, 0.0, 1.0), t, clamp((f + 0.32) / 1.32, 0.0, 1.0)), arH);
  // a közeli lámpa ne égesse ki az arcot: az erős közvetlen fény lágyan telítődik
  float er = max(reflectedLight.directDiffuse.r, max(reflectedLight.directDiffuse.g, reflectedLight.directDiffuse.b)); reflectedLight.directDiffuse /= 1.0 + 1.6 * er; reflectedLight.directSpecular /= 1.0 + 3.0 * max(reflectedLight.directSpecular.r, reflectedLight.directSpecular.g);
  // a sötét haj és szövet csillogása kisebb, különben szürkének látszik
  float vi = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)), cs = mix(0.18 + 0.6 * smoothstep(0.02, 0.25, vi), 0.85, arH); reflectedLight.directSpecular *= cs; reflectedLight.indirectSpecular *= cs;
  reflectedLight.indirectDiffuse += diffuseColor.rgb * derit * (0.42 + 1.05 * b) + derit * pe * 0.09 * (1.0 - 0.5 * arH) * (0.2 + 0.8 * smoothstep(0.0, 0.2, vi));
}`);
  }; a.customProgramCacheKey = () => 'arc'; a.needsUpdate = true; return u;
}
