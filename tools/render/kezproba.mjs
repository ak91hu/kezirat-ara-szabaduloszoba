// A kéz fogásainak próbaképe. Használat: node tools/render/kezproba.mjs <kép.png>
import { chromium } from '@playwright/test';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--headless=new', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }); p.on('pageerror', e => console.log(e.stack.slice(0, 400))); p.on('console', m => m.type() === 'log' && console.log(m.text()));
await p.route('**/_m.html', r => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#555">' })); await p.goto('http://localhost:5173/_m.html');
await p.evaluate(async (nez) => {
  const THREE = await import('/tools/render/_three.js').then(m => m.THREE), { RoomEnvironment, kez, kezBe, FOGASOK, M, anyagok } = await import('/tools/render/_three.js'); anyagok(); await kezBe();
  const R = new THREE.WebGLRenderer({ antialias: true }); R.toneMapping = THREE.ACESFilmicToneMapping; R.setSize(1500, 1000); document.body.append(R.domElement); R.autoClear = false; R.setScissorTest(true);
  const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment()).texture;
  const mut = (g, i, j, cam) => { const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = 0.45; s.background = new THREE.Color(0x3a3f45); const l = new THREE.DirectionalLight(0xffe2c0, 2.6); l.position.set(-0.6, 1, 0.8); s.add(l, g); const c = new THREE.PerspectiveCamera(42, 1, 0.01, 10); c.position.set(...cam); c.lookAt(0, 0, 0); R.setViewport(i * 500, (1 - j) * 500, 500, 500); R.setScissor(i * 500, (1 - j) * 500, 500, 500); R.clear(); R.render(s, c); };
  const sima = () => { const k = kez(1, { ...FOGASOK.laza, h: [0, 0, 0, 0, 0], u: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], forg: [0, 0, 0] }); return k; };
  const lp = () => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), new THREE.MeshStandardMaterial({ color: 0xcfc4aa, side: 2 })); g.add(a); for (const o of [-1, 1]) { const k = kez(o, 'lap'); k.position.set(o * 0.082, -0.075, 0.001); g.add(k); } return g; };
  const poh = f => { const g = new THREE.Group(), a = new THREE.Mesh(f === 'marok' ? new THREE.CylinderGeometry(0.034, 0.03, 0.16, 30) : new THREE.SphereGeometry(0.07, 30, 20), new THREE.MeshStandardMaterial({ color: 0x3f5a4a, roughness: 0.4 })); if (f !== 'marok') a.position.y = 0.072; g.add(a, kez(1, f)); return g; };
  mut(sima(), 0, 0, [0, 0, 0.42]); mut(sima(), 1, 0, [0, 0, -0.42]); mut(poh('tenyer'), 2, 0, [0, 0.06, 0.42]);
  mut(lp(), 0, 1, [0, 0, 0.5]); mut(lp(), 1, 1, [0.35, 0.05, 0.3]); mut(poh('marok'), 2, 1, [0, 0.05, 0.42]);
}); await p.waitForTimeout(300); await p.screenshot({ path: process.argv[2] }); await b.close();
