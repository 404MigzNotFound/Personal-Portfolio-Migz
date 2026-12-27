// Small inline diagrams share the drawer's accent and have no image downloads.
const label = (x, y, t) => `<text x="${x}" y="${y}">${t}</text>`;
function route(d) {
  return `<path class="trace" d="${d}"/><path class="current" d="${d}"/>`;
}
function attendance() {
  return `${route("M85 54H317")}
 <g transform="translate(73 54)"><rect x="-19" y="-32" width="38" height="64" rx="7"/><path d="M-6 -26H6M-4 26H4"/><path class="pen" d="M-10 0l7 7 14-15"/></g>
 <g transform="translate(200 54)"><path d="M0-32 28-16V16L0 32-28 16V-16Z"/><path class="pen" d="M-9 -6l-7 6 7 6M9 -6l7 6-7 6M4 -11l-8 22"/></g>
 <g transform="translate(327 54)"><path d="M-27-19V19a27 9 0 0 0 54 0V-19Z"/><ellipse cx="0" cy="-19" rx="27" ry="10"/><path d="M-27-6a27 9 0 0 0 54 0M-27 7a27 9 0 0 0 54 0"/></g>
 ${label(73, 108, "Flutter")}${label(200, 108, "PHP API")}${label(327, 108, "MySQL")}`;
}
function portfolio() {
  return (
    `<defs>
   <linearGradient id="metal" x2=".9" y2=".8"><stop stop-color="#7e99ab"/><stop offset="0.55" stop-color="#466c79"/><stop offset="1" stop-color="#233b4c"/></linearGradient>
   <radialGradient id="lit"><stop stop-color="#88efbf" stop-opacity=".58"/><stop offset="1" stop-color="#88efbf" stop-opacity="0"/></radialGradient>
  </defs>` +
    [0, 1, 2, 3]
      .map((i) => {
        const body = `<path style="fill:${i ? "url(#metal)" : "none"}" d="M-23-24V-50L0-62 23-50V-24L0-12Z"/><path fill="none" d="M-23-50L0-38 23-50M0-38V-12"/>`;
        return `<g class="render-layer" transform="translate(${56 + i * 96} 76)">
    <rect x="-45" y="-76" width="90" height="124" fill="transparent" stroke="none"/>
    ${i === 3 ? '<circle cy="-34" r="42" fill="url(#lit)" stroke="none"/>' : ""}
    <ellipse rx="35" ry="9" fill="#1c313d"/><ellipse cy="-5" rx="29" ry="8" fill="#102930"/>
    ${i > 1 ? `<g transform="translate(0 -11) scale(1 -.38)" opacity=".44">${body}</g>` : ""}
    <g class="hovering" style="animation-delay:-${i * 0.51}s">${body}</g>
    ${label(0, 38, ["Mesh", "Metal", "Mirror", "Light"][i])}</g>`;
      })
      .join("")
  );
}
// Isometric miniature. Each island has its own palette and landmark.
function islands() {
  const positions = [
    [53, 85],
    [150, 54],
    [249, 88],
    [346, 54],
  ];
  const colors = ["#86dbff", "#f4c58b", "#a2d8a7", "#cea8ff"];
  function block(x, y, w, h) {
    return `<g transform="translate(${x} ${y})">
    <path d="M${-w} 0v${-h}l${w} ${-w / 2} ${w} ${w / 2}v${h}l${-w} ${w / 2}Z" fill="#172838"/>
    <path d="M${-w} ${-h}l${w} ${w / 2} ${w} ${-w / 2} ${-w} ${-w / 2}Z" fill="currentColor" fill-opacity=".55"/>
    <path d="M0 ${w / 2 - h}v${h}" /></g>`;
  }
  return (
    route("M53 85L150 54 249 88 346 54") +
    positions
      .map(
        (
          [x, y],
          i,
        ) => `<g class="island" style="color:${colors[i]}" transform="translate(${x} ${y})">
    <path d="M-42 0V12L0 32 42 12V0L0 20Z" fill="#0d1621"/><path d="M-42 0L0-20 42 0 0 20Z" fill="currentColor" fill-opacity=".24"/>
    <path d="M-42 6L0 26 42 6M0 20V32" fill="none" opacity=".5"/>
    <g class="hovering" style="animation-delay:-${i * 0.44}s">${
      [
        block(0, -7, 13, 25) +
          block(-17, 1, 9, 14) +
          block(8, 6, 10, 16) +
          '<path d="M0-39v-11M-6-20v-6M-3-19v-6"/>',
        block(0, 0, 16, 22) + '<path d="M-9-25v-6a9 9 0 0 1 18 0v7M-9-14v6"/>',
        [-20, -10, 0, 10, 20]
          .map((x, n) =>
            block(x, 5 - Math.abs(x) * 0.45, 5, [7, 14, 25, 18, 10][n]),
          )
          .join(""),
        block(0, -5, 15, 15) +
          block(-17, 3, 9, 22) +
          block(15, 3, 9, 22) +
          '<path d="M0-27v-16l11 4-11 4"/>',
      ][i]
    }</g><circle class="beacon" cx="24" cy="-20" r="2.7" style="animation-delay:-${i * 0.57}s"/></g>`,
      )
      .join("")
  );
}
const nodes = [
  [53, 57],
  [147, 32],
  [147, 87],
  [245, 58],
  [346, 58],
];
function network() {
  return (
    '<g class="wires"></g>' +
    nodes
      .map(
        ([x, y], i) =>
          `<g class="device-node" transform="translate(${x} ${y})"><rect x="-20" y="-13" width="40" height="26" rx="5"/>
 ${i === 0 || i === 4 ? '<path d="M0 13v6m-9 0h18"/><path class="pen" d="M-11 0h22"/>' : '<path d="M-12-4H12M-12 4H12M6-8l6 4-6 4M-6 0l-6 4 6 4"/>'}</g>`,
      )
      .join("")
  );
}
const actions = [
  ["Staff A", "Staff B", "Reset"],
  ["Geometry", "Materials", "Reflections", "Bloom"],
  ["Network", "Security", "Music", "Games"],
  ["Link A", "Link B", "Send packet"],
];
const lessons = [
  [
    "Networking",
    "Which device routes traffic between networks?",
    ["Switch", "Router"],
    1,
    "A router selects the next hop between networks.",
  ],
  [
    "Security",
    "Which sign-in uses two different factors?",
    ["Two passwords", "Password + key"],
    1,
    "A password is something you know. A security key is something you have.",
  ],
  [
    "Music",
    "How many semitones make an octave?",
    ["12", "7"],
    0,
    "An octave spans twelve semitones.",
  ],
  [
    "Game development",
    "What changes velocity over time?",
    ["Acceleration", "Position"],
    0,
    "Apply acceleration over each time step to update velocity.",
  ],
];
const layers = [
  "Repeated pavers and pillars share geometry. Each instance carries its own position, rotation and scale.",
  "Three maps describe each surface. Color sets its base tone, normals catch the light and roughness spreads the reflection.",
  "Medium and High mirror the courtyard into a half-resolution texture. The wet stone’s normal map distorts that reflection.",
  "Bright lights bloom on Medium and High. ACES tone mapping shapes the final highlights, while the text stays in HTML.",
];
export function preview(panel, n, stage, report) {
  if (n === 4) return clipPreview(panel, report);
  if (n === 5) return atlasPreview(panel, report);
  const caption = [
    "Check in sample staff",
    "Explore the rendering pipeline",
    "Choose a sample lesson",
    "Switch links to reroute traffic",
  ][n];
  panel.innerHTML = `<svg aria-hidden="true" viewBox="0 0 400 124" focusable="false">${[attendance, portfolio, islands, network][n]()}</svg>
    <div class="mini"><span class="micro">${caption}</span>
    <div class="trial" role="group" aria-label="${caption}">${actions[n].map((item, i) => `<button data-action="${i}">${item}</button>`).join("")}</div>
    <div class="feedback" aria-live="polite"></div></div>`;
  const buttons = [...panel.querySelectorAll("[data-action]")];
  const svg = panel.querySelector("svg");
  const feedback = panel.querySelector(".feedback");
  function select(i, selector) {
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    svg
      .querySelectorAll(selector)
      .forEach((node, j) => node.classList.toggle("selected", i === j));
  }
  function message(str) {
    feedback.textContent = str;
  }
  const prompts = [
    "Check in the same person twice. Can you keep the log at one row?",
    "Select Reflections to find out when the scene needs a second camera view.",
    "Solve two different lessons. A replay only counts once.",
    "Turn off both links and send a packet. Restore one link, then send again.",
  ];
  const goal = document.createElement("div");
  goal.className = "experiment";
  goal.setAttribute("role", "status");
  goal.textContent = prompts[n];
  panel.querySelector(".trial").before(goal);
  function complete(note) {
    goal.classList.add("verified");
    goal.textContent = "✓ " + note;
  }
  const records = new Set(),
    completed = new Set();
  function extra(markup) {
    const section = document.createElement("div");
    section.className = "inspect";
    section.innerHTML = markup;
    feedback.after(section);
    return section;
  }
  let admin,
    request = null,
    track = 0;
  const inspect =
    extra(`<details class="engineering"><summary>Inspect ${["the request", "performance", "the learning map", "the route"][n]}</summary>
    <div class="trace-data"></div>
    <div class="answers" role="group" aria-label="Engineering notes"></div>
    <p class="decision"></p></details>`);
  const sheet = inspect.querySelector("details");
  const readout = inspect.querySelector(".trace-data");
  let selectedNote = 0;
  const notes = explanations[n].map(([caption], i) => {
    const b = document.createElement("button");
    b.textContent = caption;
    b.onclick = () => {
      selectedNote = i;
      updateInspector();
      inspect.querySelector(".decision").scrollIntoView({ block: "nearest" });
    };
    inspect.querySelector(".answers").append(b);
    return b;
  });
  function updateInspector() {
    // Keep the snapshot current even while details are collapsed.
    const rows = [];
    if (n === 0) {
      const staff = request && actions[0][request.id];
      rows.push(
        [
          "Flutter",
          staff
            ? "POST /attendance · " + staff
            : "Select a sample staff member",
        ],
        [
          "PHP",
          !request
            ? "Waiting for a request"
            : request.duplicate
              ? "409 Conflict"
              : "201 Created",
        ],
        [
          "MySQL",
          records.size +
            " of 2 present" +
            (request?.duplicate ? " · No new row" : ""),
        ],
      );
    } else if (n === 1) {
      const stats = stage()?.stats();
      if (stats)
        rows.push(
          ["Buffer", stats.width + " × " + stats.height + " · " + stats.mode],
          ["Mirror + bloom", stats.mirrors ? "On" : "Off"],
          [
            "Frame rate",
            stats.fps === null
              ? "Reduced motion · On demand"
              : stats.fps
                ? stats.fps + " fps · Latest sample"
                : "Measuring…",
          ],
        );
      else rows.push(["3D scene", "Not running"]);
    } else if (n === 2) {
      rows.push(
        ["Sample track", lessons[track][0]],
        ["Lesson", completed.has(track) ? "Solved" : "Awaiting an answer"],
        ["Progress", completed.size + " of 4 · This preview only"],
      );
    } else {
      const route = trace();
      rows.push(
        ["Links", edges.size + " connected"],
        [
          "Path",
          route.map((k) => nodeNames[k]).join(" → ") || "No path to server",
        ],
        ["Hops", route.length ? route.length - 1 : "Unreachable"],
      );
    }
    readout.replaceChildren();
    for (const [label, value] of rows) {
      const row = document.createElement("div");
      const key = document.createElement("span");
      key.textContent = label;
      row.append(key, String(value));
      readout.append(row);
    }
    notes.forEach((b, i) => b.setAttribute("aria-pressed", i === selectedNote));
    inspect.querySelector(".decision").textContent =
      explanations[n][selectedNote][1];
  }
  sheet.ontoggle = () => {
    if (!sheet.open) return;
    if (n === 1) updateInspector();
    sheet.scrollIntoView({ block: "nearest" });
  };
  if (n === 1) {
    const sample = document.createElement("button");
    sample.textContent = "Refresh reading";
    sample.onclick = updateInspector;
    readout.after(sample);
  }
  if (n === 0) {
    const parts = extra(
      '<button aria-expanded="false">Administrator view</button><div hidden></div>',
    );
    admin = parts.querySelector("div");
    const button = parts.querySelector("button");
    button.onclick = () => {
      admin.hidden = !admin.hidden;
      button.setAttribute("aria-expanded", !admin.hidden);
    };
    roster();
  }
  function roster() {
    admin.innerHTML = [0, 1]
      .map(
        (i) =>
          `<div class="record"><span>${actions[0][i]}</span>${records.has(i) ? "Present" : "Awaiting check-in"}</div>`,
      )
      .join("");
  }
  if (n === 1) {
    const control = extra(
      `<span>Live courtyard layers</span><div class="answers">${["Rain", "Beams", "Skyline"].map((label) => `<button aria-pressed="true">${label}</button>`).join("")}</div>`,
    );
    control.querySelectorAll("button").forEach(
      (b, i) =>
        (b.onclick = () => {
          if (!stage?.())
            return message(
              "The 3D scene is unavailable. You can still explore each rendering step above.",
            );
          const enabled = b.getAttribute("aria-pressed") !== "true";
          stage().layer(i, enabled);
          b.setAttribute("aria-pressed", enabled);
          report([
            "Courtyard",
            b.textContent + (enabled ? " on" : " off"),
            control.querySelectorAll('[aria-pressed="true"]').length,
            3,
          ]);
          updateInspector();
        }),
    );
  }
  const score = n === 2 ? extra("<span>0 of 4 lessons solved</span>") : null;

  function checkIn(i) {
    if (i === 2) records.clear();
    const duplicate = records.has(i);
    if (i === 2) {
      goal.textContent = prompts[n];
      goal.classList.remove("verified");
    }
    if (duplicate && records.size === 1)
      complete("One database row survived a repeated check-in.");
    request = i === 2 ? null : { id: i, duplicate };
    if (i < 2) records.add(i);
    const label =
      i === 2
        ? "Local log cleared"
        : duplicate
          ? "409 · Duplicate rejected"
          : "201 · Check-in recorded";
    message(label + " · " + records.size + "/2");
    for (const j of records)
      feedback.insertAdjacentHTML(
        "beforeend",
        `<div class="record"><span>${actions[0][j]}</span>Present</div>`,
      );
    roster();
    svg.classList.toggle("duplicate", duplicate);
    report([
      "Attendance",
      i === 2 ? "Ready" : duplicate ? "409" : "201",
      records.size,
      2,
      duplicate,
    ]);
    updateInspector();
  }
  function lesson(i) {
    select(i, ".island");
    track = i;
    report(["Skillgrid", lessons[i][0], completed.size, 4]);
    updateInspector();
    const [title, question, answers, correct, explanation] = lessons[i];
    feedback.innerHTML = `<strong>${title}</strong> · ${question}
      <div class="answers">${answers.map((a) => `<button>${a}</button>`).join("")}</div><div role="status"></div>`;
    feedback.querySelectorAll("button").forEach(
      (b, index) =>
        (b.onclick = () => {
          if (index === correct) {
            completed.add(i);
            if (completed.size >= 2) complete("Two distinct lessons completed. Replays keep the same progress.");
            score.textContent = completed.size + " of 4 lessons solved";
            buttons[i].classList.add("solved");
          }
          report([
            "Skillgrid",
            index === correct ? "Solved" : "Retry",
            completed.size,
            4,
            index !== correct,
          ]);
          updateInspector();
          feedback.querySelector('[role="status"]').textContent =
            index === correct
              ? "Correct. " + explanation
              : [
                  "A switch connects devices on a local network. Try the device that joins different networks.",
                  "Both passwords are something you know. Look for a physical factor.",
                  "Seven is the number of notes in a major scale. Count all the half steps.",
                  "Position describes where an object is. What makes it speed up?",
                ][i];
        }),
    );
  }
  const edges = new Set(["01", "13", "02", "23", "34"]);
  const nodeNames = ["PC", "A", "B", "Core", "Server"];
  let start = -1;
  function link(a, b) {
    return a < b ? "" + a + b : "" + b + a;
  }
  function trace() {
    const paths = [[0]],
      seen = new Set([0]);
    for (const path of paths) {
      const last = path[path.length - 1];
      if (last === 4) return path;
      for (let i = 0; i < nodes.length; i++) {
        if (!seen.has(i) && edges.has(link(last, i))) {
          paths.push([...path, i]);
          seen.add(i);
        }
      }
    }
    return [];
  }
  let sawOutage = false;
  function sendPacket(i) {
    if (i === 0 || i === 1) {
      const key = link(0, i + 1);
      if (!edges.delete(key)) edges.add(key);
    }
    svg.querySelector(".parcel")?.remove();
    buttons
      .slice(0, 2)
      .forEach((b, k) =>
        b.setAttribute("aria-pressed", edges.has(link(0, k + 1))),
      );
    svg.querySelector(".wires").innerHTML = Array.from(edges, ([a, b]) =>
      route("M" + nodes[a] + "L" + nodes[b]),
    ).join("");
    const hops = trace();
    const connected = hops.length > 0;
    const path = connected
      ? "M" + hops.map((k) => nodes[k]).join("L")
      : "M53 57";
    const status = connected
      ? hops[1] === 4
        ? "direct connection"
        : "Link " + nodeNames[hops[1]]
      : "No route";
    report([
      "PacketForge",
      connected ? hops.length - 1 + " hops" : "No route",
      Math.max(0, hops.length - 1),
      4,
      !connected,
    ]);
    updateInspector();
    if (i !== 2)
      return message(
        connected
          ? status + " selected. Send a packet to test the route."
          : "No route available. Connect a path to the server.",
      );
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const circle = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle",
    );
    circle.setAttribute("r", 5);
    circle.setAttribute("class", "parcel");
    svg.append(circle);
    if (!connected) {
      sawOutage = true;
      goal.textContent = "No route. Restore a link and send the packet again.";
      goal.classList.remove("verified");
    } else if (sawOutage) {
      sawOutage = false;
      complete("Service restored in " + (hops.length - 1) + " hops.");
    }
    const result = connected
      ? "Delivered via " +
        status +
        " · " +
        (hops.length - 1) +
        (hops.length === 2 ? " hop" : " hops")
      : "Dropped at the source · Server unreachable";
    if (reduced || !connected) {
      circle.setAttribute("cx", connected ? 346 : 53);
      circle.setAttribute("cy", connected ? 58 : 57);
      return message(result);
    }
    message("Sending via " + status + "…");
    const move = document.createElementNS(svg.namespaceURI, "animateMotion");
    move.setAttribute("path", path);
    move.setAttribute("begin", "indefinite");
    move.setAttribute("dur", "1.15s");
    move.setAttribute("fill", "freeze");
    move.addEventListener("endEvent", () => {
      if (circle.isConnected) message(result);
    });
    circle.append(move);
    move.beginElement();
  }
  if (n === 3) {
    const build = extra(
      `<details><summary>Edit topology</summary><p>Select two devices to connect or disconnect them.</p><div class="answers">${nodeNames.map((v) => `<button>${v}</button>`).join("")}</div><button class="clear-map">Clear links</button></details>`,
    );
    const picks = [...build.querySelectorAll(".answers button")];
    const icons = svg.querySelectorAll(".device-node");
    const choose = (k) => {
      if (start === -1) {
        start = k;
        message(nodeNames[k] + " selected. Pick another device.");
      } else {
        if (start !== k) {
          const key = link(start, k);
          if (!edges.delete(key)) edges.add(key);
        }
        start = -1;
        sendPacket(-1);
      }
      picks.forEach((b, j) => b.setAttribute("aria-pressed", j === start));
      icons.forEach((node, j) => node.classList.toggle("from", j === start));
    };
    picks.forEach((b, k) => {
      b.onclick = () => choose(k);
      icons[k].onclick = () => choose(k);
    });
    build.querySelector(".clear-map").onclick = () => {
      if (start !== -1) choose(start);
      edges.clear();
      sendPacket(-1);
    };
  }
  const run = [
    checkIn,
    (i) => {
      select(i, ".render-layer");
      message(layers[i]);
      if (i === 2) complete("Medium and High use a second view to draw the wet courtyard.");
      report(["Courtyard", actions[1][i], i + 1, 4]);
      updateInspector();
    },
    lesson,
    sendPacket,
  ][n];
  buttons.forEach((b, i) => (b.onclick = () => run(i)));
  // SVG targets mirror the native controls underneath for touch and keyboard access.
  svg.querySelectorAll(".island,.render-layer").forEach((node, i) => {
    node.onclick = () => run(i);
  });
  if (n === 0) {
    report(["Attendance", "Ready", 0, 2]);
    updateInspector();
    message("0/2 present · Tap a name to add a local record.");
  } else if (n === 3) sendPacket(-1);
  else run(0);
}

