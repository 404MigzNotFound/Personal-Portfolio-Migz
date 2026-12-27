// Fictional local models. No client systems, credentials or network calls.
const colors = ["#f6b95e", "#82bdff", "#ff8987", "#6af1b6"];
const names = ["Devices", "Sign-in", "Endpoint", "API"];
const principals = ["Teacher", "Student"];
const fleet = ["Mac", "iPad", "iPhone"];
const systems = ["Classroom", "Staff portal"];
const marks = [
  ["M4 4h16v13H4zM1 20h22"],
  ["M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 11l3 3 5-5"],
  ["M2 12h5l3-7 4 14 3-7h5"],
  [
    "M3 6a9 3 0 1 0 18 0a9 3 0 1 0-18 0v12a9 3 0 1 0 18 0V6M3 12a9 3 0 0 0 18 0",
  ],
];
const icon = (i) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${marks[i]}"/></svg>`;
function choices(group, values, selected) {
  return `<div role="group" aria-label="${group}" class="choices">${values.map((v, i) => `<button data-key="${group}" data-value="${i}" aria-pressed="${selected === i}">${v}</button>`).join("")}</div>`;
}
function flow(nodes, state, stop = -1) {
  return `<div class="flow">${nodes.map((node, i) => `<span class="${i === stop ? "stop" : i <= state ? "on" : ""}">${icon(node[0])}${node[1]}</span>`).join("")}</div>`;
}
const fresh = () => ({
  device: 1,
  steps: [0, 0, 0],
  user: 0,
  app: 0,
  phase: 0,
  incident: 0,
  staff: 0,
  records: [],
  operation: 0,
  status: "",
});
export function makeLabs(panel, focus, report) {
  let model = fresh(),
    tab = 0;
  function view() {
    const m = model;
    if (tab === 0) {
      const d = m.device,
        s = m.steps[d];
      const guide = [
        "Enroll a device so the management service can send a policy.",
        "Apply the school’s passcode policy to the enrolled device.",
        "Policy is active. Deliver the assigned learning app.",
        "App installed. Verify the passcode policy and app inventory.",
        "Device meets both checks. Select another device to continue.",
      ];
      return [
        "Apple fleet deployment",
        "Jamf · Hexnode",
        choices("device", fleet, d) +
          flow(
            [
              [0, "Enroll"],
              [1, "Policy"],
              [3, "App"],
              [2, "Check"],
            ],
            s - 1,
          ),
        `${fleet[d]} · ${m.steps.filter((n) => n === 4).length}/3 compliant`,
        guide[s],
        [
          "Enroll device",
          "Apply policy",
          "Deploy app",
          "Check compliance",
          "Unenroll device",
        ][s],
      ];
    }
    if (tab === 1) {
      const allowed = m.user === 0 || m.app === 0;
      return [
        "Single sign-on",
        "Okta",
        choices("user", principals, m.user) +
          choices("app", systems, m.app) +
          flow(
            [
              [0, "User"],
              [1, "Identity"],
              [2, "Access"],
              [3, "App"],
            ],
            m.phase === 3 && allowed ? 3 : m.phase - 1,
            m.phase === 3 && !allowed ? 2 : -1,
          ),
        [
          "Signed out",
          "Identity confirmed",
          "Session active",
          allowed ? "Access granted" : "Access denied",
        ][m.phase],
        [
          "Teachers can open both apps. Students can only open Classroom.",
          "Approve a simulated second factor to establish a session.",
          "Open an app with this session. Its access rule still applies.",
          allowed
            ? "Switch apps to reuse your session without signing in again."
            : "This student is signed in but lacks staff access. Try Classroom with the same session.",
        ][m.phase],
        [
          "Verify identity",
          "Approve second factor",
          "Open " + systems[m.app],
          "Sign out",
        ][m.phase],
      ];
    }
    if (tab === 2) {
      const n = m.incident;
      return [
        "Endpoint response",
        "TrendAI Vision One",
        flow(
          [
            [0, "Mac"],
            [2, "Sensor"],
            [1, "Network"],
          ],
          n === 2 || n === 3 ? 1 : 2,
          n === 1 ? 1 : n === 2 || n === 3 ? 2 : -1,
        ),
        [
          "Healthy · connected",
          "Alert · review needed",
          "Isolated · offline",
          "Checks passed · offline",
          "Restored · connected",
        ][n],
        [
          "Generate a simulated alert on a demo workstation.",
          "A sample file triggered an alert. Isolate the Mac to limit its network access.",
          "Network traffic is blocked. Quarantine the sample and run a fresh scan.",
          "The simulated scan is clear. Return the device to service.",
          "The Mac is back on the network. The event is resolved.",
        ][n],
        [
          "Trigger test alert",
          "Isolate Mac",
          "Quarantine & scan",
          "Reconnect Mac",
          "Start new exercise",
        ][n],
      ];
    }
    const rejected = m.status.startsWith("409");
    return [
      "Attendance check-in",
      "Flutter · PHP · MySQL",
      choices("staff", ["Staff A", "Staff B"], m.staff) +
        choices("operation", ["Check in", "Read log"], m.operation) +
        flow(
          [
            [0, "Flutter"],
            [2, "PHP API"],
            [3, "MySQL"],
          ],
          m.status ? 2 : 0,
          rejected ? 1 : -1,
        ),
      m.status || "Ready · local records only",
      m.records.length
        ? "Today’s log · " +
          m.records.map((r) => "Staff " + (r ? "B" : "A")).join(", ") +
          ". Duplicate check-ins are rejected."
        : "Submit a check-in or query the empty log. Each staff member may check in once per day.",
      m.operation ? "Fetch attendance" : "Submit check-in",
    ];
  }
  function draw(key) {
    const [title, tech, visual, state, guide, action] = view();
    if (tab === 0) {
      const step = model.steps[model.device];
      report(1, [
        fleet[model.device],
        ["Ready", "Enrolled", "Policy set", "App installed", "Verified"][step],
        step,
        4,
      ]);
    } else if (tab === 3) {
      report(2, [
        "Attendance",
        model.status.slice(0, 3) || "Ready",
        model.records.length,
        2,
        model.status.startsWith("409"),
      ]);
    } else {
      report(1, [
        names[tab],
        state.split(" · ")[0],
        tab === 1 ? model.phase : model.incident,
        tab === 1 ? 3 : 4,
        state === "Access denied",
      ]);
    }
    panel.style.setProperty("--accent", colors[tab]);
    panel.innerHTML = `<div class="eyebrow">Simulation · Fictional data</div>
   ${choices("demo", names, tab)}
   <div class="workbench"><small>${tech}</small><h3>${title}</h3>${visual}
   <div role="status"><strong>${state}</strong><p>${guide}</p></div>
   <div class="run"><button data-key="advance">${action} →</button><button data-key="reset">Reset</button></div></div>`;
    if (key) panel.querySelector(key)?.focus({ preventScroll: true });
  }
  panel.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const key = b.dataset.key,
      n = +b.dataset.value,
      m = model;
    if (key === "demo") {
      tab = n;
      focus(tab);
    } else if (key === "reset") {
      const keys = [
        ["steps", "device"],
        ["user", "app", "phase"],
        ["incident"],
        ["staff", "operation", "records", "status"],
      ][tab];
      for (const k of keys) m[k] = fresh()[k];
    } else if (key === "advance") {
      if (tab === 0) m.steps[m.device] = (m.steps[m.device] + 1) % 5;
      if (tab === 1) m.phase = (m.phase + 1) % 4;
      if (tab === 2) m.incident = (m.incident + 1) % 5;
      if (tab === 3) {
        if (m.operation) m.status = "200 · " + m.records.length + " records";
        else if (m.records.includes(m.staff))
          m.status = "409 · Already checked in";
        else {
          m.records.push(m.staff);
          m.status = "201 · Check-in saved";
        }
      }
    } else if (m[key] !== n) {
      m[key] = n;
      if (key === "user") m.phase = 0;
      if (key === "app") m.phase = Math.min(2, m.phase);
      if (key === "staff" || key === "operation") m.status = "";
    }
    draw(
      '[data-key="' +
        key +
        '"]' +
        (Number.isFinite(n) ? '[data-value="' + n + '"]' : ""),
    );
  };
  return function start(index) {
    tab = index;
    draw();
  };
}
