const $ = (q) => document.querySelector(q);
const all = (q) => [...document.querySelectorAll(q)];
const dialog = $("dialog"),
  copy = $("#copy"),
  quality = $("header select"),
  content = $("#content"),
  lab = $("#lab");
const sections = all("section");
const labels = [
  "Identity",
  "Enterprise Operations",
  "Engineering Lab",
  "Credential Vault",
];
const stations = all("nav button");
const views = [
  ["about", "education", "skills"],
  ["cases", "experience", "lab"],
  ["projects", "lab"],
  ["certifications", "contact"],
];
const cards = all(".collection li");
const fields = ["issuer", "field", "year"];
const filters = fields.map((k) => $("#" + k));
const getText = (el) => el.textContent.trim().replace(/\s+/g, " ");
const dictNote = $("#dict-note");
const indexText = cards.map((c) => {
  const issuer = c.dataset.issuer === "DICT" ? getText(dictNote) : "";
  return (getText(c) + " " + issuer).toLowerCase();
});
const find = $("#find");
const badges = new Map([
  ["Devices", "M7 2H17V22H7ZM11 19H13"],
  ["Security", "M12 2L21 6V11Q21 17 12 22Q3 17 3 11V6ZM8 11L11 14L16 9"],
  [
    "Identity",
    "M4 21V19Q4 14 12 14Q20 14 20 19V21M12 3A4 4 0 1 0 12 11A4 4 0 1 0 12 3Z",
  ],
  ["Development", "M7 6L1 12L7 18M17 6L23 12L17 18M14 3L10 21"],
]);
// Issuer marks from Simple Icons (CC0), used only to identify course providers.
const issuerMarks = {
  Okta: "M12 0C5.389 0 0 5.35 0 12s5.35 12 12 12 12-5.35 12-12S18.611 0 12 0zm0 18c-3.325 0-6-2.675-6-6s2.675-6 6-6 6 2.675 6 6-2.675 6-6 6z",
  Udemy:
    "M12 0L5.81 3.573v3.574l6.189-3.574 6.191 3.574V3.573zM5.81 10.148v8.144c0 1.85.589 3.243 1.741 4.234S10.177 24 11.973 24s3.269-.482 4.448-1.474c1.179-.991 1.768-2.439 1.768-4.314v-8.064h-3.242v7.85c0 2.036-1.509 3.055-2.948 3.055-1.428 0-2.947-.991-2.947-3.027v-7.878z",
  Accenture: "m.66 16.95 13.242-4.926L.66 6.852V0l22.68 9.132v5.682L.66 24Z",
};
for (const card of cards) {
  const mark = issuerMarks[card.dataset.issuer];
  const path =
    badges.get(card.dataset.field) ||
    "M12 2A7 7 0 1 0 12 16A7 7 0 1 0 12 2ZM8 15V22L12 19L16 22V15M9 9L11 11L15 7";
  card.insertAdjacentHTML(
    "afterbegin",
    `<svg class="badge extra ${mark ? "issuer-icon" : ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="${mark || path}"/></svg>`,
  );
}
filters.forEach((input, i) => {
  const values = [...new Set(cards.map((c) => c.dataset[fields[i]]))].sort();
  if (i === 2) values.reverse();
  input.add(new Option("All", ""));
  values.forEach((v) => input.add(new Option(v, v)));
  input.onchange = () => filter();
});
const featured = ["Jamf", "Hexnode", "Okta", "TrendAI"].map((name) => {
  const b = document.createElement("button");
  const count = cards.filter((c) => c.dataset.issuer === name).length;
  b.innerHTML = `<strong>${count}</strong>${name}`;
  b.value = name;
  b.onclick = () => {
    $("#issuer").value = $("#issuer").value === name ? "" : name;
    filter();
  };
  $(".issuer-shortcuts").append(b);
  return b;
});
const years = [...$("#year").options]
  .slice(1)
  .reverse()
  .map(({ value }) => {
    const button = document.createElement("button");
    button.textContent = value;
    button.value = value;
    button.onclick = () => {
      $("#year").value = $("#year").value === value ? "" : value;
      filter();
    };
    $("#chronology").append(button);
    return button;
  });