const explanations = [
  [
    [
      "Design",
      "I worked on the backend and database integration. In this example the client supplies a staff ID and PHP assigns the school day using Manila time.",
    ],
    [
      "Trade-off",
      "One staff member and one date form a unique pair in the sample schema. A retry is safe, but split shifts would need a different key.",
    ],
    [
      "Lesson",
      "Check in twice with the same name. A second request must leave the original row intact even if a client retries without a second tap.",
    ],
  ],
  [
    [
      "Design",
      "I kept navigation in HTML. The courtyard can render on the GPU, while the résumé remains selectable and works without WebGL.",
    ],
    [
      "Trade-off",
      "The mirror needs a second view of the scene. Low quality uses light pools instead. Automatic quality can step down if frames stay slow.",
    ],
    [
      "Lesson",
      "Toggle rain or beams, wait a second and refresh. The frame rate is measured on this device and can also change while the camera moves.",
    ],
  ],
  [
    [
      "Map",
      "I built Skillgrid’s learning maps and labs. The full app draws island scenery on canvas. This small SVG preview connects four sample lessons.",
    ],
    [
      "Rendering",
      "The full map can reuse cached terrain while characters and weather keep moving. That saves drawing work at the cost of memory for cached layers.",
    ],
    [
      "Progress",
      "Try a lesson twice. Progress belongs to a lesson ID, so a second correct answer does not increase the count. This preview keeps its own temporary set.",
    ],
  ],
  [
    [
      "Topology",
      "I built the workbench and simulator. This preview models each connection as a two-way edge. Edit the links to see the path change.",
    ],
    [
      "Routing",
      "The preview explores neighboring nodes in order of distance. The first path to the server has the fewest hops because each link has the same cost.",
    ],
    [
      "Trade-off",
      "Hop count is easy to follow, but it ignores latency and capacity. Break both uplinks and try sending a packet to see where it stops.",
    ],
  ],
];

