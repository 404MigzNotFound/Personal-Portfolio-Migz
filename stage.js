import { buildExhibits } from "./exhibits.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const rand = Math.random,
  V = T.Vector3;
function texture(w, h, paint, color = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d"));
  const t = new T.CanvasTexture(c);
  if (color) t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
// Shared height field for grain, moisture and tangent-space normals.
function surface(type, tint) {
  const n = 256,
    metal = type === "metal",
    wet = type === "wet";
  const heights = new Float32Array(n * n);
  for (let y = 0; y < n; y++) {
    const stripe = metal ? rand() * 0.35 : 0;
    for (let x = 0; x < n; x++) {
      heights[y * n + x] =
        stripe +
        rand() * (metal ? 0.09 : 0.25) +
        0.15 * Math.sin(x * 0.15 + Math.sin(y * 0.1) * 3) +
        0.2 * Math.cos(y * 0.076 + x * 0.05);
    }
  }
  function field(channel) {
    return texture(
      n,
      n,
      (c) => {
        const im = c.createImageData(n, n);
        heights.forEach((v, i) => {
          const k =
            channel === 0
              ? 170 + v * 90
              : wet
                ? 42 + v * 70
                : metal
                  ? 85 + v * 75
                  : 160 + v * 80;
          im.data.set(
            channel === 2
              ? [
                  128 + (heights[(i + 1) % heights.length] - v) * 185,
                  128 + (heights[(i + n) % heights.length] - v) * 185,
                  255,
                  255,
                ]
              : [k, k, k, 255],
            i * 4,
          );
        });
        c.putImageData(im, 0, 0);
      },
      channel === 0,
    );
  }
  return new T.MeshStandardMaterial({
    color: tint,
    map: field(0),
    roughnessMap: field(1),
    normalMap: field(2),
    metalness: metal ? 0.72 : 0.16,
  });
}
export function createStage(canvas, buttons, open, initial) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(44, 1, 0.1, 130);
  scene.background = new T.Color(0x1e404f);
  scene.fog = new T.FogExp2(0x1e404f, 0.028);
  scene.add(new T.HemisphereLight(0xbdefff, 0x213340, 1.5));
  const moon = new T.DirectionalLight(0x97edff, 2.4);
  moon.position.set(-5, 12, 2);
  scene.add(moon);
  const slate = surface("slate", 0x30404b),
    metal = surface("metal", 0x71909c),
    wet = surface("wet", 0x294450);
  const box = new T.BoxGeometry(),
    plane = new T.PlaneGeometry();
  const glow = (color, intensity = 1) =>
    new T.MeshBasicMaterial({
      color: new T.Color(color).multiplyScalar(intensity),
    });
  function mesh(geometry, material, x, y, z, w, h, d = 1, parent = scene) {
    const obj = new T.Mesh(geometry, material);
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    parent.add(obj);
    return obj;
  }
  const dummy = new T.Object3D();
  function batch(geometry, mat, items) {
    const group = new T.InstancedMesh(geometry, mat, items.length);
    items.forEach(([x, y, z, w, h, d, ry = 0, rz = 0], i) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(0, ry, rz);
      dummy.updateMatrix();
      group.setMatrixAt(i, dummy.matrix);
      group.setColorAt(i, new T.Color().setScalar(0.68 + 0.32 * rand()));
    });
    scene.add(group);
  }
  const amber = glow("#ffb465", 3.1),
    teal = glow("#70fffa", 3);
  const tiles = [],
    pillars = [],
    trim = [],
    lights = [],
    leaves = [],
    windows = [],
    towers = [];
  for (let row = -13; row < 15; row++)
    for (let col = -12; col < 12; col++) {
      tiles.push([
        (col + (row % 2) * 0.5) * 2,
        -0.105,
        row * 1.45,
        1.98,
        0.2,
        1.43,
        rand() * 0.004,
      ]);
    }
  batch(box, wet, tiles);
  const halo = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "white");
    g.addColorStop(0.22, "#ffffff59");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  function haze(x, y, z, color, w, h, opacity) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color,
        opacity,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    sprite.scale.set(w, h, 1);
    sprite.position.set(x, y, z);
    scene.add(sprite);
    return sprite;
  }
  for (let j = 0; j < 90; j++) {
    const x = rand() * 100 - 50,
      z = -19 - rand() * 42,
      h = 6 + rand() * 22,
      w = 2 + rand() * 5;
    towers.push([x, h / 2, z, w, h, 4]);
    for (let r = 0; r < h; r += 0.78)
      for (let k = -1; k <= 1; k++)
        if (rand() < 0.36)
          windows.push([
            x + k * w * 0.26,
            r,
            z + 2.01,
            0.14 + rand() * 0.47,
            0.12,
            0.03,
          ]);
  }
  batch(box, glow(0x06101b), towers);
  batch(box, glow(0xffcf90, 1.55), windows);
  for (let side of [-1, 1]) {
    for (let j = 0; j < 11; j++) {
      const z = 9 - j * 3.6,
        x = side * 11;
      pillars.push(
        [x, 6, z, 1.45, 12, 1.95],
        [x, 10, z, 3.5, 1, 3.61],
        [x, 1, z, 2, 2, 2.3],
      );
      for (let n = 0; n < 6; n++)
        trim.push([x - side * 0.75, 5, z - 0.8 + n * 0.3, 0.12, 10, 0.07]);
      lights.push([x - side * 0.83, 5, z + 0.88, 0.055, 9, 0.06]);
    }
    for (let j = 0; j < 7; j++) {
      const x = side * (2 + j * 2.2);
      pillars.push(
        [x, 4, -13, 1.35, 8 + rand(), 1.7],
        [x, 7.6, -13, 2.25, 0.55, 2],
      );
      lights.push([x - 0.6, 3.45, -12.1, 0.034, 6.9, 0.04]);
    }
    for (let [a, z] of [
      [8.9, 1],
      [6.4, -5],
      [3, -9],
      [10, 5],
    ]) {
      const x = side * a;
      trim.push(
        [x, 2, z, 0.13, 4, 0.13],
        [x, 0.33, z, 0.31, 0.66, 0.31],
        [x, 4.95, z, 0.43, 0.14, 0.43],
      );
      lights.push([x, 4.43, z, 0.27, 0.91, 0.27]);
      haze(x, 4.42, z, "#ff923a", 3.7, 4.7, 0.48);
      haze(x, 0.09, z, "#ff842f", 2.6, 0.48, 0.4);
    }
    for (let j = 0; j < 9; j++) {
      const x = side * (j < 5 ? 9.4 : rand() * 8),
        z = j < 5 ? 6 - j * 3 : -7 - rand() * 4;
      pillars.push([x, 0.28, z, 1.7, 0.56, 2.5]);
      for (let k = 0; k < 125; k++) {
        const angle = rand() * 6.28,
          r = rand() * 1.2;
        leaves.push([
          x + Math.cos(angle) * r,
          0.6 + rand() * (1.6 - r),
          z + Math.sin(angle) * r,
          0.1 + rand() * 0.19,
          0.25 + rand() * 0.6,
          0.14,
          angle,
          rand() * 2 - 1,
        ]);
      }
    }
  }
  batch(box, slate, pillars);
  batch(box, metal, trim);
  batch(box, amber, lights);
  batch(
    new T.OctahedronGeometry(),
    new T.MeshStandardMaterial({ color: 0x287363 }),
    leaves,
  );
  // Racks share one batch per finish, with individually phased activity LEDs.
  const cabinets = [],
    trays = [],
    pixels = [];
  for (const x of [-8, -4.65, 0, 4.65, 8]) {
    cabinets.push([x, 1.75, -5.9, 1.33, 3.5, 1.2]);
    for (let row = 0; row < 13; row++) {
      const y = 0.23 + 0.25 * row;
      trays.push([x, y, -5.28, 1.23, 0.192, 0.08]);
      for (let c = 0; c < 5; c++)
        pixels.push([x - 0.49 + c * 0.116, y, -5.225, 0.053, 0.045, 0.04]);
    }
  }
  batch(box, metal, cabinets);
  batch(box, glow("#071421"), trays);
  const leds = new T.InstancedMesh(box, glow("#73ffe6", 2.6), pixels.length);
  pixels.forEach(([x, y, z, w, h, d], i) => {
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    leds.setMatrixAt(i, dummy.matrix);
    leds.setColorAt(i, new T.Color().setScalar(rand()));
  });
  scene.add(leds);
  const planeLight = mesh(box, amber, 0, 11, -28, 0.27, 0.12, 0.1);
  const rippleMesh = new T.InstancedMesh(
    new T.RingGeometry(0.95, 1, 24),
    new T.MeshBasicMaterial({
      color: 0x82c4db,
      transparent: true,
      opacity: 0.27,
      depthWrite: false,
    }),
    55,
  );
  rippleMesh.frustumCulled = false;
  const ripples = Array.from({ length: 55 }, () => ({
    x: rand() * 20 - 10,
    z: rand() * 12 - 2,
    life: rand(),
  }));
  scene.add(rippleMesh);
  const ledColor = new T.Color();
  let updateLED = 0;
  function animateWorld(t, dt) {
    planeLight.position.x = ((t * 1.2) % 70) - 35;
    planeLight.visible = t % 1.4 < 1.2;
    if (t >= updateLED) {
      for (let i = 0; i < 43; i++)
        leds.setColorAt(
          Math.floor(rand() * pixels.length),
          ledColor.setScalar(rand() > 0.5 ? 1 : 0.025),
        );
      leds.instanceColor.needsUpdate = true;
      updateLED = t + 0.23;
    }
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    for (let i = 0; i < rippleMesh.count; i++) {
      const q = ripples[i];
      q.life += dt * 1.32;
      if (q.life > 1) {
        q.x = rand() * 21 - 10.5;
        q.z = rand() * 11 - 1;
        q.life = 0;
      }
      dummy.position.set(q.x, 0.021, q.z);
      dummy.scale.setScalar(q.life * 0.39);
      dummy.updateMatrix();
      rippleMesh.setMatrixAt(i, dummy.matrix);
      rippleMesh.setColorAt(i, ledColor.setScalar(1 - q.life));
    }
    rippleMesh.instanceMatrix.needsUpdate = true;
    rippleMesh.instanceColor.needsUpdate = true;
  }
  const stations = [],
    targets = [],
    pools = [],
    crowns = [];
  const beamGeometry = new T.CylinderGeometry(0.29, 1.95, 8, 32, 1, true);
  buttons.forEach((button, i) => {
    const x = (i - 1.5) * 4.42,
      z = i === 0 || i === 3 ? 0 : -1.25;
    const root = new T.Group();
    root.position.set(x, 0, z);
    scene.add(root);
    stations.push(root);
    const color = ["#5ce6fe", "#ffbc65", "#58ffc0", "#ffd985"][i];
    button.style.setProperty("--accent", color);
    const hit = mesh(
      box,
      new T.MeshBasicMaterial({ visible: false }),
      0,
      2.06,
      0,
      3.48,
      4.14,
      2,
      root,
    );
    targets.push(hit);
    const beam = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { tint: { value: new T.Color(color) } },
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 v;uniform vec3 tint;void main(){float a=pow(abs(cos(v.x*6.283)),2.)*pow(1.-v.y,1.6);gl_FragColor=vec4(tint,.14*a*smoothstep(0.,.14,v.y));}",
    });
    mesh(beamGeometry, beam, 0, 5.37, z, 1, 1, 1).position.x = x;
    crowns.push(haze(x, 4.65, z + 0.55, color, 4, 2.5, 0.13));
    const pool = mesh(
      plane,
      new T.MeshBasicMaterial({
        map: halo,
        color,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
      x,
      0.008,
      z + 2,
      4,
      11,
    );
    pool.rotation.x = -Math.PI / 2;
    pools.push(pool);
    haze(x, 0.45, z + 1, color, 5, 1.1, 0.44);
    haze(x, 0.025, z + 1.4, color, 3, 0.25, 0.6);
  });
  const animateExhibits = buildExhibits({
    stations,
    scene,
    mesh,
    box,
    plane,
    metal,
    slate,
    glow,
    texture,
    invalidate: () => {
      dirty = true;
    },
  });
  // Only HDR light sources cross the bloom threshold. Text stays in the DOM.
  const floor = new T.PlaneGeometry(55, 50);
  let mirror,
    composer,
    bloom,
    lens,
    mode,
    low,
    auto,
    slowFrames = 0;
  function effects(enable) {
    if (enable && !composer) {
      mirror = new Reflector(floor, {
        multisample: 0,
        textureWidth: 1,
        textureHeight: 1,
      });
      mirror.rotation.x = -Math.PI / 2;
      const m = mirror.material;
      m.transparent = true;
      m.depthWrite = false;
      m.uniforms.grain = { value: wet.normalMap };
      m.fragmentShader =
        "uniform sampler2D grain;\n" +
        m.fragmentShader
          .replace(
            "vec4 base = texture2DProj( tDiffuse, vUv );",
            `vec2 ripple=texture2D(grain,vUv.xy/vUv.w*vec2(6.,3.)).rg-.5;
     vec4 base=texture2D(tDiffuse,vUv.xy/vUv.w+ripple*vec2(.036,.09));`,
          )
          .replace(
            "vec4( blendOverlay( base.rgb, color ), 1.0 )",
            "vec4(base.rgb,.43+ripple.x)",
          );
      scene.add(mirror);
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      // Depth comes from the existing scene render. Blur distant highlights
      // during camera moves without rendering another depth-only scene.
      const depthTarget = composer.renderTarget2;
      composer.readBuffer = depthTarget;
      composer.writeBuffer = composer.renderTarget1;
      depthTarget.depthTexture = new T.DepthTexture(
        depthTarget.width,
        depthTarget.height,
      );
      lens = new ShaderPass({
        uniforms: {
          tDiffuse: { value: null },
          zMap: { value: null },
          focus: { value: 16 },
          power: { value: 0 },
          aspect: { value: 1 },
        },
        vertexShader:
          "varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `uniform sampler2D tDiffuse,zMap;uniform float focus,power,aspect;varying vec2 v;
       void main(){
         float z=13./(130.-texture2D(zMap,v).r*129.9);
         vec2 d=vec2(1./aspect,1.)*power*smoothstep(1.,8.,abs(focus-z));
         vec4 col=texture2D(tDiffuse,v)*2.;
         for(int i=0;i<6;i++){
          float a=float(i)*1.0472;
          col+=texture2D(tDiffuse,v+d*vec2(cos(a),sin(a)));
         }
         gl_FragColor=col*.125;
       }`,
      });
      lens.uniforms.zMap.value = depthTarget.depthTexture;
      composer.addPass(lens);
      bloom = new UnrealBloomPass(new T.Vector2(1, 1), 0.36, 0.28, 0.85);
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    } else if (!enable && composer) {
      scene.remove(mirror);
      mirror.dispose();
      composer.passes.forEach((p) => p.dispose());
      composer.dispose();
      composer = mirror = null;
    }
  }
  const drops = new Float32Array(1800 * 6);
  for (let j = 0; j < drops.length; j += 6) {
    drops[j] = rand() * 26 - 13;
    drops[j + 1] = rand() * 15;
    drops[j + 2] = rand() * 26 - 13;
  }
  const rainGeo = new T.BufferGeometry(),
    attr = new T.BufferAttribute(drops, 3).setUsage(T.DynamicDrawUsage);
  rainGeo.setAttribute("position", attr);
  const rain = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({
      color: new T.Color(1.1, 1.45, 1.6),
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    }),
  );
  rain.frustumCulled = false;
  scene.add(rain);
  let distance,
    compact,
    span,
    az = 0,
    el = 0,
    active = -1,
    count;
  const aim = new V(),
    eye = new V(),
    target = new V();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function resize() {
    dirty = true;
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      a = w / h;
    compact = (w <= 760 && h > 550) || a <= 0.8;
    span = Math.max(11.8, (compact ? 20 : 22) / a);
    stations.forEach((root, i) => {
      root.scale.setScalar(compact ? 1.15 : 1);
      crowns[i].position.y = 2.38 * root.scale.y;
      crowns[i].position.z = root.position.z - 0.55 * root.scale.y;
    });
    distance = 16;
    camera.aspect = a;
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan((span * 0.5) / distance));
    camera.updateProjectionMatrix();
    const dpr = low
      ? 1
      : Math.min(devicePixelRatio, mode === "High" ? 1.5 : 1.2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    if (composer) {
      composer.setPixelRatio(dpr);
      composer.setSize(w, h);
      mirror
        .getRenderTarget()
        .setSize(Math.ceil(w * dpr * 0.5), Math.ceil(h * dpr * 0.5));
    }
  }
  function quality(value) {
    auto = value === "Auto";
    slowFrames = 0;
    mode = auto
      ? innerWidth < 800 ||
        navigator.hardwareConcurrency <= 4 ||
        navigator.deviceMemory <= 4
        ? "Low"
        : "Medium"
      : value;
    low = mode === "Low";
    rippleMesh.count = low ? 18 : 55;
    count = low ? 450 : mode === "High" ? 1800 : 960;
    rainGeo.setDrawRange(0, count * 2);
    pools.forEach((pool) => (pool.visible = low));
    effects(!low);
    resize();
  }

  window.addEventListener("resize", resize);

  const ray = new T.Raycaster(),
    pointer = new T.Vector2();
  function pick(e) {
    pointer.set(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    );
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(targets, false)[0];
    return hit ? targets.indexOf(hit.object) : -1;
  }
  let drag;
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, az, el, moved: false };
  };
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return;
    if (!drag) {
      canvas.style.cursor = pick(e) < 0 ? "grab" : "pointer";
      return;
    }
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    dirty = true;
    drag.moved ||= Math.hypot(dx, dy) > 5;
    az = T.MathUtils.clamp(drag.az - (dx * 1.55) / innerWidth, -0.73, 0.73);
    el = T.MathUtils.clamp(drag.el + (dy * 7) / innerHeight, -1.2, 5);
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onpointerup = (e) => {
    if (!drag || !e.isPrimary) return;
    if (!drag.moved) {
      const index = pick(e);
      if (index >= 0) open(index);
    }
    drag = null;
  };
  canvas.ondblclick = () => {
    dirty = true;
    az = el = 0;
  };
  let elapsed = 0,
    dirty = true,
    paused = false,
    transition = 0;
  const marker = new V();
  let last = 0,
    shift = 0;
  function frame(now) {
    if (document.hidden || paused || (reduced && !dirty)) {
      last = 0;
      requestAnimationFrame(frame);
      return;
    }
    const dt = T.MathUtils.clamp((now - last) / 1000, 0, 0.05);
    const ease = !last || reduced ? 1 : 1 - Math.exp(-dt * 5.8);
    last = now;
    if (auto && !low) {
      slowFrames = dt > 0.03 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 75) quality("Low");
    }
    if (!reduced) elapsed += dt;
    transition = Math.max(0, transition - dt);
    if (active < 0) {
      const y = (compact ? 3.1 : 2.3) + span * (compact ? 0.032 : 0.047);
      target.set(0, y, 0);
      eye.set(Math.sin(az) * distance, 2.16 + el, Math.cos(az) * distance);
    } else {
      const p = stations[active].position;
      const offset = compact ? 0 : Math.min(2.4, camera.aspect * 1.55);
      target.set(p.x + offset, compact ? 3.0 : 2.5, p.z);
      eye.set(
        p.x + (compact ? 0 : 0.65),
        compact ? 3.0 : 2.3,
        p.z + (compact ? (distance * 19) / span : (distance * 7.7) / span),
      );
    }
    camera.position.lerp(eye, ease);
    aim.lerp(target, ease);
    camera.lookAt(aim);
    // Shift the lens above the mobile sheet without tilting the station.
    shift += ((compact && active >= 0 ? 0.306 : 0) - shift) * ease;
    if (shift > 0.0001)
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        0,
        innerHeight * shift,
        innerWidth,
        innerHeight,
      );
    else if (camera.view?.enabled) camera.clearViewOffset();
    if (!reduced || attr.version === 0) {
      for (let j = 0; j < count * 6; j += 6) {
        drops[j + 1] -= dt * (10 + (j % 7));
        if (drops[j + 1] < 0) drops[j + 1] += 15;
        drops[j + 3] = drops[j] + 0.018;
        drops[j + 4] = drops[j + 1] + 0.12 + (j % 5) * 0.04;
        drops[j + 5] = drops[j + 2];
      }
      attr.needsUpdate = true;
    }
    if (!reduced || dirty) {
      animateWorld(elapsed, dt);
      animateExhibits(elapsed);
    }
    if (
      !compact &&
      active < 0 &&
      (dirty ||
        camera.position.distanceToSquared(eye) > 0.000001 ||
        aim.distanceToSquared(target) > 0.000001)
    ) {
      camera.updateMatrixWorld();
      for (let i = 0; i < stations.length; i++) {
        marker.copy(stations[i].position);
        marker.y = -0.54;
        marker.project(camera);
        buttons[i].style.left =
          T.MathUtils.clamp((marker.x + 1) * 50, 8, 92) + "%";
        buttons[i].style.top =
          T.MathUtils.clamp((1 - marker.y) * 50, 63, 80) + "%";
      }
    }
    dirty = false;
    if (composer) {
      composer.readBuffer = composer.renderTarget2;
      composer.writeBuffer = composer.renderTarget1;
      lens.enabled = !reduced && transition > 0;
      lens.uniforms.focus.value = camera.position.distanceTo(aim);
      lens.uniforms.aspect.value = camera.aspect;
      lens.uniforms.power.value = 0.003 * Math.sin(transition * Math.PI);
      composer.render(dt);
    } else renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  quality(initial);
  requestAnimationFrame(frame);
  return {
    quality,
    focus(index, resume = false) {
      paused = resume;
      transition = active === index ? 0 : 1;
      active = index;
      dirty = true;
      az = el = 0;
    },
  };
}
