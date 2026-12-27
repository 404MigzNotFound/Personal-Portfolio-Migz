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
const reasoning = [
  [
    "I check enrollment and the last sync before sending another command.",
    "I compare the device with the app’s target group. This iPad is already included.",
    "Every license is in use. The waiting assignment explains why only one iPad is missing Atlas.",
  ],
  [
    "I check whether the directory connection works for other campuses.",
    "I confirm the accounts exist at the source before editing the sync.",
    "Only North and West are selected. Changing the schedule would keep skipping East.",
  ],
  [
    "Both sign-in checks passed. I look at what the portal permits.",
    "The rule grants access to teachers. I keep that restriction in place.",
    "The account is in Students. I verify the teacher’s role before requesting a group correction.",
  ],
  [
    "I match the replacement Mac with its inventory record.",
    "The Mac is assigned but has not finished enrollment. Those are separate steps.",
    "The Wi-Fi profile is waiting for management. Sending the same profile again won’t finish setup.",
  ],
  [
    "I compare the staff member, date and timing of the requests.",
    "Both writes succeeded. A display glitch would not explain two successful creates.",
    "Different row IDs confirm a duplicate in storage. I need the database to handle retries from either client.",
  ],
];
export function startTickets(panel, index, onSelect, signal, report) {
  let timer;
  function pause() {
    clearInterval(timer);
    timer = undefined;
  }
  signal.addEventListener("abort", pause, { once: true });
  const solved = new Set();
  const state = incidents.map(() => ({ seen: new Set(), answer: -1 }));
  function draw(i) {
    pause();
    const item = incidents[i],
      progress = state[i];
    panel.innerHTML = `<div class="micro">Support desk · Fictional data</div><label for="incident">Choose an issue</label>
    <select id="incident">${incidents.map((v, k) => `<option value="${k}">${k + 1}. ${categories[k]}</option>`).join("")}</select>
    <h3>${item.title}</h3><p>${item.detail}</p>
    <div class="choices mode">
      <button aria-pressed="true">Try it yourself</button><button aria-pressed="false">Watch my approach</button>
    </div>
    <div class="walk" hidden>
      <div class="readout" aria-live="polite"></div>
      <div class="controls"><button>Previous</button><button>Pause</button><button>Next</button></div>
    </div>
    <div class="manual"><div class="micro">Inspect the evidence</div>
    <div class="clues">${item.evidence.map(([label, value], k) => `<button aria-expanded="false"><strong>${label}</strong><span hidden>${value}</span></button>`).join("")}</div>
    <fieldset><legend>What would you change?</legend>${item.fixes.map((f) => `<button>${f}</button>`).join("")}</fieldset>
    <div role="status"></div></div><div class="details-actions"><button id="retry">Reset issue</button><a href="./samples/#${item.doc}">Related sample</a></div>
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
    const [manual, watch] = panel.querySelectorAll(".mode button");
    const walkthrough = panel.querySelector(".walk");
    const [prev, play, next] = walkthrough.querySelectorAll("button");
    const sequence = item.evidence.map(([heading, fact], k) => [
      heading,
      fact,
      reasoning[i][k],
    ]);
    sequence.push(
      ["Change", item.fixes[item.correct], item.reasons[item.correct]],
      [
        "Verify",
        item.verify,
        "I repeat the original action and check the result before closing the ticket.",
      ],
    );
    let step = 0;
    function paint() {
      const [heading, fact, why] = sequence[step];
      prev.disabled = step === 0;
      next.disabled = step === sequence.length - 1;
      if (next.disabled) pause();
      play.textContent = timer ? "Pause" : next.disabled ? "Replay" : "Play";
      walkthrough.querySelector(".readout").innerHTML =
        `<div class="micro">0${step + 1} / 05 · ${heading}</div><h4>${fact}</h4><p>${why}</p>`;
      report([categories[i], heading, step + 1, sequence.length]);
    }
    function autoplay() {
      pause();
      timer = setInterval(() => {
        step++;
        paint();
      }, 6500);
    }
    function setWatch(enabled) {
      pause();
      watch.setAttribute("aria-pressed", enabled);
      manual.setAttribute("aria-pressed", !enabled);
      panel.querySelector(".manual").hidden = enabled;
      walkthrough.hidden = !enabled;
      if (enabled) {
        step = 0;
        autoplay();
        paint();
        walkthrough.scrollIntoView({ block: "nearest" });
      } else refresh();
    }
    watch.onclick = () => setWatch(true);
    manual.onclick = () => setWatch(false);
    play.onclick = () => {
      if (timer) pause();
      else {
        if (next.disabled) step = 0;
        autoplay();
      }
      paint();
    };
    prev.onclick = () => {
      pause();
      step--;
      paint();
    };
    next.onclick = () => {
      pause();
      step++;
      paint();
    };
    const options = [...panel.querySelectorAll("fieldset button")];
    const evidence = [...panel.querySelectorAll(".clues button")];
    function refresh() {
      const won = solved.has(i);
      report([
        categories[i],
        won ? "Verified" : "Review",
        won ? 4 : progress.seen.size,
        4,
      ]);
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
      setWatch(false);
      evidence[0].focus();
    };
    panel.querySelector("#next-issue").onclick = () =>
      change((i + 1) % incidents.length);
    refresh();
  }
  draw(index);
}
