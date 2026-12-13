// The course pages: home, one page per topic (guide, practice, quiz), the account and teacher pages, and the
// hash routes that also show My results and the leaderboard.
// Routes: #/  #/topic/<id>  #/topic/<id>/quiz  #/account  #/teachers  #/results  #/leaderboard.
// Topic text comes from course.js (our own HTML, so innerHTML is fine); anything a student typed is escaped.

const html = (tag, cls, inner) => { const n = document.createElement(tag); if (cls) n.className = cls; n.innerHTML = inner; return n; };
const gameUrl = (scene) => `play.html?game=${scene}`;
const labUrl = (file) => `labs/${file}.html`;
const escapeText = (text) => { const s = document.createElement("span"); s.textContent = String(text ?? ""); return s.innerHTML; };

function chips(topic, progress) {
  const s = topicState(topic, progress);
  const list = [];
  if (topic.lab) list.push(`<span class="chip ${s.lab ? "on" : ""}">Lab${s.lab ? " ✓" : ""}</span>`);
  if (s.games.length) {
    const finished = s.games.filter((g) => g.completed).length;
    list.push(`<span class="chip ${finished ? "on" : ""}">${s.games.length > 1 ? `Games ${finished}/${s.games.length}` : `Game${finished ? " ✓" : ""}`}</span>`);
  }
  list.push(s.quizPassed ? `<span class="chip done">Quiz ${s.quiz}/5 ✓</span>`
    : `<span class="chip">Quiz${s.quiz !== undefined ? ` ${s.quiz}/5` : ""}</span>`);
  return list.join("");
}

// The open topic also lists its lab, games and quiz under it, so what there is to do shows at a glance.
function renderSidebar(progress, openTopicId) {
  const sub = (href, icon, text) => Object.assign(html("a", "sub", `<i>${icon}</i><span>${text}</span>`), { href });
  $("topic-nav").replaceChildren(...COURSE.flatMap((t) => {
    const { done, total } = topicState(t, progress);
    const meter = done === total ? '<b class="tick">✓</b>'
      : `<b class="meter" title="${done} of ${total} done"><span style="width:${(done / total) * 100}%"></span></b>`;
    const a = html("a", "", `<i>${t.icon}</i><span>${t.title}</span>${meter}`);
    a.href = `#/topic/${t.id}`;
    a.dataset.route = `topic/${t.id}`;
    if (t.id !== openTopicId) return [a];
    return [a,
      ...(t.lab ? [sub(labUrl(t.lab.file), "◇", `Lab: ${t.lab.name}`)] : []),
      ...t.games.map((g) => sub(gameUrl(g.scene), "▶", `Game: ${g.name}`)),
      sub(`#/topic/${t.id}/quiz`, "?", "Quiz")];
  }));

  const account = currentAccount();
  $("saved-where").textContent = account ? "Progress is saved to your account" : "Progress is saved in this browser";
  $("account-box").innerHTML = account
    ? `<h4>${escapeText(account.name)}</h4><p>Key <b>${escapeText(account.key)}</b>: type it in a VR game's menu to save progress there.</p>`
    : `<h4>Not signed in</h4><p>Sign in or make an account to start.</p>`;

  // Home's main button picks up at the first topic whose quiz isn't passed.
  const done = doneCount(progress);
  const next = COURSE.find((t) => !topicState(t, progress).quizPassed);
  $("continue").href = next ? `#/topic/${next.id}` : `#/topic/${COURSE[0].id}`;
  $("continue").textContent = done === 0 ? `Start with ${COURSE[0].title.toLowerCase()} →` : next ? `Continue: ${next.title} →` : "Review from the start →";
}

function renderHome(progress) {
  $("topic-grid").replaceChildren(...COURSE.map((t, i) => {
    const card = html("a", "panel topic-card", `
      <div class="topic-head"><span class="topic-icon">${t.icon}</span><span class="eyebrow">Topic ${i + 1}</span></div>
      <h2>${t.title}</h2><p>${t.blurb}</p>
      <div class="chips">${chips(t, progress)}</div>`);
    card.href = `#/topic/${t.id}`;
    return card;
  }));
}

