// FORGED | a 1.6 litre V6 turbo hybrid power unit, built from real geometry.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function carbonTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#101214'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) for (let x = 0; x < 128; x += 8) {
    const odd = ((x + y) / 8) % 2; const gr = g.createLinearGradient(x, y, odd ? x + 8 : x, odd ? y : y + 8);
    gr.addColorStop(0, '#1b1e22'); gr.addColorStop(0.5, '#2c3036'); gr.addColorStop(1, '#14161a'); g.fillStyle = gr; g.fillRect(x, y, 8, 8);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function brushedTexture(base = 170) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = `rgb(${base},${base + 3},${base + 8})`; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 2600; i++) { const y = Math.random() * 256, v = base + (Math.random() - 0.5) * 50; g.strokeStyle = `rgba(${v},${v + 3},${v + 8},0.35)`; g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y + (Math.random() - 0.5)); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function foilTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#c99a32'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(${200 + Math.random() * 55},${150 + Math.random() * 70},${40 + Math.random() * 40},0.45)`; g.beginPath(); const x = Math.random() * 256, y = Math.random() * 256; g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x + (Math.random() - 0.5) * 70, y + (Math.random() - 0.5) * 70); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createEngine(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 200);
  camera.position.set(-13, 7.5, 15); const look = new THREE.Vector3(0, 0.9, 0);

  const key = new THREE.DirectionalLight(0xffffff, 3.1); key.position.set(-6, 12, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x4aa8ff, 3.2); rim.position.set(9, 4, -10); scene.add(rim);
  const warm = new THREE.PointLight(0xff6a20, 0, 30, 1.6); warm.position.set(0, 2, 0); scene.add(warm);
  scene.add(new THREE.AmbientLight(0x223344, 0.4));

  const M = {
    titanium: new THREE.MeshPhysicalMaterial({ color: 0x9aa0a8, metalness: 1, roughness: 0.32, map: brushedTexture(150), clearcoat: 0.3 }),
    alu: new THREE.MeshPhysicalMaterial({ color: 0xc3c8cf, metalness: 0.95, roughness: 0.4, map: brushedTexture(175) }),
    polished: new THREE.MeshPhysicalMaterial({ color: 0xe2e6ea, metalness: 1, roughness: 0.14 }),
    steel: new THREE.MeshPhysicalMaterial({ color: 0x6d737b, metalness: 1, roughness: 0.28 }),
    carbon: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: carbonTexture(), metalness: 0.2, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.08 }),
    heat: new THREE.MeshPhysicalMaterial({ color: 0xa48a6e, metalness: 1, roughness: 0.3, iridescence: 0.55, iridescenceIOR: 1.4, iridescenceThicknessRange: [280, 420] }),
    foil: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: foilTexture(), metalness: 1, roughness: 0.22 }),
    copper: new THREE.MeshPhysicalMaterial({ color: 0xc0703c, metalness: 1, roughness: 0.3 }),
    cable: new THREE.MeshPhysicalMaterial({ color: 0xff6d12, metalness: 0, roughness: 0.45, clearcoat: 0.6 }),
    dark: new THREE.MeshPhysicalMaterial({ color: 0x1a1c20, metalness: 0.6, roughness: 0.5 }),
    red: new THREE.MeshPhysicalMaterial({ color: 0xd0102a, metalness: 0.3, roughness: 0.35, clearcoat: 1 })
  };
  const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); return m; };
  const engine = new THREE.Group(); scene.add(engine);
  const parts = []; const pistons = []; const cams = [];
  function part(name, label, build, explode, extra = {}) {
    const g = new THREE.Group(); build(g); engine.add(g);
    const home = g.position.clone(), homeR = g.rotation.clone();
    const ex = new THREE.Vector3(...explode);
    const p = { name, label, g, home, homeR, ex, s: { t: 0 }, spin: extra.spin || [0, 0, 0], anchor: extra.anchor || new THREE.Vector3() };
    parts.push(p); return p;
  }
  const BANK = Math.PI / 4; // 90 degree V
  const bankDir = side => new THREE.Vector3(0, Math.cos(BANK), side * Math.sin(BANK));

  // Crankshaft
  part('crank', 'CRANKSHAFT', g => {
    const main = mesh(new THREE.CylinderGeometry(0.2, 0.2, 7.2, 24), M.polished); main.rotation.z = Math.PI / 2; g.add(main);
    [-2, 0, 2].forEach((x, i) => {
      const a = i * (Math.PI * 2 / 3);
      [-0.38, 0.38].forEach(o => { const w = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 32, 1, false, 0, Math.PI), M.steel); w.rotation.z = Math.PI / 2; w.rotation.x = a; w.position.x = x + o; g.add(w); });
      const pin = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.7, 20), M.polished); pin.rotation.z = Math.PI / 2; pin.position.set(x, Math.cos(a + Math.PI) * 0.4, Math.sin(a + Math.PI) * 0.4); g.add(pin);
    });
    const fl = mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.14, 40), M.steel); fl.rotation.z = Math.PI / 2; fl.position.x = 3.7; g.add(fl);
  }, [0, -3.2, 0], { spin: [0.8, 0, 0] });

  // Pistons and rods, three per bank
  [-1, 1].forEach(side => {
    const xs = side < 0 ? [-2.2, -0.2, 1.8] : [-1.8, 0.2, 2.2];
    part('pistons' + side, side < 0 ? 'PISTONS AND RODS | 6' : null, g => {
      xs.forEach(x => {
        const d = bankDir(side);
        const pist = new THREE.Group();
        const crown = mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.5, 32), M.polished); pist.add(crown);
        [0.12, 0.02].forEach(y => { const ring = mesh(new THREE.TorusGeometry(0.445, 0.018, 6, 40), M.dark); ring.rotation.x = Math.PI / 2; ring.position.y = y; pist.add(ring); });
        const rod = mesh(new THREE.BoxGeometry(0.14, 1.35, 0.24), M.titanium); rod.position.y = -0.85; pist.add(rod);
        const eye = mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 20), M.titanium); eye.position.y = -1.55; eye.rotation.y = Math.PI / 2; pist.add(eye);
        pist.position.copy(d.clone().multiplyScalar(1.75)).add(new THREE.Vector3(x, 0, 0));
        pist.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
        g.add(pist);
        const throwIdx = Math.round((x + (side < 0 ? 0.2 : -0.2) + 2) / 2);
        pistons.push({ obj: pist, base: pist.position.clone(), dir: d.clone(), ph: throwIdx * (Math.PI * 2 / 3) + (side > 0 ? Math.PI / 2 : 0) });
      });
    }, bankDir(side).multiplyScalar(4.2).add(new THREE.Vector3(0, 0.6, 0)).toArray());
  });

  // Cylinder banks
  [-1, 1].forEach(side => {
    part('block' + side, side < 0 ? 'CYLINDER BANKS | 90 DEGREE V' : null, g => {
      const d = bankDir(side);
      const blk = new THREE.Group();
      const body = mesh(new THREE.BoxGeometry(6.4, 1.7, 1.25), M.alu); blk.add(body);
      for (let i = 0; i < 6; i++) { const rib = mesh(new THREE.BoxGeometry(0.08, 1.4, 1.32), M.alu); rib.position.x = -2.9 + i * 1.16; blk.add(rib); }
      [-2, 0, 2].forEach(x => { const bx = x + (side < 0 ? -0.2 : 0.2); const bore = mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.06, 32), M.dark); bore.position.set(bx, 0.86, 0); blk.add(bore); const liner = mesh(new THREE.TorusGeometry(0.48, 0.035, 8, 36), M.polished); liner.rotation.x = Math.PI / 2; liner.position.set(bx, 0.88, 0); blk.add(liner); });
      for (let i = 0; i < 10; i++) { const bolt = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 8), M.steel); bolt.position.set(-3 + (i % 5) * 1.5, 0.88, i < 5 ? -0.55 : 0.55); blk.add(bolt); }
      blk.position.copy(d.clone().multiplyScalar(1.85)); blk.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); g.add(blk);
    }, bankDir(side).multiplyScalar(5.6).add(new THREE.Vector3(side * 0.6, 0.6, 0)).toArray());
  });
  // Heads with camshafts
  [-1, 1].forEach(side => {
    part('head' + side, side < 0 ? 'CYLINDER HEADS' : null, g => {
      const d = bankDir(side); const hd = new THREE.Group();
      const body = mesh(new THREE.BoxGeometry(6.3, 0.75, 1.45), M.alu); hd.add(body);
      [-0.36, 0.36].forEach(z => { const cg = new THREE.Group(); cg.position.set(0, 0.48, z); hd.add(cg); cams.push(cg);
        const cam = mesh(new THREE.CylinderGeometry(0.13, 0.13, 6.2, 16), M.polished); cam.rotation.z = Math.PI / 2; cg.add(cam);
        for (let i = 0; i < 6; i++) { const lobe = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 3), M.polished); lobe.rotation.z = Math.PI / 2; lobe.rotation.x = i * 1.1; lobe.position.set(-2.6 + i * 1.04, 0, 0); cg.add(lobe); } });
      for (let i = 0; i < 12; i++) { const bolt = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 8), M.steel); bolt.position.set(-2.9 + (i % 6) * 1.16, 0.4, i < 6 ? -0.66 : 0.66); hd.add(bolt); }
      const gear = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24), M.steel); gear.rotation.z = Math.PI / 2; gear.position.set(-3.2, 0.48, 0); hd.add(gear);
      hd.position.copy(d.clone().multiplyScalar(3.15)); hd.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); g.add(hd);
    }, bankDir(side).multiplyScalar(7.6).add(new THREE.Vector3(0, 1.2, 0)).toArray());
  });
  // Plenum (carbon) in the V
  part('plenum', 'INTAKE PLENUM', g => {
    const shape = new THREE.Shape(); shape.moveTo(-2.9, -0.4); shape.lineTo(2.6, -0.4); shape.quadraticCurveTo(3.2, -0.4, 3.2, 0.2); shape.lineTo(3.2, 0.5); shape.quadraticCurveTo(2.9, 0.9, 1.5, 0.95); shape.lineTo(-2.4, 0.95); shape.quadraticCurveTo(-3.1, 0.9, -2.9, -0.4);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.6, bevelEnabled: true, bevelSize: 0.18, bevelThickness: 0.18, bevelSegments: 6 }); geo.translate(0, 0, -0.8);
    const body = mesh(geo, M.carbon); g.add(body);
    const mouth = mesh(new THREE.TorusGeometry(0.45, 0.08, 10, 30), M.polished); mouth.position.set(3.25, 0.35, 0); mouth.rotation.y = Math.PI / 2; g.add(mouth);
    g.position.set(0, 3.25, 0);
  }, [0, 7.5, 0]);
  // Exhaust primaries, heat blued
  [-1, 1].forEach(side => {
    part('exhaust' + side, side < 0 ? 'EXHAUST PRIMARIES' : null, g => {
      [-2, 0, 2].forEach((x, i) => {
        const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(x, 2.6, side * 2.25), new THREE.Vector3(x + 0.4, 2.2, side * 3.1), new THREE.Vector3(x + 1.2, 1.2, side * 3.2), new THREE.Vector3(3.3, 0.9 + i * 0.12, side * 2.4), new THREE.Vector3(4.1, 1.4, side * 1.1)]);
        g.add(mesh(new THREE.TubeGeometry(curve, 48, 0.17, 14), M.heat));
      });
    }, [0, 0.8, side * 4.5]);
  });
  // Turbocharger: compressor, turbine and MGU-H on one shaft
  let comp;
  part('turbo', 'TURBOCHARGER', g => {
    const shaft = mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 12), M.polished); shaft.rotation.x = Math.PI / 2; g.add(shaft);
    const ch = mesh(new THREE.TorusGeometry(0.62, 0.3, 18, 40), M.alu); ch.position.z = -0.85; g.add(ch);
    const th = mesh(new THREE.TorusGeometry(0.58, 0.28, 18, 40), M.heat); th.position.z = 0.85; g.add(th);
    comp = new THREE.Group(); comp.position.z = -0.85;
    const hub = mesh(new THREE.ConeGeometry(0.3, 0.5, 24), M.polished); hub.rotation.x = -Math.PI / 2; comp.add(hub);
    for (let i = 0; i < 11; i++) { const b = mesh(new THREE.BoxGeometry(0.03, 0.34, 0.42), M.polished); const a = i / 11 * Math.PI * 2; b.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0); b.rotation.z = a; b.rotation.y = 0.5; comp.add(b); }
    g.add(comp);
    g.position.set(4.6, 1.8, 0); g.rotation.y = Math.PI / 2;
  }, [5.5, 3.8, 0]);
  part('mguh', 'MGU-H', g => {
    const body = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.9, 28), M.titanium); body.rotation.z = Math.PI / 2; g.add(body);
    for (let i = 0; i < 7; i++) { const fin = mesh(new THREE.TorusGeometry(0.41, 0.03, 6, 28), M.copper); fin.rotation.y = Math.PI / 2; fin.position.x = -0.36 + i * 0.12; g.add(fin); }
    g.position.set(4.6, 1.8, 0);
  }, [8.8, 4.6, 1.5]);
  // MGU-K with orange high voltage cables
  part('mguk', 'MGU-K', g => {
    const body = mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.3, 32), M.alu); body.rotation.z = Math.PI / 2; g.add(body);
    for (let i = 0; i < 9; i++) { const w = mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 30), M.copper); w.rotation.y = Math.PI / 2; w.position.x = -0.5 + i * 0.125; g.add(w); }
    const cap = mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.08, 32), M.steel); cap.rotation.z = Math.PI / 2; cap.position.x = 0.68; g.add(cap);
    [0.18, -0.18].forEach(y => { const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.6, y, 0.4), new THREE.Vector3(-1.2, y - 0.4, 0.9), new THREE.Vector3(-0.6, -1.4, 1.2), new THREE.Vector3(0.6, -1.7, 0.9)]); g.add(mesh(new THREE.TubeGeometry(curve, 30, 0.07, 10), M.cable)); });
    g.position.set(-4.3, -0.4, 1.1);
  }, [-9.5, -1.2, 3.2]);
  // Energy store
  part('battery', 'ENERGY STORE', g => {
    const body = mesh(new THREE.BoxGeometry(5.4, 0.7, 2.4), M.foil); g.add(body);
    const top = mesh(new THREE.BoxGeometry(5.0, 0.12, 2.1), M.carbon); top.position.y = 0.41; g.add(top);
    for (let i = 0; i < 8; i++) { const b = mesh(new THREE.BoxGeometry(0.12, 0.1, 0.12), M.steel); b.position.set(-2.4 + (i % 4) * 1.6, 0.5, i < 4 ? -0.95 : 0.95); g.add(b); }
    g.position.set(0, -2.35, 0);
  }, [0, -7.4, 0.5]);
  part('ecu', 'CONTROL ELECTRONICS', g => {
    const body = mesh(new THREE.BoxGeometry(1.4, 0.5, 1.1), M.alu); g.add(body);
    for (let i = 0; i < 7; i++) { const fin = mesh(new THREE.BoxGeometry(1.3, 0.04, 0.05), M.alu); fin.position.set(0, 0.28, -0.45 + i * 0.15); g.add(fin); }
    const plug = mesh(new THREE.BoxGeometry(0.2, 0.3, 0.6), M.red); plug.position.x = 0.75; g.add(plug);
    g.position.set(3.4, -2.3, 1.9);
  }, [6.5, -6.3, 4.2]);


  // =====================================================================
  // THE CAR: a 2021-spec Formula 1 car, lofted from real proportions.
  // 1 unit = 0.56 m. Length 5.6 m (10 u), track 2.0 m, wheelbase 3.6 m, 13 inch wheels.
  const car = new THREE.Group(); scene.add(car);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -8; key.shadow.camera.right = 8; key.shadow.camera.top = 8; key.shadow.camera.bottom = -8; key.shadow.bias = -0.0004; key.shadow.radius = 6;
  const softbox = new THREE.RectAreaLight ? null : null;
  const top = new THREE.DirectionalLight(0xdfe8ff, 2.3); top.position.set(0, 14, 2); scene.add(top);
  const navy = new THREE.MeshPhysicalMaterial({ color: 0x1b2446, metalness: 0.25, roughness: 0.62, clearcoat: 0.15, clearcoatRoughness: 0.6 });
  const redL = new THREE.MeshPhysicalMaterial({ color: 0xc8102e, metalness: 0.2, roughness: 0.55, clearcoat: 0.2 });
  const yel = new THREE.MeshPhysicalMaterial({ color: 0xf5c400, metalness: 0.2, roughness: 0.5, clearcoat: 0.25 });
  const carbonC = M.carbon;
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0x121212, metalness: 0, roughness: 0.85 });
  const rimM = new THREE.MeshPhysicalMaterial({ color: 0x1d1f23, metalness: 0.85, roughness: 0.35 });
  const compoundM = new THREE.MeshPhysicalMaterial({ color: 0xff2a1a, metalness: 0, roughness: 0.45, emissive: 0x2a0000 });
  const lightM = new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0xff1a1a, emissiveIntensity: 2 });

  // Loft: smooth body from cross sections {x, w (half width), yt (top), yb (bottom), n (squareness), z (centre)}
  function loft(sec, mat, ring = 40) {
    const pos = [], idx = [];
    const ip = [];
    for (let i = 0; i < sec.length - 1; i++) for (let k = 0; k < 6; k++) { const t = k / 6, a = sec[i], b = sec[i + 1]; const lerp = f => a[f] + (b[f] - a[f]) * (t * t * (3 - 2 * t)); ip.push({ x: a.x + (b.x - a.x) * t, w: lerp('w'), yt: lerp('yt'), yb: lerp('yb'), n: lerp('n'), z: lerp('z') }); }
    ip.push(sec[sec.length - 1]);
    ip.forEach(c => { const yc = (c.yt + c.yb) / 2, hh = (c.yt - c.yb) / 2; for (let j = 0; j < ring; j++) { const th = j / ring * Math.PI * 2, ct = Math.cos(th), st = Math.sin(th); const e = 2 / (c.n || 3); pos.push(c.x, yc + hh * Math.sign(st) * Math.pow(Math.abs(st), e), (c.z || 0) + c.w * Math.sign(ct) * Math.pow(Math.abs(ct), e)); } });
    for (let i = 0; i < ip.length - 1; i++) for (let j = 0; j < ring; j++) { const a0 = i * ring + j, a1 = i * ring + (j + 1) % ring, b0 = a0 + ring, b1 = a1 + ring; idx.push(a0, b0, a1, a1, b0, b1); }
    [0, ip.length - 1].forEach((ri, e) => { const c = ip[ri]; const ci = pos.length / 3; pos.push(c.x, (c.yt + c.yb) / 2, c.z || 0); for (let j = 0; j < ring; j++) { const a0 = ri * ring + j, a1 = ri * ring + (j + 1) % ring; e ? idx.push(ci, a0, a1) : idx.push(ci, a1, a0); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m;
  }
  // Airfoil element extruded across the span (z)
  function foil(chord, thick, span, mat, camber = 0.06) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (let i = 1; i <= 16; i++) { const t = i / 16; sh.lineTo(t * chord, (thick * 5 * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t ** 3 - 0.1015 * t ** 4) + camber * chord * Math.sin(Math.PI * t)) ); }
    for (let i = 15; i >= 0; i--) { const t = i / 16; sh.lineTo(t * chord, (-thick * 5 * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t ** 3 - 0.1015 * t ** 4) * 0.4 + camber * chord * Math.sin(Math.PI * t))); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: span, bevelEnabled: false, curveSegments: 4 }); geo.translate(0, 0, -span / 2);
    const m = mesh(geo, mat); m.castShadow = true; return m;
  }
  function plate(shapePts, thick, mat) { const sh = new THREE.Shape(); shapePts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }); geo.translate(0, 0, -thick / 2); const m = mesh(geo, mat); m.castShadow = true; return m; }
  function rod(a, b, r, mat) { const m = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, r, 8), mat); m.castShadow = true; return m; }
  function decal(text, w, h, color, font = 'bold 200px Arial') { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); const draw = tx => { g.clearRect(0, 0, 512, 256); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#0b1530'; g.strokeText(tx, 256, 140); g.fillStyle = color; g.fillText(tx, 256, 140); }; draw(text); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 })); if (text === '33') numDecals.push({ draw, t }); return m; }
  const numDecals = [];
  function setNumber(n) { numDecals.forEach(d => { d.draw(String(n)); d.t.needsUpdate = true; }); }

  const carParts = []; const wheels = []; let drsFlap = null;
  function cpart(name, label, build, from) {
    const g = new THREE.Group(); build(g); car.add(g); g.visible = false;
    const home = g.position.clone(), homeR = g.rotation.clone(); const far = home.clone().add(new THREE.Vector3(...from));
    carParts.push({ name, label, g, home, homeR, far, s: { t: 0 } });
  }
  const S = (x, w, yt, yb, n = 3, z = 0) => ({ x, w, yt, yb, n, z });

  cpart('floor', 'FLOOR AND DIFFUSER', g => {
    const fl = plate([[-2.5, -0.62], [-1.2, -0.98], [3.2, -0.98], [3.9, -0.7], [4.2, -0.45], [4.2, 0.45], [3.9, 0.7], [3.2, 0.98], [-1.2, 0.98], [-2.5, 0.62]], 0.035, carbonC); fl.rotation.x = Math.PI / 2; fl.position.y = 0.13; g.add(fl);
    for (let i = -3; i <= 3; i++) { const f = plate([[0, 0], [0.7, 0.28], [0.7, 0.32], [0, 0.04]], 0.015, carbonC); f.rotation.y = Math.PI / 2; f.position.set(3.65, 0.12, i * 0.13); f.rotation.order = 'YXZ'; g.add(f); }
    const diff = plate([[0, 0], [0.75, 0.3], [0.75, 0.33], [0, 0.03]], 0.9, carbonC); diff.position.set(3.55, 0.12, 0); g.add(diff);
    const edge = mesh(new THREE.BoxGeometry(4.4, 0.05, 0.03), redL); edge.position.set(0.9, 0.16, 0.99); g.add(edge); const edge2 = edge.clone(); edge2.position.z = -0.99; g.add(edge2);
    const plank = mesh(new THREE.BoxGeometry(5.6, 0.03, 0.28), M.dark); plank.position.set(0.8, 0.1, 0); g.add(plank);
  }, [0, -5, 0]);

  cpart('tub', 'MONOCOQUE', g => {
    g.add(loft([S(-2.65, 0.36, 0.86, 0.34, 3.2), S(-1.6, 0.42, 0.96, 0.3, 3.4), S(-0.6, 0.45, 0.98, 0.28, 3.6), S(0.25, 0.46, 1.02, 0.28, 3.6)], navy));
    const cock = loft([S(-1.45, 0.24, 1.0, 0.9, 2.4), S(-0.8, 0.27, 1.01, 0.88, 2.6), S(-0.25, 0.24, 1.03, 0.9, 2.4)], M.dark); g.add(cock);
    const helmet = mesh(new THREE.SphereGeometry(0.16, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0x1b2a66, metalness: 0.3, roughness: 0.25, clearcoat: 1 })); helmet.position.set(-0.55, 1.06, 0); helmet.scale.set(1.1, 1, 0.95); helmet.castShadow = true; g.add(helmet);
    const stripe = mesh(new THREE.TorusGeometry(0.155, 0.022, 8, 32, Math.PI), redL); stripe.position.set(-0.55, 1.07, 0); stripe.rotation.y = Math.PI / 2; g.add(stripe);
    const visor = mesh(new THREE.SphereGeometry(0.162, 24, 16, Math.PI * 0.75, Math.PI * 0.5, Math.PI * 0.35, Math.PI * 0.25), new THREE.MeshPhysicalMaterial({ color: 0x080808, metalness: 1, roughness: 0.05 })); visor.position.copy(helmet.position); visor.rotation.y = -Math.PI / 2; g.add(visor);
    const wheelS = mesh(new THREE.BoxGeometry(0.06, 0.14, 0.3), M.dark); wheelS.position.set(-1.2, 1.0, 0); g.add(wheelS);
    [-1, 1].forEach(sd => { const st = rod(new THREE.Vector3(-1.5, 0.94, sd * 0.36), new THREE.Vector3(-1.55, 1.08, sd * 0.62), 0.015, navy); g.add(st); const mir = loft([S(-1.65, 0.11, 1.13, 1.03, 4, sd * 0.66), S(-1.5, 0.11, 1.13, 1.03, 4, sd * 0.66)], navy, 24); g.add(mir); });
    const n33 = decal('33', 0.55, 0.28, '#ffffff', 'bold 190px Arial'); n33.position.set(-2.0, 0.92, 0); n33.rotation.x = -Math.PI / 2 + 0.12; n33.rotation.z = Math.PI / 2; g.add(n33);
  }, [0, 6, 0]);

  cpart('nose', 'NOSE', g => {
    g.add(loft([S(-5.25, 0.1, 0.5, 0.36, 2.6), S(-4.6, 0.17, 0.6, 0.38, 2.8), S(-3.6, 0.27, 0.74, 0.36, 3), S(-2.65, 0.36, 0.86, 0.34, 3.2)], navy));
    g.add(loft([S(-5.5, 0.05, 0.45, 0.39, 2.4), S(-5.25, 0.1, 0.5, 0.36, 2.6), S(-5.05, 0.13, 0.53, 0.36, 2.7)], yel));
    [-1, 1].forEach(sd => { const py = plate([[0, 0], [0.32, 0], [0.22, 0.24], [0.06, 0.24]], 0.025, navy); py.position.set(-5.2, 0.16, sd * 0.07); g.add(py); });
    [-1, 1].forEach(sd => { const n = decal('33', 0.66, 0.33, '#ffffff', 'bold 210px Arial'); n.position.set(-4.0, 0.62, sd * 0.3); n.rotation.y = sd > 0 ? 0 : Math.PI; n.rotation.z = -0.07 * sd; g.add(n); });
  }, [-8, 0.5, 0]);

  cpart('fwing', 'FRONT WING', g => {
    const els = [[0.62, 0.05, 0.13, -0.02, 0.05, navy], [0.36, 0.035, 0.2, 0.42, 0.2, redL], [0.3, 0.03, 0.29, 0.64, 0.38, navy], [0.24, 0.025, 0.37, 0.8, 0.55, navy], [0.2, 0.022, 0.44, 0.93, 0.72, redL]];
    [-1, 1].forEach(sd => els.forEach(([ch, th, y, x, ang, mat], i) => { const span = 0.86 - i * 0.04; const f = foil(ch, th, span, mat, 0.05); f.position.set(-5.7 + x, y + 0.02, sd * (0.15 + span / 2 + i * 0.02)); f.rotation.z = -ang; g.add(f); }));
    const centre = foil(0.6, 0.05, 0.32, navy, 0.02); centre.position.set(-5.72, 0.16, 0); g.add(centre);
    [-1, 1].forEach(sd => { const ep = plate([[-5.78, 0.09], [-4.6, 0.09], [-4.55, 0.38], [-4.85, 0.58], [-5.35, 0.52], [-5.78, 0.3]], 0.025, navy); ep.position.z = sd * 1.07; g.add(ep); const ft = plate([[-5.78, 0.09], [-4.8, 0.09], [-4.85, 0.13], [-5.78, 0.13]], 0.03, redL); ft.position.z = sd * 1.075; g.add(ft); });
  }, [-9, 1.5, 0]);

  cpart('barge', 'BARGEBOARDS', g => {
    [-1, 1].forEach(sd => { for (let i = 0; i < 4; i++) { const bb = plate([[0, 0], [0.55 - i * 0.07, 0], [0.5 - i * 0.07, 0.36 - i * 0.04], [0.05, 0.3 - i * 0.03]], 0.012, carbonC); bb.position.set(-2.15 + i * 0.16, 0.15, sd * (0.62 + i * 0.07)); bb.rotation.y = sd * 0.18; g.add(bb); } });
  }, [0, 0, 5]);

  [-1, 1].forEach(sd => cpart('pod' + sd, sd < 0 ? 'SIDEPODS' : null, g => {
    g.add(loft([S(-0.95, 0.24, 0.72, 0.36, 3.4, sd * 0.68), S(-0.4, 0.28, 0.74, 0.3, 3.6, sd * 0.7), S(0.8, 0.25, 0.68, 0.26, 3.4, sd * 0.64), S(2.0, 0.16, 0.55, 0.24, 3, sd * 0.52), S(2.9, 0.08, 0.44, 0.24, 2.6, sd * 0.4)], navy));
    const inlet = loft([S(-0.97, 0.2, 0.68, 0.42, 3.6, sd * 0.68), S(-0.93, 0.2, 0.68, 0.42, 3.6, sd * 0.68)], M.dark, 24); g.add(inlet);
    const band = loft([S(-0.6, 0.285, 0.5, 0.42, 3.4, sd * 0.69), S(1.4, 0.23, 0.46, 0.38, 3.2, sd * 0.62), S(2.4, 0.13, 0.4, 0.33, 3, sd * 0.47)], redL); g.add(band);
  }, [0, 0, sd * 6]));

  cpart('cover', 'ENGINE COVER AND AIRBOX', g => {
    g.add(loft([S(0.25, 0.46, 1.02, 0.28, 3.6), S(1.0, 0.4, 0.98, 0.28, 3.4), S(2.0, 0.3, 0.86, 0.3, 3.2), S(3.0, 0.2, 0.72, 0.32, 3), S(3.9, 0.13, 0.6, 0.36, 2.8), S(4.45, 0.08, 0.54, 0.4, 2.6)], navy));
    g.add(loft([S(-0.25, 0.15, 1.38, 1.02, 3), S(0.1, 0.17, 1.42, 1.0, 3.2), S(0.6, 0.14, 1.34, 1.0, 3), S(1.2, 0.08, 1.12, 0.98, 2.6)], navy));
    const mouth = loft([S(-0.27, 0.11, 1.34, 1.1, 2.4), S(-0.22, 0.11, 1.34, 1.1, 2.4)], M.dark, 24); g.add(mouth);
    g.add(plate([[0.5, 1.15], [3.3, 0.72], [3.6, 0.72], [3.3, 1.0], [1.2, 1.32], [0.5, 1.32]], 0.02, navy));
    const fy = plate([[0.6, 1.17], [2.4, 0.9], [2.4, 0.96], [0.6, 1.25]], 0.025, redL); g.add(fy);
    [-1, 1].forEach(sd => { const s2 = loft([S(0.6, 0.02, 0.96, 0.62, 2, sd * 0.43), S(2.2, 0.02, 0.8, 0.5, 2, sd * 0.29)], redL, 12); g.add(s2); });
  }, [0, 7, 0]);

  cpart('halo', 'HALO', g => {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.05, 1.03, -0.4), new THREE.Vector3(-0.35, 1.27, -0.33), new THREE.Vector3(-0.9, 1.33, 0), new THREE.Vector3(-0.35, 1.27, 0.33), new THREE.Vector3(-0.05, 1.03, 0.4)]);
    const h = mesh(new THREE.TubeGeometry(curve, 60, 0.042, 14), navy); h.castShadow = true; g.add(h);
    g.add(rod(new THREE.Vector3(-1.2, 0.98, 0), new THREE.Vector3(-0.9, 1.33, 0), 0.04, navy));
  }, [0, 5, 0]);

  cpart('rwing', 'REAR WING AND DRS', g => {
    const mp = foil(0.48, 0.06, 1.72, navy, 0.06); mp.position.set(4.25, 1.38, 0); mp.rotation.z = -0.2; g.add(mp);
    drsFlap = new THREE.Group(); drsFlap.position.set(4.68, 1.5, 0); const fl = foil(0.34, 0.05, 1.7, redL, 0.05); drsFlap.add(fl); drsFlap.rotation.z = -0.55; g.add(drsFlap);
    [-1, 1].forEach(sd => { const ep = plate([[4.05, 0.62], [4.95, 0.62], [5.05, 1.72], [4.2, 1.72], [4.05, 1.35]], 0.025, navy); ep.position.z = sd * 0.88; g.add(ep); for (let i = 0; i < 4; i++) { const sl = mesh(new THREE.BoxGeometry(0.16, 0.012, 0.03), M.dark); sl.position.set(4.82, 1.2 + i * 0.07, sd * 0.89); g.add(sl); } const tip = plate([[4.2, 1.66], [5.05, 1.66], [5.05, 1.72], [4.2, 1.72]], 0.03, redL); tip.position.z = sd * 0.89; g.add(tip); });
    const beam = foil(0.34, 0.05, 1.0, navy, 0.05); beam.position.set(4.15, 0.62, 0); beam.rotation.z = -0.25; g.add(beam);
    g.add(rod(new THREE.Vector3(4.2, 0.6, 0), new THREE.Vector3(4.45, 1.42, 0), 0.03, carbonC));
    const rl = mesh(new THREE.BoxGeometry(0.04, 0.09, 0.14), lightM); rl.position.set(4.47, 0.5, 0); g.add(rl);
  }, [4, 7, 0]);

  // Suspension: pushrod at the front, pullrod at the rear (as raced in 2021)
  [['suspF', 'FRONT SUSPENSION (PUSHROD)', -3.0, true], ['suspR', 'REAR SUSPENSION (PULLROD)', 3.4, false]].forEach(([nm, lab, x, push]) => cpart(nm, lab, g => {
    [-1, 1].forEach(sd => {
      const up = new THREE.Vector3(x, 0.66, sd * 1.32), lo = new THREE.Vector3(x, 0.4, sd * 1.32);
      const inx = push ? -0.35 : 0.35;
      [[0.78, up], [0.36, lo]].forEach(([y, p]) => { g.add(rod(new THREE.Vector3(x + inx, y, sd * 0.3), p, 0.022, carbonC)); g.add(rod(new THREE.Vector3(x - inx, y, sd * 0.3), p, 0.022, carbonC)); });
      g.add(rod(push ? lo : up, new THREE.Vector3(x + inx * 0.6, push ? 0.95 : 0.3, sd * 0.28), 0.02, carbonC));
      const upr = mesh(new THREE.BoxGeometry(0.12, 0.42, 0.08), M.alu); upr.position.set(x, 0.54, sd * 1.3); g.add(upr);
      const duct = loft([S(x - 0.22, 0.09, 0.78, 0.48, 3, sd * 1.22), S(x + 0.12, 0.11, 0.8, 0.44, 3, sd * 1.24)], carbonC, 20); g.add(duct);
    });
  }, [0, -5, 0]));

  // Wheels: 13 inch rims, tall sidewalls, coloured compound band
  function makeWheel(r, w) {
    const spin = new THREE.Group();
    const prof = []; const rr = 0.52 * r; const shoulder = r * 0.08;
    prof.push(new THREE.Vector2(rr, -w / 2));
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; prof.push(new THREE.Vector2(r - shoulder + Math.sin(a) * shoulder, -w / 2 + shoulder - Math.cos(a) * shoulder)); }
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; prof.push(new THREE.Vector2(r - shoulder + Math.cos(a) * shoulder, w / 2 - shoulder + Math.sin(a) * shoulder)); }
    prof.push(new THREE.Vector2(rr, w / 2));
    const tyre = mesh(new THREE.LatheGeometry(prof, 64), rubber); tyre.rotation.x = Math.PI / 2; tyre.castShadow = true; spin.add(tyre);
    [-1, 1].forEach(sd => {
      const band = mesh(new THREE.RingGeometry(r * 0.72, r * 0.78, 64), compoundM); band.position.z = sd * (w / 2 + 0.004); band.rotation.y = sd > 0 ? 0 : Math.PI; spin.add(band);
      const rim = mesh(new THREE.CylinderGeometry(rr, rr, 0.02, 40), rimM); rim.rotation.x = Math.PI / 2; rim.position.z = sd * (w / 2 - 0.02); spin.add(rim);
      const cover = mesh(new THREE.CylinderGeometry(rr * 0.92, rr * 0.92, 0.012, 40), new THREE.MeshPhysicalMaterial({ color: 0x15171b, metalness: 0.6, roughness: 0.3, clearcoat: 0.6 })); cover.rotation.x = Math.PI / 2; cover.position.z = sd * (w / 2 - 0.005); spin.add(cover);
      for (let k = 0; k < 6; k++) { const sp = mesh(new THREE.BoxGeometry(rr * 0.8, 0.018, 0.006), M.steel); const a = k / 6 * Math.PI * 2; sp.position.set(Math.cos(a) * rr * 0.45, Math.sin(a) * rr * 0.45, sd * (w / 2 + 0.002)); sp.rotation.z = a; spin.add(sp); }
      const nut = mesh(new THREE.CylinderGeometry(rr * 0.16, rr * 0.16, 0.04, 6), redL); nut.rotation.x = Math.PI / 2; nut.position.z = sd * (w / 2 + 0.006); spin.add(nut);
    });
    return spin;
  }
  [['wFL', 'FRONT LEFT', -3.0, -1.34, 0.59, 0.52], ['wFR', 'FRONT RIGHT', -3.0, 1.34, 0.59, 0.52], ['wRL', 'REAR LEFT', 3.4, -1.26, 0.6, 0.7], ['wRR', 'REAR RIGHT', 3.4, 1.26, 0.6, 0.7]].forEach(([nm, lab, x, z, r, w]) => cpart(nm, 'WHEEL | ' + lab, g => { const sp = makeWheel(r, w); g.add(sp); wheels.push(sp); g.position.set(x, r, z); }, [x * 0.3, 0, z * 5]));

  const gtex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, '#888'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
  const ground = mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshPhysicalMaterial({ color: 0x0b0e13, metalness: 0.7, roughness: 0.3, transparent: true, opacity: 0, alphaMap: gtex })); ground.rotation.x = -Math.PI / 2; ground.position.y = 0.001; ground.receiveShadow = true; car.add(ground);
  const shadowPlane = mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.55 })); shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.position.y = 0.003; shadowPlane.receiveShadow = true; car.add(shadowPlane);
  function setCompound(hex) { compoundM.color.set(hex); compoundM.emissive.set(hex).multiplyScalar(0.18); }

  // Store home transforms after build
  parts.forEach(p => { p.home = p.g.position.clone(); p.homeR = p.g.rotation.clone(); p.exPos = p.home.clone().add(p.ex.clone().multiply(new THREE.Vector3(0.75, 0.52, 0.75))); p.far = p.exPos.clone().multiplyScalar(3.2).add(new THREE.Vector3(0, 2, -6)); });

  // Connections that make it one power unit: exhaust into the turbo, turbo air into the plenum, high-voltage cables between the MGUs, the energy store and the electronics.
  const P = n => parts.find(p => p.name === n), conns = [];
  const cableM = new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: 0xff5a00, emissiveIntensity: 0.25, roughness: 0.45, metalness: 0.1 });
  const ductM = (M.alu || M.steel).clone ? (M.alu || M.steel).clone() : M.steel;
  function link(a, b, r, mat, lift = 0.8, oa = [0, 0, 0], ob = [0, 0, 0]) { const A = P(a), B = P(b); if (!A || !B) return;
    const pa = A.home.clone().add(new THREE.Vector3(...oa)), pb = B.home.clone().add(new THREE.Vector3(...ob)), mid = pa.clone().lerp(pb, 0.5); mid.y += lift;
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pa, mid, pb]), 40, r, 12, false), mat); m.castShadow = true; m.visible = false; engine.add(m); conns.push(m); }
  link('exhaust-1', 'turbo', 0.16, M.steel, 0.4); link('exhaust1', 'turbo', 0.16, M.steel, 0.4);
  link('turbo', 'plenum', 0.22, ductM, 1.2);
  link('mguh', 'battery', 0.07, cableM, -0.6); link('mguk', 'battery', 0.07, cableM, -0.4); link('battery', 'ecu', 0.07, cableM, 0.3);
  // State driven by the timeline: each part has t: 0 = far/hidden, 1 = exploded, 2 = assembled
  const state = { orbit: 0, dist: 1, shake: 0, glow: 0, rpm: 0, scale: 1, offX: 0, offY: 0, opacity: 1, run: false, wheel: 0, ground: 0, carX: 0, carRot: 0, lookY: 0.9, camY: 8, drs: 0 };
  const tmp = new THREE.Vector3();
  function applyParts() {
    const done = parts.every(p => p.s.t >= 1.97); conns.forEach(c => { c.visible = done; }); if (done) cableM.emissiveIntensity = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(clock * 6));
    parts.forEach(p => {
      const t = p.s.t;
      if (t <= 1) { const k = easeOut(Math.max(0, t)); p.g.position.lerpVectors(p.far, p.exPos, k); p.g.visible = t > 0.001; p.g.rotation.set(p.homeR.x + (1 - k) * 2.2, p.homeR.y + (1 - k) * 1.4, p.homeR.z); }
      else { const k = easeInOut(Math.min(1, t - 1)); p.g.position.lerpVectors(p.exPos, p.home, k); p.g.rotation.copy(p.homeR); p.g.visible = true; }
    });
  }
  function applyCar() {
    carParts.forEach(p => { const t = p.s.t; p.g.visible = t > 0.001; const k = t >= 1 ? 1 : easeInOut(Math.max(0, t)); p.g.position.lerpVectors(p.far, p.home, k); p.g.rotation.set(p.homeR.x + (1 - k) * 1.2, p.homeR.y + (1 - k) * 0.8, p.homeR.z); });
  }
  const easeOut = x => 1 - Math.pow(1 - x, 3); const easeInOut = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  let w = 1, h = 1, clock = 0, crankA = 0, wheelA = 0;
  function resize() { w = canvas.clientWidth || innerWidth; h = canvas.clientHeight || innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 1 ? 52 : 32; camera.updateProjectionMatrix(); }
  resize(); addEventListener('resize', resize);
  function render(dt = 0.016) {
    clock += dt; applyParts(); applyCar(); wheelA += dt * state.wheel; wheels.forEach(w => { w.rotation.z = -wheelA; }); ground.material.opacity = state.ground;
    car.position.set(state.carX, state.liftY || 0, 0); car.rotation.y = state.carRot; if (drsFlap) drsFlap.rotation.z = -0.55 + state.drs * 0.42; shadowPlane.material.opacity = 0.55 * Math.min(1, state.ground * 1.2);
    const a = -0.72 + state.orbit; const R = 25 * state.dist;
    camera.position.set(Math.sin(a) * R, state.camY + (state.camY > 6 ? state.orbit * 2 : 0), Math.cos(a) * R);
    if (state.camPos) camera.position.set(state.camPos[0], state.camPos[1], state.camPos[2]);
    look.y = state.lookY; camera.lookAt(look);
    if (state.shake > 0) { camera.position.x += (Math.random() - 0.5) * state.shake; camera.position.y += (Math.random() - 0.5) * state.shake; }
    engine.scale.setScalar(state.scale); engine.position.set(state.offX + state.carX, state.offY, 0);
    warm.intensity = state.glow * 60;
    if (comp) comp.rotation.z += dt * (2 + state.rpm / 400);
    crankA += dt * (state.rpm / 60) * Math.PI * 2 * 0.045; parts[0].g.rotation.x = parts[0].homeR.x + crankA;
    if (state.run) { pistons.forEach(p => { p.obj.position.copy(p.base).addScaledVector(p.dir, 0.34 * Math.cos(crankA + p.ph)); }); cams.forEach(c => { c.rotation.x = crankA / 2; }); }
    renderer.render(scene, camera);
  }
  function screenPos(p) {
    tmp.copy(p.g.position).multiplyScalar(state.scale).add(new THREE.Vector3(state.offX, state.offY, 0)).project(camera);
    return { x: (tmp.x * 0.5 + 0.5) * w, y: (-tmp.y * 0.5 + 0.5) * h, z: tmp.z };
  }
  function carPos(p) { tmp.copy(p.g.position).add(new THREE.Vector3(state.carX, 0, 0)).project(camera); return { x: (tmp.x * 0.5 + 0.5) * w, y: (-tmp.y * 0.5 + 0.5) * h }; }
  return { parts, carParts, state, render, screenPos, carPos, setCompound, resize, renderer, scene, camera, car, engine, key, setNumber, mats: { navy, redL, yel, carbon: carbonC, dark: M.dark, steel: M.steel, alu: M.alu, polished: M.polished } };
}
