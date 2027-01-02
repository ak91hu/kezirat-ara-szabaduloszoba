// Ami az ablakokon túl van: a szemközti házsor, a nedves kövezet, járdák, lámpák, parkoló autók. Az udvari ablakok a belső udvarra néznek.
import * as THREE from 'three';
import { kepTextura, modell } from './anyagok.js';
import { parkolok } from './autok.js';
const PI = Math.PI, HAZ_Z = 19.5, HAZ_SZ = 39.1, HAZ_KOZ = 2, FOLD = 0.124; // a kép aljának ennyi része már kövezet: a lap ott ér véget, ahol a fal
const lampak = [[13.68, 18.55, 0], [-10.2, 18.55, 0], [-1.05, 8.55, 1], [15.5, 8.55, 1]].map(([x, z, sajat]) => ({ x, z, sajat })); // a két távoli a képen áll, a két közeli valódi oszlop
let kesz;

// Nedves kövezet: a kő színe a lámpák alatt világosodik, a víz a szemközti házsort tükrözi.
function kovezet(tex, arm, nor, haz) {
  for (const t of [tex, arm, nor]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; } const L = lampak.map(l => new THREE.Vector3(l.x, 3.6, l.z));
  return new THREE.ShaderMaterial({ uniforms: { k: { value: tex }, nr: { value: nor }, h: { value: haz }, L: { value: L } }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w;uniform sampler2D k,nr,h;uniform vec3 L[4];
    void main(){vec2 u=w.xz/2.6;vec3 a=texture2D(k,u).rgb,n=texture2D(nr,u).xyz*2.-1.;n.xy/=1.+max(0.,distance(w,cameraPosition)-5.)*.09;vec3 N=normalize(vec3(n.x*.2,1.,n.y*.2));vec3 v=normalize(w-cameraPosition);
    vec3 f=vec3(.012,.014,.02);for(int i=0;i<4;i++){vec3 d=L[i]-w;float q=dot(d,d);f+=vec3(1.,.62,.27)*max(dot(N,normalize(d)),0.)*(i>1?1.9:5.2)/(q+3.);vec3 r=reflect(v,N);f+=vec3(1.,.6,.25)*pow(max(dot(r,normalize(d)),0.),26.)*1.1/(1.+q*.05);}
    vec3 r=reflect(v,normalize(vec3(n.x*.14,1.,n.y*.14)));r.y=abs(r.y);float t=(${HAZ_Z.toFixed(1)}-w.z)/max(r.z,.02);vec3 p=w+r*t;vec2 c=vec2(.5-(p.x-${HAZ_KOZ.toFixed(1)})/${HAZ_SZ.toFixed(1)},${FOLD}+p.y/22.);c.x=1.-abs(1.-mod(c.x,2.));
    vec3 tk=c.y<1.?texture2D(h,c,3.).rgb:vec3(.012,.02,.05);tk=mix(tk,vec3(.012,.02,.05),smoothstep(.85,1.,c.y));float fr=.05+.95*pow(1.-max(dot(-v,N),0.),4.);
    gl_FragColor=vec4(a*f*1.1+tk*fr*.75,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
}
// Kinti tárgy: a szobák lámpái nem érik el, ezért a fényét csúcsonként, a négy utcai lámpából számoljuk.
function kinti(o, bura) {
  o.updateMatrixWorld(true); const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(), d = new THREE.Vector3(); o.traverse(q => {
    if (!q.isMesh) return; q.userData.uveg = [q.material].flat().every(m => m.transparent || m.transmission > 0 || /glass/i.test(m.name)); const g = q.geometry = q.geometry.clone(), P = g.attributes.position, N = g.attributes.normal, c = new Float32Array(P.count * 3); nm.getNormalMatrix(q.matrixWorld);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(q.matrixWorld); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); let f = 0; for (const l of lampak) { d.set(l.x, 3.75, l.z).sub(v); const r = d.lengthSq(); f += Math.max(0.12, n.dot(d.normalize())) * 7 / (r + 2.5); } if (f > 0 && v.y > 3.45 && v.y < 3.86 && lampak.some(l => l.sajat && Math.hypot(l.x - v.x, l.z - v.z) < 0.2)) f += 1.3; const e = 0.2 + 0.1 * n.y; c.set([f + e, f * 0.66 + e * 1.05, f * 0.32 + e * 1.3], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); q.material = [q.material].flat().map(m => new THREE.MeshBasicMaterial({ map: m.map, color: m.map ? 0xffffff : m.color, vertexColors: true, side: m.side, transparent: m.transparent && !bura, opacity: bura ? 1 : m.opacity, alphaTest: m.alphaTest })); if (q.material.length === 1) q.material = q.material[0]; if (bura && q.userData.uveg) q.visible = false; q.castShadow = q.receiveShadow = false;
  }); return o;
}
const rak = (g, nev, x, y, z, ry, mag) => { const m = modell(nev), b = m.userData.b, s = mag / (b.max.y - b.min.y); m.scale.setScalar(s); m.position.set(x, y - b.min.y * s, z); m.rotation.y = ry; g.add(kinti(m, nev === 'street_lamp_01')); return b; };
const parazs = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,150,1)'); r.addColorStop(0.18, 'rgba(255,170,80,.55)'); r.addColorStop(1, 'rgba(255,140,50,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };

function utca() {
  const g = new THREE.Group(), haz = kepTextura('/assets/kep/utca.webp'); haz.wrapS = haz.wrapT = THREE.ClampToEdgeWrapping; const hm = new THREE.MeshBasicMaterial({ map: haz, side: THREE.DoubleSide, fog: false, color: 0xbcbcbc }), M = 22 * (1 - FOLD);
  for (const q of [-1, 0, 1]) { const G = new THREE.PlaneGeometry(HAZ_SZ, M), u = G.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, FOLD + u.getY(i) * (1 - FOLD)); const p = new THREE.Mesh(G, hm); p.position.set(HAZ_KOZ + q * HAZ_SZ, M / 2, HAZ_Z); p.rotation.y = PI; p.scale.x = q ? -1 : 1; g.add(p); }
  // A háztetők fölött az ég a kép felső szélének színével folytatódik, fölfelé sötétedve.
  const eg = new THREE.PlaneGeometry(HAZ_SZ * 3, 30), al = new THREE.Color(0x132447).multiply(hm.color), fol = al.clone().multiplyScalar(0.62), sz = []; for (let i = 0; i < eg.attributes.position.count; i++) sz.push(...(eg.attributes.position.getY(i) > 0 ? fol : al)); eg.setAttribute('color', new THREE.Float32BufferAttribute(sz, 3)); const ep = new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); ep.position.set(HAZ_KOZ, M + 15, HAZ_Z); ep.rotation.y = PI; g.add(ep);
  const T = n => kepTextura(`/assets/ph/${n}.webp`), nem = t => { t.colorSpace = THREE.NoColorSpace; return t; }, ko = kovezet(T('cobblestone_floor_04_diff'), nem(T('cobblestone_floor_04_arm')), nem(T('cobblestone_floor_04_nor')), haz);
  const lap = (z0, z1, y) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(HAZ_SZ * 3, z1 - z0).rotateX(-PI / 2), ko); p.position.set(HAZ_KOZ, y, (z0 + z1) / 2); g.add(p); }, szegely = new THREE.MeshBasicMaterial({ color: 0x14110e }), szel = z => { const p = new THREE.Mesh(new THREE.BoxGeometry(HAZ_SZ * 3, 0.14, 0.16), szegely); p.position.set(HAZ_KOZ, -0.07, z); g.add(p); };
  lap(7.12, 9.3, 0); szel(9.36); lap(9.4, 17.4, -0.13); szel(17.46); lap(17.5, HAZ_Z, 0);
  const f = new THREE.SpriteMaterial({ map: parazs(), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color: 0x4a4038 }); for (const l of lampak) { if (!l.sajat) continue; rak(g, 'street_lamp_01', l.x, 0, l.z, 0, 4.1); const izzo = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.055, 0.26, 12), new THREE.MeshBasicMaterial({ color: 0xffc98a, fog: false })); izzo.position.set(l.x, 3.64, l.z); g.add(izzo); const s = new THREE.Sprite(f); s.position.set(l.x, 3.68, l.z - 0.32); s.scale.setScalar(1.1); g.add(s); }
  g.add(parkolok(kinti, -0.13, { haz, lampak: lampak.map(l => new THREE.Vector3(l.x, 3.75, l.z)), hazZ: HAZ_Z, hazKoz: HAZ_KOZ, hazSz: HAZ_SZ, fold: FOLD })); rak(g, 'planter_box_01', -4.9, 0, 8.7, 0, 0.62); rak(g, 'planter_box_01', 3.1, 0, 8.7, 0, 0.62); rak(g, 'water_manhole_cover', 1.2, -0.128, 13.2, 0.4, 0.03);
  return g;
}
// A hátsó ablakok előtt a belső udvar túloldala: 11 méterre van, alul-felül túlnyúlik azon, ami a párkány fölül látszik.
function udvar(oldalt) {
  const g = new THREE.Group(), t = kepTextura('/assets/kep/udvar.webp'), m = new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, fog: false, color: 0x9a9a9a }), W = 34, H = W * 9 / 16; for (const q of [-1, 0, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), m); p.position.set(2 + q * W, H / 2 - 0.4, -21); p.scale.x = q ? -1 : 1; g.add(p); }
  const ko = kepTextura('/assets/ph/cobblestone_floor_04_diff.webp').clone(); ko.wrapS = ko.wrapT = THREE.RepeatWrapping; ko.repeat.set(40, 7); const alap = new THREE.Mesh(new THREE.PlaneGeometry(W * 3, 16.2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: ko, color: 0x6a5f52, fog: false })); alap.position.set(2, 0, -13.3); g.add(alap);
  const sz = (c, w, h, d, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c, fog: false })); q.position.set(x, y, z); g.add(q); };
  sz(0x232a3a, W * 3, 24, 0.02, 2, H + 11, -21.05); sz(0x3a3026, W * 3, 0.34, 0.5, 2, H - 0.3, -20.8);
  if (oldalt) { const k = new THREE.Group(); g.rotation.y = -PI / 2; g.position.set(9.62, -0.12, -3.4); k.add(g); return k; }
  // A nyomda kátránypapíros lapos teteje a hátsó ablakok alatt, világító felülvilágítókkal és bádogszegéllyel.
  const TETO = 4.3; const katrany = kepTextura('/assets/ph/concrete_floor_worn_001_diff.webp').clone(); katrany.wrapS = katrany.wrapT = THREE.RepeatWrapping; katrany.repeat.set(5, 2.2); const teto = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 8.1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: katrany, color: 0x77727a, fog: false })); teto.position.set(2.2, TETO, -9.25); g.add(teto);
  const also = teto.clone(); also.scale.set(3.7 / 13.4, 1, 1); also.position.set(-6.35, 3.3, -9.25); g.add(also); sz(0x3a3026, 0.1, 1, 8.1, -4.45, 3.8, -9.25); sz(0x3a3026, 0.1, 3.3, 8.1, -8.15, 1.65, -9.25); // mellette az öltöző alacsonyabb teteje
  for (let x = -3.5; x < 8.8; x += 1) sz(0x141316, 0.05, 0.012, 8, x, TETO + 0.006, -9.25); sz(0x2c2e33, 13.6, 0.26, 0.14, 2.2, TETO + 0.1, -13.3);
  for (const x of [-2.2, 1.7, 5.6]) { sz(0x25272b, 1.9, 0.3, 1.3, x, TETO + 0.15, -10.9); sz(0x8a5f30, 1.72, 0.02, 1.12, x, TETO + 0.305, -10.9); for (const q of [-0.43, 0, 0.43]) sz(0x17181b, 0.04, 0.03, 1.12, x + q, TETO + 0.318, -10.9); }
  return g;
}
// Minden ablakos szoba a maga példányát kapja, a geometria és az anyag közös.
export function kilatas(melyik) { kesz ||= {}; const m = kesz[melyik] ||= melyik === 'udvar' ? udvar() : melyik === 'oldalt' ? udvar(true) : utca(), g = m.clone(true); g.userData.kint = 1; g.traverse(o => { o.userData.kint = 1; }); return g; }
