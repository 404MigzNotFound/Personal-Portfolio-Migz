const $ = (q) => document.querySelector(q);
const all = (q) => [...document.querySelectorAll(q)];
$("#print").hidden = false;
$("#print").onclick = () => window.print();
let collapsed = [];
window.addEventListener("beforeprint", () => {
  collapsed = all("details:not([open])");
  collapsed.forEach((d) => (d.open = true));
});
window.addEventListener("afterprint", () =>
  collapsed.forEach((d) => (d.open = false)),
);

if ($("#search")) {
  const items = all(".collection li");
  const index = items.map((el) =>
    el.textContent.toLowerCase().replace(/\s+/g, " "),
  );
  $("#search-label").hidden = false;
  function filter() {
    const words = $("#search").value.toLowerCase().trim().split(/\s+/);
    let shown = 0;
    items.forEach((el, i) => {
      el.hidden = !words.every((word) => index[i].includes(word));
      if (!el.hidden) shown++;
    });
    $("#dict-note").hidden = !items.some(
      (el) => !el.hidden && el.dataset.issuer === "DICT",
    );
    $("output").textContent = shown + " of " + items.length + " entries";
  }
  $("#search").oninput = filter;
  filter();
}
if ($("#slides")) {
  const inputs = all(".tasks input");
  function count() {
    $("#progress").textContent =
      inputs.filter((b) => b.checked).length +
      " of " +
      inputs.length +
      " checks complete";
  }
  inputs.forEach((b) => (b.onchange = count));
  $("#reset").onclick = () => {
    inputs.forEach((b) => (b.checked = false));
    count();
  };
  count();
  const slides = all("#slides article");
  const [prev, next] = all("#pager button");
  let current = 0;
  function turn(n) {
    current = n;
    slides.forEach((el, i) => (el.hidden = i !== current));
    prev.disabled = n === 0;
    next.disabled = n === slides.length - 1;
  }
  $("#pager").hidden = false;
  prev.onclick = () => turn(current - 1);
  next.onclick = () => turn(current + 1);
  turn(0);
}
