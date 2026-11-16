// The SPICE review website. It signs in to Unity Gaming Services anonymously, the same way the game does,
// and calls two Cloud Code scripts from the SPICE_DSA project (Assets/CloudCode):
//   SpiceReview            - pre and post tests, by a Haunted Cube run's 4-digit review code or a Graph Cube name
//   HauntedCubeLeaderboard - the Haunted Cube board (submit: false only reads it)
// The project id isn't secret (it ships inside every game build), so no keys are needed here.
const PROJECT_ID = "bcd2a1ec-b591-4f99-9754-354d6b28c114";
const ENVIRONMENT = "production";
const AUTH = "https://player-auth.services.api.unity.com/v1/authentication";
const SESSION_KEY = "spice-review-session";

let idToken = null;

// Reuses this browser's anonymous player (its session token is kept), so visits don't each make a new player.
async function signIn() {
  if (idToken) return idToken;
  const headers = { "Content-Type": "application/json", ProjectId: PROJECT_ID, UnityEnvironment: ENVIRONMENT };
  let saved = null;
  try { saved = localStorage.getItem(SESSION_KEY); } catch (e) { /* storage blocked: sign in fresh */ }
  let response = saved
    ? await fetch(`${AUTH}/session-token`, { method: "POST", headers, body: JSON.stringify({ sessionToken: saved }) })
    : null;
  if (!response || !response.ok)
    response = await fetch(`${AUTH}/anonymous`, { method: "POST", headers, body: "{}" });
  if (!response.ok) throw new Error("Couldn't reach the SPICE server.");
  const data = await response.json();
  try { localStorage.setItem(SESSION_KEY, data.sessionToken); } catch (e) { /* fine without */ }
  idToken = data.idToken;
  return idToken;
}

async function callScript(script, params) {
  const call = async () => fetch(`https://cloud-code.services.api.unity.com/v1/projects/${PROJECT_ID}/scripts/${script}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await signIn()}` },
    body: JSON.stringify({ params }),
  });
  let response = await call();
  if (response.status === 401) { idToken = null; response = await call(); } // token expired after an hour
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = (data.details && data.details[0] && data.details[0].message) || data.detail || data.title || "";
    throw new Error(detail || `The server said ${response.status}.`);
  }
  return data.output;
}

// ---------- Small helpers ----------

const $ = (id) => document.getElementById(id);

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  for (const child of children.flat()) {
    if (child !== null && child !== undefined && child !== false)
      node.append(child instanceof Node ? child : String(child));
  }
  return node;
}

function setStatus(node, text, isError = false) {
  node.textContent = text;
  node.classList.toggle("error", isError);
}

const LETTERS = "ABCDEFGH";

// An explanation: plain paragraphs, with code between ``` lines shown as a code block (Java-style, as in the game).
function explanation(text) {
  const box = el("div", { class: "explain" }, el("span", {}, "Why"));
  const parts = String(text).split(/```[^\n]*\n?([\s\S]*?)```/g);
  parts.forEach((part, i) => {
    if (i % 2 === 1) {
      box.append(el("pre", {}, el("code", {}, part.replace(/\n$/, ""))));
      return;
    }
    for (const para of part.split(/\n\s*\n/)) {
      if (para.trim()) box.append(el("p", {}, para.trim()));
    }
  });
  return box;
}

function scoreText(test) {
  return test && test.total > 0 && test.score >= 0 ? `${test.score} / ${test.total}` : "–";
}

// ---------- My results ----------

function questionCard(q, index, picked) {
  const right = picked === q.correct;
  const options = el("ul", { class: "options" }, q.options.map((option, i) => {
    const isCorrect = i === q.correct;
    const isPicked = i === picked;
    const cls = isCorrect ? "correct" : isPicked ? "picked-wrong" : "";
    const tag = isCorrect && isPicked ? "✓ Your answer"
      : isCorrect ? "✓ Right answer"
      : isPicked ? "✗ Your answer" : "";
    return el("li", { class: cls },
      el("span", { class: "letter" }, LETTERS[i] || i + 1),
      el("span", {}, option),
      tag ? el("span", { class: "tag" }, tag) : null);
  }));
  return el("div", { class: `question ${right ? "right" : "wrong"}` },
    el("p", { class: "q" }, el("small", {}, `Q${index + 1}`), q.text),
    options,
    picked < 0 || picked === undefined ? el("p", { class: "hint" }, "You didn't answer this one.") : null,
    q.explanation ? explanation(q.explanation) : null);
}

function testSection(test) {
  const title = test.phase === "pre" ? "Pre-test" : "Post-test";
  const section = el("section", {}, el("h3", {}, `${title} · ${scoreText(test)}`));
  if (!test.questions) {
    const answers = test.answers.map((a, i) => `Q${i + 1}: ${a >= 0 ? LETTERS[a] || a + 1 : "–"}`).join(",  ");
    section.append(el("p", { class: "hint" },
      "The questions for this test have changed since you took it, so only your answers can be shown."),
      el("p", {}, answers));
    return section;
  }
  test.questions.forEach((q, i) => section.append(questionCard(q, i, test.answers[i])));
  return section;
}

