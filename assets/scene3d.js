/*
 * WebGL scene for the AI-native DevSecOps tower (Three.js r170, vendored). Light theme.
 * In "story" mode every frame is a pure function of time t, so the video can be rendered
 * frame by frame. "live" mode adds interaction: fold a layer open, show its flows and attacks.
 *
 * Story (seconds):
 *   0.0 - 3.0    layers drop in, bottom to top
 *   3.0 - 4.6    the AI core lights up; a guardrail closes around every layer
 *   4.6 - 21.4   guardrail tour: each layer opens, its components show, one attack is blocked
 *   21.4 - 25.4  threat map: attacks arc in from outside and stop at the right layer
 *   25.4 - 27    hold on the finished stack
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "./vendor/three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "./vendor/three/addons/environments/RoomEnvironment.js";

export const TL = { fade: [0, 0.6], drop0: 0.3, dropStep: 0.38, dropDur: 0.7, ignite: [3.0, 3.9], guard: [3.2, 4.6], tour0: 4.6, tourStep: 2.4, map: [21.4, 25.4], end: 27 };

const clamp01 = x => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const outBack = x => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const outCubic = x => 1 - (1 - x) ** 3;
const inOut = x => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const smooth = x => x * x * (3 - 2 * x);
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function dotTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.55, "rgba(255,255,255,1)"); r.addColorStop(0.75, "rgba(255,255,255,0.35)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function topTexture(hex) {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = hex; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(255,255,255,0.30)"; g.lineWidth = 2;
  for (let i = 32; i < 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 5; g.strokeRect(14, 14, 484, 484);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function fadeTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, "#fff"); r.addColorStop(0.55, "#999"); r.addColorStop(1, "#000");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}

export function createScene(canvas, o) {
  const opt = Object.assign({ width: 1080, height: 1350, dpr: 1, offsetX: 0, offsetY: 0, radius: 30, camY: 18, targetY: 3, fov: 24, attackRadius: 9 }, o);
  const layers = opt.layers, N = layers.length;
  const attacks = opt.attacks || [];

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(opt.dpr);
  renderer.setSize(opt.width, opt.height, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(opt.fov, opt.width / opt.height, 0.1, 300);
  if (opt.offsetX || opt.offsetY) camera.setViewOffset(opt.width, opt.height, opt.offsetX, opt.offsetY, opt.width, opt.height);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9d6e6, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(-7, 16, 9); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 12, bottom: -6, near: 1, far: 50 });
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdbe9ff, 0.7); fill.position.set(9, 6, -4); scene.add(fill);

  const DOT = dotTexture();
  const RED = new THREE.Color(0xe2384a);
  const ORANGE = new THREE.Color(0xff6a13);
  const NAVY = new THREE.Color(0x1b3350);

  // ---------- floor ----------
  const floor = new THREE.Mesh(new THREE.CircleGeometry(10, 96), new THREE.MeshStandardMaterial({ color: 0xdfe8f2, roughness: 0.9, transparent: true, alphaMap: fadeTexture(), depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.36; scene.add(floor);
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.ShadowMaterial({ opacity: 0.16 }));
  shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.position.y = -0.35; shadowFloor.receiveShadow = true; scene.add(shadowFloor);
  const polar = new THREE.PolarGridHelper(8.5, 24, 6, 96, 0xb9c9db, 0xd3dee9);
  polar.position.y = -0.34; polar.material.transparent = true; polar.material.opacity = 0.7; scene.add(polar);

  // ---------- DevOps loop ring ----------
  const R = 3.4;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.03, 8, 200), new THREE.MeshBasicMaterial({ color: 0x2a8bd0, transparent: true }));
  ring.rotation.x = Math.PI / 2; ring.position.y = -0.22; scene.add(ring);
  const stageDots = Array.from({ length: 8 }, () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshStandardMaterial({ color: NAVY, roughness: 0.4 }));
    scene.add(m); return m;
  });
  const runner = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: 0x2a8bd0 }));
  scene.add(runner);

  // ---------- layers ----------
  const SLAB = 4.3, TH = 0.32, GAP = 0.86, GH = SLAB / 2 * 1.16;
  const slabGeo = new RoundedBoxGeometry(SLAB, TH, SLAB, 4, 0.1);
  const topGeo = new THREE.PlaneGeometry(SLAB - 0.22, SLAB - 0.22);
  const tileGeo = new RoundedBoxGeometry(0.5, 1, 0.5, 3, 0.08);
  const wallGeo = new THREE.CylinderGeometry(GH * Math.SQRT2, GH * Math.SQRT2, 1, 4, 1, true); wallGeo.rotateY(Math.PI / 4);
  const wallEdge = new THREE.EdgesGeometry(wallGeo);
  const WHITE = new THREE.Color(0xffffff);
  const L = layers.map((l, i) => {
    const col = new THREE.Color(l.color);
    const g = new THREE.Group(); scene.add(g);
    const mat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.32, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.25, transparent: true, opacity: 1 });
    const slab = new THREE.Mesh(slabGeo, mat); slab.castShadow = true; slab.receiveShadow = true; g.add(slab);
    const top = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ map: topTexture(l.color), roughness: 0.4, transparent: true }));
    top.rotation.x = -Math.PI / 2; top.position.y = TH / 2 + 0.003; top.receiveShadow = true; g.add(top);
    const items = l.comps || l.tools;
    const tiles = items.map((_, k) => {
      const n = items.length, a = (k / n) * Math.PI * 2 + i * 0.65 + 0.4, r = 1.38;
      const m = new THREE.Mesh(tileGeo, new THREE.MeshPhysicalMaterial({ color: WHITE.clone().lerp(col, 0.18), roughness: 0.3, clearcoat: 0.5, transparent: true }));
      m.castShadow = true; m.receiveShadow = true;
      m.userData = { a, r, h: 0.28 + hash(i * 11 + k) * 0.3 };
      const cap = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), new THREE.MeshBasicMaterial({ color: col }));
      cap.rotation.x = -Math.PI / 2; cap.position.y = 0.501; m.add(cap);
      g.add(m); return m;
    });
    // guardrail: a clean square barrier around the layer
    const wall = new THREE.Mesh(wallGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    wall.position.y = 0.13; wall.renderOrder = 5; g.add(wall);
    const frame = new THREE.LineSegments(wallEdge, new THREE.LineBasicMaterial({ color: col.clone().multiplyScalar(0.8), transparent: true, opacity: 0 }));
    frame.position.copy(wall.position); g.add(frame);
    return { id: l.id, col, g, mat, top, tiles, wall, frame, baseY: i * GAP, lift: 0, dim: 1, open: 0, flash: 0 };
  });
  const topY = (N - 1) * GAP + TH / 2;

  // ---------- AI core: a thin, calm line with a small node on top ----------
  const coreGeo = new THREE.CylinderGeometry(0.045, 0.045, 1, 16, 1, true); coreGeo.translate(0, 0.5, 0);
  const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color: ORANGE }));
  core.position.y = -0.36; scene.add(core);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), new THREE.MeshStandardMaterial({ color: ORANGE, emissive: ORANGE, emissiveIntensity: 0.5, roughness: 0.3 }));
  orb.castShadow = true; scene.add(orb);
  const orbRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.015, 8, 64), new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true }));
  orbRing.rotation.x = Math.PI / 2; scene.add(orbRing);
  const pulses = Array.from({ length: 4 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT, color: ORANGE, transparent: true, depthWrite: false }));
    s.scale.setScalar(0.16); scene.add(s); return s;
  });

  // ---------- attacks (threat-map arcs) ----------
  const POOL = 18, PTS = 28;
  const av = Array.from({ length: POOL }, () => {
    const lg = new THREE.BufferGeometry().setFromPoints(Array.from({ length: PTS }, () => new THREE.Vector3()));
    const line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: RED, transparent: true, depthWrite: false })); line.renderOrder = 20; line.frustumCulled = false; scene.add(line);
    const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT, color: RED, transparent: true, depthWrite: false })); head.renderOrder = 21; scene.add(head);
    const origin = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.2, 32), new THREE.MeshBasicMaterial({ color: RED, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    origin.rotation.x = -Math.PI / 2; scene.add(origin);
    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.4, 48), new THREE.MeshBasicMaterial({ color: RED.clone(), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    ripple.renderOrder = 22; scene.add(ripple);
    return { line, head, origin, ripple };
  });
  const FLIGHT = 1.05, LIFE = 2.6;

  // ---------- flows between layers (dotted arcs, live mode) ----------
  const idx = Object.fromEntries(layers.map((l, i) => [l.id, i]));
  const flowObjs = (opt.flows || []).map((f, k) => {
    const down = idx[f.to] < idx[f.from];
    const col = down ? ORANGE.clone() : new THREE.Color(layers[idx[f.from]].color).multiplyScalar(0.85);
    const dots = Array.from({ length: 30 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT, color: col, transparent: true, depthWrite: false })); s.renderOrder = 15; s.visible = false; scene.add(s); return s; });
    const packet = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT, color: col, transparent: true, depthWrite: false })); packet.renderOrder = 16; packet.visible = false; scene.add(packet);
    const angle = (down ? Math.PI : 0) + (k - (opt.flows.length - 1) / 2) * 0.42 + 0.9;
    return { f, dots, packet, angle, down, a: idx[f.from], b: idx[f.to], vis: 0 };
  });

  // ---------- state ----------
  const st = { yaw: 0, fold: null, flows: "none", attackLayer: null, mode: opt.mode || "story", t0Live: 0 };
  let lastT = null;
  const ray = new THREE.Raycaster(), v = new THREE.Vector3(), tmp = new THREE.Vector3();
  const proj = p => { v.copy(p).project(camera); return { x: (v.x + 1) / 2 * opt.width, y: (1 - v.y) / 2 * opt.height }; };

  // story: how much layer j is "open" at time t
  const tourW = (j, t) => {
    const a = TL.tour0 + j * TL.tourStep;
    return smooth(seg(t, a - 0.45, a + 0.1)) * (1 - smooth(seg(t, a + TL.tourStep - 0.45, a + TL.tourStep + 0.1)));
  };

  function placeCamera(t, foldLift, focusY) {
    let yaw, rad = opt.radius, cy = opt.camY, ty = opt.targetY;
    if (st.mode === "story") {
      const intro = inOut(seg(t, 0, 4));
      const tour = inOut(seg(t, TL.tour0, TL.map[0]));
      yaw = 1.3 - 0.45 * intro - 0.4 * tour + 0.22 * inOut(seg(t, TL.map[0], TL.end));
      rad = opt.radius * (1 + 0.18 * (1 - intro)) * (1 - 0.08 * tour + 0.08 * seg(t, TL.map[0], TL.map[0] + 1.5));
      cy = opt.camY * (1 + 0.2 * (1 - intro));
    } else yaw = 0.62 + (t - st.t0Live) * 0.05;
    ty += focusY + foldLift * 0.45;
    yaw += st.yaw;
    camera.position.set(Math.sin(yaw) * rad, cy, Math.cos(yaw) * rad);
    camera.lookAt(0, ty, 0);
    camera.updateMatrixWorld();
  }

  // attack instances alive at time t: {id, atk, t0, life}
  function activeAttacks(t) {
    const list = [];
    if (!attacks.length) return list;
    if (st.mode === "story") {
      for (let j = 0; j < N; j++) {
        const pool = attacks.filter(a => a.layer === layers[j].id);
        if (!pool.length) continue;
        const a0 = TL.tour0 + j * TL.tourStep + 0.3;
        if (t >= a0 && t < a0 + TL.tourStep - 0.5) list.push({ id: j, atk: pool[j % pool.length], t0: a0, life: TL.tourStep - 0.5 });
      }
      attacks.forEach((atk, k) => {
        const a0 = TL.map[0] + 0.2 + k * 0.24;
        if (t >= a0 && t < a0 + 2.2) list.push({ id: 100 + k, atk, t0: a0, life: 2.2 });
      });
    } else {
      const pool = st.attackLayer ? attacks.filter(a => a.layer === st.attackLayer) : attacks;
      if (!pool.length) return list;
      const every = st.attackLayer ? 1.6 : 1.1, n = Math.floor(t / every);
      for (let m = n; m > n - 3 && m >= 0; m--) {
        const t0 = m * every;
        if (t - t0 < LIFE) list.push({ id: m, atk: pool[m % pool.length], t0, life: LIFE });
      }
    }
    return list;
  }

  const out = { anchors: [], comps: [], flows: [], attacks: [], stages: [], crown: null, focus: -1, focusW: 0, phase: "" };

  function render(t) {
    const dt = lastT === null ? 1 / 30 : Math.max(0, Math.min(0.1, t - lastT)); lastT = t;
    const live = st.mode === "live";
    const act = activeAttacks(t);

    // fold, dim and flash per layer
    const fi = live && st.fold ? idx[st.fold] : -1;
    let focus = -1, focusW = 0;
    L.forEach((l, i) => {
      if (live) {
        const k = Math.min(1, dt * 5);
        l.lift += ((fi >= 0 ? (i > fi ? 1.6 : i === fi ? 0.4 : 0) : 0) - l.lift) * k;
        l.dim += ((fi >= 0 && i !== fi ? 0.4 : 1) - l.dim) * k;
        l.open += ((i === fi ? 1 : 0) - l.open) * k;
      } else {
        let lift = 0, dimv = 0;
        for (let j = 0; j < N; j++) { const w = tourW(j, t); lift += w * (i > j ? 1.5 : i === j ? 0.38 : 0); dimv += w * (i !== j ? 0.55 : 0); }
        l.lift = lift; l.dim = 1 - dimv; l.open = tourW(i, t);
      }
      l.flash = 0;
      if (l.open > focusW) { focusW = l.open; focus = i; }
    });
    act.forEach(a => { const h = t - a.t0 - FLIGHT, l = L[idx[a.atk.layer]]; if (l && h >= 0 && h < 0.9) l.flash = Math.max(l.flash, 1 - h / 0.9); });

    const foldLift = L.reduce((m, l) => Math.max(m, l.lift), 0);
    const focusY = focus >= 0 ? (L[focus].baseY - 2.6) * 0.5 * focusW : 0;
    placeCamera(t, foldLift, focusY);

    const fade = outCubic(seg(t, TL.fade[0], TL.fade[1]));
    floor.material.opacity = fade; polar.material.opacity = 0.7 * fade; shadowFloor.material.opacity = 0.16 * fade;
    ring.material.opacity = fade;
    const cenD = camera.position.distanceTo(tmp.set(0, -0.22, 0));
    out.stages = stageDots.map((m, i) => {
      const a = (i / 8) * Math.PI * 2 + t * 0.15;
      m.position.set(Math.cos(a) * R, -0.22, Math.sin(a) * R);
      const camD = camera.position.distanceTo(m.position);
      return { ...proj(m.position), alpha: fade * clamp01((cenD - camD) / 1.6 + 0.35) };
    });
    runner.position.set(Math.cos(t * 1.2) * R, -0.22, Math.sin(t * 1.2) * R);

    out.anchors = [];
    L.forEach((l, i) => {
      const d0 = TL.drop0 + i * TL.dropStep, p = seg(t, d0, d0 + TL.dropDur);
      l.g.visible = p > 0;
      l.g.position.y = l.baseY + 6.5 * (1 - outBack(p)) + l.lift;
      l.g.rotation.y = 0.5 * (1 - outCubic(p));
      const vis = outCubic(p) * (0.28 + 0.72 * l.dim);
      l.mat.opacity = vis; l.top.material.opacity = vis;
      const guard = live ? 1 : outCubic(seg(t, TL.guard[0] + i * 0.12, TL.guard[0] + i * 0.12 + 0.6));
      const gOn = guard * (0.35 + 0.65 * Math.max(l.dim, l.open));
      l.wall.material.opacity = (0.07 + 0.12 * l.open + 0.35 * l.flash) * gOn;
      l.frame.material.opacity = (0.35 + 0.45 * l.open + 0.5 * l.flash) * gOn;
      const gs = (0.9 + 0.1 * guard) * (1 + 0.04 * l.flash);
      l.wall.scale.set(gs, TH + 0.3, gs); l.frame.scale.copy(l.wall.scale);
      l.tiles.forEach((m, k) => {
        const tp = seg(t, d0 + TL.dropDur * 0.6 + k * 0.05, d0 + TL.dropDur * 0.6 + k * 0.05 + 0.4);
        const s = Math.max(0.001, outBack(tp)) * (1 + 0.35 * l.open);
        const h = m.userData.h * (1 + 0.9 * l.open) * Math.max(0.001, outBack(tp));
        const rr = m.userData.r * (1 + 0.12 * l.open);
        m.scale.set(s, h, s);
        m.position.set(Math.cos(m.userData.a) * rr, TH / 2 + h / 2, Math.sin(m.userData.a) * rr);
        m.material.opacity = vis;
      });
      // label anchor: right-most projected top corner, at mid height between it and the centre
      let best = null;
      for (const [cx, cz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        tmp.set(cx * SLAB / 2, TH / 2, cz * SLAB / 2); l.g.localToWorld(tmp);
        const q = proj(tmp); if (!best || q.x > best.x) best = q;
      }
      tmp.set(0, TH / 2, 0); l.g.localToWorld(tmp); const c = proj(tmp);
      out.anchors.push({ id: l.id, x: best.x, y: (best.y + c.y) / 2, cx: c.x, cy: c.y, shown: outCubic(p), dim: l.dim, open: l.open, flash: l.flash });
    });

    // component anchors of the open layer
    out.comps = [];
    if (focus >= 0 && focusW > 0.05) L[focus].tiles.forEach(m => {
      tmp.set(0, 0.5, 0); m.localToWorld(tmp);
      out.comps.push({ ...proj(tmp), depth: camera.position.distanceTo(tmp), alpha: focusW });
    });
    out.focus = focus; out.focusW = focusW;

    // core
    const ig = seg(t, TL.ignite[0], TL.ignite[1]), grow = outCubic(ig);
    const orbY = L[N - 1].g.position.y + TH / 2 + 1.15;
    core.visible = ig > 0; core.scale.y = Math.max(0.001, (orbY + 0.36) * grow);
    const orbOn = outBack(seg(t, TL.ignite[0] + 0.6, TL.ignite[1] + 0.2));
    orb.visible = orbRing.visible = orbOn > 0.001;
    orb.position.y = orbRing.position.y = orbY; orb.scale.setScalar(Math.max(0.001, orbOn));
    const rp = (t * 0.6) % 1;
    orbRing.scale.setScalar(Math.max(0.001, orbOn * (1 + 0.6 * rp))); orbRing.material.opacity = 0.7 * (1 - rp);
    pulses.forEach((s, k) => {
      const f = (t * 0.25 + k / 4) % 1; s.visible = ig > 0;
      s.position.set(0, -0.36 + f * (orbY + 0.36) * grow, 0); s.material.opacity = Math.sin(Math.PI * f) * grow;
    });
    out.crown = { ...proj(orb.position), on: orbOn };

    // attacks
    out.attacks = [];
    const camPhi = Math.atan2(camera.position.z, camera.position.x);
    const used = new Set();
    act.forEach(inst => {
      const slot = inst.id % POOL; if (used.has(slot)) return;
      const li = idx[inst.atk.layer]; if (li === undefined) return;
      used.add(slot);
      const A = av[slot], lay = L[li];
      const u = t - inst.t0, fly = seg(u, 0, FLIGHT), e = inOut(fly);
      // origin: behind the tower, to one side; target: the guard wall facing the camera on that side
      const sgn = hash(inst.id * 3.1 + 2) < 0.5 ? -1 : 1;
      const po = camPhi + Math.PI + sgn * (0.35 + 0.75 * hash(inst.id * 7.3 + 1));
      const o3 = new THREE.Vector3(Math.cos(po) * opt.attackRadius, -0.3, Math.sin(po) * opt.attackRadius);
      const phi = camPhi + sgn * (0.45 + 0.5 * hash(inst.id * 5.7 + 4));
      const dx = Math.cos(phi), dz = Math.sin(phi);
      const k = GH / Math.max(Math.abs(dx), Math.abs(dz));
      const tg = new THREE.Vector3(dx * k, lay.g.position.y + TH / 2, dz * k);
      const ctrl = o3.clone().lerp(tg, 0.5); ctrl.y = Math.max(o3.y, tg.y) + 2.2 + o3.distanceTo(tg) * 0.2;
      const curve = new THREE.QuadraticBezierCurve3(o3, ctrl, tg);
      const endFade = 1 - seg(u, inst.life - 0.35, inst.life);
      A.line.visible = A.head.visible = fly < 1;
      A.origin.visible = true; A.origin.position.set(o3.x, -0.33, o3.z);
      A.origin.scale.setScalar(1 + 0.5 * ((t * 2 + inst.id * 0.37) % 1)); A.origin.material.opacity = 0.8 * endFade;
      if (fly < 1) {
        const arr = A.line.geometry.attributes.position.array, u0 = Math.max(0, e - 0.45);
        for (let j = 0; j < PTS; j++) { const q = curve.getPoint(u0 + (e - u0) * (j / (PTS - 1))); arr[j * 3] = q.x; arr[j * 3 + 1] = q.y; arr[j * 3 + 2] = q.z; }
        A.line.geometry.attributes.position.needsUpdate = true;
        A.line.material.opacity = 0.9;
        A.head.position.copy(curve.getPoint(e)); A.head.scale.setScalar(0.3);
      }
      const hit = u - FLIGHT;
      A.ripple.visible = hit >= 0 && hit < 0.9;
      if (A.ripple.visible) {
        A.ripple.position.copy(tg); A.ripple.lookAt(o3.x, tg.y, o3.z);
        A.ripple.scale.setScalar(0.4 + 1.6 * outCubic(hit / 0.9));
        A.ripple.material.color.copy(RED).lerp(lay.col, clamp01(hit * 3));
        A.ripple.material.opacity = 1 - hit / 0.9;
      }
      const sp = proj(tg), cp = proj(tmp.set(0, tg.y, 0)), hp = proj(fly < 1 ? curve.getPoint(e) : tg);
      out.attacks.push({ id: inst.id, x: sp.x, y: sp.y, hx: hp.x, hy: hp.y, side: sp.x < cp.x ? "l" : "r", method: inst.atk.method, ref: inst.atk.ref, control: inst.atk.control, layer: inst.atk.layer,
        blocked: hit >= 0, alpha: endFade * clamp01(u / 0.25) });
    });
    av.forEach((A, s) => { if (!used.has(s)) A.line.visible = A.head.visible = A.origin.visible = A.ripple.visible = false; });

    // flows (live)
    out.flows = [];
    flowObjs.forEach((F, k) => {
      const want = live && (st.flows === "all" || (st.flows === "sel" && st.fold && (F.f.from === st.fold || F.f.to === st.fold))) ? 1 : 0;
      F.vis += (want - F.vis) * Math.min(1, dt * 4);
      const show = F.vis > 0.02;
      F.dots.forEach(d => (d.visible = show)); F.packet.visible = show;
      if (!show) return;
      const ya = L[F.a].g.position.y + TH / 2, yb = L[F.b].g.position.y + TH / 2;
      const c = Math.cos(F.angle), s2 = Math.sin(F.angle), r0 = 2.6, r1 = 4.4 + 0.22 * Math.abs(F.b - F.a);
      const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(c * r0, ya, s2 * r0), new THREE.Vector3(c * r1, ya + (yb - ya) * 0.15, s2 * r1),
        new THREE.Vector3(c * r1, yb - (yb - ya) * 0.15, s2 * r1), new THREE.Vector3(c * r0, yb, s2 * r0));
      F.dots.forEach((d, j) => { d.position.copy(curve.getPoint((j + 0.5) / F.dots.length)); d.scale.setScalar(0.11); d.material.opacity = 0.85 * F.vis; });
      const u = (t * 0.4 + k * 0.17) % 1;
      F.packet.position.copy(curve.getPoint(u)); F.packet.scale.setScalar(0.3); F.packet.material.opacity = F.vis;
      out.flows.push({ tag: F.f.tag, from: F.f.from, to: F.f.to, down: F.down, ...proj(curve.getPoint(0.5)), alpha: F.vis });
    });

    out.phase = live ? "live" : t < TL.ignite[0] ? "build" : t < TL.tour0 ? "guard" : t < TL.map[0] ? "tour" : t < TL.map[1] ? "map" : "end";
    out.t = t;
    renderer.render(scene, camera);
    return out;
  }

  function pick(x, y) {
    ray.setFromCamera(new THREE.Vector2((x / opt.width) * 2 - 1, -(y / opt.height) * 2 + 1), camera);
    const groups = L.map(l => l.g);
    const hits = ray.intersectObjects(groups, true);
    for (const h of hits) {
      if (h.object.isLineSegments || h.object === undefined) continue;
      let ob = h.object; while (ob && !groups.includes(ob)) ob = ob.parent;
      const l = L.find(q => q.g === ob);
      if (l && h.object !== l.wall) return l.id;
    }
    return null;
  }

  function resize(w, h) {
    opt.width = w; opt.height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (opt.offsetX || opt.offsetY) camera.setViewOffset(w, h, opt.offsetX, opt.offsetY, w, h);
    camera.updateProjectionMatrix();
  }

  return { render, pick, resize, state: st, opt, camera, scene, layersInfo: L.map(l => ({ id: l.id })) };
}
