// Each stop uses the same view and selection as a direct visit to that station.
export const roles = [
  {
    slug: "integration",
    title: "Integration Engineer",
    focus: "Trace an iPad rollout from enrollment to the classroom.",
    stops: [
      ["App delivery", 1, "cases", 2],
      ["Sign-in", 1, "lab", 1],
      ["Rollout", 1, "cases", 0],
      ["Device training", 3, "certifications", "Devices"],
    ],
  },
  {
    slug: "development",
    title: "Full-Stack Developer",
    focus:
      "Inspect a check-in request, a learning map and a network simulator.",
    stops: [
      ["Attendance", 2, "projects", 0],
      ["API", 2, "lab", 3],
      ["Skillgrid", 2, "projects", 2],
      ["PacketForge", 2, "projects", 3],
      ["Splicewing", 2, "projects", 4],
      ["Internship", 1, "experience", 2],
    ],
  },
  {
    slug: "support",
    title: "IT Specialist",
    focus: "Review my support experience and walk through a missing app.",
    stops: [
      ["DENR", 1, "experience", 1],
      ["App issue", 1, "tickets", 0],
      ["Enrollment", 1, "lab", 0],
      ["Security", 3, "certifications", "Security"],
    ],
  },
  {
    slug: "solutions",
    title: "Solutions Engineer",
    focus: "See how I scope a pilot, run a demo and hand it over.",
    stops: [
      ["Pilot", 1, "cases", 1],
      ["Live demo", 1, "lab", 0],
      ["Handover", 1, "cases", 3],
      ["Experience", 1, "experience", 0],
      ["Consulting", 3, "certifications", "Consulting"],
    ],
  },
];

