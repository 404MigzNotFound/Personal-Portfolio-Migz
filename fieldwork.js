// Drawn on a common 24-unit grid. Controls retain their labels without SVG.
const drawings = {
  device: "M6 2H18V22H6ZM10 19H14",
  identity:
    "M3 3H21V21H3ZM7 17V15Q12 11 17 15V17M12 6A2.5 2.5 0 1 0 12 11A2.5 2.5 0 1 0 12 6",
  apps: "M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM17.5 14V21M14 17.5H21",
  teach: "M3 16V3H21V16H15M11 16H3M8 21H16M12 16V21M8 10L11 13L17 7",
  doc: "M6 2H15L19 6V22H6ZM14 2V7H19M9 11H16M9 15H16M9 19H13",
  code: "M7 6L1 12L7 18M17 6L23 12L17 18M14 3L10 21",
  data: "M3 6C3 1 21 1 21 6V18C21 23 3 23 3 18ZM3 6C3 11 21 11 21 6M3 12C3 17 21 17 21 12",
  merge:
    "M6 3A2 2 0 1 0 6 7A2 2 0 1 0 6 3M6 7V17M18 3A2 2 0 1 0 18 7A2 2 0 1 0 18 3M18 7Q18 13 12 13T6 17M6 17A2 2 0 1 0 6 21A2 2 0 1 0 6 17",
  link: "M10 14L14 10M8 11L4 15A4 4 0 0 0 10 21L14 17M10 7L14 3A4 4 0 0 1 20 9L16 13",
  pen: "M4 20L5 15L17 3L21 7L9 19ZM13 7L17 11M3 22H21",
  command: "M2 4H22V20H2ZM6 8L10 12L6 16M12 16H18",
};
const icon = (key) =>
  `<svg class="tool-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${drawings[key]}"/></svg>`;