function practiceCard(kind, title, about, href, button, state) {
  const card = html("div", `practice is-${kind}`, `
    <span class="tag">${kind === "lab" ? "Interactive lab" : "SPICE game"}${state.minutes ? ` · about ${state.minutes} min` : ""}</span>
    <h3>${title}</h3><p>${about}</p>`);
  const status = kind === "lab" ? (state.lab ? "Opened ✓" : "") : state.completed ? "Finished ✓" : state.played ? "Played, not finished yet" : "";
  const link = html("a", kind === "lab" ? "secondary" : "primary", button);
  link.href = href;
  card.append(link);
  if (status) card.append(html("span", "practice-status", status));
  return card;
}

function renderPractice(topic, s) {
  const practice = html("div", "panel card practice-panel", `<h2>Practice</h2>`);
  const grid = html("div", "practice-grid", "");
  if (topic.lab)
    grid.append(practiceCard("lab", topic.lab.name, topic.lab.about, labUrl(topic.lab.file), "Open the lab →", { lab: s.lab }));
  for (const g of s.games)
    grid.append(practiceCard("game", g.name, g.about, gameUrl(g.scene), "▶ Play in browser", g));
  practice.append(grid, html("p", "hint", "A game counts once you finish it, in the browser or in VR. The games need a keyboard and mouse (not a phone) and take a moment to load."));
  return practice;
}

// Five questions; passing (QUIZ_PASS or more) is what marks the topic done.
function renderQuiz(topic, s) {
  const card = html("form", "panel card quiz", `<h2 id="quiz">Check yourself</h2>
    <p class="hint">${topic.quiz.length} questions. Get ${QUIZ_PASS} right to finish the topic.${s.quiz !== undefined ? ` Your best so far: ${s.quiz}/${topic.quiz.length}.` : ""}</p>`);
  topic.quiz.forEach((item, n) => {
    const field = html("fieldset", "question", `<legend>${n + 1}. ${item.q}</legend>`);
    item.options.forEach((option, k) => field.append(html("label", "option",
      `<input type="radio" name="q${n}" value="${k}" required> <span>${option}</span>`)));
    field.append(html("p", "why", ""));
    card.append(field);
  });
  const result = html("p", "status", "");
  result.setAttribute("role", "status");
  const submit = html("button", "primary", "Check my answers");
  submit.type = "submit";
  card.append(submit, result);
  card.addEventListener("submit", (event) => {
    event.preventDefault();
    let score = 0;
    topic.quiz.forEach((item, n) => {
      const field = card.querySelectorAll(".question")[n];
      const right = Number(card.elements[`q${n}`].value) === item.answer;
      if (right) score++;
      field.classList.toggle("right", right);
      field.classList.toggle("wrong", !right);
      field.querySelector(".why").innerHTML = `${right ? "Right." : `Not quite: the answer is “${item.options[item.answer]}”.`} ${item.why}`;
    });
    const progress = markQuiz(topic.id, score);
    result.textContent = score >= QUIZ_PASS
      ? `${score} of ${topic.quiz.length}: topic done ✓`
      : `${score} of ${topic.quiz.length}. Read the explanations and try again: ${QUIZ_PASS} finishes the topic.`;
    renderSidebar(progress, topic.id);
  });
  return card;
}

