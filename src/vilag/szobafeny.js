// Szobánkénti fény: minden felületet mindig a saját szobájának lámpái és visszavert fénye világít meg, akárhol áll a játékos.
// A szobák adatai egyetlen számtömbben mennek az árnyalóhoz; az árnyaló a felület helyéből tudja, melyik szobához tartozik.
import * as THREE from 'three';
export const SZOBA_MAX = 6, LAMPA_MAX = SZOBA_MAX * 7, HELY = 2; // HELY: egyszerre ennyi szoba vet valódi árnyékot
const SB = 12, LB = 1 + SZOBA_MAX * SB, DB = LB + LAMPA_MAX * 3;
export const adat = new Float32Array(DB * 4);
const KELL = `#if defined( RE_Direct ) && NUM_POINT_LIGHTS == ${HELY} && NUM_SPOT_LIGHTS == ${HELY + 1}`;
// A szoba visszavert fénye másodfokú gömbfüggvény: kilenc szín, a normálból közvetlenül számolható.
const FUGGV = `
#if NUM_POINT_LIGHTS == ${HELY} && NUM_SPOT_LIGHTS == ${HELY + 1}
#define SZOBAFENY
layout( std140 ) uniform SzobaFeny { vec4 szAdat[ ${DB} ]; };
vec3 szVissza( const in int b, const in vec3 n ) {
	return max( szAdat[ b ].rgb + szAdat[ b + 1 ].rgb * n.y + szAdat[ b + 2 ].rgb * n.z + szAdat[ b + 3 ].rgb * n.x + szAdat[ b + 4 ].rgb * n.x * n.y + szAdat[ b + 5 ].rgb * n.y * n.z + szAdat[ b + 6 ].rgb * ( 3.0 * n.z * n.z - 1.0 ) + szAdat[ b + 7 ].rgb * n.x * n.z + szAdat[ b + 8 ].rgb * ( n.x * n.x - n.y * n.y ), vec3( 0.0 ) );
}
#endif
`;
const arnyek = i => `{ szS = getShadow( spotShadowMap[ ${i} ], spotLightShadows[ ${i} ].shadowMapSize, spotLightShadows[ ${i} ].shadowIntensity, spotLightShadows[ ${i} ].shadowBias, spotLightShadows[ ${i} ].shadowRadius, vSpotLightCoord[ ${i} ] ); szF = getPointShadow( pointShadowMap[ ${i} ], pointLightShadows[ ${i} ].shadowMapSize, pointLightShadows[ ${i} ].shadowIntensity, pointLightShadows[ ${i} ].shadowBias, pointLightShadows[ ${i} ].shadowRadius, vPointShadowCoord[ ${i} ], pointLightShadows[ ${i} ].shadowCameraNear, pointLightShadows[ ${i} ].shadowCameraFar ); }`;
// A falak síkján álló pontot a felület előtti 6 centiméter dönti el: a szoba felé néző oldal a szobáé.
const FENY = `
	vec3 szP = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz, szN = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix ), szQ = szP + transformNormalByInverseViewMatrix( nonPerturbedNormal, viewMatrix ) * 0.06;
	int szI; { float szD = 1e9, szf = 1.0, d; vec3 k; ${Array.from({ length: SZOBA_MAX }, (_, i) => `k = max( abs( szQ - szAdat[ ${1 + i * SB} ].xyz ) - szAdat[ ${2 + i * SB} ].xyz, vec3( 0.0 ) ); d = dot( k, k ); szf = d < szD - 1e-6 ? ${1 + i * SB}.0 : szf; szD = min( szD, d );`).join('\n\t')} szI = int( szf + 0.5 ); }
	float szS = 1.0, szF = 1.0;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS == ${HELY + 1} && NUM_POINT_LIGHT_SHADOWS == ${HELY}
	if ( receiveShadow ) { int h = int( szAdat[ szI + 2 ].w ); if ( h == 1 ) ${arnyek(0)} else if ( h == 2 ) ${arnyek(1)} }
	#endif
	int szE = int( szAdat[ szI ].w ), szV = szE + int( szAdat[ szI + 1 ].w );
	for ( int i = szE; i < szV; i ++ ) {
		vec4 a = szAdat[ ${LB} + i * 3 ], b = szAdat[ ${LB + 1} + i * 3 ], c = szAdat[ ${LB + 2} + i * 3 ]; vec3 l = a.xyz - szP; float d = length( l ); if ( d >= a.w ) continue;
		vec3 w = l / d; float t = pow2( saturate( 1.0 - pow4( d / a.w ) ) );
		if ( b.w > 1.5 ) { float be = length( c.xyz ) - 1.0; t *= smoothstep( c.w, be, dot( w, c.xyz / ( be + 1.0 ) ) ) / max( d * d, 0.01 ) * szS; }
		else { t /= d * d + 0.09; if ( abs( c.x ) > 0.5 ) t *= 0.07 + 0.93 * smoothstep( -0.06, 0.6, w.y ); if ( b.w > 0.5 ) t *= szF; }
		if ( t <= 0.0 ) continue;
		directLight.direction = normalize( ( viewMatrix * vec4( w, 0.0 ) ).xyz ); directLight.color = b.rgb * t; directLight.visible = true;
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	getSpotLightInfo( spotLights[ ${HELY} ], geometryPosition, directLight );
	if ( directLight.visible ) {
		#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS == ${HELY + 1}
		if ( receiveShadow ) directLight.color *= getShadow( spotShadowMap[ ${HELY} ], spotLightShadows[ ${HELY} ].shadowMapSize, spotLightShadows[ ${HELY} ].shadowIntensity, spotLightShadows[ ${HELY} ].shadowBias, spotLightShadows[ ${HELY} ].shadowRadius, vSpotLightCoord[ ${HELY} ] );
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
`;
export function beepit() {
  const C = THREE.ShaderChunk, cser = (k, mit, mire) => { if (!C[k].includes(mit)) { console.error('A szobafény nem illeszthető be: ' + k); return; } C[k] = C[k].replace(mit, () => mire); };
  C.lights_pars_begin += FUGGV;
  // A three saját pont- és reflektorhurka helyére lép, de csak ott, ahol a ház lámpái vannak.
  const p = C.lights_fragment_begin, a = p.indexOf('#if ( NUM_POINT_LIGHTS > 0 )'), b = p.indexOf('#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )');
  if (a < 0 || b < a) console.error('A szobafény nem illeszthető be: hurok'); else C.lights_fragment_begin = `${p.slice(0, a)}${KELL}\n${FENY}\n#else\n${p.slice(a, b)}\n#endif\n${p.slice(b)}`;
  cser('lights_fragment_maps', 'irradiance += getIBLIrradiance( geometryNormal );', '#ifdef SZOBAFENY\nirradiance += szVissza( szI + 3, szN );\n#else\nirradiance += getIBLIrradiance( geometryNormal );\n#endif');
  cser('lights_fragment_maps', 'radiance += iblRadiance;', '#ifdef SZOBAFENY\niblRadiance *= szAdat[ szI + 2 ].rgb;\n#endif\nradiance += iblRadiance;');
  cser('lights_fragment_maps', 'clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );', '#ifdef SZOBAFENY\nclearcoatRadiance += szAdat[ szI + 2 ].rgb * getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );\n#else\nclearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );\n#endif');
}
// Egyetlen közös puffer a 0-s helyen: képkockánként egyszer megy fel, nem anyagonként.
let puffer, kie = null;
export function kuldd(R) { const gl = R.getContext(); if (kie !== gl || !gl.isBuffer(puffer)) { kie = gl; puffer = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, puffer); gl.bufferData(gl.UNIFORM_BUFFER, adat.byteLength, gl.DYNAMIC_DRAW); } gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, puffer); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, adat); }
// Egy szoba szórt fénye: az égő lámpák összes fénye elosztva a felületén. Ettől nem marad fekete a mennyezet és a lámpától elforduló oldal.
const S = new THREE.Color();
function szort(s) { S.setRGB(0, 0, 0); for (const l of s.lampak) if (l.be > 0.001) { const e = l.ero * l.be * (l.cel ? 0.4 : 1); S.r += l.szin.r * e; S.g += l.szin.g * e; S.b += l.szin.b * e; } const a = s.x1 - s.x0, b = s.z1 - s.z0; return 2 * (a * b + (a + b) * s.h); }
const fontos = l => l.ero * (l.suly || 1);
// A szoba lámpái rögzített sorrendben: az első pontfény és az első reflektor vet árnyékot. A sorrend nem függ attól, hol áll a játékos.
export function lampasor(s, max) { const l = s.lampak.filter(x => x.be > 0.001).sort((a, b) => fontos(b) - fontos(a)), kulcs = l.find(x => x.arny && x.cel) || null, tobbi = l.filter(x => x !== kulcs).slice(0, max - !!kulcs); return { kulcs, fo: tobbi[0] || null, sor: kulcs ? [kulcs, ...tobbi] : tobbi }; }
const atlag = s => s.visszfeny?.atl;
// szobak: a láthatók, az első az aktuális; tukor: melyik szoba képe van most a tükröződésben; hely: szoba → 1 vagy 2, ha van árnyéka
export function kitolt(szobak, tukor, hely, max, ero) {
  let j = 0; const l = szobak.slice(0, SZOBA_MAX); for (let i = l.length; i < SZOBA_MAX; i++) adat.set([1e6, 1e6, 1e6, 0, 0, 0, 0, 0], (1 + i * SB) * 4);
  l.forEach((s, i) => {
    const o = (1 + i * SB) * 4, L = lampasor(s, max), n = Math.min(L.sor.length, LAMPA_MAX - j), e = (ero ?? s.envEro ?? 1.5) * (s.fok ?? 1), h = hely.get(s) || 0, a = atlag(s), t = atlag(tukor);
    adat.set([(s.x0 + s.x1) / 2, s.y + s.h / 2, (s.z0 + s.z1) / 2, j, (s.x1 - s.x0) / 2, s.h / 2, (s.z1 - s.z0) / 2, n], o); // közép és félméret
    for (let c = 0; c < 3; c++) adat[o + 8 + c] = s === tukor || !a || !t ? (s === tukor ? e : 0) : e * Math.min(8, a[c] / Math.max(t[c], 1e-4));
    adat[o + 11] = h; const F = szort(s), v = s.visszfeny?.e;
    for (let k = 0; k < 9; k++) for (let c = 0; c < 3; c++) adat[o + 12 + k * 4 + c] = v ? v[k * 3 + c] * e : 0;
    ['r', 'g', 'b'].forEach((c, k) => { adat[o + 12 + k] += S[c] * 4 / F; adat[o + 16 + k] -= S[c] * 0.4 / F; });
    for (let k = 0; k < n; k++, j++) {
      const x = L.sor[k], q = (LB + j * 3) * 4, r = x.ero * x.be; adat.set([x.p.x, x.p.y, x.p.z, x.tav, x.szin.r * r, x.szin.g * r, x.szin.b * r, x === L.kulcs ? 2 : x === L.fo ? 1 : 0], q);
      if (x === L.kulcs) { const a = x.szog || 1.15, b = 1 + Math.cos(a * (1 - (x.puha ?? 0.7))), d = [x.p.x - x.cel.x, x.p.y - x.cel.y, x.p.z - x.cel.z], m = b / Math.hypot(...d); adat.set([d[0] * m, d[1] * m, d[2] * m, Math.cos(a)], q + 8); } else adat.set([x.le ? 1 : 0, 0, 0, 0], q + 8);
    }
  });
  return l;
}
// Az első szoba lámpáinak és visszavert fényének adatai (a próbákhoz)
export const elsoSzoba = () => [...adat.slice(4, 8), ...adat.slice(12, 15), ...adat.slice(16, 52), ...adat.slice(LB * 4, (LB + adat[11] * 3) * 4)].map(x => +x.toFixed(4));
// A kockára rajzolt szobából a visszavert fény gömbfüggvénye (Ramamoorthi–Hanrahan), a normálban polinomként felírva.
const IRANY = [(u, v) => [1, -v, -u], (u, v) => [-1, -v, u], (u, v) => [u, 1, v], (u, v) => [u, -1, -v], (u, v) => [u, -v, 1], (u, v) => [-u, -v, -1]];
export function visszfeny(R, rt) {
  const N = rt.width, b = new Uint16Array(N * N * 4), H = THREE.DataUtils.fromHalfFloat, e = new Float64Array(27); let W = 0;
  for (let f = 0; f < 6; f++) { R.readRenderTargetPixels(rt, 0, 0, N, N, b, f); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = 2 * (i + 0.5) / N - 1, v = 2 * (j + 0.5) / N - 1, h = 1 + u * u + v * v, w = 4 / (Math.sqrt(h) * h), d = IRANY[f](u, v), q = 1 / Math.sqrt(h), x = d[0] * q, y = d[1] * q, z = d[2] * q, B = [0.282095, 0.488603 * y, 0.488603 * z, 0.488603 * x, 1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z, 0.546274 * (x * x - y * y)]; W += w; const p = (j * N + i) * 4; for (let c = 0; c < 3; c++) { const L = Math.min(60, H(b[p + c])) * w; for (let k = 0; k < 9; k++) e[k * 3 + c] += L * B[k]; } } }
  const A = [Math.PI, 2.094395, 2.094395, 2.094395, 0.785398, 0.785398, 0.785398, 0.785398, 0.785398], Y = [0.282095, 0.488603, 0.488603, 0.488603, 1.092548, 1.092548, 0.315392, 1.092548, 0.546274], m = 4 * Math.PI / W, ki = new Float32Array(27);
  for (let k = 0; k < 9; k++) for (let c = 0; c < 3; c++) ki[k * 3 + c] = e[k * 3 + c] * m * A[k] * Y[k]; return { e: ki, atl: [ki[0], ki[1], ki[2]].map(x => x / Math.PI) };
}