const connections = {
  Jamf: ["Apple deployments", "Open the deployment case", 1, "cases"],
  Hexnode: ["Device management", "Try a fleet simulation", 1, "lab", 0],
  Okta: ["Identity and access", "Try the sign-in simulation", 1, "lab", 1],
  TrendAI: ["Endpoint security", "Try the response simulation", 1, "lab", 2],
  "Quezon City University": [
    "Academic work",
    "View my education",
    0,
    "education",
  ],
  Development: ["Development", "Explore my projects", 2, "projects"],
  Security: ["Security", "Try the response simulation", 1, "lab", 2],
  Identity: ["Identity and access", "Try the sign-in simulation", 1, "lab", 1],
  Devices: ["Device management", "Explore Apple deployments", 1, "cases"],
  Consulting: ["Consulting", "Explore proof of concept work", 1, "cases", 1],
};
function filter(reset = false) {
  if (reset) {
    find.value = "";
    for (const f of filters) f.value = "";
  }
  let count = 0;
  const words = find.value.toLowerCase().trim().split(/\s+/);
  cards.forEach((card, i) => {
    card.hidden =
      filters.some((f, k) => f.value && f.value !== card.dataset[fields[k]]) ||
      words.some((w) => !indexText[i].includes(w));
    if (!card.hidden) count++;
  });
  for (const b of years)
    b.setAttribute("aria-pressed", b.value === $("#year").value);
  const related =
    connections[$("#issuer").value] || connections[$("#field").value];
  const box = $("#connection");
  box.hidden = !count || !related;
  box.replaceChildren();
  if (!box.hidden) {
    const [title, link, station, part, selection] = related;
    const label = document.createElement("span");
    label.textContent = title;
    box.append(label);
    shortcut(box, link, () => goTo(station, part, selection));
  }
  dictNote.hidden = !cards.some(
    (card) => card.dataset.issuer === "DICT" && !card.hidden,
  );
  for (const b of featured)
    b.setAttribute("aria-pressed", b.value === $("#issuer").value);
  $("#count").textContent = count
    ? count + " of " + cards.length + " entries"
    : "No matching entries";
}
find.oninput = () => filter();
$("#clear").onclick = () => filter(true);
// Keep deferred modules from replacing a newer selection if imports cross.
const requests = new WeakMap();
async function loadPart(panel, id, loader, paint) {
  const ticket = {};
  requests.set(panel, ticket);
  panel.setAttribute("aria-busy", "true");
  try {
    const module = await loader();
    if (requests.get(panel) === ticket && view === id) paint(module);
  } catch (error) {
    if (requests.get(panel) === ticket)
      panel.textContent =
        "Couldn’t load the interactive view. Reopen this tab to retry.";
    console.warn(error);
  } finally {
    if (requests.get(panel) === ticket) panel.removeAttribute("aria-busy");
  }
}
let stage,
  active = -1,
  view = "about",
  selectedProject = 0;