function clipPreview(panel, report) {
  panel.innerHTML = `<div class="mini cut-demo">
    <span class="micro">Splicewing · source timeline</span>
    <div class="experiment" role="status">Move the start to 5 s. How much of a 3–7 s caption survives?</div>
    <div class="cut-line" aria-hidden="true"><i></i><b></b></div>
    <label>Start <input type="range" min="0" max="8" step="1" value="1" aria-label="Trim start in seconds"><output></output></label>
    <div class="feedback" aria-live="polite"></div>
    <details class="engineering"><summary>Inspect the edit</summary>
      <p class="decision">The purple bar is the original caption. The frame selects four seconds. Keep only the overlap and shift it so the clip starts at zero.</p>
    </details>
  </div>`;
  const slider = panel.querySelector("input");
  const goal = panel.querySelector(".experiment");
  const prompt = goal.textContent;
  function update() {
    const start = slider.valueAsNumber;
    const first = Math.max(3, start) - start;
    const last = Math.min(7, start + 4) - start;
    panel.querySelector(".cut-line b").style.left = start / 12 * 100 + "%";
    panel.querySelector("output").textContent = start + "–" + (start + 4) + " s";
    panel.querySelector(".feedback").textContent = last > first
      ? "Exported caption · " + first + "–" + last + " s"
      : "No overlapping caption. The export omits this cue.";
    goal.classList.toggle("verified", start === 5);
    goal.textContent = start === 5 ? "✓ Two seconds survive, starting at 0 s." : prompt;
    report(["Splicewing", "Caption", Math.max(0, last - first), 4]);
  }
  slider.oninput = update;
  update();
}

