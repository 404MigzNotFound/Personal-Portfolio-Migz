import { rainGlass } from "./weather.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Bake transforms only within a rigid assembly. Each assembly keeps its
// existing pivot, so the screen bezels follow the floating device exactly.
function pack(parent, parts) {
  const batches = new Map();
  for (const part of parts) {
    if (
      !part.isMesh ||
      part.isInstancedMesh ||
      !part.material.visible ||
      part.material.transparent
    )
      continue;
    const mat = part.material;
    if (!batches.has(mat)) batches.set(mat, []);
    batches.get(mat).push(part);
  }
  parent.updateWorldMatrix(true, true);
  const relative = new T.Matrix4().copy(parent.matrixWorld).invert();
  for (const [mat, items] of batches) {
    if (items.length < 2) continue;
    const base = items[0].geometry;
    const matrices = items.map((item) =>
      new T.Matrix4().multiplyMatrices(relative, item.matrixWorld),
    );
    if (items.every((item) => item.geometry === base)) {
      const batch = new T.InstancedMesh(base, mat, items.length);
      matrices.forEach((matrix, i) => batch.setMatrixAt(i, matrix));
      parent.add(batch);
    } else {
      // Device shells mix indexed and non-indexed geometry. Transform the
      // matching position, normal and UV streams once, before the first render.
      const pieces = items.map((item, i) => {
        const geo = item.geometry;
        return (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(
          matrices[i],
        );
      });
      const merged = new T.BufferGeometry();
      for (const attr of ["position", "normal", "uv"]) {
        const arrays = pieces.map((g) => g.getAttribute(attr).array);
        const values = new Float32Array(
          arrays.reduce((n, a) => n + a.length, 0),
        );
        let offset = 0;
        for (const a of arrays) {
          values.set(a, offset);
          offset += a.length;
        }
        merged.setAttribute(
          attr,
          new T.BufferAttribute(values, base.getAttribute(attr).itemSize),
        );
      }
      parent.add(new T.Mesh(merged, mat));
    }
    for (const item of items) item.removeFromParent();
  }
}

// Each exhibit shares a single tooltip target, independent of its moving parts.
export function buildExhibits({
  stations,
  slate,
  metal,
  mesh,
  glow,
  texture,
  box,
  plane,
  scene,
}) {
  const palette = ["#9adbed", "#fcba70", "#83d9b9", "#ffdb95"];
  const dim = glow("#06121b"),
    ink = glow("#101c28"),
    white = glow("#dcfffe", 1.3);
  const silver = metal.clone();
  silver.color.set("#f0faff");
  silver.metalness = 0.5;
  const wheel = new T.CylinderGeometry(1, 1, 1, 48);
  const rim = new T.TorusGeometry(1, 0.013, 5, 72);
  const dot = new T.OctahedronGeometry(0.05);
  const accents = [];
  const updates = [],
    cables = [];
  const bases = new Map();
  let identity;
  const respond = [];
  // Swap a screen only when its data changes. Each station reuses its canvas.
  function screen(index, material, paint) {
    const original = material.map;
    let overlay;
    respond[index] = (data) => {
      if (!data) {
        material.map = original;
        return;
      }
      overlay ??= texture(
        original.image.width,
        original.image.height,
        () => {},
      );
      const ctx = overlay.image.getContext("2d");
      ctx.save();
      paint(ctx, data);
      ctx.restore();
      overlay.needsUpdate = true;
      material.map = overlay;
    };
  }
  function statusScreen(index, material) {
    screen(index, material, (c, [label, state, done, total, blocked]) => {
      const accent = blocked ? "#ff9f87" : palette[index];
      c.fillStyle = "#091927";
      c.fillRect(0, 0, 512, 320);
      c.fillStyle = accent;
      c.font = "bold 34px monospace";
      c.fillText(label, 28, 60, 456);
      c.fillStyle = "#f6fcff";
      c.font = "600 57px sans-serif";
      c.fillText(state, 28, 159, 450);
      const width = 456 / total;
      for (let n = 0; n < total; n++) {
        c.fillStyle = n < done ? accent : "#364353";
        c.fillRect(28 + n * width, 229, width - 7, 21);
      }
    });
  }
  function mount(root, mat, y, r, h) {
    if (!bases.has(mat)) bases.set(mat, []);
    bases.get(mat).push({ root, y, r, h });
  }

  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  };
  const ring = (p, r, mat, x = 0, y = 0, z = 0) =>
    mesh(rim, mat, x, y, z, r, r, r, p);
  const tickBar = new T.BoxGeometry(0.016, 0.084, 0.024);
  function dial(parent, radius, color, count) {
    const marks = new T.InstancedMesh(tickBar, color, count),
      tmp = new T.Object3D();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * 2 * Math.PI;
      tmp.position.set(Math.sin(a) * radius, Math.cos(a) * radius, 0);
      tmp.rotation.z = -a;
      tmp.scale.y = i % 5 ? 0.65 : 1.9;
      tmp.updateMatrix();
      marks.setMatrixAt(i, tmp.matrix);
    }
    parent.add(marks);
  }
  function rounded(parent, m, w, h, d, r, x, y, z) {
    return mesh(
      new RoundedBoxGeometry(w, h, d, 2, r),
      m,
      x,
      y,
      z,
      1,
      1,
      1,
      parent,
    );
  }
  function wire(p, points, m, width) {
    const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
    const tube = mesh(
      new T.TubeGeometry(path, 28, width, 5, false),
      m,
      0,
      0,
      0,
      1,
      1,
      1,
      p,
    );
    if (m === metal) cables.push(tube);
    return path;
  }
  function display(role, accent) {
    const map = texture(512, 320, (c) => {
      const g = c.createLinearGradient(0, 0, 512, 320);
      g.addColorStop(0, "#16364a");
      g.addColorStop(0.62, "#04121f");
      g.addColorStop(1, "#102631");
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 320);
      c.fillStyle = "#eaffff";
      c.font = "bold 20px monospace";
      c.fillText(
        ["DEVICE FLEET", "CHECK-IN   /   API", "NETWORK", "DATA"][role],
        24,
        38,
      );
      c.fillStyle = accent;
      c.fillRect(25, 55, 462, 2);
      if (role === 0 || role === 2) {
        const points =
          role === 0
            ? [
                [254, 170],
                [90, 113],
                [75, 234],
                [414, 103],
                [421, 238],
                [250, 272],
              ]
            : [
                [100, 226],
                [188, 105],
                [280, 245],
                [427, 139],
              ];
        for (let i = 1; i < points.length; i++) {
          c.strokeStyle = accent;
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(...points[role === 0 ? 0 : i - 1]);
          c.lineTo(...points[i]);
          c.stroke();
        }
        for (const [x, y] of points) {
          c.fillStyle = "#0e2533";
          c.beginPath();
          c.arc(x, y, 26, 0, 7);
          c.fill();
          c.stroke();
          c.fillStyle = accent;
          c.beginPath();
          c.arc(x, y, 11, 0, 7);
          c.fill();
        }
      } else if (role === 1) {
        const lines = [
          "function checkIn(staff) {",
          "  const id = staff.id;",
          "  if (today.has(id)) {",
          "    return 409;",
          "  }",
          "  today.add(id);",
          "  return 201;",
          "}",
        ];
        c.font = "19px monospace";
        lines.forEach((line, i) => {
          c.fillStyle = "#7194ae";
          c.fillText(String(i + 1), 25, 91 + i * 28);
          c.fillStyle = i === 3 ? "#ffb58b" : i === 6 ? "#a0edbf" : "#deeff7";
          c.fillText(line, 62, 91 + i * 28);
        });
      } else {
        for (let i = 0; i < 10; i++) {
          let x = 48 + 24 * (i % 4),
            y = 84 + 23 * i;
          c.fillStyle = "#718997";
          c.fillRect(22, y, 9, 8);
          for (let j = 0; j < 2 + ((i * 7) % 3); j++) {
            c.fillStyle = [accent, "#e1f8ff", "#aa8fff", "#fbbe77"][
              (i + j) % 4
            ];
            const w = ((i * 31 + j * 23) % 72) + 40;
            c.fillRect(x, y, w, 9);
            x += w + 13;
          }
        }
      }
    });
    map.anisotropy = 4;
    return new T.MeshBasicMaterial({
      map,
      fog: false,
      color: new T.Color(1.35, 1.45, 1.5),
    });
  }
  function device(parent, x, y, z, w, h, face, angle = 0) {
    const g = group(parent, x, y, z);
    g.rotation.y = angle;
    rounded(g, silver, w, h, 0.108, 0.05, 0, 0, 0);
    rounded(g, dim, w - 0.035, h - 0.035, 0.042, 0.02, 0, 0, 0.052);
    mesh(plane, face, 0, 0, 0.076, w - 0.128, h - 0.137, 1, g);
    mesh(box, metal, 0, h / 2 - 0.048, 0.078, 0.12, 0.033, 0.009, g);
    return g;
  }
  const keys = (p, x, y, z, w) => {
    const k = new T.InstancedMesh(box, dim, 55),
      tmp = new T.Object3D();
    tmp.scale.set(0.077 * w, 0.016, 0.078 * w);
    for (let i = 0; i < 55; i++) {
      tmp.position.set(
        x + ((i % 11) - 5) * w * 0.088,
        y,
        z + (Math.floor(i / 11) - 2) * w * 0.087,
      );
      tmp.updateMatrix();
      k.setMatrixAt(i, tmp.matrix);
    }
    p.add(k);
  };
  stations.forEach((root, i) => {
    const light = glow(palette[i], 2.15),
      tint = glow(palette[i], 0.48);
    accents.push([light, light.color.clone()]);
    const deck = (mat, y, r, h) => mount(root, mat, y, r, h);
    deck(slate, 0.14, 1.81, 0.28);
    deck(light, 0.294, 1.74, 0.035);
    deck(metal, 0.4, 1.76, 0.17);
    deck(dim, 0.51, 1.6, 0.055);
    deck(light, 0.558, 1.49, 0.034);
    deck(metal, 0.626, 1.37, 0.103);
    const pointer = group(root, 0, 0.691);
    pointer.rotation.x = -Math.PI / 2;
    dial(pointer, 1.23, tint, 60);
    const inner = ring(pointer, 0.96, light);
    const spindle = group(root, 0, 2.32, 0);
    const plume = new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      opacity: 0.125,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      map: texture(32, 256, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, palette[i] + "00");
        g.addColorStop(1, palette[i]);
        c.fillStyle = g;
        c.fillRect(0, 0, 32, 256);
      }),
    });
    mesh(
      new T.CylinderGeometry(1.46, 0.95, 2.25, 36, 1, true),
      plume,
      0,
      1.8,
      0,
      1,
      1,
      1,
      root,
    );
    const track = group(root, 0, 0.72, 0);
    for (let s = 0; s < 4; s++)
      mesh(
        dot,
        light,
        Math.sin(s * 1.571) * 1.16,
        0,
        Math.cos(s * 1.571) * 1.16,
        1,
        0.75,
        1,
        track,
      );
    pack(track, track.children);
    updates.push((t) => {
      track.rotation.y = t * 0.55 + i;
      inner.scale.setScalar(0.95 + Math.sin(2 * t) * 0.053);
      spindle.position.y = 2.32 + Math.sin(t * 1.15 + i) * 0.065;
      spindle.rotation.y =
        -root.position.x * 0.044 + Math.sin(t * 0.53 + i) * 0.12;
    });
    if (i === 0) {
      mesh(wheel, metal, 0, 0, 0, 1.2, 0.16, 1.2, spindle).rotation.x =
        Math.PI / 2;
      const symbols = [
        // Stylized fingerprint for the profile view.
        "M10 8C17 1 30 0 38 7 M5 22C5 18 6 15 7 13 M42 12C47 20 42 29 46 33 " +
          "M4 32C11 28 7 21 12 14C19 5 34 7 38 17C41 24 37 32 42 38 " +
          "M9 38C13 35 16 30 16 23C16 14 28 11 32 20C35 27 30 34 36 42 " +
          "M15 42C21 36 22 30 22 23C22 20 27 20 27 24C27 31 25 38 29 45 " +
          "M20 46L22 42",
        "M1 11 24 1 47 11 24 21Z M10 16V25Q24 34 38 25V16 M46 12V24",
        "M13 6 2 16 13 26 M35 6 46 16 35 26 M28 1 20 31",
      ];
      const faces = [];
      function face(i) {
        return (faces[i] ??= texture(384, 384, (c) => {
          const bg = c.createRadialGradient(192, 200, 0, 192, 200, 190);
          bg.addColorStop(0, "#22324a");
          bg.addColorStop(1, "#0b1321");
          c.fillStyle = bg;
          c.fillRect(0, 0, 384, 384);
          c.fillStyle = "#9ec4db50";
          for (let y = 0; y < 384; y += 12)
            for (let x = 0; x < 384; x += 12) c.fillRect(x, y, 1.4, 1.4);
          c.strokeStyle = "#e4f5ff";
          c.shadowColor = "#a6d8f7";
          c.shadowBlur = 7;
          c.lineWidth = i === 0 ? 2.3 : 3.1;
          c.lineJoin = "round";
          c.lineCap = "round";
          c.save();
          c.translate(63, i === 0 ? 64 : 106);
          c.scale(5.35, 5.35);
          c.stroke(new Path2D(symbols[i]));
          c.restore();
          if (i === 0) return;
          c.fillStyle = "#e4f5ff";
          c.font = "bold 18px monospace";
          c.textAlign = "center";
          c.fillText(i === 1 ? "Q C U" : "S K I L L S", 192, 319);
        }));
      }
      const scan = mesh(
        plane,
        new T.MeshBasicMaterial({
          color: 0xb6efff,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        }),
        0,
        0,
        0.094,
        1,
        0.025,
        1,
        spindle,
      );
      scan.visible = false;
      let started = null,
        profile = true;
      respond[0] = (enabled) => {
        started = enabled && profile ? -1 : null;
        scan.visible = false;
      };
      updates.push((t) => {
        if (started === null) return;
        if (started < 0) started = t;
        const age = t - started;
        scan.visible = age < 1.45;
        if (!scan.visible) {
          started = null;
          return;
        }
        scan.position.y = 0.93 - (1.86 * age) / 1.45;
        scan.scale.x = 2 * Math.sqrt(1.17 - scan.position.y ** 2);
      });
      const badge = new T.MeshBasicMaterial({ map: face(0), fog: false });
      mesh(
        new T.CircleGeometry(1.13, 64),
        badge,
        0,
        0,
        0.087,
        1,
        1,
        1,
        spindle,
      );
      updates.push((t) => (spindle.rotation.y += Math.sin(t * 0.68) * 0.26));
      identity = (index) => {
        badge.map = face(index);
        profile = index === 0;
        if (!profile) respond[0](false);
      };
      ring(spindle, 1.15, light, 0, 0, 0.09);
      const frame = group(spindle);
      dial(frame, 1.33, light, 80);
      const arc = new T.TorusGeometry(1.48, 0.026, 6, 46, 1.47);
      for (let k = 0; k < 3; k++) {
        mesh(arc, tint, 0, 0, 0.025, 1, 1, 1, frame).rotation.z = k * 2.094;
      }
      pack(frame, frame.children);
      const orbit = group(spindle, 0, -0.86, 0);
      orbit.rotation.x = 1.34;
      orbit.rotation.y = 0.06;
      ring(orbit, 1.6, tint);
      mesh(dot, white, 1.59, 0, 0, 2, 2, 2, orbit);
      updates.push((t) => {
        frame.rotation.z = t * 0.16;
        orbit.rotation.z = t * 0.9;
      });
    }
    if (i === 1) {
      const live = display(0, palette[i]);
      statusScreen(1, live);
      const mac = device(spindle, -0.19, 0.16, 0, 2.55, 1.65, live);
      mac.rotation.x = -0.15;
      rounded(spindle, silver, 2.58, 0.12, 1.49, 0.053, -0.19, -0.72, 0.77);
      keys(spindle, -0.19, -0.65, 0.58, 1.88);
      mesh(box, metal, -0.19, -0.65, 1.22, 0.75, 0.014, 0.34, spindle);
      device(
        spindle,
        1.02,
        -0.05,
        0.68,
        0.89,
        1.34,
        display(2, "#ffce83"),
        -0.37,
      );
      device(spindle, -1.27, -0.44, 1.06, 0.49, 0.92, live, 0.29);
      pack(
        spindle,
        spindle.children.flatMap((child) =>
          child.isGroup ? child.children : [child],
        ),
      );
      const arch = ring(spindle, 1.47, tint, 0, 0.03, -0.48);
      arch.rotation.x = 0.24;
      for (let k = 0; k < 3; k++) {
        const beacon = mesh(dot, light, 0, 0, 0, 1.8, 1.8, 1.8, arch);
        updates.push((t) => {
          beacon.position.set(
            Math.cos(t * 0.6 + 2.09 * k),
            Math.sin(t * 0.6 + 2.09 * k),
            0,
          );
        });
      }
      const mount = group(spindle, 0, -0.96, 0.48);
      for (const side of [-1, 1]) {
        mesh(box, metal, side * 0.87, 0.08, 0, 0.15, 0.24, 0.74, mount);
        mesh(box, light, side * 0.87, 0.1, 0.38, 0.092, 0.032, 0.02, mount);
      }
      mesh(box, silver, 0, 0, 0.08, 2.65, 0.15, 0.86, mount);
      pack(mount, mount.children);
      spindle.rotation.x = 0.31;
    }
    if (i === 2) {
      rounded(spindle, metal, 3.1, 0.14, 1.58, 0.06, 0, -0.88, 0.24);
      mesh(box, silver, 0, -0.48, 0, 0.21, 0.66, 0.15, spindle);
      device(spindle, 0, 0.36, 0, 2.02, 1.43, display(1, palette[i]));
      for (const sign of [-1, 1]) {
        const monitor = display(
          sign < 0 ? 2 : 3,
          sign < 0 ? "#79deff" : "#cfa0ff",
        );
        if (sign === 1) statusScreen(2, monitor);
        device(
          spindle,
          sign * 1.28,
          0.1,
          0.38,
          0.8,
          1.42,
          monitor,
          sign * -0.58,
        );
        mesh(box, metal, sign * 1.28, -0.68, 0.34, 0.14, 0.29, 0.14, spindle);
      }
      rounded(spindle, silver, 1.41, 0.07, 0.61, 0.03, -0.2, -0.77, 0.54);
      keys(spindle, -0.2, -0.729, 0.54, 1.34);
      rounded(spindle, silver, 0.24, 0.09, 0.37, 0.045, 0.8, -0.75, 0.63);
      mesh(box, light, 0, -0.87, 1.035, 2.86, 0.03, 0.015, spindle);
      pack(
        spindle,
        spindle.children.flatMap((child) =>
          child.isGroup ? child.children : [child],
        ),
      );
      const packets = group(spindle, 0, 1.28, -0.11);
      for (let k = -1; k <= 1; k++)
        mesh(box, tint, k * 0.62, 0, 0, 0.53, 0.032, 0.032, packets);
      pack(packets, packets.children);
      const cursor = mesh(dot, light, 0, 0, 0, 1.5, 1.5, 1.5, packets);
      const paintStatus = respond[2];
      const loop = [0, 1, 2, 5, 6, 7, 0, 1, 2, 3, 4, 7];
      const accepted = [0, 1, 2, 5, 6, 7],
        rejected = [0, 1, 2, 3, 4, 7];
      let traceStart = null,
        trace;
      respond[2] = (data) => {
        paintStatus(data);
        traceStart = data ? -1 : null;
        trace = data?.[4] ? rejected : accepted;
      };
      const running = new T.MeshBasicMaterial({
        color: 0x8bf9c2,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
      });
      const highlight = mesh(
        plane,
        running,
        0,
        0,
        0.081,
        1.8,
        0.105,
        1,
        spindle,
      );
      updates.push((t) => {
        if (traceStart === -1) traceStart = t;
        const progress = traceStart === null ? 1 : (t - traceStart) / 1.5;
        const tracing = progress < 1;
        const line = tracing
          ? trace[Math.floor(progress * trace.length)]
          : loop[Math.floor(t * 2) % loop.length];
        // A rejected write returns to the client instead of reaching storage.
        const travel =
          trace === rejected ? Math.min(progress, 1 - progress) : progress;
        cursor.position.x = tracing
          ? 1.78 * travel - 0.89
          : Math.sin(t * 2) * 0.89;
        cursor.scale.setScalar(tracing ? 2.2 : 1.5);
        highlight.position.y = 0.67 - line * 0.113;
        highlight.material.color.setHex(line === 3 ? 0xff815a : 0x8bf9c2);
      });
      spindle.rotation.x = 0.24;
    }
    if (i === 3) {
      const cabinet = group(spindle);
      function drawRecords(c, items) {
        c.fillStyle = "#ece5d0";
        c.fillRect(0, 0, 512, 256);
        for (let n = 0; n < 2; n++) {
          const x = 256 * n;
          c.strokeStyle = "#755f34";
          c.lineWidth = 3;
          c.strokeRect(x + 10, 10, 236, 236);
          const entry = items[n];
          if (!entry && (items.length || n)) continue;
          const [issuer, title, field] = entry || [
            "No matches",
            "Clear filters",
            "",
          ];
          c.fillStyle = "#243547";
          c.font = "bold 32px serif";
          c.fillText(issuer, x + 22, 58, 212);
          c.font = "20px sans-serif";
          const words = title.split(" ");
          for (let line = 0; words.length && line < 3; line++) {
            let row = words.shift();
            while (
              words.length &&
              (line === 2 || c.measureText(row + " " + words[0]).width < 212)
            )
              row += " " + words.shift();
            c.fillText(row, x + 22, 98 + line * 24, 212);
          }
          c.font = "16px sans-serif";
          c.fillText(field, x + 22, 204, 137);
          if (!entry) continue;
          c.fillStyle = "#a8833f";
          c.beginPath();
          c.arc(x + 198, 203, 24, 0, Math.PI * 2);
          c.fill();
        }
      }
      const paper = texture(512, 256, (c) =>
        drawRecords(c, [
          ["Credentials", "Certifications", "By issuer"],
          ["Training", "Courses & workshops", "By field"],
        ]),
      );
      const records = new T.MeshBasicMaterial({ map: paper });
      screen(3, records, drawRecords);
      mesh(plane, records, 0, 0.64, 0, 2.62, 1.25, 1, cabinet);
      for (const side of [-1, 1]) {
        mesh(box, silver, 1.49 * side, 0, 0.12, 0.095, 3.05, 0.53, cabinet);
        mesh(box, metal, 0, 1.48 * side, 0.13, 3.11, 0.15, 0.61, cabinet);
        mesh(box, light, 0, 1.34 * side, 0.21, 2.84, 0.036, 0.12, cabinet);
      }
      mesh(box, metal, 0, 0, -0.11, 3, 2.86, 0.17, cabinet);
      mesh(box, silver, 0, -0.055, 0.14, 2.92, 0.055, 0.5, cabinet);
      pack(cabinet, cabinet.children);
      mesh(plane, rainGlass(), 0, 0, 0.62, 2.91, 2.87, 1, cabinet);
      const medal = group(spindle, 0, -0.7, 0.17);
      medal.scale.setScalar(0.49);
      const shield = new T.Shape();
      shield.moveTo(0, 1.19);
      shield.lineTo(1.04, 0.8);
      shield.lineTo(0.94, -0.14);
      shield.quadraticCurveTo(0.87, -0.72, 0, -1.18);
      shield.quadraticCurveTo(-0.87, -0.72, -0.94, -0.14);
      shield.lineTo(-1.04, 0.8);
      shield.closePath();
      const relief = new T.ExtrudeGeometry(shield, {
        depth: 0.13,
        bevelSize: 0.045,
        bevelThickness: 0.05,
        bevelSegments: 3,
      });
      mesh(relief, silver, 0, 0, -0.2, 1.08, 1.08, 1, medal);
      mesh(relief, light, 0, 0, -0.09, 1, 1, 1, medal);
      mesh(relief, metal, 0, 0, -0.01, 0.94, 0.94, 1, medal);
      mesh(relief, ink, 0, 0, 0.06, 0.83, 0.83, 1, medal);
      for (const [x, y, a, w] of [
        [-0.3, -0.066, -0.78, 0.65],
        [0.214, 0.092, 0.8, 1.04],
      ])
        rounded(medal, light, w, 0.15, 0.144, 0.045, x, y, 0.29).rotation.z = a;
      pack(medal, medal.children);
      const halo = group(spindle, 0, -0.7, 0.1);
      halo.scale.setScalar(0.43);
      ring(halo, 1.38, tint);
      dial(halo, 1.52, light, 60);
      const hex = new T.RingGeometry(0.32, 0.37, 6);
      for (const s of [-1, 1]) {
        mesh(
          wheel,
          metal,
          s * 1.1,
          -0.82,
          0.3,
          0.38,
          0.1,
          0.38,
          spindle,
        ).rotation.x = Math.PI / 2;
        mesh(hex, light, s * 1.1, -0.82, 0.36, 1, 1, 1, spindle);
        mesh(dot, white, s * 1.1, -0.82, 0.38, 3, 3, 2, spindle);
      }
      pack(spindle, spindle.children);
      updates.push((t) => {
        medal.rotation.y = Math.sin(t * 0.68) * 0.48;
        halo.rotation.z = -t * 0.23;
      });
    }
    // Status pulses move along the physical cable running to the next bay.
    if (i < 3) {
      const a = root.position,
        b = stations[i + 1].position;
      const points = [
        [a.x, 0.09, a.z],
        [a.x + 1.22, 0.075, 1.97],
        [a.x + 2.16, 0.062, 2.56],
        [b.x - 1.1, 0.07, 1.76],
        [b.x, 0.06, b.z],
      ];
      wire(scene, points, metal, 0.064);

      const path = wire(
        scene,
        points.map(([x, y, z]) => [x, y + 0.064, z]),
        tint,
        0.013,
      );
      const signal = mesh(dot, light, 0, 0, 0, 1.7, 1.2, 1.7);
      updates.push((t) =>
        path.getPoint((t * 0.3 + i * 0.2) % 1, signal.position),
      );
    }
  });
  pack(scene, cables);
  // The four pedestals share finishes and only change size on resize.
  const decks = Array.from(bases, ([material, items]) => {
    const geometry = new T.InstancedMesh(wheel, material, items.length);
    scene.add(geometry);
    return { geometry, items };
  });
  const temp = new T.Matrix4();
  return {
    resize() {
      for (const { geometry, items } of decks) {
        items.forEach(({ root, y, r, h }, i) => {
          const scale = root.scale.x;
          temp.makeScale(scale * r, scale * h, scale * r);
          temp.setPosition(root.position.x, y * scale, root.position.z);
          geometry.setMatrixAt(i, temp);
        });
        geometry.instanceMatrix.needsUpdate = true;
        geometry.computeBoundingSphere();
      }
    },
    identity,
    report(index, data) {
      respond[index]?.(data);
    },
    animate(t, lit, ease) {
      for (let i = 0; i < accents.length; i++) {
        const [mat, base] = accents[i];
        const factor =
          1 + ease * (((lit === i ? 1.6 : 1) * base.g) / mat.color.g - 1);
        mat.color.multiplyScalar(factor);
      }
      for (const update of updates) update(t);
    },
  };
}
