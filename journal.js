import { makeLabs } from "./labs.js";
import { preview } from "./previews.js";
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
  ["experience", "lab"],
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
for (const card of cards) {
  const path =
    badges.get(card.dataset.field) ||
    "M12 2A7 7 0 1 0 12 16A7 7 0 1 0 12 2ZM8 15V22L12 19L16 22V15M9 9L11 11L15 7";
  card.insertAdjacentHTML(
    "afterbegin",
    `<svg class="badge extra" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`,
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
  $("#preview").innerHTML = preview(n);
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
function switchView(id, initDemo = true) {
  view = id;
  stationHeading();
  for (const section of sections)
    section.hidden = active >= 0 && section.id !== id;
  lab.hidden = id !== "lab";
  if (!lab.hidden && initDemo) simulations(active === 2 ? 3 : 0);
  if (id === "projects") chooseProject(selectedProject);
  if (id === "experience" && !$(".log-entry.current")) selectJob(0);
  if (active === 0) stage?.identity(views[0].indexOf(view));
  content.scrollTop = 0;
}
const simulations = makeLabs(lab, (tab) => {
  active = tab === 3 ? 2 : 1;
  switchView("lab", false);
  stage?.focus(active);
});
function goTo(index, id) {
  active = index;
  switchView(id || views[index][0]);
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
import("./stage.js?v=3")
  .then(({ createStage }) => {
    stage = createStage($("#plaza"), stations, show, quality.value);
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