const projects = all("#projects article");
const chooser = all("[data-project]");
function chooseProject(n) {
  selectedProject = n;
  projects.forEach((project, i) => {
    project.hidden = i !== n;
    chooser[i].setAttribute("aria-pressed", i === n);
  });
  const panel = $("#preview");
  panel.replaceChildren();
  loadPart(
    panel,
    "projects",
    () => import("./previews.js?v=5"),
    ({ preview }) => preview(panel, n),
  );
  content.scrollTop = 0;
}
chooser.forEach((b, i) => (b.onclick = () => chooseProject(i)));
function shortcut(container, text, target) {
  const b = document.createElement("button");
  b.className = "extra jump";
  b.innerHTML = text + ' <span aria-hidden="true">→</span>';
  b.onclick = target;
  container.append(b);
}
shortcut($("#quest-1 > div"), "Try a check-in", () => goTo(2, "lab"));
// Retain the full original sections for copying and for the recruiter view.
const employers = ["Power Mac Center", "DENR · EMB NCR", "RGS Recovery"];
const jobs = all("#experience .log-entry");
const jobToggles = jobs.map((job, i) => {
  const b = document.createElement("button");
  b.className = "extra role";
  const list = job.querySelector("ul");
  list.id = "position-" + i;
  b.setAttribute("aria-controls", list.id);
  b.innerHTML = `<span class="micro">${getText(job.querySelector(".log-time"))}</span>
 <span class="employer">${employers[i]}</span>
 <span>${getText(job.querySelector("h3"))}</span>`;
  job.prepend(b);
  b.onclick = () => {
    selectJob(b.getAttribute("aria-expanded") === "true" ? -1 : i);
    job.scrollIntoView({ block: "nearest" });
  };
  return b;
});
function selectJob(selected) {
  jobs.forEach((job, i) => {
    job.classList.toggle("current", i === selected);
    jobToggles[i].setAttribute("aria-expanded", i === selected);
  });
}
shortcut(jobs[0], "Walk through a deployment", () => goTo(1, "cases"));
shortcut(jobs[0], "Simulate device enrollment", () => goTo(1, "lab"));
shortcut(jobs[2], "Explore attendance system", () => {
  selectedProject = 0;
  goTo(2, "projects");
});
const skillToggles = all("#skills .groups > div").map((row, i) => {
  const b = document.createElement("button");
  b.className = "extra skill";
  b.textContent = getText(row.querySelector("h3"));
  row.querySelector("p").id = "skill-" + i;
  b.setAttribute("aria-controls", "skill-" + i);
  b.onclick = () =>
    b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true");
  row.prepend(b);
  return b;
});
// The two education records remain visible in full in the résumé.
const education = all("#education .log-entry");
for (const [i, entry] of education.entries()) {
  const title = entry.querySelector("h3");
  const b = document.createElement("button");
  b.className = "extra skill school";
  b.textContent = getText(title);
  b.setAttribute("aria-expanded", i === 0);
  const more = document.createElement("div");
  more.className = "extra school-notes";
  more.id = "study-" + i;
  b.setAttribute("aria-controls", more.id);
  b.onclick = () => {
    more.hidden = !more.hidden;
    b.setAttribute("aria-expanded", !more.hidden);
  };
  more.hidden = i !== 0;
  if (!i) {
    more.textContent =
      "I presented E-COMPOSTHINK as a poster at the 2025 QCU Student Research Conference.";
    shortcut(more, "See the QCU entries", () => {
      goTo(3, "certifications");
      filter(true);
      $("#issuer").value = "Quezon City University";
      filter();
    });
  } else {
    more.textContent =
      "I studied Information and Communication Technology in senior high, then went on to study IT at Quezon City University.";
  }
  title.after(b);
  entry.append(more);
}
const work = $("#work");
const tabs = all("#views button");
function stationHeading() {
  $("#title").textContent = labels[active] || "Résumé";
  $("#number").textContent = "0" + (active + 1);
  dialog.dataset.station = active;
  work.textContent = active === 1 ? "Experience" : "Projects";
  work.dataset.view = active === 1 ? "experience" : "projects";
  for (const tab of tabs) {
    tab.hidden = !views[active]?.includes(tab.dataset.view);
    tab.setAttribute("aria-pressed", tab.dataset.view === view);
  }
}
let simulations;
function switchView(id, initDemo = true, selection = 0) {
  view = id;
  stationHeading();
  for (const section of sections)
    section.hidden = active >= 0 && section.id !== id;
  lab.hidden = id !== "lab";
  const cases = $("#cases");
  cases.hidden = id !== "cases";
  if (!lab.hidden && initDemo) {
    loadPart(
      lab,
      id,
      () => import("./labs.js?v=5"),
      ({ makeLabs }) => {
        simulations ??= makeLabs(lab, switchLab);
        simulations(active === 2 ? 3 : selection);
      },
    );
  }
  if (!cases.hidden)
    loadPart(
      cases,
      id,
      () => import("./fieldwork.js"),
      (m) => m.caseStudy(cases, selection, goTo),
    );
  if (id === "skills" && !$("#skills .tool-icon"))
    loadPart(
      $("#skills"),
      id,
      () => import("./fieldwork.js"),
      (m) => m.skills(skillToggles, goTo),
    );
  if (id === "projects") chooseProject(selectedProject);
  if (id === "experience" && !$(".log-entry.current")) selectJob(0);
  if (active === 0) stage?.identity(views[0].indexOf(view));
  content.scrollTop = 0;
}
function switchLab(tab) {
  active = tab === 3 ? 2 : 1;
  switchView("lab", false);
  stage?.focus(active);
}
function goTo(index, id, selection) {
  active = index;
  switchView(id || views[index][0], true, selection);
  stage?.focus(index);
  $("#views button[aria-pressed=true]").focus({ preventScroll: true });
}
tabs.forEach((tab) => (tab.onclick = () => switchView(tab.dataset.view)));
all("[data-to]").forEach(
  (button) => (button.onclick = () => goTo(+button.dataset.to)),
);
function show(index = -1, destination = "") {
  active = index;
  const resume = index < 0;
  $("#identity").hidden = !resume;
  $("#filters").hidden = resume;
  filter(true);
  for (const d of all("section details")) d.open = resume;
  for (const project of projects) project.hidden = false;
  selectJob(0);
  skillToggles.forEach((b, i) => b.setAttribute("aria-expanded", i === 0));
  selectedProject = 0;
  $(".download").hidden = copy.hidden = !resume;
  copy.textContent = "Copy all";
  $("#email-copy").textContent = "Copy";
  dialog.classList.toggle("drawer", !resume);
  switchView(resume ? "resume" : destination || views[index][0]);
  if (!dialog.open) dialog.showModal();
  content.scrollTop = 0;
  stage?.focus(index, resume);
}