const skillsInUse = [
  [
    "device",
    "I deploy Macs and iPads, work through directory and app assignment issues, and teach client teams how to manage the devices.",
    "Follow a rollout",
    1,
    "cases",
  ],
  [
    "code",
    "The attendance system pairs a Flutter client with a PHP backend. On the web, I use JavaScript to animate lessons and network traffic.",
    "Try the projects",
    2,
    "projects",
  ],
  [
    "data",
    "In the attendance project, the phone and browser use the same MySQL records. I worked on the backend and database integration.",
    "Try the check-in API",
    2,
    "lab",
  ],
  [
    "merge",
    "I used GitHub to manage shared code during my internship and supported Microsoft Office users at DENR.",
    "See my work history",
    1,
    "experience",
  ],
  [
    "link",
    "I troubleshoot the handoffs between systems, from directory sign-in to app delivery. The simulation shows where an access request can fail.",
    "Test a sign-in",
    1,
    "lab",
    1,
  ],
  [
    "pen",
    "At DENR, I used Photoshop and Canva to produce graphics and communication materials.",
  ],
  [
    "command",
    "My training includes AI-assisted digital marketing and the AI security module of TrendAI Vision One.",
    "Browse my training",
    3,
    "certifications",
  ],
];
export function skills(toggles, go) {
  toggles.forEach((b, i) => {
    const [key, description, label, ...destination] = skillsInUse[i];
    b.insertAdjacentHTML("afterbegin", icon(key));
    const block = document.createElement("div");
    block.className = "extra application";
    block.textContent = description;
    if (label) {
      const link = document.createElement("button");
      link.className = "jump";
      link.innerHTML = label + ' <span aria-hidden="true">→</span>';
      link.onclick = () => go(...destination);
      block.append(link);
    }
    b.after(block);
  });
}
const cases = [
  {
    name: "Apple rollout",
    title: "Getting iPads ready for class",
    lead: "How do you get from a box of devices to a classroom where everyone has the right apps?",
    stages: [
      [
        "device",
        "Devices",
        "Enroll the iPads",
        "I use Jamf School for education deployments. Enrollment connects each iPad to the management service so it can receive settings and apps.",
      ],
      [
        "identity",
        "Directory",
        "Connect the directory",
        "I troubleshoot how Jamf and Active Directory work together. If a user can sign in but still lacks an app, the next place to look is the assignment.",
      ],
      [
        "apps",
        "Apps",
        "Trace the app assignment",
        "I resolve issues with volume-purchased apps (VPP). The workflow connects a license, an assignment in Jamf and an installation on the device.",
      ],
      [
        "teach",
        "Training",
        "Hand over to the school",
        "I lead live demonstrations for client teams. The walkthrough covers iPads, Macs and the tools staff use to manage them after deployment.",
      ],
    ],
    link: "Simulate device enrollment",
  },
  {
    name: "Proof of concept",
    title: "One template for two products",
    lead: "A Jamf School deployment and a Parallels demo answer different questions. My job was to make both proofs of concept easier to document.",
    stages: [
      [
        "doc",
        "Scope",
        "Define what the demo should show",
        "I design proofs of concept for iOS, iPadOS and macOS. The first decision is which device and workflow will answer the client’s question.",
      ],
      [
        "device",
        "Jamf",
        "Show device management",
        "A Jamf School demonstration can follow one iPad from enrollment through policy assignment to app delivery.",
      ],
      [
        "teach",
        "Parallels",
        "Demonstrate Parallels",
        "I deliver Parallels demonstrations and train client teams. The walkthrough gives the team a chance to see the workflow on a Mac.",
      ],
      [
        "doc",
        "Record",
        "Document the engagement",
        "I created the standard proof-of-concept template now used for Jamf School and Parallels engagements at Power Mac Center.",
      ],
    ],
    link: "See the role and responsibilities",
  },
];
export function caseStudy(panel, selected, go, onSelect, signal, report) {
  const handover = selected === 3;
  if (handover) selected = 0;
  const study = cases[selected];
  const buttons = `<div class="study-switch" role="group" aria-label="Case studies">${[...cases, { name: "App flow" }].map((item, i) => `<button aria-pressed="${i === selected}" data-case="${i}">${item.name}</button>`).join("")}</div>`;
  panel.innerHTML =
    buttons +
    (study
      ? `
  <div class="micro">Power Mac Center · Integration Engineer</div>
  <h3>${study.title}</h3><p>${study.lead}</p>
  <div class="study-route" role="group" aria-label="Workflow stages">${study.stages.map(([key, name], i) => `<button data-step="${i}">${icon(key)}${name}</button>`).join("")}</div>
  <div class="step-text" aria-live="polite"></div>
  <button class="jump">${study.link}<span aria-hidden="true">→</span></button>`
      : '<div class="route-map"></div>');
  const steps = [...panel.querySelectorAll("[data-step]")];
  const text = panel.querySelector(".step-text");
  function choose(i) {
    steps.forEach((b, k) => b.setAttribute("aria-pressed", i === k));
    const [, , title, body] = study.stages[i];
    report([study.name, study.stages[i][1], i + 1, 4]);
    const [doc, label] = selected
      ? ["pilot", "Read the sample pilot brief"]
      : i === 3
        ? ["training", "View a sample teacher handover"]
        : ["deployment", "View the deployment sketch"];
    text.innerHTML = `<div class="micro">Step 0${i + 1} / 04</div><h4>${title}</h4><p>${body}</p>
      <a class="sample-link" href="./samples/#${doc}">${label} ↗</a>`;
  }
  const dispose = study
    ? null
    : architecture(panel.querySelector(".route-map"), signal, report, go);
  for (const button of panel.querySelectorAll("[data-case]"))
    button.onclick = () => {
      dispose?.();
      caseStudy(panel, +button.dataset.case, go, onSelect, signal, report);
      onSelect(+button.dataset.case);
      panel
        .querySelector('[data-case][aria-pressed="true"]')
        .focus({ preventScroll: true });
    };
  if (!study) return;
  steps.forEach((b, i) => (b.onclick = () => choose(i)));
  panel.querySelector(".jump").onclick = () =>
    go(1, selected ? "experience" : "lab");
  choose(handover ? 3 : 0);
}

