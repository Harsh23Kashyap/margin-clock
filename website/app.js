"use strict";
const $ = (id) => document.getElementById(id),
  pairs = [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 2],
  ],
  fmt = (n) =>
    n === 0
      ? "0"
      : Number.isInteger(n)
        ? String(n)
        : `${n < 0 ? "−" : ""}${Math.abs(n * 8)}/${8}`.replace(
            /([246])\/8$/,
            (m) => ({ "2/8": "1/4", "4/8": "1/2", "6/8": "3/4" })[m] || m,
          );
let data,
  selection = { case: 0, pair: 1, mask: 0, theta: 0.75, tau: 0.25 },
  savedNote = "",
  timer = null;
const frac = (s) =>
    s
      .split("/")
      .map(Number)
      .reduce((a, b) => a / b),
  fixed = (n) =>
    ({ ".125": "1/8", ".25": "1/4", ".5": "1/2", ".75": "3/4" })[
      String(n).replace(/^0/, "")
    ] || fmt(n);
const allowed = (c, t, u) => (c >= t + u ? [1] : c <= t - u ? [0] : [0, 1]);
const tabValues = new Map();
const storage = {
  get(key) {
    if (tabValues.has(key)) return tabValues.get(key);
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
      tabValues.delete(key);
      return true;
    } catch {
      tabValues.set(key, value);
      return false;
    }
  },
};
function selected() {
  const c = data.cases[selection.case],
    [old, current] = pairs[selection.pair],
    oldC = frac(c.correlations[selection.mask][old]),
    currentC = frac(c.correlations[selection.mask][current]),
    oldAnswers = allowed(oldC, selection.theta, selection.tau / 2),
    currentAnswers = allowed(currentC, selection.theta, selection.tau);
  return {
    c,
    old,
    current,
    oldC,
    currentC,
    oldAnswers,
    currentAnswers,
    invalid: oldAnswers.filter((x) => !currentAnswers.includes(x)),
    age: current - old,
    printed: selection.tau / 0.25,
    candidate: selection.tau / 0.5,
  };
}
function ruler(label, c, tolerance, color, answers) {
  const x = (v) => 65 + ((v + 1) / 2) * 790,
    theta = selection.theta;
  let ticks = "";
  for (let v = -1; v <= 1; v += 0.25)
    ticks += `<line x1="${x(v)}" x2="${x(v)}" y1="29" y2="38" stroke="var(--line)"/>${v % 0.5 === 0 ? `<text x="${x(v)}" y="64" text-anchor="middle" fill="var(--muted)" font-size="17">${fmt(v)}</text>` : ""}`;
  const lo = Math.max(-1, theta - tolerance),
    hi = Math.min(1, theta + tolerance);
  return `<div class="ruler"><div class="ruler-label"><span>${label} · allowed answers {${answers.join(", ")}}</span><strong>${fmt(c)}</strong></div><div class="ruler-scroll" role="region" tabindex="0" aria-label="${label} correlation ruler; scroll to inspect ticks"><svg viewBox="0 0 920 78" role="img" aria-label="${label}: correlation ${fmt(c)}, threshold ${fmt(theta)}, tolerance ${fixed(tolerance)}, allowed answers ${answers.join(" or ")}"><rect x="${x(lo)}" y="16" width="${Math.max(0, x(hi) - x(lo))}" height="25" fill="var(--soft)"/><line x1="65" x2="855" y1="29" y2="29" stroke="var(--line)"/>${ticks}<line x1="${x(theta)}" x2="${x(theta)}" y1="9" y2="48" stroke="var(--ink)" stroke-dasharray="4 3"/><circle cx="${x(c)}" cy="29" r="9" fill="${color}" stroke="var(--panel)" stroke-width="2"/><text x="${x(theta)}" y="76" text-anchor="middle" fill="var(--muted)" font-size="16">θ</text></svg></div></div>`;
}
function centerRulers() {
  if (!data || $("loaded").hidden) return;
  const values = selected();
  document.querySelectorAll(".ruler-scroll").forEach((region, i) => {
    const correlation = i === 0 ? values.oldC : values.currentC;
    const imageWidth = region
      .querySelector("svg")
      .getBoundingClientRect().width;
    const point = ((65 + ((correlation + 1) / 2) * 790) * imageWidth) / 920;
    region.scrollLeft = point - region.clientWidth / 2;
  });
}
function draw() {
  if (!data) return;
  const focusedBit = document.activeElement?.dataset?.bit;
  const s = selected();
  $("case").value = selection.case;
  $("theta").value = selection.theta;
  document
    .querySelectorAll("#pairs button")
    .forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === selection.pair)),
    );
  document
    .querySelectorAll("#tolerances button")
    .forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String(Number(b.dataset.tau) === selection.tau),
      ),
    );
  $("rulers").innerHTML =
    ruler(
      `Old f${s.old}`,
      s.oldC,
      selection.tau / 2,
      "var(--old)",
      s.oldAnswers,
    ) +
    ruler(
      `Current f${s.current}`,
      s.currentC,
      selection.tau,
      "var(--current)",
      s.currentAnswers,
    );
  $("decisions").innerHTML = [
    ["Printed local window", s.printed],
    ["Half-margin bound", s.candidate],
  ]
    .map(
      ([name, window]) =>
        `<div class="decision"><p class="decision-title">${name}</p><strong>${fixed(window)} ${window === 1 ? "round" : "rounds"}</strong><span class="flag">${s.age <= window ? "Age admitted" : "Refresh"}</span><p>Age ${s.age} ≤ ${fixed(window)}: ${s.age <= window ? "yes" : "no"}<br>τ / (${name.startsWith("Printed") ? 2 : 4}Δ), with Δ = 1/8</p></div>`,
    )
    .join("");
  $("explanation").textContent = s.invalid.length
    ? `A possible old answer ${s.invalid.join(" or ")} is now invalid. ${s.age <= s.printed ? "The printed window admits this age." : "The printed window asks for a refresh."} ${s.age <= s.candidate ? "The half-margin bound admits this age." : "The half-margin bound asks for a refresh."} This is a worst-case allowed-answer comparison, not an observed response.`
    : `Every allowed old answer is still allowed at the current target for this selection. A window may still require a refresh because it uses a sufficient bound rather than this query’s exact path.`;
  $("truth").innerHTML =
    `<table><caption class="small">${s.c.id} · old round ${s.old} → current round ${s.current}</caption><thead><tr><th scope="col">Point</th>${s.c.f0.map((_, i) => `<th scope="col">${i}</th>`).join("")}</tr></thead><tbody><tr><th scope="row">Query φ</th>${s.c.f0.map((_, i) => `<td><button data-bit="${i}" aria-label="Query sign at point ${i}: ${(selection.mask >> i) & 1 ? "minus" : "plus"} one; toggle">${(selection.mask >> i) & 1 ? "−1" : "+1"}</button></td>`).join("")}</tr>${[
      ["Old label", s.old],
      ["Current label", s.current],
    ]
      .map(
        ([name, t]) =>
          `<tr><th scope="row">${name}</th>${s.c.targets[t].map((v, i) => `<td class="${s.c.targets[s.old][i] !== s.c.targets[s.current][i] ? "changed" : ""}">${v < 0 ? "−1" : "+1"}</td>`).join("")}</tr>`,
      )
      .join(
        "",
      )}<tr><th scope="row">Current φf</th>${s.c.targets[s.current].map((v, i) => `<td>${v * ((selection.mask >> i) & 1 ? -1 : 1) < 0 ? "−1" : "+1"}</td>`).join("")}</tr></tbody></table>`;
  $("query-label").textContent =
    `Query mask ${selection.mask} / 255 · shaded labels differ between endpoints · old tolerance ${fixed(selection.tau / 2)}, current tolerance ${fixed(selection.tau)}. All fractions are exact.`;
  document.querySelectorAll("[data-bit]").forEach(
    (b) =>
      (b.onclick = () => {
        stop();
        selection.mask ^= 1 << Number(b.dataset.bit);
        draw();
      }),
  );
  centerRulers();
  if (focusedBit !== undefined) {
    document
      .querySelector(`[data-bit="${focusedBit}"]`)
      ?.focus({ preventScroll: true });
  }
}
function aggregate() {
  const sum = data.summary,
    full = sum.counts,
    context = sum.context_counts;
  const rows = [
    [
      "Printed window",
      full.printed_reuse_eligible_settings,
      full.printed_bad_reuse_settings,
    ],
    [
      "Half-margin bound",
      full.candidate_reuse_eligible_settings,
      full.candidate_bad_reuse_settings,
    ],
  ];
  $("aggregate").innerHTML =
    `<div class="audit-chart"><h3>Settings admitted by each window</h3><div class="coverage-scroll" role="region" tabindex="0" aria-label="Registered-suite coverage and invalid-transfer chart; scroll to inspect labels"><svg viewBox="0 0 920 205" role="img" aria-label="Printed window: 516,096 eligible reuse settings, 20,480 invalid transfers. Half-margin bound: 294,912 eligible settings, zero invalid transfers. Coverage differs.">${rows
      .map(([name, total, bad], i) => {
        const y = 45 + i * 80,
          w = (total / full.oracle_settings) * 560,
          bw = (bad / full.oracle_settings) * 560;
        return `<text x="0" y="${y - 12}" fill="var(--ink)" font-size="18">${name}</text><rect x="0" y="${y}" width="${w}" height="22" fill="var(--accent)"/><rect x="${w - bw}" y="${y}" width="${bw}" height="22" fill="var(--warn)"/><text x="${w + 14}" y="${y + 17}" fill="var(--ink)" font-size="18">${total.toLocaleString()} admitted</text><text x="0" y="${y + 48}" fill="var(--muted)" font-size="16">${bad.toLocaleString()} lose a formerly allowed answer</text>`;
      })
      .join(
        "",
      )}</svg></div><p>Common full universe: ${full.oracle_settings.toLocaleString()} query/threshold/tolerance/endpoint settings. Colored bars show eligible settings; the rust segment marks invalid transfers. The shorter condition trades coverage for its half-margin guarantee.</p></div>`;
  $("denominators").innerHTML =
    `<table><caption>Independent first and fresh collections agree exactly.</caption><thead><tr><th scope="col">Quantity</th><th scope="col">Printed</th><th scope="col">Half-margin</th></tr></thead><tbody>${[
      [
        "Full: eligible premised implications",
        full.printed_premised_implications,
        full.candidate_premised_implications,
      ],
      [
        "Full: false implications",
        full.printed_false_implications,
        full.candidate_false_implications,
      ],
      [
        "θ ≥ τ: eligible premised implications",
        context.printed_premised_implications,
        context.candidate_premised_implications,
      ],
      [
        "θ ≥ τ: false implications",
        context.printed_false_implications,
        context.candidate_false_implications,
      ],
      [
        "θ ≥ τ: eligible reuse settings",
        context.printed_reuse_eligible_settings,
        context.candidate_reuse_eligible_settings,
      ],
      [
        "θ ≥ τ: invalid transfers",
        context.printed_bad_reuse_settings,
        context.candidate_bad_reuse_settings,
      ],
    ]
      .map(
        (r) =>
          `<tr><th scope="row">${r[0]}</th><td>${r[1].toLocaleString()}</td><td>${r[2].toLocaleString()}</td></tr>`,
      )
      .join("")}</tbody></table>`;
}
function stop(message = "Static view") {
  if (timer) clearInterval(timer);
  timer = null;
  $("stop").disabled = true;
  $("play").disabled = !data;
  $("play").hidden = matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("replay-state").textContent = message;
}
function next() {
  if (!data) return;
  selection.pair = (selection.pair + 1) % pairs.length;
  draw();
}
async function load() {
  stop("Loading checked evidence");
  availability(false);
  data = null;
  $("loaded").hidden = true;
  $("failure").hidden = true;
  $("loading").hidden = false;
  try {
    const response = await fetch("data.json", { cache: "no-cache" });
    if (!response.ok) throw Error("Evidence unavailable");
    const value = await response.json();
    if (
      value.schema !== 1 ||
      value.cases.length !== 32 ||
      value.cases.some((c) => c.correlations.length !== 256)
    )
      throw Error("Unexpected evidence schema");
    data = value;
    $("case").innerHTML = data.cases
      .map(
        (c, i) =>
          `<option value="${i}">${c.id}${i === 0 ? " · constructed witness" : ""}</option>`,
      )
      .join("");
    $("theta").innerHTML = Array.from({ length: 9 }, (_, i) => (i - 4) / 4)
      .map((t) => `<option value="${t}">${fmt(t)}</option>`)
      .join("");
    $("pairs").innerHTML = pairs
      .map(
        ([o, c], i) =>
          `<button data-pair="${i}" aria-pressed="false">${o} → ${c}</button>`,
      )
      .join("");
    document.querySelectorAll("[data-pair]").forEach(
      (b) =>
        (b.onclick = () => {
          stop();
          selection.pair = Number(b.dataset.pair);
          draw();
        }),
    );
    $("tolerances").innerHTML = [0.25, 0.5]
      .map(
        (t) =>
          `<button data-tau="${t}" aria-pressed="false">${fmt(t)}</button>`,
      )
      .join("");
    document.querySelectorAll("[data-tau]").forEach(
      (b) =>
        (b.onclick = () => {
          stop();
          selection.tau = Number(b.dataset.tau);
          draw();
        }),
    );
    aggregate();
    draw();
    $("loaded").hidden = false;
    centerRulers();
    availability(true);
    stop();
  } catch (e) {
    data = null;
    availability(false);
    stop("Evidence unavailable");
    $("aggregate").replaceChildren();
    $("denominators").replaceChildren();
    $("failure").hidden = false;
  } finally {
    $("loading").hidden = true;
  }
}
$("case").onchange = (e) => {
  stop();
  selection.case = Number(e.target.value);
  draw();
};
$("theta").onchange = (e) => {
  stop();
  selection.theta = Number(e.target.value);
  draw();
};
$("reset").onclick = () => {
  stop();
  selection = { case: 0, pair: 1, mask: 0, theta: 0.75, tau: 0.25 };
  draw();
};
$("retry").onclick = load;
$("next").onclick = () => {
  stop();
  next();
};
$("play").onclick = () => {
  stop();
  if (!data) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $("replay-state").textContent = "Reduced motion: use Next round.";
    return;
  }
  let steps = 0;
  $("stop").disabled = false;
  $("play").disabled = true;
  $("replay-state").textContent = "Replaying four registered endpoint pairs";
  timer = setInterval(() => {
    next();
    if (++steps === 4) stop("Replay complete");
  }, 1500);
};
$("stop").onclick = () => stop("Replay stopped");
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop("Paused while hidden");
});
new IntersectionObserver(
  (entries) => {
    if (!entries[0].isIntersecting) stop("Paused outside the desk");
  },
  { threshold: 0 },
).observe($("desk"));
matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
  "change",
  (e) => {
    stop(e.matches ? "Reduced motion: use Next round." : "Static view");
  },
);
try {
  savedNote = storage.get("margin-clock-note") || "";
} catch {}
function preview() {
  $("note-preview").textContent = savedNote || "No saved note.";
}
preview();
$("edit").onclick = () => {
  stop();
  $("note").value = savedNote;
  $("note-editor").hidden = false;
  $("edit").hidden = true;
  $("note").focus();
};
$("cancel").onclick = () => {
  stop();
  $("note-editor").hidden = true;
  $("edit").hidden = false;
  $("edit").focus();
};
$("save").onclick = () => {
  stop();
  savedNote = $("note").value;
  try {
    if (!storage.set("margin-clock-note", savedNote))
      throw Error("Storage unavailable");
    $("note-status").textContent = "Note saved in this browser.";
  } catch {
    $("note-status").textContent =
      "Browser storage unavailable. Note retained for this visit; export to keep it.";
  }
  preview();
  $("cancel").click();
};
$("export").onclick = () => {
  stop();
  if (!data) return;
  const s = selected(),
    receipt = {
      application: "Margin Clock",
      scope:
        "Registered finite-domain diagnostic; possible oracle answers, not observed model output",
      protocol_sha256: data.protocol_sha256,
      freeze_commit: data.freeze_commit,
      collections: data.collections,
      case_id: s.c.id,
      selection: { ...selection },
      old_round: s.old,
      current_round: s.current,
      targets: s.c.targets,
      query_signs: s.c.f0.map((_, i) => ((selection.mask >> i) & 1 ? -1 : 1)),
      old_correlation: s.c.correlations[selection.mask][s.old],
      current_correlation: s.c.correlations[selection.mask][s.current],
      old_allowed_answers: s.oldAnswers,
      current_allowed_answers: s.currentAnswers,
      invalid_old_answers: s.invalid,
      age: s.age,
      printed_window: s.printed,
      half_margin_window: s.candidate,
      printed_admits: s.age <= s.printed,
      half_margin_admits: s.age <= s.candidate,
      note: savedNote,
    };
  const url = URL.createObjectURL(
      new Blob([JSON.stringify(receipt, null, 2) + "\n"], {
        type: "application/json",
      }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = `margin-clock-${s.c.id}-q${selection.mask}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  $("note-status").textContent =
    "Your browser should download a JSON file with the selected values and saved note.";
};
function preferences() {
  const dark = storage.get("margin-clock-theme") === "dark";
  const large = storage.get("margin-clock-font") === "large";
  document.body.classList.toggle("dark", dark);
  document.body.classList.toggle("larger", large);
  $("appearance").setAttribute(
    "aria-label",
    `Switch to ${dark ? "light" : "dark"} appearance`,
  );
  $("appearance").setAttribute("aria-pressed", String(dark));
  $("font").textContent = large ? "Standard text" : "Larger text";
  $("font").setAttribute("aria-pressed", String(large));
}
$("appearance").onclick = () => {
  storage.set(
    "margin-clock-theme",
    document.body.classList.contains("dark") ? "light" : "dark",
  );
  preferences();
};
$("font").onclick = () => {
  storage.set(
    "margin-clock-font",
    document.body.classList.contains("larger") ? "standard" : "large",
  );
  preferences();
};
function availability(ready) {
  for (const control of document.querySelectorAll(
    "#loaded button,#loaded select,#loaded textarea,#reset",
  ))
    control.disabled = !ready;
}
preferences();
load();
