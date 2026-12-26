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
  return [0, 1, 2, 3]
    .map((i) => {
      const x = 65 + i * 90;
      return `<g transform="translate(${x} 82)">
    <ellipse rx="35" ry="9"/><ellipse cy="-5" rx="29" ry="8"/>
    <g class="hovering" style="animation-delay:-${i * 0.51}s"><path d="M-23-24V-50L0-62 23-50V-24L0-12Z"/><path fill="none" d="M-23-50L0-38 23-50M0-38V-12"/></g>
   </g>${label(x, 111, ["Identity", "Operations", "Lab", "Vault"][i])}`;
    })
    .join("");
}
function islands() {
  return (
    route("M60 75L151 43 249 75 340 43") +
    [60, 151, 249, 340]
      .map(
        (x, i) =>
          `<g transform="translate(${x} ${i % 2 ? 43 : 75})">
 <path d="M-37 0V8L0 26 37 8V0L0 18Z"/><path d="M-37 0L0-18 37 0 0 18Z"/>
 <path d="M-12 -5V-19L0-25 12-19V-5L0 1Z"/><path d="M-12-19L0-13 12-19M0-13V0" fill="none"/>
 <circle class="beacon" style="animation-delay:-${i * 0.57}s" cy="-31" r="3"/>
 </g>`,
      )
      .join("")
  );
}
function network() {
  const nodes = [
    [53, 57],
    [147, 32],
    [147, 87],
    [245, 58],
    [346, 58],
  ];
  return (
    route("M53 57L147 32 245 58H346M53 57L147 87 245 58") +
    nodes
      .map(
        ([x, y], i) =>
          `<g transform="translate(${x} ${y})"><rect x="-20" y="-13" width="40" height="26" rx="5"/>
 ${i === 0 || i === 4 ? '<path d="M0 13v6m-9 0h18"/><path class="pen" d="M-11 0h22"/>' : '<path d="M-12-4H12M-12 4H12M6-8l6 4-6 4M-6 0l-6 4 6 4"/>'}</g>`,
      )
      .join("")
  );
}
export function preview(index) {
  return `<svg viewBox="0 0 400 124" focusable="false">${[attendance, portfolio, islands, network][index]()}</svg>`;
}