function atlasPreview(panel, report) {
  panel.innerHTML = `<svg aria-hidden="true" viewBox="0 0 400 100" focusable="false">
    ${route("M93 37H164M236 37H307")}
    <path d="M154 30l10 7-10 7M297 30l10 7-10 7"/>
    ${[64, 200, 336].map((x,i) => `<g transform="translate(${x},37)">
      <path d="M-22-15L0-26 22-15V13L0 24-22 13Z M-22-15L0-4 22-15 M0-4V24"/>
      <path class="pen" d="M-16-3l10 5M-16 5l10 5M6 2l10-5M6 10l10-5"/>
      ${label(0, 47, ["app.js", "simulation.js", "routes.js"][i])}
    </g>`).join("")}
  </svg>
  <div class="mini">
    <span class="micro">PacketForge · three-file example</span>
    <div class="experiment" role="status">If routes.js changes, how many other files in this chain could be affected?</div>
    <div class="trial" role="group" aria-label="Count direct and indirect dependents">
      <button data-action="0">None</button><button data-action="1">One</button><button data-action="2">Two</button>
    </div>
    <div class="feedback" aria-live="polite">app.js imports simulation.js, which imports routes.js.</div>
  </div>`;
  const goal = panel.querySelector(".experiment");
  const prompt = goal.textContent;
  const buttons = [...panel.querySelectorAll("[data-action]")];
  buttons.forEach((button, count) => {
    button.onclick = () => {
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", i === count));
      goal.classList.toggle("verified", count === 2);
      goal.textContent = count === 2 ? "✓ Both consumers are worth checking." : prompt;
      panel.querySelector(".feedback").textContent = [
        "Start at routes.js. Which file imports it?",
        "You found the direct consumer. Which file imports simulation.js?",
        "simulation.js depends on routes.js directly. app.js depends on it indirectly."
      ][count];
      report(["CodeAtlas", "Dependents", count, 2]);
    };
  });
  report(["CodeAtlas", "Dependents", 0, 2]);
}
