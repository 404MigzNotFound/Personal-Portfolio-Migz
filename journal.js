import { roles, setupHiring } from "./hiring.js?v=2";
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
const grouping = all("[data-sort]");
let sort = "year";
function organize() {
  const list = $(".collection");
  list.querySelectorAll(".group-name").forEach((el) => el.remove());
  grouping.forEach((button) =>
    button.setAttribute("aria-pressed", button.dataset.sort === sort),
  );
  const ordered =
    sort === "year"
      ? [...cards].sort((a, b) => b.dataset.year - a.dataset.year)
      : [...cards].sort((a, b) =>
          a.dataset[sort].localeCompare(b.dataset[sort]),
        );
  let last;
  const fragment = document.createDocumentFragment();
  for (const card of ordered) {
    if (!card.hidden && last !== card.dataset[sort]) {
      last = card.dataset[sort];
      const heading = document.createElement("li");
      heading.className = "extra group-name";
      heading.textContent = last;
      fragment.append(heading);
    }
    fragment.append(card);
  }
  list.append(fragment);
  const visible = ordered.filter((c) => !c.hidden);
  reportCredentials(visible);
}
function reportCredentials(visible) {
  if (view !== "certifications") return;
  report(
    3,
    visible
      .slice(0, 2)
      .map((c) => [
        c.dataset.issuer,
        getText(c.querySelector("h3")),
        c.dataset.field,
      ]),
  );
}
grouping.forEach(
  (button) =>
    (button.onclick = () => {
      sort = button.dataset.sort;
      organize();
    }),
);
function filter(reset = false, field = "") {
  if (reset) {
    sort = "year";
    find.value = "";
    for (const f of filters) f.value = "";
    $("#field").value = field;
  }
  let count = 0;
  const words = find.value.toLowerCase().trim().split(/\s+/);
  cards.forEach((card, i) => {
    card.hidden =
      filters.some((f, k) => f.value && f.value !== card.dataset[fields[k]]) ||
      words.some((w) => !indexText[i].includes(w));
    if (!card.hidden) count++;
  });
  organize();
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
let cue, guide, session;
function report(index, data) {
  if (index !== active) return;
  cue = [index, data];
  stage?.report(index, data);
}
function startRole(role, step) {
  const [, index, id, n] = role.stops[step];
  show(index, id, n, { role, step });
}
function displayGuide() {
  $("#trail").hidden = !guide;
  if (!guide) return;
  const { role, step } = guide;
  const next = role.stops[step + 1];
  $("#change-role").textContent = role.title + " ▾";
  $("#next-stop").title = "Step " + (step + 1) + " of " + role.stops.length;
  $("#next-stop").textContent = (next ? next[0] : "Résumé") + " →";
  $("#next-stop").onclick = () => (next ? startRole(role, step + 1) : show());
}
$("#by-role").onclick = $("#change-role").onclick = () => show(-1, "roles");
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
  stage?.resetLayers();
  const panel = $("#preview");
  panel.replaceChildren();
  loadPart(
    panel,
    "projects",
    () => import("./previews.js?v=11"),
    ({ preview }) =>
      preview(
        panel,
        n,
        () => stage,
        (data) => report(2, data),
      ),
  );
  content.scrollTop = 0;
}
chooser.forEach(
  (b, i) =>
    (b.onclick = () => {
      chooseProject(i);
      remember("projects", i);
    }),
);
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
  $("#title").textContent =
    view === "roles"
      ? "Explore by role"
      : view === "tickets"
        ? "Troubleshooting"
        : labels[active] || "Résumé";
  $("#number").textContent = "0" + (active + 1);
  dialog.dataset.station = active;
  work.textContent = active === 1 ? "Experience" : "Projects";
  work.dataset.view = active === 1 ? "experience" : "projects";
  for (const tab of tabs) {
    tab.hidden =
      view === "tickets" || !views[active]?.includes(tab.dataset.view);
    tab.setAttribute("aria-pressed", tab.dataset.view === view);
  }
}
let simulations;
function switchView(id, initDemo = true, selection = 0) {
  session?.abort();
  session = new AbortController();
  cue = undefined;
  view = id;
  stage?.report(active, null);
  stationHeading();
  displayGuide();
  $("#brief").hidden = id !== "resume";
  $("#roles").hidden = id !== "roles";
  for (const section of sections)
    section.hidden = id !== "resume" && section.id !== id;
  if (id !== "projects") stage?.resetLayers();
  $("#views").hidden = id === "tickets";
  const desk = $("#tickets");
  desk.hidden = id !== "tickets";
  $(".resources").hidden = ![
    "lab",
    "cases",
    "experience",
    "projects",
    "tickets",
  ].includes(id);
  $("#practice").hidden = id === "tickets";
  if (!desk.hidden)
    loadPart(
      desk,
      id,
      () => import("./tickets.js?v=2"),
      (m) =>
        m.startTickets(
          desk,
          selection,
          (n) => remember("tickets", n, true),
          session.signal,
          (data) => report(1, data),
        ),
    );
  lab.hidden = id !== "lab";
  const cases = $("#cases");
  cases.hidden = id !== "cases";
  if (!lab.hidden && initDemo) {
    loadPart(
      lab,
      id,
      () => import("./labs.js?v=6"),
      ({ makeLabs }) => {
        simulations ??= makeLabs(lab, switchLab, report);
        simulations(active === 2 ? 3 : selection);
      },
    );
  }
  if (!cases.hidden)
    loadPart(
      cases,
      id,
      () => import("./fieldwork.js?v=7"),
      (m) =>
        m.caseStudy(
          cases,
          selection,
          goTo,
          (n) => remember("cases", n),
          session.signal,
          (data) => report(1, data),
        ),
    );
  if (id === "skills" && !$("#skills .tool-icon"))
    loadPart(
      $("#skills"),
      id,
      () => import("./fieldwork.js?v=7"),
      (m) => m.skills(skillToggles, goTo),
    );
  if (id === "projects") chooseProject(selection);
  if (id === "experience") selectJob(selection);
  if (id === "certifications")
    filter(true, typeof selection === "string" ? selection : "");
  if (active === 0) stage?.identity(views[0].indexOf(view));
  if (!stage && active >= 0) selectStill?.(active);
  content.scrollTop = 0;
}
function switchLab(tab) {
  active = tab === 3 ? 2 : 1;
  switchView("lab", false);
  stage?.focus(active);
  remember("lab", tab);
}
function goTo(index, id, selection) {
  active = index;
  switchView(
    id || views[index][0],
    true,
    selection ?? (id === "projects" ? selectedProject : 0),
  );
  remember(view, selection);
  stage?.focus(index);
  ($("#views button[aria-pressed=true]:not([hidden])") || $("#close")).focus({
    preventScroll: true,
  });
}
tabs.forEach((tab) => (tab.onclick = () => goTo(active, tab.dataset.view)));
all("[data-to]").forEach(
  (button) => (button.onclick = () => goTo(+button.dataset.to)),
);
function show(index = -1, destination = "", selection = 0, track) {
  const saved = restoring ? history.state?.path : null;
  const restored = saved && roles.find((r) => r.slug === saved.slug);
  guide =
    track ??
    (restored?.stops[saved.step]
      ? { role: restored, step: saved.step }
      : undefined);
  active = index;
  const resume = index < 0 && destination !== "roles";
  $("#identity").hidden = !resume;
  $("#filters").hidden = index < 0;
  if (resume) filter(true);
  for (const c of cards) c.classList.remove("target");
  for (const d of all("section details"))
    d.open = resume && !d.closest(".extra");
  for (const project of projects) project.hidden = false;
  selectJob(0);
  skillToggles.forEach((b, i) => b.setAttribute("aria-expanded", i === 0));
  selectedProject = destination === "projects" ? selection : 0;
  $(".download").hidden = copy.hidden = !resume;
  copy.textContent = "Copy all";
  $("#email-copy").textContent = "Copy";
  dialog.classList.toggle("drawer", index >= 0);
  switchView(
    resume ? "resume" : destination || views[index][0],
    true,
    selection,
  );
  const target =
    view === "certifications" && typeof selection === "number" && selection > 0
      ? cards[selection - 1]
      : null;
  remember(view, selection, false, track, target);
  const changing = dialog.open;
  if (!changing) dialog.showModal();
  else {
    $("#title").tabIndex = -1;
    $("#title").focus({ preventScroll: true });
  }
  content.scrollTop = 0;
  if (target) {
    target.classList.add("target");
    target.scrollIntoView({ block: "center" });
    reportCredentials([target]);
  }
  stage?.focus(index, index < 0);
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
  if (dialog.open) return;
  session?.abort();
  guide = cue = undefined;
  stage?.resetLayers();
  if (location.hash) {
    const depth = history.state?.portfolioDepth || 0;
    if (depth) {
      returningHome = true;
      history.go(-depth);
    } else history.replaceState(null, "", location.pathname + location.search);
  }
  active = -1;
  view = "";
  sizePanel(false);
  stage?.focus(-1);
};
function onBackdrop(e) {
  if (e.target !== dialog) return false;
  const { left, top, right, bottom } = dialog.getBoundingClientRect();
  return (
    e.clientX < left ||
    e.clientX > right ||
    e.clientY < top ||
    e.clientY > bottom
  );
}
let pressedBackdrop = false;
dialog.onpointerdown = (e) => {
  pressedBackdrop = e.isPrimary && e.button === 0 && onBackdrop(e);
};
dialog.onpointercancel = () => (pressedBackdrop = false);
dialog.onclick = (e) => {
  if (pressedBackdrop && onBackdrop(e)) dialog.close();
  pressedBackdrop = false;
};
$("#close").onclick = () => dialog.close();
$("#resume").onclick = () => show();
$("#contact-btn").onclick = () => show(3, "contact");
$("#demos").onclick = () => show(1, "lab");
$("#diagnose").onclick = () => show(1, "tickets");
$("#practice").onclick = () => goTo(1, "tickets", active === 2 ? 4 : 0);
$("#explore").onclick = () => show(2);
$("#return").onclick = () => history.back();
copy.onclick = () => {
  content.querySelectorAll("section details").forEach((d) => {
    if (!d.closest(".extra")) d.open = true;
  });
  const links = new Set(
    [...content.querySelectorAll("a")]
      .filter((a) => !a.closest(".extra, #brief, #roles"))
      .map((a) => a.href),
  );
  const value =
    [$("#identity"), ...sections].map((el) => el.innerText).join("\n") +
    "\n" +
    [...links].join("\n");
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
const caseKeys = ["rollout", "proof", "architecture", "training"];
const jobKeys = ["power-mac", "denr", "rgs"];
const slugs = ["attendance", "portfolio", "skillgrid", "packetforge", "splicewing", "codeatlas"];
const issues = [
  "missing-app",
  "directory",
  "sign-in",
  "unmanaged-mac",
  "duplicate",
];
const demos = ["devices", "sign-in", "endpoint", "attendance"];
const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const credentialKeys = cards.map((c) =>
  slug(c.dataset.issuer + "-" + getText(c.querySelector("h3"))),
);
const linkButton = (box, caption, path) => {
  const b = document.createElement("button");
  b.className = "extra cred-link";
  b.textContent = caption;
  b.onclick = () => {
    const url = new URL(location.href);
    url.hash = path;
    copyText(b, url.href);
    setTimeout(() => (b.textContent = caption), 2000);
  };
  box.append(b);
};
cards.forEach((c, i) =>
  linkButton(c, "Copy credential link", "credential/" + credentialKeys[i]),
);
projects.forEach((project, i) => {
  const links = document.createElement("div");
  links.className = "extra details-actions";
  linkButton(links, "Copy project link", "projects/" + slugs[i]);
  const a = document.createElement("a");
  a.href = slugs[i] === "codeatlas"
    ? "https://github.com/404MigzNotFound/codeatlas#architecture"
    : "./samples/#" + ["database", "pipeline", "learning", "topology", "captions"][i];
  a.textContent = "Architecture";
  links.append(a);
  project.append(links);
});
let selectStill;
setupHiring({ jobs, employers, cards, show, goTo, startRole });
let restoring = false,
  returningHome = false;
function remember(id, n, replace = false, track, target) {
  if (restoring) return;
  let key = id;
  if (track) key = "role/" + track.role.slug + "/" + (track.step + 1);
  else if (target) key = "credential/" + credentialKeys[cards.indexOf(target)];
  else if (id === "experience" && n) key += "/" + jobKeys[n];
  else if (id === "cases" && n) key += "/" + caseKeys[n];
  else if (id === "projects") key += "/" + slugs[selectedProject];
  else if (id === "tickets") key += "/" + issues[n || 0];
  else if (id === "lab") key += "/" + demos[active === 2 ? 3 : n || 0];
  const hash = "#" + key;
  if (location.hash !== hash) {
    const depth = (history.state?.portfolioDepth || 0) + (replace ? 0 : 1);
    const path = guide && { slug: guide.role.slug, step: guide.step };
    history[replace ? "replaceState" : "pushState"](
      {
        portfolioDepth: depth,
        path,
        fromLink:
          history.state?.fromLink ||
          (!history.state?.portfolioDepth && !!location.hash),
      },
      "",
      hash,
    );
  }
  updateBack();
}
function updateBack() {
  $("#return").hidden = !(
    history.state?.portfolioDepth > 1 ||
    (history.state?.portfolioDepth && history.state.fromLink)
  );
}
function route() {
  if (returningHome) {
    returningHome = false;
    if (location.hash)
      history.replaceState(null, "", location.pathname + location.search);
    return;
  }
  restoring = true;
  const [id, param, stop] = location.hash.slice(1).split("/");
  const role = roles.find((r) => r.slug === param);
  const section = sections.find((s) => s.id === id);
  const lookup = (list) => Math.max(0, list.indexOf(param));
  for (const c of cards) c.classList.remove("target");
  if (section)
    show(
      +section.dataset.index,
      id,
      id === "projects"
        ? lookup(slugs)
        : id === "experience"
          ? lookup(jobKeys)
          : 0,
    );
  else if (id === "resume") show();
  else if (id === "roles") show(-1, "roles");
  else if (id === "role" && role)
    startRole(role, role.stops[+stop - 1] ? +stop - 1 : 0);
  else if (id === "cases") show(1, id, lookup(caseKeys));
  else if (id === "tickets") show(1, id, lookup(issues));
  else if (id === "lab") show(lookup(demos) === 3 ? 2 : 1, id, lookup(demos));
  else if (id === "credential" && credentialKeys.includes(param)) {
    show(3, "certifications", credentialKeys.indexOf(param) + 1);
  } else if (dialog.open) dialog.close();
  updateBack();
  restoring = false;
}
route();
window.addEventListener("popstate", route);

// Swipes originate on the sheet header. Native scrolling inside the sheet and
// free orbit on the canvas retain their own independent pointer streams.
const grip = $(".bar");
let gesture;
grip.onpointerdown = (e) => {
  if (!e.isPrimary || e.target.closest("button,a") || !$("#expand").offsetWidth)
    return;
  grip.setPointerCapture(e.pointerId);
  gesture = { y: e.clientY, full: dialog.classList.contains("expanded") };
  dialog.classList.add("dragging");
};
grip.onpointermove = (e) => {
  if (!gesture) return;
  const dy = e.clientY - gesture.y;
  dialog.style.transform =
    "translateY(" + Math.max(-36, dy < 0 ? dy * 0.34 : dy) + "px)";
};
function release(e) {
  if (!gesture) return;
  dialog.style.transform = "";
  dialog.classList.remove("dragging");
  const dy = e.clientY - gesture.y;
  if (e.type === "pointerup") {
    if (dy < -36) sizePanel(true);
    else if (dy > 48 && gesture.full) sizePanel(false);
    else if (dy > 84) dialog.close();
  }
  gesture = null;
}
grip.onpointerup = grip.onpointercancel = release;
// A shareable low-data view skips the renderer, textures and effects entirely.
const params = new URLSearchParams(location.search);
const stillMode = params.get("lite") === "1" ||
  (!params.has("lite") && navigator.connection?.saveData === true);
quality.value = stillMode ? "Still" : "Auto";
quality.onchange = () => {
  if (stillMode || quality.value === "Still") {
    const next = new URL(location.href);
    next.searchParams.set("lite", quality.value === "Still" ? "1" : "0");
    if (quality.value !== "Still") next.searchParams.set("quality", quality.value);
    else next.searchParams.delete("quality");
    location.replace(next.href);
  } else stage?.quality(quality.value);
};
if (!stillMode && ["Low", "Medium", "High"].includes(params.get("quality")))
  quality.value = params.get("quality");

// Pick the station at release, but wait for the native click before changing
// what's under the finger. Otherwise that click can land in the new drawer.
const canvas = $("#plaza");
let pendingStation = -1;
function prepareTap(index) {
  pendingStation = index;
}
canvas.addEventListener("pointerdown", () => prepareTap(-1));
canvas.addEventListener("pointercancel", () => prepareTap(-1));
canvas.onclick = () => {
  const index = pendingStation;
  pendingStation = -1;
  if (index >= 0 && !dialog.open) show(index);
};

// Keep the station carousel usable when the GPU or the Three.js CDN is unavailable.
function useStillCourtyard() {
  const centers = [0.166, 0.39, 0.61, 0.834];
  let selected = Math.max(0, active);
  let start;
  document.body.classList.add("still");
  quality.parentElement.hidden = !stillMode;
  $("#hint").textContent = "Select a station to explore";
  function select(index) {
    selected = (index + stations.length) % stations.length;
    canvas.style.setProperty("--station", centers[selected]);
    stations.forEach((b, i) => b.classList.toggle("featured", i === selected));
    $("#mobile-label").textContent = labels[selected];
  }
  selectStill = select;
  select(selected);
  $("#previous").onclick = () => select(selected - 1);
  $("#next").onclick = () => select(selected + 1);
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    start = e;
  };
  canvas.onpointercancel = () => (start = null);
  canvas.onpointerup = (e) => {
    if (e.pointerId !== start?.pointerId) return;
    const dx = e.clientX - start.clientX;
    const dy = e.clientY - start.clientY;
    start = null;
    const compact = $("#previous").offsetWidth > 0;
    if (compact && Math.abs(dx) > Math.max(32, Math.abs(dy))) {
      select(selected + (dx < 0 ? 1 : -1));
    } else if (Math.hypot(dx, dy) < 10) {
      const x = e.clientX / innerWidth,
        y = e.clientY / innerHeight;
      if (compact && y > 0.34 && y < 0.65) prepareTap(selected);
      if (!compact && y > 0.39 && y < 0.76) {
        const index = centers.findIndex((center) => Math.abs(center - x) < 0.1);
        prepareTap(index);
      }
    }
  };
}

if (stillMode) useStillCourtyard();
else Promise.all([
  import("./stage.js?v=12"),
  import("./surfaces.js").then((m) => m.loadSurfaces()),
])
  .then(([{ createStage }, layers]) => {
    stage = createStage(canvas, stations, prepareTap, quality.value, layers);
    if (active === 0) stage.identity(views[0].indexOf(view));
    stage.focus(active, dialog.open && active < 0);
    if (cue) stage.report(...cue);
    document.body.classList.add("ready");
    $("#hint").textContent = "Drag to orbit   ·   Select a station";
  })
  .catch((error) => {
    console.warn(error);
    useStillCourtyard();
  });
