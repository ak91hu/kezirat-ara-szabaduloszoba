// Megjelenítő: lineáris HDR cél, egyetlen tónusgörbe, finom ragyogás, szobánként állandó lámpák és visszavert fény.
import * as THREE from 'three';
import { A } from '../rendszer/allapot.js';
import { HELY, beepit, kitolt, kuldd, lampasor, visszfeny } from './szobafeny.js';
export const szintek = { alacsony: { px: 0.92e6, arny: 1024, msaa: 4, pont: 3, aniz: 2, ao: 7 }, kozepes: { px: 1.3e6, arny: 1024, msaa: 4, pont: 4, aniz: 4, ao: 10 }, magas: { px: 2.3e6, arny: 2048, msaa: 4, pont: 6, aniz: 8, ao: 16 } };
export let R, kamera, scene, kezScene, kezKamera, szint, szintNev;
export const kep = { elet: 0, ev2005: 0, sotet: 0, villan: 0 };
// Egyetlen érvénytelen fényérték az elmosással és a fényméréssel az egész képet feketére vinné: már a felületen kiszűrjük.
THREE.ShaderChunk.opaque_fragment += '\nif (any(isnan(gl_FragColor)) || any(isinf(gl_FragColor))) gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);\ngl_FragColor.rgb = clamp(gl_FragColor.rgb, 0.0, 60.0);\n';
// A sima felületen tükröződő pontfény egyetlen vakító folt volna: a csillanás fölső határa lágy, a fémeké magasabb.
{ const regi = 'reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;'; if (!THREE.ShaderChunk.lights_physical_pars_fragment.includes(regi)) console.error('A csillanás határa nem illeszthető be'); THREE.ShaderChunk.lights_physical_pars_fragment = THREE.ShaderChunk.lights_physical_pars_fragment.replace(regi, 'vec3 csillan = irradiance * specularBRDF * material.multiScatteringCompensation; reflectedLight.directSpecular += csillan / ( 1.0 + max( csillan.r, max( csillan.g, csillan.b ) ) / mix( CSILLAN, 1.6, material.metalness ) );').replace('struct PhysicalMaterial {', '#define CSILLAN ( 0.02 + 0.3 * dot( material.diffuseColor, vec3( 0.3, 0.6, 0.1 ) ) )\nstruct PhysicalMaterial {'); }
beepit();
let vilagRT, kezRT, bl1, bl2, ao1, ao2, matA, matAE, qs, qc, matF, matB, matK, pontok = [], kulcsok = [], zsebL, pmrem, skala = 1;
export let zsebfeny;
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sq = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
export function gpuSzint(gl) { const e = gl.getExtension('WEBGL_debug_renderer_info'), n = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; return /RTX|GTX|Radeon RX|Arc A|Apple M/i.test(n) ? 'magas' : /SwiftShader|llvmpipe|Basic Render/i.test(n) ? 'alacsony' : /UHD|HD Graphics|Mali|Adreno/i.test(n) ? 'alacsony' : 'kozepes'; }
export function indit(vaszon) {
  R = new THREE.WebGLRenderer({ canvas: vaszon, antialias: false, powerPreference: 'high-performance' });
  szintNev = A.beall.grafika === 'auto' ? gpuSzint(R.getContext()) : A.beall.grafika; szint = szintek[szintNev];
  R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.info.autoReset = false; R.autoClear = false;
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x010204); scene.fog = new THREE.FogExp2(0x0b0d12, 0.012); scene.environment = null;
  kamera = new THREE.PerspectiveCamera(A.beall.latoszog, 1, 0.04, 80); scene.add(kamera);
  kezScene = new THREE.Scene(); kezKamera = new THREE.PerspectiveCamera(42, 1, 0.01, 10);
  const kl = new THREE.SpotLight(0xffe2b8, 3.3, 6, 0.7, 0.7, 1.6); kl.position.set(-0.55, 0.75, 0.35); kl.target.position.set(0, 0, -0.55); kezScene.add(kl, kl.target); kezScene.userData.lampa = kl;
  const hl = new THREE.DirectionalLight(0x9fb8e0, 0.5); hl.position.set(1, 0.3, 0.4); kezScene.add(hl, new THREE.HemisphereLight(0xffeedd, 0x2a221c, 0.5));
  // A ház lámpáit az árnyaló a szobák adataiból számolja; ezek itt csak az árnyékképeket adják, két szobának egyszerre.
  for (let i = 0; i < HELY; i++) {
    const l = new THREE.PointLight(0xffffff, 0, 8, 2); l.castShadow = true; l.shadow.mapSize.setScalar(szint.arny / 2); l.shadow.bias = -0.002; l.shadow.normalBias = 0.03; l.shadow.radius = 3; l.shadow.camera.near = 0.12; l.shadow.autoUpdate = false; scene.add(l); pontok.push(l);
    const k = new THREE.SpotLight(0xffffff, 0, 12, 1.1, 0.6, 2); k.castShadow = true; k.shadow.mapSize.setScalar(szint.arny); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.02; k.shadow.radius = 4; k.shadow.camera.near = 0.08; k.shadow.autoUpdate = false; scene.add(k, k.target); kulcsok.push(k);
  }
  zsebL = zsebfeny = new THREE.SpotLight(0xfff0d6, 0, 14, 0.42, 0.55, 1.7); zsebL.castShadow = true; zsebL.shadow.mapSize.setScalar(Math.min(1024, szint.arny)); zsebL.shadow.bias = -0.0008; zsebL.shadow.normalBias = 0.02; zsebL.shadow.camera.near = 0.1; scene.add(zsebL, zsebL.target);
  pmrem = new THREE.PMREMGenerator(R);
  const o = { type: THREE.HalfFloatType, samples: szint.msaa }; vilagRT = new THREE.WebGLRenderTarget(8, 8, o); kezRT = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: Math.max(2, szint.msaa) });
  bl1 = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, depthBuffer: false }); bl2 = bl1.clone(); vilagRT.depthTexture = new THREE.DepthTexture(8, 8); ao1 = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false }); ao2 = ao1.clone();
  qs = new THREE.Scene(); qc = new THREE.Camera(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; qs.add(q); qs.userData.q = q;
  matF = sq('varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec3 q=texture2D(t,v+vec2(i,j)*p*1.5).rgb;c+=q*min(1.,7./(max(q.r,max(q.g,q.b))+1e-4));}gl_FragColor=vec4(c/9.,1.);}', { t: { value: null }, p: { value: new THREE.Vector2() } });
  matB = sq('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
  // Térárnyékolás a mélységképből: sarkok, tárgyak töve, polcok alja
  const MELY = 'uniform sampler2D z;uniform vec2 n;uniform vec4 pr;float ly(vec2 u){float d=texture2D(z,u).x*2.-1.;return 2.*n.x*n.y/(n.y+n.x-d*(n.y-n.x));}vec3 hely(vec2 u){float l=ly(u);return vec3((u*2.-1.)*pr.xy*l,-l);}';
  matA = sq(`varying vec2 v;uniform vec2 px;${MELY}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec3 p=hely(v);vec3 a=hely(v+vec2(px.x,0.))-p,b=p-hely(v-vec2(px.x,0.)),c=hely(v+vec2(0.,px.y))-p,d=p-hely(v-vec2(0.,px.y));vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
  float f=h(gl_FragCoord.xy)*6.283,o=0.;for(int i=0;i<${szint.ao};i++){float k=(float(i)+.5)/${szint.ao}.,w=f+k*14.6;float R=mix(.03,.32,k);vec2 u=v+vec2(cos(w),sin(w))*R/(pr.xy*2.*-p.z);vec3 e=hely(u)-p;float l=length(e);o+=max(dot(N,e)/(l+1e-4)-.12,0.)*smoothstep(.4,.08,l);}
  gl_FragColor=vec4(vec3(clamp(1.-o*2.3/${szint.ao}.,0.,1.)),1.);}`, { z: { value: null }, n: { value: new THREE.Vector2() }, pr: { value: new THREE.Vector4() }, px: { value: new THREE.Vector2() } });
  matAE = sq(`varying vec2 v;uniform sampler2D t;uniform vec2 d;${MELY} void main(){float l=ly(v),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 u=v+d*float(i);float k=exp(-abs(ly(u)-l)*9.)*(4.-abs(float(i)));s+=texture2D(t,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`, { t: { value: null }, z: { value: null }, n: { value: new THREE.Vector2() }, pr: { value: new THREE.Vector4() }, d: { value: new THREE.Vector2() } });
  matK = sq(`varying vec2 v;uniform sampler2D t,b,k,a;uniform float ae;uniform float el,ido,ev,so,vi,ex,sze,szl;uniform vec2 px;
  vec3 aces(vec3 x){const mat3 m=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 n=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=m*x;vec3 a=x*(x+.0245786)-.000090537,c=x*(.983729*x+.432951)+.238081;return clamp(n*(a/c),0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec3 c=texture2D(t,v).rgb,g=texture2D(b,v).rgb;c*=mix(1.,texture2D(a,v).r,ae);c=mix(c,g*.55,el);c+=g*g/(g+2.5)*.16*(1.-el);vec4 q=texture2D(k,v);c=c*(1.-q.a)+q.rgb;c*=ex;c*=min(1.,2.2/(max(c.r,max(c.g,c.b))+1e-4));
  vec2 o=(v-.5)*vec2(1.,.86);c*=1.-dot(o,o)*.24*szl;
  float L=dot(c,vec3(.2126,.7152,.0722));c=mix(c,vec3(L)*vec3(1.32,.93,.52),ev*.6);L=dot(c,vec3(.2126,.7152,.0722));c=mix(c,vec3(L),.1*(1.-ev));c*=vec3(.95,.99,1.07);
  c=aces(c*3.5);c=pow(c,vec3(1./2.2));float n=h(gl_FragCoord.xy+fract(ido)*91.)-.5;c+=n*(.022*sze+.05*ev)*(1.-.5*L);c=mix(c,vec3(0.),so);c+=vi;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, k: { value: null }, a: { value: null }, ae: { value: 0 }, el: { value: 0 }, ido: { value: 0 }, ev: { value: 0 }, so: { value: 0 }, vi: { value: 0 }, ex: { value: 1 }, sze: { value: 1 }, szl: { value: 1 }, px: { value: new THREE.Vector2() } });
  meret(); addEventListener('resize', meret);
}
export function meret() {
  const w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio, Math.sqrt(szint.px / (w * h))) * skala, a = Math.max(320, Math.round(w * k)), b = Math.max(200, Math.round(h * k));
  R.setPixelRatio(1); R.setSize(a, b, false); vilagRT.setSize(a, b); const kk = Math.min(devicePixelRatio, 1.5, 1920 / w); kezRT.setSize(Math.round(w * kk), Math.round(h * kk)); bl1.setSize(a >> 2, b >> 2); bl2.setSize(a >> 2, b >> 2); ao1.setSize(a >> 1, b >> 1); ao2.setSize(a >> 1, b >> 1);
  kamera.aspect = kezKamera.aspect = w / h; kamera.updateProjectionMatrix(); kezKamera.updateProjectionMatrix();
}
// A keret gyengébb gépen csökken, a nyomok láthatósága nem.
let ea = 16, szamlal = 0;
export function alkalmazkodik(dt) { if (window.__rogzitett || dt > 0.25) return; ea = ea * 0.95 + dt * 50; if (++szamlal > 90) { szamlal = 0; const u = ea > 40 ? Math.max(0.68, skala - 0.08) : ea < 19 ? Math.min(1, skala + 0.05) : skala; if (Math.abs(u - skala) > 0.01) { skala = u; meret(); } } }
const nincsKez = new THREE.DataTexture(new Uint8Array(4), 1, 1); nincsKez.needsUpdate = true;
const quad = (m, rt) => { qs.userData.q.material = m; R.setRenderTarget(rt); R.render(qs, qc); };

const helyek = Array.from({ length: HELY }, () => ({ sz: null, fo: null, kulcs: null, ero: 0, kell: 0 })); let tukorSz = null, azonnal = true, koz = 0;
export const arnyekFriss = () => { for (const h of helyek) h.kell = 1; };
const ujArnyek = () => { for (const h of helyek) h.sz = h.fo = h.kulcs = null; azonnal = true; };
let ures = null; // fekete kezdő környezet: így egyetlen árnyalóváltozat készül
export function uresKornyezet() { if (!ures) { const rt = new THREE.WebGLCubeRenderTarget(szint.px > 1.5e6 ? 128 : 64, { type: THREE.HalfFloatType }), c = new THREE.CubeCamera(0.1, 1, rt), sc = new THREE.Scene(); sc.background = new THREE.Color(0x020202); c.update(R, sc); ures = pmrem.fromCubemap(rt.texture); rt.dispose(); } return ures.texture; }
const szobaHely = new Map(); let elozoIdo = 0;
// szobak: a látható szobák, elöl az, amelyikben a játékos van. A színek és erők csak a szobától függnek; a hely csak azt dönti el, melyik két szoba kap árnyékképet.
export function lampak(szobak, szem, ero) {
  const most = performance.now(), dt = Math.min(0.1, (most - elozoIdo) / 1000), tav = s => Math.hypot(Math.max(s.x0 - szem.x, 0, szem.x - s.x1), Math.max(s.y - szem.y, 0, szem.y - s.y - s.h), Math.max(s.z0 - szem.z, 0, szem.z - s.z1)); elozoIdo = most;
  const l = [szobak[0], ...szobak.slice(1).sort((a, b) => tav(a) - tav(b))], kell = l.slice(0, HELY); tukorSz ||= l[0];
  for (const h of helyek) if (h.sz && !l.includes(h.sz)) h.sz = null;
  // Akinek már van árnyékképe, megtartja, amíg egy közelebbi szobának nem kell.
  for (const s of kell) if (!helyek.some(h => h.sz === s)) { const h = helyek.find(h => !h.sz) || helyek.find(h => !kell.includes(h.sz)); Object.assign(h, { sz: s, fo: null, kulcs: null, ero: azonnal ? 1 : 0, kell: 1 }); }
  koz++; szobaHely.clear(); helyek.forEach((h, i) => {
    const P = pontok[i], K = kulcsok[i]; if (!h.sz) return; szobaHely.set(h.sz, i + 1); const { fo, kulcs } = lampasor(h.sz, szint.pont + 1);
    if (fo && fo !== h.fo) { h.fo = fo; P.position.copy(fo.p); P.distance = fo.tav; h.kell = 1; }
    if (kulcs && kulcs !== h.kulcs) { h.kulcs = kulcs; K.position.copy(kulcs.p); K.target.position.copy(kulcs.cel); K.target.updateMatrixWorld(); K.angle = kulcs.szog || 1.15; K.distance = kulcs.tav; h.kell = 1; }
    if (h.kell && (h.sz === l[0] || azonnal || h.ero < 1 || koz % 3 === 0)) { h.kell = 0; P.shadow.needsUpdate = K.shadow.needsUpdate = true; }
    h.ero = Math.min(1, h.ero + dt * 2.5); P.shadow.intensity = K.shadow.intensity = h.ero;
  });
  azonnal = false; for (const s of l) s.fok = s.visszfeny ? Math.min(1, (s.fok ?? 1) + dt * 2) : 0; kitolt(l, tukorSz, szobaHely, szint.pont + 1, ero); kuldd(R);
}
// Szobánkénti környezeti fény: a szoba saját, közvetlenül megvilágított képéből, két visszaverődéssel.
export function kornyezet(sz, k = szintNev === 'alacsony' ? 1 : 2) {
  const rt = new THREE.WebGLCubeRenderTarget(szint.px > 1.5e6 ? 128 : 64, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(0.05, 40, rt);
  cc.position.copy(sz.kozep || new THREE.Vector3((sz.x0 + sz.x1) / 2, sz.y + 1.5, (sz.z0 + sz.z1) / 2)); const regi = scene.environment, rt0 = tukorSz, zs = zsebL.intensity, volt = !!sz.visszfeny; zsebL.intensity = 0; scene.environment = uresKornyezet(); let env = null;
  sz.visszfeny = null; tukorSz = sz; ujArnyek();
  for (let i = 0; i < k; i++) { lampak([sz], cc.position, 1); cc.update(R, scene); sz.visszfeny = visszfeny(R, rt); const e = pmrem.fromCubemap(rt.texture); env?.dispose(); env = e; scene.environment = env.texture; sz.fok = 1; }
  sz.env?.dispose(); sz.env = env; sz.fok = volt ? 1 : 0; rt.dispose(); scene.environment = regi; tukorSz = rt0; zsebL.intensity = zs; ujArnyek(); R.setRenderTarget(null);
}
// A szem hozzászokik a látott kép fényéhez: ötödmásodpercenként egy 16 × 9-es kicsinyített kép logaritmikus átlaga, a rajzolás megállítása nélkül kiolvasva.
export const szemFeny = { cel: 1, most: 1, ido: 0, kov: 0 }; let meroRT, meroB, mer = false;
function szemMer(ido) {
  if (mer || Math.abs(ido - szemFeny.kov) < 0.2) return; mer = true; szemFeny.kov = ido; meroRT ||= new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, depthBuffer: false }); meroB ||= new Uint16Array(16 * 9 * 4); const h = THREE.DataUtils.fromHalfFloat;
  matF.uniforms.t.value = bl1.texture; matF.uniforms.p.value.set(1 / 48, 1 / 27); quad(matF, meroRT);
  R.readRenderTargetPixelsAsync(meroRT, 0, 0, 16, 9, meroB).then(() => { const l = []; for (let i = 0; i < meroB.length; i += 4) l.push(Math.min(4, 0.21 * h(meroB[i]) + 0.72 * h(meroB[i + 1]) + 0.07 * h(meroB[i + 2]))); const o = l.reduce((a, v) => a + Math.log(2e-3 + Math.min(1.5, v)), 0), fenyes = l.sort((a, b) => a - b)[129]; if (!Number.isFinite(o)) return; szemFeny.atlag = Math.exp(o / 144); const c = Math.max(0.12, Math.min(1.5, (0.058 / szemFeny.atlag) ** (szemFeny.atlag > 0.058 ? 0.55 : 0.4), 0.42 / (fenyes + 1e-4))); if (Math.abs(Math.log(c / szemFeny.cel)) > 0.08) szemFeny.cel = c; }).catch(() => {}).finally(() => { mer = false; });
}
export function kornyezetBe(sz) { scene.environment = sz.env?.texture || uresKornyezet(); scene.environmentIntensity = 1; tukorSz = sz; }
function arnyekol(rt, cam) { const a = Math.tan(cam.fov * Math.PI / 360); for (const m of [matA, matAE]) { m.uniforms.z.value = rt.depthTexture; m.uniforms.n.value.set(cam.near, cam.far); m.uniforms.pr.value.set(a * cam.aspect, a, 0, 0); } matA.uniforms.px.value.set(1 / ao1.width, 1 / ao1.height); quad(matA, ao1); matAE.uniforms.t.value = ao1.texture; matAE.uniforms.d.value.set(1 / ao1.width, 0); quad(matAE, ao2); matAE.uniforms.t.value = ao2.texture; matAE.uniforms.d.value.set(0, 1 / ao1.height); quad(matAE, ao1); }
export function rajzol(ido, { fagyott = false, kezben = false } = {}) {
  R.info.reset();
  if (!fagyott) {
    zsebL.shadow.autoUpdate = zsebL.intensity > 0; R.setRenderTarget(vilagRT); R.setClearColor(0x010204, 1); R.clear(); R.render(scene, kamera); arnyekol(vilagRT, kamera);
  }
  matF.uniforms.t.value = vilagRT.texture; matF.uniforms.p.value.set(1 / vilagRT.width, 1 / vilagRT.height); quad(matF, bl1);
  for (let i = 0; i < 4; i++) { const n = 1 + i * 1.3; matB.uniforms.t.value = bl1.texture; matB.uniforms.d.value.set(n / bl1.width, 0); quad(matB, bl2); matB.uniforms.t.value = bl2.texture; matB.uniforms.d.value.set(0, n / bl1.height); quad(matB, bl1); }
  szemMer(ido);
  if (kezben) { R.setRenderTarget(kezRT); R.setClearColor(0, 0); R.clear(); kezScene.environment = scene.environment; R.render(kezScene, kezKamera); }
  const u = matK.uniforms; u.t.value = vilagRT.texture; u.b.value = bl1.texture; u.k.value = kezben ? kezRT.texture : nincsKez; u.a.value = ao1.texture; u.ae.value = 0.7; const dt = Math.min(0.1, Math.max(0, ido - szemFeny.ido)); szemFeny.ido = ido; szemFeny.most += (szemFeny.cel - szemFeny.most) * Math.min(1, dt * (szemFeny.cel < szemFeny.most ? 2.4 : 1.2)); u.ex.value = szemFeny.most * A.beall.fenyero; u.sze.value = +A.beall.szemcse; u.szl.value = +A.beall.sotetszel; u.el.value = kep.elet; u.ido.value = ido % 60; u.ev.value = kep.ev2005; u.so.value = kep.sotet; u.vi.value = kep.villan; quad(matK, null);
}
// Fényképek a játék saját teréből.
export function fotoRajz(szobak, cam, w, h, ex = 1) {
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 2 }), ki = new THREE.WebGLRenderTarget(w, h), lat = scene.children.filter(c => c.userData.szoba).map(c => [c, c.visible]), env = scene.environment, rt0 = tukorSz, zs = zsebL.intensity;
  for (const [c] of lat) c.visible = szobak.some(s => s.g === c); zsebL.intensity = 0; for (const s of szobak) { if (!s.env) kornyezet(s); s.fok = 1; } kornyezetBe(szobak[0]); ujArnyek(); lampak(szobak, cam.position);
  R.setRenderTarget(rt); R.setClearColor(0x010204, 1); R.clear(); R.render(scene, cam); const u = matK.uniforms, s = [u.el.value, u.ev.value, u.so.value, u.vi.value]; matF.uniforms.t.value = rt.texture; matF.uniforms.p.value.set(1 / w, 1 / h); quad(matF, bl1);
  u.t.value = rt.texture; u.b.value = bl1.texture; u.k.value = nincsKez; u.ae.value = 0; u.el.value = u.ev.value = u.so.value = u.vi.value = 0; u.ex.value = ex; quad(matK, ki); u.ex.value = 1; [u.el.value, u.ev.value, u.so.value, u.vi.value] = s;
  const b = new Uint8Array(w * h * 4); R.readRenderTargetPixels(ki, 0, 0, w, h, b); R.setRenderTarget(null); rt.dispose(); ki.dispose(); for (const [c, v] of lat) c.visible = v; scene.environment = env; tukorSz = rt0; zsebL.intensity = zs; ujArnyek(); return b;
}