function runCard(data) {
  const game = data.game === "graph-cube" ? "The Graph Cube" : "The Haunted Cube";
  const who = data.name ? data.name : Number.isInteger(data.group) ? `Group ${data.group}` : "";
  const pre = data.tests.find((t) => t.phase === "pre");
  const post = data.tests.find((t) => t.phase === "post");

  const stats = el("div", { class: "summary" });
  if (pre) stats.append(el("div", { class: "stat" }, el("span", {}, "Pre-test"), el("strong", {}, scoreText(pre))));
  if (post) stats.append(el("div", { class: "stat" }, el("span", {}, "Post-test"), el("strong", {}, scoreText(post))));
  if (pre && post && pre.score >= 0 && post.score >= 0)
    stats.append(el("div", { class: "stat" }, el("span", {}, "Total (pre × 0.4 + post × 0.6)"),
      el("strong", {}, (pre.score * 0.4 + post.score * 0.6).toFixed(1))));

  const when = data.tests.length > 0 && data.tests[0].savedAt
    ? new Date(data.tests[0].savedAt).toLocaleDateString(undefined, { dateStyle: "medium" }) : "";
  const card = el("div", { class: "card" }, el("h2", {}, [game, who, when].filter(Boolean).join(" · ")), stats);
  for (const test of data.tests) card.append(testSection(test));
  return card;
}

// The game is chosen first (Cho); then the field asks for that game's code or name.
const chosenGame = () => ($("lookup").querySelector('input[name="game"]:checked') || {}).value;

for (const radio of document.querySelectorAll('input[name="game"]')) {
  radio.addEventListener("change", () => {
    const haunted = chosenGame() === "haunted-cube";
    const input = $("code");
    $("code-label").textContent = haunted ? "Your review code" : "Your name";
    $("code-hint").textContent = haunted
      ? "The 4-digit code on your results screen after the post test."
      : "The name you typed in the game.";
    input.placeholder = haunted ? "1234" : "Your name";
    input.inputMode = haunted ? "numeric" : "text";
    input.maxLength = haunted ? 4 : 24;
    input.value = "";
    $("lookup-field").hidden = false;
    setStatus($("lookup-status"), "");
    $("results").replaceChildren();
    input.focus();
  });
}

$("lookup").addEventListener("submit", async (event) => {
  event.preventDefault();
  const typed = $("code").value.trim();
  const status = $("lookup-status");
  $("results").replaceChildren();
  // The Haunted Cube is looked up by review code, the Graph Cube by name (Cho).
  const isCode = chosenGame() === "haunted-cube";
  if (isCode && !/^\d{4}$/.test(typed)) {
    setStatus(status, "The review code is 4 digits.", true);
    return;
  }
  if (!typed) return;
  const button = event.submitter || $("lookup").querySelector("button");
  button.disabled = true;
  setStatus(status, "Summoning your answers…");
  try {
    const data = await callScript("SpiceReview", isCode ? { code: typed } : { name: typed });
    if (!data || !data.found || data.runs.length === 0)
      setStatus(status, isCode ? "No results for that code. Check the number on your results screen."
        : "No results for that name. Type it exactly as you did in the game.", true);
    else {
      setStatus(status, data.runs.length > 1 ? `${data.runs.length} runs found, newest first.` : "");
      $("results").replaceChildren(...data.runs.map(runCard));
    }
  } catch (error) {
    setStatus(status, `Couldn't load your results: ${error.message}`, true);
  } finally {
    button.disabled = false;
  }
});

// ---------- Leaderboard ----------

function time(seconds) {
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

let boardLoaded = false;

async function loadBoard() {
  const status = $("board-status");
  setStatus(status, "Counting the ghosts…");
  try {
    // The script requires group and seconds (see its .meta); they're ignored when submit is false.
    const data = await callScript("HauntedCubeLeaderboard", { submit: false, group: 0, seconds: 0 });
    const entries = (data && data.entries) || [];
    const body = $("board").querySelector("tbody");
    body.replaceChildren(...entries.map((e, i) => el("tr", {},
      el("td", {}, i + 1),
      el("td", {}, `Group ${e.group}`),
      el("td", {}, time(e.seconds)),
      el("td", {}, e.pre >= 0 ? `${e.pre} / ${e.preTotal}` : "–"),
      el("td", {}, e.post >= 0 ? `${e.post} / ${e.postTotal}` : "–"),
      el("td", { class: "total" }, e.total >= 0 ? e.total.toFixed(1) : "–"))));
    $("board").hidden = entries.length === 0;
    setStatus(status, entries.length === 0 ? "No runs on the board yet." : "");
    boardLoaded = true;
  } catch (error) {
    setStatus(status, `Couldn't load the leaderboard: ${error.message}`, true);
  }
}

// ---------- Tabs ----------

function showTab(tab) {
  for (const button of document.querySelectorAll('[role="tab"]')) {
    const on = button === tab;
    button.setAttribute("aria-selected", on);
    $(button.getAttribute("aria-controls")).hidden = !on;
  }
  if (tab.id === "tab-board" && !boardLoaded) loadBoard();
}

for (const button of document.querySelectorAll('[role="tab"]'))
  button.addEventListener("click", () => showTab(button));