// Additional notes are outside the copied résumé. Examples are explicitly
// distinguished from internal records and from the visitor's own exercises.
const evidence = [
  [
    [
      "Open a pilot brief",
      "I use the same structure for Jamf School and Parallels. This fictional classroom brief shows what to test, who signs off and when to pause a rollout.",
      "Read the sample",
      "pilot",
    ],
    [
      "Follow an app assignment",
      "A device can be enrolled and still be missing an app. Explore a sample deployment and interrupt the license assignment.",
      "Trace the request",
      [1, "cases", 2],
    ],
    [
      "Preview a training session",
      "In this sample handover a teacher checks an iPad, opens a reading and reports a missing app to IT.",
      "View the lesson",
      "training",
    ],
    [
      "See the training record",
      "The full list separates certifications, presales accreditations and courses by title and date.",
      "View credentials",
      [3, "certifications"],
    ],
  ],
  [
    [
      "Communication example",
      "For a staff notice, I’d put the action and deadline first, then the contact for questions. I used Photoshop and Canva for communication materials at DENR.",
    ],
    [
      "How I approach support",
      "If an application won’t open, I’d check whether the issue follows the account or the machine before changing either. The practice ticket uses a fictional school.",
      "Inspect a ticket",
      [1, "tickets", 2],
    ],
    [
      "Example handover note",
      "For an unresolved issue, I’d record the affected workstation, what the user saw, the last successful check and who should follow up.",
    ],
  ],
  [
    [
      "Follow a check-in",
      "The phone and web client needed a shared log. The project preview recreates the check-in with fictional staff.",
      "Try the preview",
      [2, "projects", 0],
    ],
    [
      "How I collaborated",
      "I reviewed pull requests and resolved merge conflicts with teammates. A shared GitHub history let us see which changes affected the same files.",
    ],
    [
      "Inspect the data model",
      "I worked on backend and database integration. This example models the link between a staff member and a daily attendance record.",
      "Open the sample schema",
      "database",
    ],
  ],
];
export function setupHiring({ jobs, employers, cards, show, goTo, startRole }) {
  const picker = document.querySelector("#roles");
  picker.innerHTML = `<p>Choose a role to explore the work most relevant to it.</p>
    <div class="role-list">${roles
      .map(
        (r, i) => `<button data-path="${r.slug}">
      <span class="micro">0${i + 1}</span><span><strong>${r.title}</strong>${r.focus}</span>
      <span aria-hidden="true">→</span></button>`,
      )
      .join("")}</div>
    <div class="brief-actions"><button>Résumé overview</button><a href="./samples/">All work samples ↗</a></div>`;
  picker.querySelectorAll("[data-path]").forEach((button, i) => {
    button.onclick = () => startRole(roles[i], 0);
  });
  picker.querySelector(".brief-actions button").onclick = () => show();
  jobs.forEach((job, i) =>
    job.querySelectorAll("li").forEach((entry, j) => {
      const [title, body, label, destination] = evidence[i][j];
      const note = document.createElement("details");
      note.className = "extra work-note";
      note.innerHTML = `<summary>${title}</summary><p>${body}</p>`;
      if (Array.isArray(destination)) {
        const button = document.createElement("button");
        button.textContent = label + " →";
        button.onclick = () => goTo(...destination);
        note.append(button);
      } else if (destination) {
        const link = document.createElement("a");
        link.href = "./samples/#" + destination;
        link.textContent = label + " ↗";
        note.append(link);
      }
      entry.append(note);
    }),
  );
  const brief = document.querySelector("#brief");
  const selected = [
    "Jamf Certified Associate — Jamf School",
    "Hexnode Certified Expert — UEM Mastery",
    "Workforce Identity",
  ];
  const credentials = selected
    .map((title) =>
      cards.find(
        (card) => card.querySelector("h3").textContent.trim() === title,
      ),
    )
    .filter(Boolean);
  const links = [...document.querySelectorAll("#contact .actions a")];
  brief.innerHTML = `<div class="brief-actions">${links.map((a) => `<a href="${a.href}"${a.target ? ' target="_blank" rel="noopener"' : ""}>${a.textContent.trim()} ↗</a>`).join("")}
    <a href="./resume/">Print view ↗</a></div>
    <div class="brief-grid"><div>
    <h3>Selected work</h3>
    <button data-item="0">Created the standard proof-of-concept template for Jamf School and Parallels engagements.<span>Read the case →</span></button>
    <button data-item="1">I deploy Macs and iPads, resolve directory and app issues, and train client teams.<span>Explore app delivery →</span></button>
    <button data-item="2">Helped replace manual attendance tracking with a shared mobile and web log.<span>Try the check-in →</span></button>
    <div class="brief-actions"><button data-item="3">Skillgrid →</button><button data-item="4">PacketForge →</button><button data-item="5">Splicewing →</button></div>
    </div><div><h3>Experience</h3>
    ${jobs.map((job, i) => `<button data-job="${i}"><span>${job.querySelector(".log-time").textContent}</span>${job.querySelector("h3").textContent} · ${employers[i]}</button>`).join("")}
    <h3>Core skills</h3><p>Apple deployment, Jamf, Active Directory, client training, PHP, Flutter, JavaScript and MySQL.</p>
    </div></div>
    <h3>Credentials</h3><div class="brief-credentials">${credentials.map((c) => `<button>${c.querySelector("h3").textContent}<span>${c.dataset.issuer} · ${c.querySelector("p").textContent.split(" · ")[0]}</span></button>`).join("")}</div>
    <div class="brief-actions"><button id="read-all">Full résumé ↓</button><button id="pick-role">Browse by role →</button></div>`;
  const items = [
    [1, "cases", 1],
    [1, "cases", 2],
    [2, "projects", 0],
    [2, "projects", 2],
    [2, "projects", 3],
    [2, "projects", 4],
  ];
  brief
    .querySelectorAll("[data-item]")
    .forEach((b) => (b.onclick = () => show(...items[b.dataset.item])));
  brief
    .querySelectorAll("[data-job]")
    .forEach((b) => (b.onclick = () => show(1, "experience", +b.dataset.job)));
  brief.querySelectorAll(".brief-credentials button").forEach((b, i) => {
    b.onclick = () =>
      show(3, "certifications", cards.indexOf(credentials[i]) + 1);
  });
  brief.querySelector("#read-all").onclick = () => {
    const heading = document.querySelector("#about h2");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  };
  brief.querySelector("#pick-role").onclick = () => show(-1, "roles");
}