function sizePanel(full) {
  dialog.classList.toggle("expanded", full);
  $("#expand").setAttribute("aria-pressed", String(full));
  $("#expand").setAttribute(
    "aria-label",
    full ? "Collapse drawer" : "Expand drawer",
  );
}
$("#expand").onclick = () => sizePanel(!dialog.classList.contains("expanded"));
dialog.onclose = () => {
  active = -1;
  view = "";
  sizePanel(false);
  stage?.focus(-1);
};
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
$("#close").onclick = () => dialog.close();
$("#resume").onclick = () => show();
$("#contact-btn").onclick = () => show(3, "contact");
$("#demos").onclick = () => show(1, "lab");
copy.onclick = () => {
  content.querySelectorAll("details").forEach((d) => (d.open = true));
  const links = new Set([...content.querySelectorAll("a")].map((a) => a.href));
  const value = content.innerText + "\n" + [...links].join("\n");
  copyText(copy, value);
};
$("#email-copy").onclick = () =>
  copyText($("#email-copy"), getText($(".address")));
async function copyText(copy, value) {
  try {
    await navigator.clipboard.writeText(value);
    copy.textContent = "Copied";
  } catch {
    const field = document.createElement("textarea");
    field.value = value;
    dialog.append(field);
    field.select();
    copy.textContent = document.execCommand("copy") ? "Copied" : "Select text";
    field.remove();
  }
}
stations.forEach((button, i) => {
  button.setAttribute("aria-label", labels[i]);
  button.onclick = () => show(i);
});
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Manila",
  hour: "2-digit",
  minute: "2-digit",
});
function tick() {
  $("time").textContent = clock.format(new Date());
}
tick();
setInterval(tick, 15000);
const stack = ["Jamf", "Hexnode", "Okta", "TrendAI", "PHP", "Flutter"];
let current = 0;
if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
  setInterval(() => {
    if (dialog.open || document.hidden) return;
    const tag = $("#tech span");
    current = (current + 1) % stack.length;
    tag.textContent = stack[current];
    tag.animate(
      [
        { opacity: 0, transform: "translateY(4px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 420 },
    );
  }, 3000);
const audio = $("audio"),
  toggle = $("#audio");
audio.volume = 0.38;
toggle.onclick = async () => {
  if (audio.paused) {
    try {
      await audio.play();
    } catch {
      toggle.title = "Audio unavailable";
      return;
    }
  } else audio.pause();
  toggle.setAttribute("aria-pressed", String(!audio.paused));
  $("#sound-icon").setAttribute(
    "d",
    audio.paused ? "m16 10 5 5m0-5-5 5" : "M16 9q3 3 0 6M19 6q6 6 0 12",
  );
};
function route() {
  const target = sections.find((s) => "#" + s.id === location.hash);
  if (target) show(+target.dataset.index, target.id);
  else if (location.hash === "#resume") show();
  else if (dialog.open) dialog.close();
}
route();
window.addEventListener("hashchange", route);
quality.onchange = () => stage?.quality(quality.value);
Promise.all([
  import("./stage.js?v=5"),
  import("./surfaces.js").then((m) => m.loadSurfaces()),
])
  .then(([{ createStage }, layers]) => {
    stage = createStage($("#plaza"), stations, show, quality.value, layers);
    if (active === 0) stage.identity(views[0].indexOf(view));
    stage.focus(active, dialog.open && active < 0);
    document.body.classList.add("ready");
    $("#hint").textContent = "Drag to orbit   ·   Select a station";
  })
  .catch((error) => {
    console.warn(error);
    quality.parentElement.hidden = true;
    $("#hint").textContent = "Select a section to explore";
  });
