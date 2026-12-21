// Hero panel: a point-cloud landscape seen from a drone, flowing towards the viewer, with a white flight
// path, a slow LiDAR-style sweep and a quiet star field. It nods to NURON (GPS-denied flight) and Fazari (sky).
// Black and white since the 2026-12-21 restyle: grey-to-white points on the black panel, no colour.
// Three.js r170, four Points objects, everything procedural: no assets to download.
import * as THREE from 'three';

// 2D simplex noise: Ian McEwan & Stefan Gustavson (Ashima Arts), MIT licence.
const NOISE = /* glsl */ `
  vec3 permute3(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute3(permute3(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
  // rolling hills with a few sharper ridges, roughly -1 .. 1.6
  float landscape(vec2 q) {
    float h = 0.0;
    float a = 0.62;
    float f = 0.11;
    for (int i = 0; i < 4; i++) { h += a * snoise(q * f); f *= 2.07; a *= 0.47; }
    float r = 1.0 - abs(snoise(q * 0.055 + vec2(7.3, -2.1)));
    return h + r * r * r * 1.1;
  }
`;

const TERRAIN_VERT = /* glsl */ `
  uniform float uFlow;
  uniform float uScan;
  uniform float uSize;
  uniform float uScale;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uFade;
  varying vec3 vColor;
  varying float vAlpha;
  ${NOISE}
  void main() {
    vec3 p = position;
    float h = landscape(vec2(p.x, p.z - uFlow));
    p.y = h * 0.62 - 0.9 - (1.0 - uReveal) * 0.9;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;

    float k = clamp((h + 0.7) / 2.1, 0.0, 1.0);           // 0 valleys .. 1 ridges
    vec3 deep = vec3(0.34);                                // valleys: dim grey
    vec3 mid = vec3(0.68);
    vec3 peak = vec3(1.0);                                 // ridges: white
    vec3 c = mix(deep, mid, smoothstep(0.25, 0.70, k));
    c = mix(c, peak, smoothstep(0.78, 1.00, k));

    // a slow LiDAR-style sweep moving away from the viewer
    float scan = exp(-pow((depth - uScan) * 0.8, 2.0));
    c += vec3(0.62) * scan * 0.55;

    float far = 1.0 - smoothstep(16.0, 34.0, depth);
    float near = smoothstep(1.0, 3.5, depth);
    vAlpha = (0.28 + 0.55 * k + scan * 0.35) * far * near * uReveal * uFade;
    vColor = c;
    gl_PointSize = max(1.0, uSize * uScale * uPixelRatio * (4.0 / depth));
  }
`;

const STAR_VERT = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uScale;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uFade;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.55 + 0.45 * sin(uTime * (0.5 + aSeed * 1.6) + aSeed * 40.0);
    vColor = mix(vec3(0.80), vec3(1.0), step(0.86, aSeed));
    vAlpha = tw * (0.22 + 0.5 * fract(aSeed * 7.31)) * uReveal * uFade;
    gl_PointSize = (1.0 + 1.5 * fract(aSeed * 3.17)) * uPixelRatio * min(uScale, 1.4);
  }
`;

const PATH_VERT = /* glsl */ `
  attribute float aAlpha;
  attribute float aSize;
  uniform float uScale;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uFade;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    vColor = color;
    vAlpha = aAlpha * uReveal * uFade;
    gl_PointSize = max(1.0, aSize * uScale * uPixelRatio * (4.0 / -mv.z));
  }
`;

const DOT_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, vAlpha * (1.0 - smoothstep(0.1, 0.5, d)));
  }
`;

const FOV = 50;
const CAM = new THREE.Vector3(0, 2.0, 4.5);
const LOOK = new THREE.Vector3(0, -0.9, -10);
const FLOW_SPEED = 0.8;        // world units per second, towards the viewer
const DRONE_Z = -6;            // the drone stays this far ahead
const TRAIL = 220;             // samples in the flown path
const TRAIL_DT = 1 / 30;       // seconds between samples
const PATH_INK = new THREE.Color(0xf2f2f2);   // flown path (was gold before the black-and-white restyle)
const DRONE_INK = new THREE.Color(0xffffff);

const hash = (n) => { const s = Math.sin(n) * 43758.5453123; return s - Math.floor(s); };

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (_) {
    return false;
  }
}

function dotMaterial(vertexShader, uniforms, vertexColors = false) {
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: DOT_FRAG,
    vertexColors,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
}

