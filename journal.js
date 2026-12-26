import { makeLabs } from "./labs.js";
const $ = (q) => document.querySelector(q);
const dialog = $("dialog"),
  copy = $("#copy"),
  quality = $("header select"),
  content = $("#content"),
  lab = $("#lab");
const sections = [...document.querySelectorAll("section")];
const labels = [
  "Identity",
  "Enterprise Operations",
  "Engineering Lab",
  "Credential Vault",
];
const stations = [...document.querySelectorAll("nav button")];
const cards = [...document.querySelectorAll(".collection li")];
const fields = ["issuer", "field", "year"];
const filters = fields.map((k) => $("#" + k));
filters.forEach((input, i) => {
  const values = [...new Set(cards.map((c) => c.dataset[fields[i]]))].sort();
  if (i === 2) values.reverse();
  input.add(new Option("All", ""));
  values.forEach((v) => input.add(new Option(v, v)));
  input.onchange = () => filter();
});
function filter(reset = false) {
  if (reset) for (const input of filters) input.value = "";
  let count = 0;
  for (const card of cards) {
    card.hidden = filters.some(
      (f, i) => f.value && f.value !== card.dataset[fields[i]],
    );
    if (!card.hidden) count++;
  }
  $("#count").textContent = count
    ? count + " of " + cards.length + " entries"
    : "No matching entries";
}
$("#clear").onclick = () => filter(true);
let stage,
  active = -1;
function pickView(simulation) {
  const section = active === 1 ? $("#experience") : $("#projects");
  lab.hidden = !simulation;
  section.hidden = simulation;
  $("#work").textContent = active === 1 ? "Experience" : "Projects";
  $("#work").setAttribute("aria-pressed", String(!simulation));
  $("#activity").setAttribute("aria-pressed", String(simulation));
  content.scrollTop = 0;
}
$("#work").onclick = () => pickView(false);
$("#activity").onclick = () => pickView(true);
const simulations = makeLabs(lab, (tab) => {
  active = tab === 3 ? 2 : 1;
  $("#title").textContent = labels[active];
  for (const s of sections) s.hidden = +s.dataset.index !== active;
  pickView(true);
  stage?.focus(active);
});
function show(index = -1, destination = "") {
  active = index;
  const resume = index < 0;
  $("#title").textContent = labels[index] || "Résumé";
  $("#identity").hidden = index > 0;
  $("#filters").hidden = index !== 3;
  filter(true);
  lab.hidden = $(".switch").hidden = index !== 1 && index !== 2;
  if (!lab.hidden) simulations(index === 2 ? 3 : 0);
  for (const section of sections) {
    section.hidden = !resume && +section.dataset.index !== index;
    for (const d of section.querySelectorAll("details")) d.open = resume;
  }
  $(".download").hidden = copy.hidden = !resume;
  copy.textContent = "Copy all";
  dialog.classList.toggle("drawer", !resume);
  if (!lab.hidden) pickView(destination === "lab");
  dialog.showModal();
  content.scrollTop = 0;
  if (index === 3 && destination !== "contact")
    $("#certifications").scrollIntoView({ block: "start" });
  else if (
    destination &&
    !["lab", "experience", "projects"].includes(destination)
  )
    $("#" + destination)?.scrollIntoView({ block: "start" });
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
copy.onclick = async () => {
  content.querySelectorAll("details").forEach((d) => (d.open = true));
  const links = new Set([...content.querySelectorAll("a")].map((a) => a.href));
  const value = content.innerText + "\n" + [...links].join("\n");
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
};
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
import("./stage.js?v=2")
  .then(({ createStage }) => {
    stage = createStage($("#plaza"), stations, show, quality.value);
    stage.focus(active, dialog.open && active < 0);
    document.body.classList.add("ready");
    $("#hint").textContent = "Drag to orbit   ·   Select a station";
  })
  .catch((error) => {
    console.warn(error);
    quality.parentElement.hidden = true;
    $("#hint").textContent = "Select a section to explore";
  });
