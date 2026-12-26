// These examples are isolated state machines. No client data, credentials or requests.
const categories = [
  "App delivery",
  "Directory sync",
  "Portal access",
  "Device enrollment",
  "Attendance API",
];
const incidents = [
  {
    title: "An app is missing on a classroom iPad",
    detail:
      "The rest of Class 8 can open Atlas. One student can’t find it on iPad 14.",
    evidence: [
      ["Device", "Enrolled · Last sync 2 min ago"],
      ["App assignment", "Class 8 · iPad 14 is in scope"],
      ["Licenses", "24 purchased · 24 assigned · 1 waiting"],
    ],
    fixes: [
      "Sync the same policy",
      "Assign a spare license from the school pool",
      "Remove the iPad from Class 8",
    ],
    reasons: [
      "The iPad has already synced. Look at how many licenses remain.",
      "The spare license lets the pending app assignment finish. Atlas now appears in inventory.",
      "Removing the iPad would take it out of scope. It still needs access.",
    ],
    correct: 1,
    verify: "Atlas installed · 25 of 25 licenses assigned",
    doc: "rollout",
  },
  {
    title: "New directory users are missing",
    detail:
      "The East campus joined the pilot. Its teachers are missing from the managed directory.",
    evidence: [
      ["Connection", "Directory reachable · Last sync succeeded"],
      ["Source", "East campus · 8 active teachers"],
      ["Sync scope", "Included campuses · North, West"],
    ],
    fixes: [
      "Add East to the approved sync scope",
      "Change the sync interval",
      "Reassign the app licenses",
    ],
    reasons: [
      "The connection was healthy. Including East brings the eight pilot accounts into the next sync.",
      "A faster sync still skips an excluded campus.",
      "App licenses do not control which accounts appear in the directory.",
    ],
    correct: 0,
    verify: "Directory sync complete · 8 East teachers imported",
    doc: "deployment",
  },
  {
    title: "A teacher can’t open the staff portal",
    detail:
      "A new teacher can sign in to Classroom. The staff portal refuses access.",
    evidence: [
      ["Sign-in", "Identity confirmed · Second factor passed"],
      ["Portal rule", "Assigned to the Teachers group"],
      ["Membership", "Approved teacher · Current group is Students"],
    ],
    fixes: [
      "Repeat the sign-in",
      "Add the portal to all student accounts",
      "Correct the verified teacher’s group assignment",
    ],
    reasons: [
      "The sign-in already succeeded. Check what the app permits.",
      "This would expose staff resources to students. Keep the existing app rule.",
      "After the approved group correction, the portal rule matches. Only the intended user gains access.",
    ],
    correct: 2,
    verify: "Teacher portal opens · Student policy unchanged",
    doc: "diagnosis",
  },
  {
    title: "A replacement Mac is unmanaged",
    detail:
      "A replacement Mac can reach the network, but it never receives the school profile.",
    evidence: [
      ["Inventory", "Replacement Mac · Assigned to school management"],
      ["Setup", "Enrollment pending · Setup Assistant paused"],
      ["Profile", "Wi-Fi policy waiting for enrollment"],
    ],
    fixes: [
      "Push Wi-Fi again",
      "Complete the approved enrollment flow",
      "Delete the policy",
    ],
    reasons: [
      "A pending device cannot receive the policy yet.",
      "Completing enrollment registers the Mac. Its first check-in delivers the waiting configuration.",
      "Deleting the policy removes the expected configuration from the fleet.",
    ],
    correct: 1,
    verify: "Mac enrolled · Wi-Fi profile installed",
    doc: "training",
  },
  {
    title: "One check-in appears twice",
    detail:
      "A phone retried a check-in after losing its connection. The administrator sees two rows.",
    evidence: [
      ["Requests", "Staff B · Same school day · 08:01:02 and 08:01:04"],
      ["API responses", "201 Created · 201 Created"],
      ["Storage", "Row IDs differ · Staff and date pair repeated"],
    ],
    fixes: [
      "Enforce one staff and date pair in storage",
      "Only disable the button on tap",
      "Hide the second row in the UI",
    ],
    reasons: [
      "After reconciling the sample duplicates, the unique pair makes a retry safe. The API reports the existing record.",
      "A retry can arrive independently of the button. The write still needs a guard.",
      "The duplicate remains in storage and will still affect exports.",
    ],
    correct: 0,
    verify: "One stored row · Repeat request returns 409",
    doc: "api",
  },
];
export function startTickets(panel, index, onSelect) {
  const solved = new Set();
  const state = incidents.map(() => ({ seen: new Set(), answer: -1 }));
  function draw(i) {
    const item = incidents[i],
      progress = state[i];
    panel.innerHTML = `<div class="micro">Support desk · Fictional data</div><label for="incident">Choose an issue</label>
    <select id="incident">${incidents.map((v, k) => `<option value="${k}">${k + 1}. ${categories[k]}</option>`).join("")}</select>
    <h3>${item.title}</h3><p>${item.detail}</p>
    <div class="micro">Inspect the evidence</div>
    <div class="clues">${item.evidence.map(([label, value], k) => `<button aria-expanded="false"><strong>${label}</strong><span hidden>${value}</span></button>`).join("")}</div>
    <fieldset><legend>What would you change?</legend>${item.fixes.map((f) => `<button>${f}</button>`).join("")}</fieldset>
    <div role="status"></div><div class="details-actions"><button id="retry">Reset issue</button><a href="./samples/#${item.doc}">Related sample</a></div>
    <button class="jump" id="next-issue">Next issue <span>${solved.size} of 5 resolved →</span></button>`;
    const select = panel.querySelector("select");
    select.value = i;
    function change(k) {
      draw(k);
      onSelect(k);
      panel.querySelector("select").focus({ preventScroll: true });
      panel.parentNode.scrollTop = 0;
    }
    select.onchange = () => change(+select.value);
    const options = [...panel.querySelectorAll("fieldset button")];
    const evidence = [...panel.querySelectorAll(".clues button")];
    function refresh() {
      const won = solved.has(i);
      evidence.forEach((b, k) => {
        const seen = progress.seen.has(k);
        b.setAttribute("aria-expanded", seen);
        b.lastElementChild.hidden = !seen;
      });
      options.forEach((b, k) => {
        b.disabled = won || !progress.seen.size;
        b.setAttribute("aria-pressed", k === progress.answer);
      });
      panel.querySelector("[role=status]").textContent =
        progress.answer >= 0
          ? (won ? item.verify + ". " : "") + item.reasons[progress.answer]
          : progress.seen.size
            ? "Select a fix to test it."
            : "Open a clue to unlock the possible fixes.";
      panel.querySelector("#next-issue span").textContent =
        solved.size + " of 5 resolved →";
    }
    evidence.forEach(
      (b, k) =>
        (b.onclick = () => {
          if (progress.seen.has(k)) progress.seen.delete(k);
          else progress.seen.add(k);
          refresh();
        }),
    );
    options.forEach(
      (b, k) =>
        (b.onclick = () => {
          progress.answer = k;
          if (k === item.correct) solved.add(i);
          refresh();
          panel
            .querySelector("[role=status]")
            .scrollIntoView({ block: "nearest" });
        }),
    );
    panel.querySelector("#retry").onclick = () => {
      solved.delete(i);
      progress.answer = -1;
      progress.seen.clear();
      refresh();
      evidence[0].focus();
    };
    panel.querySelector("#next-issue").onclick = () =>
      change((i + 1) % incidents.length);
    refresh();
  }
  draw(index);
}