function renderTopic(topic, progress) {
  const i = COURSE.indexOf(topic);
  const s = topicState(topic, progress);
  const page = $("page-topic");
  page.replaceChildren(
    html("div", "hero", `<div>
      <div class="eyebrow">Topic ${i + 1} of ${COURSE.length}</div>
      <h1>${topic.title}</h1><p>${topic.blurb}</p></div>`));
  // With no lab yet, the game is the main hands-on part, so it comes first.
  if (!topic.lab && topic.games.length) page.append(renderPractice(topic, s));
  page.append(
    html("div", "panel card", `<h2>Key ideas</h2><ul>${topic.ideas.map((x) => `<li>${x}</li>`).join("")}</ul>`),
    html("div", "panel card", `<h2>What it costs</h2><div class="table-wrap"><table class="ops">
      <thead><tr><th>Operation</th><th>Time</th></tr></thead>
      <tbody>${topic.ops.map(([op, cost]) => `<tr><td>${op}</td><td>${cost}</td></tr>`).join("")}</tbody></table></div>`),
    html("div", "panel card", `<h2>In Java</h2><pre><code></code></pre>`),
    html("div", "panel card watch", `<h2>Watch out for</h2><ul>${topic.pitfalls.map((x) => `<li>${x}</li>`).join("")}</ul>`),
  );
  page.querySelector("pre code").textContent = topic.java; // code as text, so < and > stay as written
  if (topic.lab) page.append(renderPractice(topic, s));
  page.append(renderQuiz(topic, s));

  const footer = html("div", "topic-footer", "");
  const prev = COURSE[i - 1], next = COURSE[i + 1];
  footer.append(
    prev ? Object.assign(html("a", "secondary", `← ${prev.title}`), { href: `#/topic/${prev.id}` }) : html("span", "", ""),
    next ? Object.assign(html("a", "secondary", `${next.title} →`), { href: `#/topic/${next.id}` }) : html("span", "", ""));
  page.append(footer);
}

function renderTeachers() {
  const rows = COURSE.flatMap((t, i) => t.games.map((g) =>
    `<tr><td>${i + 1}. ${t.title}</td><td><a href="${gameUrl(g.scene)}">${g.name}</a></td><td>about ${g.minutes} min${g.group ? " (in class: groups in VR, with a pre and post test)" : ""}</td></tr>`));
  $("teacher-table").innerHTML = rows.join("");
}

function renderAccount() {
  const page = $("page-account");
  const account = currentAccount();
  page.replaceChildren(html("div", "hero", account
    ? `<div><div class="eyebrow">Your work</div><h1>Account</h1>
    <p>One account keeps your progress on every computer and in VR: labs opened, games finished and quizzes passed.</p></div>`
    : `<div><div class="eyebrow">Welcome to SPICE</div><h1>Sign in to start</h1>
    <p>Sign in, or make an account if this is your first time. Your account keeps your progress on every computer and in VR, and the games on this site save your runs to it.</p></div>`));
  if (account) {
    const card = html("div", "panel card account-card", `
      <p>Signed in as <b>${escapeText(account.name)}</b>.</p>
      <div class="key-show"><span>Your key</span><b>${escapeText(account.key)}</b></div>
      <p class="hint">In a VR headset or a downloaded game, open the menu, choose Account and type this key. Games played on this website use your account by themselves.</p>
      <div class="row"><button type="button" class="secondary" id="sync-now">Bring in progress from VR</button>
      <button type="button" class="secondary" id="sign-out">Sign out</button></div>
      <p class="status" id="account-status" role="status"></p>`);
    page.append(card);
    const status = card.querySelector("#account-status");
    card.querySelector("#sync-now").addEventListener("click", async () => {
      status.classList.remove("error");
      status.textContent = "Syncing…";
      try { await syncNow(); status.textContent = "Up to date."; renderSidebar(loadProgress()); }
      catch (e) { status.textContent = e.message; status.classList.add("error"); }
    });
    card.querySelector("#sign-out").addEventListener("click", () => { signOut(); route(); });
    return;
  }
  const form = html("form", "panel card account-card", `
    <div class="row"><label class="game"><input type="radio" name="mode" value="login" checked> I have an account</label>
    <label class="game"><input type="radio" name="mode" value="create"> Make a new account</label></div>
    <label for="acct-name">Name</label><input id="acct-name" class="field" autocomplete="username" maxlength="40" required>
    <label for="acct-password">Password</label><input id="acct-password" class="field" type="password" autocomplete="current-password" minlength="4" maxlength="100" required>
    <p class="hint" id="acct-hint">Use the name and password you made the account with.</p>
    <button type="submit" class="primary">Sign in</button>
    <p class="status" id="account-status" role="status"></p>`);
  page.append(form);
  const hint = form.querySelector("#acct-hint"), submit = form.querySelector("button"), status = form.querySelector("#account-status");
  form.addEventListener("change", () => {
    const create = form.elements.mode.value === "create";
    hint.textContent = create
      ? "Pick a name your teacher will recognise and a password (at least 4 characters). You'll get a 4-digit key for VR. What you've done in this browser comes with you."
      : "Use the name and password you made the account with.";
    submit.textContent = create ? "Make my account" : "Sign in";
    form.querySelector("#acct-password").autocomplete = create ? "new-password" : "current-password";
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    submit.disabled = true;
    status.classList.remove("error");
    status.textContent = "Talking to the SPICE server…";
    try {
      await accountSignIn(form.elements.mode.value, form.querySelector("#acct-name").value, form.querySelector("#acct-password").value);
      // Back to where they were going before being asked to sign in, or home.
      let next = null;
      try { next = sessionStorage.getItem(AFTER_SIGN_IN_KEY); sessionStorage.removeItem(AFTER_SIGN_IN_KEY); } catch (e) { /* home */ }
      if (next && !next.endsWith("#/account")) location.href = next; else location.hash = "#/";
    } catch (e) {
      status.textContent = e.message;
      status.classList.add("error");
      submit.disabled = false;
    }
  });
}