// This is an illustrated checklist for a fictional deployment, not a live MDM session.
const routeSteps = [
  [
    "device",
    "iPad 14",
    "Start with the device",
    "I match the classroom label to the serial number in inventory. That tells me which iPad to follow.",
  ],
  [
    "command",
    "Jamf School",
    "Check enrollment",
    "The iPad has a management profile and a recent check-in. Jamf can send it settings and app assignments.",
  ],
  [
    "identity",
    "Directory",
    "Check the class roster",
    "In this example, the directory supplies Class 8 membership. I compare the source group with the synced roster.",
  ],
  [
    "apps",
    "Assignment",
    "Check the app scope",
    "The Atlas reading app targets the Class 8 group. I check that the intended device is included before looking at licenses.",
  ],
  [
    "doc",
    "License",
    "Assign a license",
    "One school license is available. The management service can assign it to this iPad.",
  ],
  [
    "device",
    "Classroom",
    "Verify the installation",
    "Inventory reports Atlas installed. I finish by opening the sample reading on iPad 14 with the teacher.",
  ],
];
const faults = [
  [
    1,
    "Enrollment incomplete",
    "The iPad appears in inventory but has no management profile. Sending the app again would leave it waiting.",
    "Complete enrollment",
    "The profile is installed and the iPad has checked in.",
  ],
  [
    2,
    "Class missing from sync",
    "The student is on the school roster. Class 8 is outside the directory sync scope, so the assignment cannot find them.",
    "Include the approved class",
    "The next sync includes Class 8 and the student appears in the target group.",
  ],
  [
    4,
    "No licenses left",
    "All 24 app licenses are in use. Enrollment and scope already passed, so I leave those settings alone.",
    "Allocate a spare license",
    "A spare from the school pool takes the allocation to 25. The pending assignment now has a license.",
  ],
];
function architecture(panel, signal, report, go) {
  panel.innerHTML = `<div class="micro">Interactive diagram · Fictional school</div>
    <h3>How an app reaches an iPad</h3>
    <label>Scenario<select id="failure"><option value="">Normal delivery</option>
      ${faults.map(([i, label]) => `<option value="${i}">${label}</option>`).join("")}</select></label>
    <div class="diagram" role="group" aria-label="Inspect deployment steps">
    ${routeSteps.map(([key, label], i) => `<button data-node="${i}">${icon(key)}<span>${label}</span></button>`).join("")}
    </div>
    <div class="controls"><button class="play">Run trace</button><button class="step">Step →</button><button class="reset">Reset</button></div>
    <div class="readout" role="status"></div>
    <button class="repair" hidden></button>
    <button class="jump">Try a support ticket <span aria-hidden="true">→</span></button>`;
  const pick = (s) => panel.querySelector(s);
  const nodes = [...panel.querySelectorAll("[data-node]")];
  const play = pick(".play"),
    next = pick(".step"),
    fix = pick(".repair");
  let current = 0,
    inspected = 0,
    fault,
    repaired = false,
    timer;
  function stop() {
    clearInterval(timer);
    timer = undefined;
  }
  const blocked = () => fault && !repaired && current === fault[0];
  function paint() {
    const end = current === nodes.length - 1;
    if (blocked() || end) stop();
    nodes.forEach((b, i) => {
      b.dataset.state =
        i === current && blocked()
          ? "fault"
          : i <= current
            ? "passed"
            : "pending";
      b.setAttribute("aria-pressed", i === inspected);
    });
    const failed = blocked() && current === inspected;
    const step = routeSteps[inspected];
    const resolved = repaired && fault[0] === inspected;
    const status = failed
      ? "Blocked"
      : resolved
        ? "Repaired"
        : inspected > current
          ? "Preview"
          : inspected === nodes.length - 1
            ? "Verified"
            : "Passed";
    pick(".readout").innerHTML =
      `<div class="micro">0${inspected + 1} / 06 · ${status}</div>
      <h4>${failed ? fault[1] : step[2]}</h4><p>${failed ? fault[2] : resolved ? fault[4] : step[3]}</p>`;
    next.disabled = end || !!blocked();
    play.textContent = timer
      ? "Pause"
      : blocked()
        ? "Show fault"
        : end
          ? "Replay"
          : current
            ? "Continue"
            : "Run trace";
    fix.hidden = !failed;
    if (failed) {
      fix.textContent = fault[3];
      fix.scrollIntoView({ block: "nearest" });
    }
    report([
      "iPad 14",
      blocked() ? "Blocked" : routeSteps[current][1],
      current + 1,
      6,
      !!blocked(),
    ]);
  }
  function advance() {
    if (blocked() || current === nodes.length - 1) return;
    inspected = ++current;
    paint();
  }
  function reset() {
    stop();
    fault = faults.find((f) => f[0] === +pick("select").value);
    repaired = false;
    inspected = current = 0;
    paint();
  }
  nodes.forEach(
    (b, i) =>
      (b.onclick = () => {
        stop();
        inspected = i;
        paint();
        pick(".readout").scrollIntoView({ block: "nearest" });
      }),
  );
  play.onclick = () => {
    if (timer) stop();
    else if (blocked()) inspected = current;
    else {
      if (current === nodes.length - 1) reset();
      timer = setInterval(advance, 2300);
      advance();
    }
    paint();
  };
  fix.onclick = () => {
    repaired = true;
    paint();
    play.focus({ preventScroll: true });
    play.scrollIntoView({ block: "nearest" });
  };
  next.onclick = () => {
    stop();
    advance();
  };
  pick(".reset").onclick = pick("select").onchange = reset;
  pick(".jump").onclick = () =>
    go(1, "tickets", fault?.[0] === 2 ? 1 : fault?.[0] === 1 ? 3 : 0);
  signal.addEventListener("abort", stop, { once: true });
  reset();
  return () => {
    stop();
    signal.removeEventListener("abort", stop);
  };
}
