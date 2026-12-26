const $ = (selector) => document.querySelector(selector);
const dialog = $("dialog"),
  copy = $("#copy"),
  quality = $("select");
const sections = [...document.querySelectorAll("section")];
const labels = [
  "About & Education",
  "Work Experience",
  "Featured Projects",
  "Certifications & Contact",
];
const icons = [
  "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0",
  "M4 7h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2M8 7V5q0-2 2-2h4q2 0 2 2v2M2 11q10 5 20 0M12 13v3",
  "M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  "M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15l-1 7 5-3 5 3-1-7M9 9l2 2 4-4",
];
let stage,
  active = -1;
function openPanel(index = -1) {
  active = index;
  $("#title").textContent = labels[index] || "Dossier / Résumé";
  $("#identity").hidden = index > 0;
  for (const section of sections) {
    section.hidden = index >= 0 && +section.dataset.index !== index;
    for (const detail of section.querySelectorAll("details"))
      detail.open = index < 0;
  }
  copy.hidden = index >= 0;
  copy.textContent = "Copy all";
  dialog.classList.toggle("drawer", index >= 0);
  dialog.showModal();
  $("#content").scrollTop = 0;
  stage?.focus(index);
}
dialog.onclose = () => {
  active = -1;
  stage?.focus(-1);
};
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
$("#close").onclick = () => dialog.close();
$("#resume").onclick = () => openPanel();
copy.onclick = async () => {
  const content = $("#content");
  content.querySelectorAll("details").forEach((d) => (d.open = true));
  const links = [...content.querySelectorAll("a")].map((a) => a.href);
  const value = content.innerText + "\n" + links.join("\n");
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
["About", "Experience", "Projects", "Contact"].forEach((name, i) => {
  const button = document.createElement("button");
  button.innerHTML = `<svg viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>${name}`;
  button.setAttribute("aria-label", labels[i]);
  button.onclick = () => openPanel(i);
  $("nav").append(button);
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
function route() {
  const target = sections.find((s) => "#" + s.id === location.hash);
  if (target) {
    openPanel(+target.dataset.index);
    target.scrollIntoView();
  }
}
route();
window.addEventListener("hashchange", route);
quality.onchange = () => stage?.quality(quality.value);
import("./stage.js")
  .then(({ createStage }) => {
    stage = createStage($("#plaza"), icons, openPanel, quality.value);
    stage.focus(active);
    $("#hint").textContent = "Drag to orbit   ·   Select a station";
  })
  .catch((error) => {
    console.warn(error);
    quality.parentElement.hidden = true;
    $("#hint").textContent = "Select a section below";
  });