// A frustum-shaped, jittered grid on the ground: rows get wider with distance so the screen stays evenly covered.
function terrainGeometry(aspect, small) {
  const cols = small ? 120 : 210;
  const rows = small ? 96 : 150;
  const zNear = 2.6, zFar = -31;
  const tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * Math.max(aspect, 0.6) * 1.25;
  const pos = new Float32Array(cols * rows * 3);
  let i = 0;
  for (let r = 0; r < rows; r++) {
    const f = r / (rows - 1);
    const z = zNear + (zFar - zNear) * Math.pow(f, 1.55);
    const dz = ((zNear - zFar) * 1.55 * Math.pow(Math.max(f, 0.02), 0.55)) / rows;
    const half = (CAM.z - z) * tanH + 0.6;
    for (let c = 0; c < cols; c++) {
      const u = (c / (cols - 1)) * 2 - 1;
      pos[i++] = u * half + (hash(r * 131.7 + c * 1.31) - 0.5) * ((2 * half) / cols) * 0.9;
      pos[i++] = 0;
      pos[i++] = z + (hash(c * 71.3 + r * 7.7) - 0.5) * dz * 0.9;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return geo;
}

function starGeometry(small) {
  const n = small ? 140 : 260;
  const pos = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (hash(i * 12.9898) - 0.5) * 110;
    pos[i * 3 + 1] = 0.4 + Math.pow(hash(i * 78.233), 0.8) * 16;
    pos[i * 3 + 2] = -45 - hash(i * 3.7) * 6;
    seed[i] = hash(i * 5.17 + 1.3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  return geo;
}

export async function initHero({ canvas, wrap, onReady, onNoWebGL }) {
  // reduced motion, and the ?og=1 capture for the link-preview image, get one still frame
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('og');
  if (!hasWebGL()) {
    canvas.remove();
    onNoWebGL?.();
    return null;
  }

  const small = innerWidth < 760;
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory && navigator.deviceMemory <= 4);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small || lowEnd ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  camera.position.copy(CAM);
  camera.lookAt(LOOK);

  const uniforms = {
    uTime: { value: 0 },
    uFlow: { value: 0 },
    uScan: { value: 50 },
    uSize: { value: small ? 4.5 : 5.5 },
    uScale: { value: 1 },                 // point sizes follow the hero height
    uPixelRatio: { value: renderer.getPixelRatio() },
    uReveal: { value: reduced ? 1 : 0 },
    uFade: { value: 1 },
  };

  // ground
  let terrainAspect = Math.max(1, wrap.clientWidth / Math.max(1, wrap.clientHeight));
  const terrain = new THREE.Points(terrainGeometry(terrainAspect, small), dotMaterial(TERRAIN_VERT, uniforms));
  terrain.frustumCulled = false;
  scene.add(terrain);

  // sky
  const stars = new THREE.Points(starGeometry(small), dotMaterial(STAR_VERT, uniforms));
  stars.frustumCulled = false;
  scene.add(stars);

  // flown path + drone: one Points object, the last two points are the drone's halo and core
  const N = TRAIL + 2;
  const pPos = new Float32Array(N * 3);
  const pAlpha = new Float32Array(N);
  const pSize = new Float32Array(N);
  const pCol = new Float32Array(N * 3);
  const pathGeo = new THREE.BufferGeometry();
  pathGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pathGeo.setAttribute('aAlpha', new THREE.BufferAttribute(pAlpha, 1));
  pathGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));
  pathGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const path = new THREE.Points(pathGeo, dotMaterial(PATH_VERT, uniforms, true));
  path.frustumCulled = false;
  scene.add(path);

  const trail = [];             // newest first: [x, y, z]
  let sampleClock = 0;
  const dronePos = (t) => [
    1.7 * Math.sin(t * 0.31) + 0.55 * Math.sin(t * 0.73 + 1.0),
    0.95 + 0.25 * Math.sin(t * 0.5 + 0.4),
    DRONE_Z,
  ];
  function stepPath(t, dt) {
    for (const s of trail) s[2] += FLOW_SPEED * dt;
    sampleClock += dt;
    while (sampleClock >= TRAIL_DT) {
      sampleClock -= TRAIL_DT;
      trail.unshift(dronePos(t));
      if (trail.length > TRAIL) trail.pop();
    }
  }
  function writePath(t) {
    for (let i = 0; i < TRAIL; i++) {
      const s = trail[i];
      const o = i * 3;
      if (!s) { pAlpha[i] = 0; continue; }
      pPos[o] = s[0]; pPos[o + 1] = s[1]; pPos[o + 2] = s[2];
      const age = i / TRAIL;
      const key = i % 15 === 7;   // keyframes, as in visual odometry
      pAlpha[i] = Math.pow(1 - age, 1.2) * (key ? 1.0 : 0.8);
      pSize[i] = key ? 12 : 7;
      PATH_INK.toArray(pCol, o);
    }
    const d = dronePos(t);
    for (let j = 0; j < 2; j++) {
      const i = TRAIL + j, o = i * 3;
      pPos[o] = d[0]; pPos[o + 1] = d[1]; pPos[o + 2] = d[2];
      pAlpha[i] = j === 0 ? 0.2 + 0.06 * Math.sin(t * 2.2) : 1;
      pSize[i] = j === 0 ? 64 : 17;
      (j === 0 ? PATH_INK : DRONE_INK).toArray(pCol, o);
    }
    pathGeo.attributes.position.needsUpdate = true;
    pathGeo.attributes.aAlpha.needsUpdate = true;
    pathGeo.attributes.aSize.needsUpdate = true;
    pathGeo.attributes.color.needsUpdate = true;
  }

  // loop state (declared before layout(), which may already ask for a render)
  const t0 = performance.now();
  let last = t0;
  let running = false;
  let visible = true;
  let pendingRender = false;
  let heroReady = false;

  // ------------------------------------------------------------ layout
  function layout() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    // tall screens: look further down so the ground fills the space above the text
    camera.lookAt(LOOK.x, camera.aspect < 0.9 ? -2.6 : LOOK.y, LOOK.z);
    camera.updateProjectionMatrix();
    uniforms.uPixelRatio.value = renderer.getPixelRatio();
    uniforms.uScale.value = THREE.MathUtils.clamp(h / 650, 0.9, 1.8);
    const aspect = Math.max(1, camera.aspect);
    if (aspect > terrainAspect * 1.15) {   // a much wider window: rebuild the ground so it reaches the edges
      terrainAspect = aspect;
      terrain.geometry.dispose();
      terrain.geometry = terrainGeometry(terrainAspect, small);
    }
    if (reduced) requestRender();
  }
  layout();
  new ResizeObserver(layout).observe(wrap);

  let scatterK = 0;               // 0 = fully visible; only setScatter() below changes it

  // ------------------------------------------------------------ loop
  function frame(now) {
    const t = (now - t0) / 1000;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!reduced) {
      uniforms.uTime.value = t;
      uniforms.uFlow.value = t * FLOW_SPEED;
      uniforms.uScan.value = 2 + ((t * 5.5) % 40);
      uniforms.uReveal.value = THREE.MathUtils.smoothstep(t, 0.1, 1.9);
      stepPath(t, dt);
      writePath(t);
    }
    // the panel no longer sits behind the text, so it only fades for the qa tool's setScatter()
    uniforms.uFade.value = 1 - 0.85 * scatterK;
    renderer.render(scene, camera);
    if (!heroReady && (reduced || t > 1.9)) { heroReady = true; onReady?.(); }
  }

  function loop(now) {
    if (!running) return;
    frame(now);
    requestAnimationFrame(loop);
  }
  function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
  function stop() { running = false; }
  function requestRender() {
    if (pendingRender) return;
    pendingRender = true;
    requestAnimationFrame((now) => { pendingRender = false; frame(now); });
  }

  if (reduced) {
    // one still frame: a few seconds of flight already behind the drone, a sweep in mid-distance
    const T = 12;
    uniforms.uTime.value = T;
    uniforms.uFlow.value = T * FLOW_SPEED;
    uniforms.uScan.value = 12;
    for (let k = TRAIL; k > 0; k--) stepPath(T - k * TRAIL_DT, TRAIL_DT);
    writePath(T);
    requestRender();
  } else {
    const io = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible && !document.hidden) start(); else stop();
    }, { threshold: 0.01 });
    io.observe(wrap);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (visible) start(); });
    start();
  }

  return {
    renderer, scene, camera, uniforms,
    setScatter(v) { scatterK = v; requestRender(); },
    snapshot() { frame(performance.now()); return renderer.domElement.toDataURL('image/png'); },
  };
}
