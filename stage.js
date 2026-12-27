import { surroundings, canopy } from "./weather.js";
import { buildExhibits } from "./exhibits.js?v=12";
import { makeVisibility } from "./visibility.js";
import * as T from "three";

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
function surface(layers, tint, metalness = 0.16) {
  const [map, roughnessMap, normalMap] = layers.map((data, i) =>
    texture(
      256,
      256,
      (c) => c.putImageData(new ImageData(data, 256, 256), 0, 0),
      i === 0,
    ),
  );
  return new T.MeshStandardMaterial({
    color: tint,
    map,
    roughnessMap,
    normalMap,
    metalness,
  });
}
export function createStage(canvas, buttons, prepareTap, initial, layers) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(44, 1, 0.1, 130);
  scene.background = new T.Color(0x303c50);
  scene.fog = new T.FogExp2(0x303c50, 0.028);
  scene.add(new T.HemisphereLight(0xd9e2ef, 0x343137, 1.5));
  const moon = new T.DirectionalLight(0xc5d5f3, 2.13);
  moon.position.set(-5, 12, 2);
  const tungsten = new T.DirectionalLight(0xffc798, 0.82);
  tungsten.position.set(8, 4, -6);
  scene.add(moon, tungsten);
  const slate = surface(layers[0], 0x373d47),
    metal = surface(layers[1], 0x858e9a, 0.72),
    wet = surface(layers[2], 0x353f50);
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
  const visibility = makeVisibility(scene, camera);
  function batch(geometry, mat, items, cellSize = 0) {
    const group = new T.InstancedMesh(geometry, mat, items.length);
    items.forEach(([x, y, z, w, h, d, ry = 0, rz = 0], i) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(0, ry, rz);
      dummy.updateMatrix();
      group.setMatrixAt(i, dummy.matrix);
      group.setColorAt(i, new T.Color().setScalar(0.68 + 0.32 * rand()));
    });
    if (cellSize) visibility.add(group, cellSize);
    else scene.add(group);
    return group;
  }
  const amber = glow("#ffc78a", 2.6),
    teal = glow("#a3dfe5", 2.3);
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
  batch(box, wet, tiles, 4);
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
  const skyline = batch(box, glow(0x06101b), towers);
  const offices = batch(box, glow(0xffdcad, 1.32), windows, 5);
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
      haze(x, 4.42, z, "#ffa85f", 3.7, 4.7, 0.48);
      haze(x, 0.09, z, "#ff9650", 2.6, 0.48, 0.4);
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
  batch(box, slate, pillars, 4);
  batch(box, metal, trim, 4);
  batch(box, amber, lights);
  batch(new T.OctahedronGeometry(), canopy(), leaves, 2.25);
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
  const leds = new T.InstancedMesh(box, glow("#94dacc", 2.6), pixels.length);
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
  rippleMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  rippleMesh.setColorAt(0, new T.Color());
  rippleMesh.instanceColor.setUsage(T.DynamicDrawUsage);
  scene.add(rippleMesh);
  // setDrawRange controls drawing, but uploads require explicit component ranges.
  function uploadPrefix(attribute, count) {
    attribute.clearUpdateRanges();
    attribute.addUpdateRange(0, count * attribute.itemSize);
    attribute.needsUpdate = true;
  }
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
    uploadPrefix(rippleMesh.instanceMatrix, rippleMesh.count);
    uploadPrefix(rippleMesh.instanceColor, rippleMesh.count);
  }
  const stations = [],
    targets = [],
    pools = [],
    crowns = [];
  const beams = [];
  const beamGeometry = new T.CylinderGeometry(0.29, 1.95, 8, 32, 1, true);
  buttons.forEach((button, i) => {
    const x = (i - 1.5) * 4.42,
      z = [0.18, -1.16, -0.68, 0.23][i];
    const root = new T.Group();
    root.position.set(x, 0, z);
    scene.add(root);
    stations.push(root);
    const color = ["#9dd8ec", "#f8b974", "#8ed7bc", "#f4d89f"][i];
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
    beams.push(beam);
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
  const world = surroundings({
    scene,
    batch,
    box,
    plane,
    metal,
    slate,
    glow,
    halo,
    stations,
  });
  const exhibits = buildExhibits({
    stations,
    scene,
    mesh,
    box,
    plane,
    metal,
    slate,
    glow,
    texture,
  });
  let pipeline = null,
    mode,
    low,
    auto,
    slowFrames = 0,
    revision = 0;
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
      color: new T.Color(1.33, 1.42, 1.55),
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    }),
  );
  // Local highlights on the existing streaks as they enter the shafts of light.
  rain.material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      "#include <color_vertex>",
      `
       #include <color_vertex>
       float edge=abs(position.x)-6.8;
       float pool=1.-smoothstep(.4,2.8,min(abs(edge),abs(abs(position.x)-2.2)));
       vRain=pool*(1.-smoothstep(2.,6.,abs(position.z)))*(1.-smoothstep(3.,6.,position.y));
    `,
    );
    s.vertexShader = "varying float vRain;\n" + s.vertexShader;
    s.fragmentShader =
      "varying float vRain;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      outgoingLight+=vec3(1.,.85,.6)*vRain*.87;
      diffuseColor.a+=vRain*.095;
      #include <opaque_fragment>
    `,
      );
  };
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
    compact = (w <= 760 && h >= w) || a <= 0.8;
    updateSelection();
    span = compact ? Math.max(14, 10 / a) : Math.max(10.65, 20.35 / a);
    stations.forEach((root, i) => {
      root.scale.setScalar(compact ? 1.15 : 1);
      crowns[i].position.y = 2.38 * root.scale.y;
      crowns[i].position.z = root.position.z - 0.55 * root.scale.y;
    });
    exhibits.resize();
    world.resize();
    distance = 15.4;
    camera.aspect = a;
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan((span * 0.5) / distance));
    camera.updateProjectionMatrix();
    const dpr = low
      ? 1
      : Math.min(devicePixelRatio, mode === "High" ? 1.5 : 1.2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    pipeline?.resize(w, h, dpr);
  }
  async function quality(value) {
    const request = ++revision;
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
    if (low) {
      pipeline?.dispose();
      pipeline = null;
    }
    pools.forEach((pool) => (pool.visible = !pipeline));
    resize();
    if (!low && !pipeline) {
      try {
        const { createEffects } = await import("./effects.js?v=5");
        // A user can switch to Low while these modules are in flight.
        if (request !== revision) return;
        pipeline = createEffects(renderer, scene, camera, wet);
        pools.forEach((pool) => (pool.visible = false));
        resize();
      } catch (error) {
        if (request !== revision) return;
        console.warn("Enhanced graphics unavailable", error);
        quality("Low");
        document.querySelector("header select").value = "Low";
      }
    }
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
  let drag,
    featured = 0,
    overview = false,
    hover = -1;
  const orbitButton = document.querySelector("#orbit");
  function updateSelection() {
    orbitButton.textContent = overview ? "Station view" : "Free orbit";
    orbitButton.setAttribute("aria-pressed", overview);
    buttons.forEach((b, i) =>
      b.classList.toggle("featured", compact && !overview && i === featured),
    );
    document.querySelector("#mobile-label").textContent = overview
      ? "Drag to orbit"
      : buttons[featured].getAttribute("aria-label");
  }
  function cycle(delta) {
    featured = (featured + delta + 4) % 4;
    overview = false;
    dirty = true;
    az = el = 0;
    updateSelection();
  }
  orbitButton.onclick = () => {
    overview = !overview;
    dirty = true;
    az = el = 0;
    updateSelection();
  };
  document.querySelector("#previous").onclick = () => cycle(-1);
  document.querySelector("#next").onclick = () => cycle(1);
  function highlight(i) {
    if (hover === i) return;
    hover = i;
    dirty = true;
  }
  canvas.onpointerleave = () => highlight(-1);
  buttons.forEach((button, i) => {
    button.onpointerenter = button.onfocus = () => highlight(i);
    button.onpointerleave = button.onblur = () => highlight(-1);
  });
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    highlight(pick(e));
    drag = { x: e.clientX, y: e.clientY, az, el, moved: false };
  };
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return;
    if (!drag) {
      const id = pick(e);
      highlight(id);
      canvas.style.cursor = id < 0 ? "grab" : "pointer";
      return;
    }
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    dirty = true;
    drag.moved ||= Math.hypot(dx, dy) > 5;
    if (compact && !overview) return;
    az = T.MathUtils.clamp(drag.az - (dx * 1.55) / innerWidth, -0.73, 0.73);
    el = T.MathUtils.clamp(drag.el + (dy * 7) / innerHeight, -1.2, 5);
  };
  canvas.onpointercancel = () => {
    drag = null;
    highlight(-1);
  };
  canvas.onpointerup = (e) => {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag.x;
    if (
      compact &&
      !overview &&
      Math.abs(dx) > 38 &&
      Math.abs(dx) > Math.abs(e.clientY - drag.y)
    )
      cycle(dx < 0 ? 1 : -1);
    else if (!drag.moved && Math.hypot(dx, e.clientY - drag.y) <= 5)
      prepareTap(pick(e));
    drag = null;
    highlight(-1);
  };
  canvas.ondblclick = () => {
    dirty = true;
    az = el = 0;
  };
  let initializedDrops = 0,
    elapsed = 0,
    moving = true,
    dirty = true,
    paused = false,
    transition = 0;
  const marker = new V();
  let last = 0,
    shift = 0;
  let frames = 0,
    sampleStart = 0,
    fps = 0;
  function frame(now) {
    if (document.hidden || paused || (reduced && !dirty)) {
      sampleStart = frames = last = 0;
      requestAnimationFrame(frame);
      return;
    }
    if (active === 2 && !reduced) {
      if (!sampleStart) sampleStart = now;
      else frames++;
      if (now - sampleStart >= 1000) {
        fps = Math.round((1000 * frames) / (now - sampleStart));
        frames = 0;
        sampleStart = now;
      }
    }
    const dt = T.MathUtils.clamp((now - last) / 1000, 0, 0.05);
    const ease = !last || reduced ? 1 : 1 - Math.exp(-dt * 5.8);
    last = now;
    if (auto && pipeline) {
      slowFrames = dt > 0.03 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 75) quality("Low");
    }
    if (!reduced) elapsed += dt;
    transition = Math.max(0, transition - dt);
    // Once the camera settles, the view, visibility cells and HUD stay
    // valid until focus, input, quality, or the canvas size changes.
    if (moving || dirty) {
      if (active < 0 && compact && !overview) {
        const p = stations[featured].position;
        target.set(p.x, 2.55, p.z);
        eye.set(
          p.x + 0.24,
          2.14,
          p.z + (distance * Math.max(14.4, 6.15 / camera.aspect)) / span,
        );
      } else if (active < 0) {
        const y = (compact ? 3.1 : 2.3) + span * (compact ? 0.032 : 0.047);
        target.set(0, y, 0);
        const radius = compact
          ? (distance * 20.8) / (span * camera.aspect)
          : distance;
        eye.set(Math.sin(az) * radius, 2.16 + el, Math.cos(az) * radius);
      } else {
        const p = stations[active].position;
        const offset = compact ? 0 : Math.min(2.4, camera.aspect * 1.55);
        target.set(p.x + offset, compact ? 3.0 : 2.5, p.z);
        eye.set(
          p.x + (compact ? 0 : 0.65),
          compact ? 3.0 : 2.3,
          p.z +
            (compact
              ? (distance * Math.max(17.2, 5.75 / camera.aspect)) / span
              : (distance * 7.7) / span),
        );
      }
      camera.position.lerp(eye, ease);
      aim.lerp(target, ease);

      // Shift the lens above the mobile sheet without tilting the station.
      const goal =
        compact && active >= 0
          ? 0.306
          : compact && !overview && innerHeight <= 710
            ? 0.04
            : 0;
      shift += (goal - shift) * ease;
      moving =
        camera.position.distanceToSquared(eye) > 1e-12 ||
        aim.distanceToSquared(target) > 1e-12 ||
        Math.abs(shift - goal) > 1e-7;
      if (!moving) {
        camera.position.copy(eye);
        aim.copy(target);
        shift = goal;
      }
      camera.lookAt(aim);
      if (
        shift > 0.0001 &&
        (dirty || camera.view?.offsetY !== innerHeight * shift)
      )
        camera.setViewOffset(
          innerWidth,
          innerHeight,
          0,
          innerHeight * shift,
          innerWidth,
          innerHeight,
        );
      else if (shift <= 0.0001 && camera.view?.enabled)
        camera.clearViewOffset();
      camera.updateMatrixWorld();
      visibility.update(Boolean(pipeline));
      if (!compact && active < 0) {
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
    }
    if (!reduced || attr.version === 0 || initializedDrops < count) {
      for (let j = 0; j < count * 6; j += 6) {
        if (!reduced || j >= initializedDrops * 6)
          drops[j + 1] -= dt * (10 + (j % 7));
        if (drops[j + 1] < 0) drops[j + 1] += 15;
        drops[j + 3] = drops[j] + 0.018;
        drops[j + 4] = drops[j + 1] + 0.12 + (j % 5) * 0.04;
        drops[j + 5] = drops[j + 2];
      }
      initializedDrops = Math.max(initializedDrops, count);
      uploadPrefix(attr, count * 2);
    }
    if (!reduced || dirty) {
      world.animate(elapsed);
      animateWorld(elapsed, dt);
      const lit = active >= 0 ? active : hover;
      for (let i = 0; i < crowns.length; i++) {
        const h = crowns[i].material;
        h.opacity += ((lit === i ? 0.35 : 0.13) - h.opacity) * ease;
      }
      exhibits.animate(elapsed, lit, ease);
    }
    dirty = false;
    if (pipeline) pipeline.render(dt, transition, reduced, aim);
    else renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  const layerGroups = [
    [rain.material, rippleMesh.material],
    beams,
    [skyline.material, offices.material],
  ];
  function layer(i, enabled) {
    for (const mat of layerGroups[i]) mat.visible = enabled;
    dirty = true;
  }
  quality(initial);
  requestAnimationFrame(frame);
  return {
    quality,
    layer,
    resetLayers() {
      layerGroups.forEach((_, i) => layer(i, true));
    },
    stats() {
      return {
        mode,
        width: canvas.width,
        height: canvas.height,
        fps: reduced ? null : fps,
        mirrors: !!pipeline,
      };
    },
    report(index, data) {
      exhibits.report(index, data);
      dirty = true;
    },
    identity(index) {
      exhibits.identity(index);
      dirty = true;
    },
    focus(index, resume = false) {
      if (index !== active) {
        exhibits.report(active, null);
        frames = sampleStart = fps = 0;
      }
      if (index !== 0 && active === 0) exhibits.identity(0);
      if (index === 0 && !reduced) exhibits.report(0, true);
      if (index >= 0) {
        featured = index;
        updateSelection();
      }
      hover = -1;
      paused = resume;
      transition = active === index ? 0 : 1;
      active = index;
      dirty = true;
      az = el = 0;
    },
  };
}