const PAGES = ["page-home", "page-topic", "page-account", "page-teachers", "page-results", "page-board"];

function route() {
  const path = location.hash.replace(/^#\/?/, "");
  if (path !== "account" && !currentAccount()) return requireAccount(); // the hash change routes again
  const progress = loadProgress();
  const quiz = path.endsWith("/quiz");
  const topicPath = quiz ? path.slice(0, -"/quiz".length) : path;
  const topic = topicPath.startsWith("topic/") && COURSE.find((t) => `topic/${t.id}` === topicPath);
  renderSidebar(progress, topic && topic.id);
  let page = "page-home", crumb = "Home";
  if (topic) { renderTopic(topic, progress); page = "page-topic"; crumb = `Topics / <strong>${topic.title}</strong>`; }
  else if (path === "account") { renderAccount(); page = "page-account"; crumb = "Your work / <strong>Account</strong>"; }
  else if (path === "teachers") { renderTeachers(); page = "page-teachers"; crumb = "Your work / <strong>For teachers</strong>"; }
  else if (path === "results") { page = "page-results"; crumb = "Your work / <strong>My test results</strong>"; }
  else if (path === "leaderboard") {
    page = "page-board"; crumb = "Your work / <strong>Haunted Cube leaderboard</strong>";
    if (!boardLoaded) loadBoard();
  } else { renderHome(progress); crumb = "<strong>Home</strong>"; }

  for (const id of PAGES) $(id).hidden = id !== page;
  $("crumb").innerHTML = `CS 2400 / ${crumb}`;
  const here = topic ? `topic/${topic.id}` : page === "page-home" ? "home" : path;
  for (const a of document.querySelectorAll(".sidebar .nav a")) {
    const on = a.dataset.route === here;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  }
  if (quiz) $("quiz").scrollIntoView(); else window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
// Bring in anything finished elsewhere (another computer, a headset), then show it. A topic page only
// refreshes its sidebar and game cards, so answers already picked in its quiz aren't wiped.
if (currentAccount())
  syncNow().then(() => {
    const open = /^#\/topic\/([^/]+)/.exec(location.hash);
    if (!open) return route();
    const p = loadProgress(), topic = COURSE.find((t) => t.id === open[1]), shown = document.querySelector(".practice-panel");
    renderSidebar(p, open[1]);
    if (topic && shown) shown.replaceWith(renderPractice(topic, topicState(topic, p)));
  }).catch((e) => console.warn("Progress not synced:", e.message));
