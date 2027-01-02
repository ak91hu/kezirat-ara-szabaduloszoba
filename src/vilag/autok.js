// Parkoló járművek az utcán: letöltött 3D modellek (tools/assets/jarmuvek.mjs), példányosítva, autónként más fényezéssel. Márkajel nincs rajtuk.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const PI = Math.PI;
export const TIPUSOK = ['szedan', 'egyteru', 'ferdehatu', 'plato', 'kisteher'], KETKEREKUEK = ['robogo', 'kerekpar'];
// Az utca két oldala: x, z, irány (1: jobbra néz), típus, fényezés. A főkapu előtt szabad az átjárás.
export const PARKOLO = [
  [-19.6, 10.5, 1, 'szedan', 0x2c3a4a], [-14.4, 10.55, 1, 'ferdehatu', 0x9a2a22], [-9.5, 10.5, 1, 'szedan', 0x6d747a], [-4.55, 10.6, 1, 'egyteru', 0xc9cbc8], [4.55, 10.5, 1, 'ferdehatu', 0x3f1a1e], [9.4, 10.55, 1, 'szedan', 0x2f5b4a], [14.5, 10.5, 1, 'kisteher', 0xb9bdbf], [20.0, 10.55, 1, 'egyteru', 0x39506e],
  [-17.2, 16.35, -1, 'plato', 0xb7bcc0], [-11.9, 16.4, -1, 'szedan', 0xb7b2a6], [-7.1, 16.35, -1, 'egyteru', 0x8a2f24], [-2.3, 16.4, -1, 'szedan', 0x5b2024], [2.9, 16.35, -1, 'ferdehatu', 0x787f86], [7.7, 16.4, -1, 'szedan', 0xa98a3a], [12.5, 16.35, -1, 'kisteher', 0x3f5a48], [17.6, 16.4, -1, 'ferdehatu', 0x20344a]
];
// Robogók és kerékpárok a járdán: x, z, elfordulás, típus
export const JARDAN = [[-7.6, 8.72, 1.45, 'robogo'], [-8.9, 8.7, 1.72, 'kerekpar'], [6.6, 8.7, 1.62, 'kerekpar'], [7.9, 8.75, -1.5, 'robogo']];
const jarmu = {};
export async function jarmuvekBe() { const l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); for (const n of [...TIPUSOK, ...KETKEREKUEK]) jarmu[n] = (await l.loadAsync(`/assets/jarmu/${n}.glb`)).scene; }
export function rendszam(i, ujVaszon) { const c = ujVaszon(256, 56), q = c.getContext('2d'); q.fillStyle = '#efeee8'; q.fillRect(0, 0, 256, 56); q.fillStyle = '#1f3f8f'; q.fillRect(0, 0, 26, 56); q.fillStyle = '#16181a'; q.font = '700 44px "IBM Plex Sans", Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; const b = 'BDFGHJKLMNPRSTVXZ'; q.fillText(`AA ${b[i * 5 % 17]}${b[(i * 11 + 3) % 17]}-${String(107 + i * 73 % 880)}`, 140, 31, 218); return c; }
// Esőtől nedves fényezés: az utcai lámpák csillannak rajta, a lakkréteg a szemközti házsort és az eget tükrözi.
function fenyezes(m, { haz, lampak, hazZ, hazKoz, hazSz, fold }) {
  const u = m.name === 'uveg'; return new THREE.ShaderMaterial({
    transparent: u, depthWrite: !u, side: u ? THREE.DoubleSide : THREE.FrontSide, defines: u ? { UVEG: 1 } : {}, uniforms: { k: { value: m.map }, nr: { value: m.normalMap }, o: { value: m.roughnessMap }, h: { value: haz }, L: { value: lampak }, alap: { value: m.userData.alap || 1 } },
    vertexShader: 'attribute vec4 color;varying vec3 w,n,f;varying vec2 u;varying vec4 c;void main(){mat4 M=modelMatrix*instanceMatrix;w=(M*vec4(position,1.)).xyz;n=mat3(M)*normal;u=uv;c=color;\n#ifdef USE_INSTANCING_COLOR\nf=instanceColor;\n#else\nf=vec3(1.);\n#endif\ngl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w,n,f;varying vec2 u;varying vec4 c;uniform sampler2D k,nr,o,h;uniform vec3 L[4];uniform float alap;
    vec3 eg(vec3 r){vec3 e=mix(vec3(.05,.042,.034),vec3(.012,.02,.05),smoothstep(-.05,.5,r.y));if(r.y<0.)return vec3(.03,.024,.018);if(r.z<.02)return mix(vec3(.1,.075,.05),e,smoothstep(.1,.9,r.y));float t=(${hazZ.toFixed(1)}-w.z)/r.z;vec3 p=w+r*t;vec2 q=vec2(.5-(p.x-${hazKoz.toFixed(1)})/${hazSz.toFixed(1)},${fold}+p.y/22.);q.x=1.-abs(1.-mod(q.x,2.));return mix(texture2D(h,q,2.).rgb,e,smoothstep(.8,1.,q.y));}
    void main(){vec3 N=normalize(n),v=normalize(w-cameraPosition);if(dot(N,v)>0.)N=-N;
    #ifdef UVEG
    float R=.05;vec3 a=vec3(.004,.006,.007);
    #else
    vec3 a=texture2D(k,u).rgb,m=texture2D(o,u).rgb;float R=clamp(m.g,.12,1.),lakk=0.;
    vec3 T=texture2D(nr,u).xyz*2.-1.,dx=dFdx(w),dy=dFdy(w);vec2 ux=dFdx(u),uy=dFdy(u);float s=ux.x*uy.y-ux.y*uy.x;if(abs(s)>1e-12&&c.a<.7){vec3 t=normalize((dx*uy.y-dy*ux.y)*sign(s)),b=normalize((dy*ux.x-dx*uy.x)*sign(s));N=normalize(T.x*t+T.y*b+T.z*N);}
    if(c.a>.7){a=c.rgb;R=.4;}else if(c.a>.3){float e=dot(a,vec3(.3333))/alap;if(e<3.){a=f*clamp(e,0.,1.15);lakk=step(.35,e);R=.4;}}
    #endif
    // a kocsi alja és oldala koszos, a talaj közelében kevesebb a fény
    #ifndef UVEG
    float mag=w.y+.13,kosz=smoothstep(.75,.1,mag)*(.55+.45*fract(sin(dot(floor(u*90.),vec2(12.9,78.2)))*43758.5));a=mix(a,vec3(.05,.043,.035),kosz*.5);R=mix(R,.75,kosz*.6);lakk*=1.-kosz*.7;float tak=mix(.35,1.,smoothstep(-.05,.6,mag+N.y*.3));
    #else
    float tak=1.;
    #endif
    vec3 fe=(vec3(.06,.06,.075)+.045*N.y*vec3(1.,1.05,1.3))*tak,cs=vec3(0.);for(int i=0;i<4;i++){vec3 d=L[i]-w;float r=dot(d,d);d=normalize(d);vec3 sz=vec3(1.,.66,.32)*7./(r+2.5);fe+=sz*max(.04,dot(N,d))*.8*tak;float x=max(dot(N,normalize(d-v)),0.),e=2./(R*R+.002);cs+=sz*pow(x,e)*(e+2.)*.012;
    #ifndef UVEG
    cs+=sz*pow(x,700.)*4.*lakk;
    #endif
    }
    float fr=pow(1.-max(dot(-v,N),0.),5.);vec3 r=reflect(v,N);
    #ifdef UVEG
    vec3 t=eg(r)*(.07+.93*fr)*1.3+cs*.6;gl_FragColor=vec4(a+t,clamp(.38+fr,0.,1.));
    #else
    float F=mix(.03*(1.-R),.05,lakk)+fr*mix((1.-R)*.5,.9,lakk);vec3 fem=mix(vec3(1.),a,m.b);float g=m.b*(c.a<.3?1.:0.);gl_FragColor=vec4(a*fe*(1.-.7*g)+eg(r)*mix(vec3(F),fem*.8*(1.-R*.5),g)+cs*mix(vec3(1.),fem*3.,g),1.);
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`
  });
}
// fenyez: a kinti megvilágítást csúcsonként kiszámoló függvény (a rendszámokhoz); utca: a tükröződés adatai
export function parkolok(fenyez, y0, utca) {
  const vaszon = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, ki = new THREE.Group(), lap = vaszon(256, 56 * PARKOLO.length), lq = lap.getContext('2d'), tablak = [], arnyak = [], hely = {};
  PARKOLO.forEach(([x, z, ir, tip, szin], i) => {
    const o = jarmu[tip]?.getObjectByName('test'); if (!o) return; const { tabla, meret } = o.material.userData, mt = new THREE.Matrix4().makeRotationY(ir * PI / 2 + Math.sin(i * 7) * 0.012).setPosition(x, y0, z); (hely[tip] ||= []).push([mt, szin]);
    lq.drawImage(rendszam(i, vaszon), 0, i * 56); tabla.forEach(([y, tz], e) => { const g = new THREE.BoxGeometry(0.52, 0.112, 0.012), u = g.attributes.uv; for (let k = 0; k < u.count; k++) { const el = k >> 2 === 4; u.setXY(k, el ? u.getX(k) : 0.5, 1 - (i + 1 - (el ? u.getY(k) : 0.95)) / PARKOLO.length); } tablak.push(g.rotateY(e ? PI : 0).translate(0, y, tz + (e ? -0.008 : 0.008)).applyMatrix4(mt)); });
    arnyak.push(new THREE.PlaneGeometry(meret[0] * 1.22, meret[1] * 1.1).rotateX(-PI / 2).translate(0, 0.012, 0).applyMatrix4(mt));
  });
  for (const [x, z, ry, tip] of JARDAN) if (jarmu[tip]) { (hely[tip] ||= []).push([new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), 0xffffff]); arnyak.push(new THREE.PlaneGeometry(0.62, 1.7).rotateX(-PI / 2).rotateY(ry).translate(x, 0.012, z)); }
  for (const [tip, l] of Object.entries(hely)) for (const o of [...jarmu[tip].children]) { const m = new THREE.InstancedMesh(o.geometry, fenyezes(o.material, utca), l.length), S = new THREE.Color(); l.forEach(([mt, szin], i) => { m.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(mt, o.matrix.compose(o.position, o.quaternion, o.scale))); m.setColorAt(i, S.set(szin)); }); m.name = 'auto:' + tip; m.renderOrder = o.name === 'uveg' ? 2 : 0; ki.add(m); }
  if (tablak.length) { const m = new THREE.Mesh(mergeGeometries(tablak), new THREE.MeshBasicMaterial({ map: tex(lap) })); fenyez(m); m.name = 'auto:tabla'; ki.add(m); }
  // nedves, sötét folt a járművek alatt, elmosódó széllel
  if (arnyak.length) { const c = vaszon(64, 128), q = c.getContext('2d'); q.filter = 'blur(6px)'; q.fillStyle = 'rgba(0,0,0,.95)'; q.beginPath(); q.roundRect(9, 9, 46, 110, 8); q.fill(); const m = new THREE.Mesh(mergeGeometries(arnyak), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, fog: false })); m.name = 'auto:arny'; m.renderOrder = 1; ki.add(m); }
  return ki;
}
