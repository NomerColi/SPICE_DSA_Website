// The course pages: home, one page per topic, and the hash routes that also show My results and the leaderboard.
// Routes: #/  #/topic/<id>  #/results  #/leaderboard. Topic text comes from course.js (our own HTML, so innerHTML is fine).

const html = (tag, cls, inner) => { const n = document.createElement(tag); if (cls) n.className = cls; n.innerHTML = inner; return n; };
const gameUrl = (scene) => `play.html?game=${scene}`;
const labUrl = (file) => `labs/${file}.html`;

function chips(topic, progress) {
  const p = progress[topic.id] || {};
  const list = [];
  if (topic.lab) list.push(`<span class="chip ${p.lab ? "on" : ""}">Lab${p.lab ? " ✓" : ""}</span>`);
  if (topic.games.length) list.push(`<span class="chip ${p.game ? "on" : ""}">Game${p.game ? " ✓" : ""}</span>`);
  if (p.done) list.push(`<span class="chip done">Done</span>`);
  return list.join("");
}

// A topic's parts: its lab (if any), its games (if any, one mark for all of them) and "marked done".
function topicSteps(topic, progress) {
  const p = progress[topic.id] || {};
  const steps = [p.done];
  if (topic.lab) steps.push(p.lab);
  if (topic.games.length) steps.push(p.game);
  return { done: steps.filter(Boolean).length, total: steps.length };
}

// The open topic also lists its lab and games under it, so what there is to do shows at a glance.
function renderSidebar(progress, openTopicId) {
  const sub = (href, icon, text) => Object.assign(html("a", "sub", `<i>${icon}</i><span>${text}</span>`), { href });
  $("topic-nav").replaceChildren(...COURSE.flatMap((t) => {
    const { done, total } = topicSteps(t, progress);
    const meter = done === total ? '<b class="tick">✓</b>'
      : `<b class="meter" title="${done} of ${total} done"><span style="width:${(done / total) * 100}%"></span></b>`;
    const a = html("a", "", `<i>${t.icon}</i><span>${t.title}</span>${meter}`);
    a.href = `#/topic/${t.id}`;
    a.dataset.route = `topic/${t.id}`;
    if (t.id !== openTopicId) return [a];
    return [a,
      ...(t.lab ? [sub(labUrl(t.lab.file), "◇", `Lab: ${t.lab.name}`)] : []),
      ...t.games.map((g) => sub(gameUrl(g.scene), "▶", `Game: ${g.name}`))];
  }));
  const done = doneCount(progress);
  // Home's main button picks up at the first topic not marked done.
  const next = COURSE.find((t) => !(progress[t.id] && progress[t.id].done));
  $("continue").href = next ? `#/topic/${next.id}` : "#/topic/arrays";
  $("continue").textContent = done === 0 ? "Start with arrays →" : next ? `Continue: ${next.title} →` : "Review from the start →";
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

function practiceCard(kind, title, about, href, button, topicId) {
  const card = html("div", `practice is-${kind}`, `
    <span class="tag">${kind === "lab" ? "Interactive lab" : "SPICE game"}</span>
    <h3>${title}</h3><p>${about}</p>`);
  const link = html("a", kind === "lab" ? "secondary" : "primary", button);
  link.href = href;
  link.addEventListener("click", () => markProgress(topicId, kind));
  card.append(link);
  return card;
}

function renderTopic(topic, progress) {
  const i = COURSE.indexOf(topic);
  const page = $("page-topic");
  const done = !!(progress[topic.id] && progress[topic.id].done);
  page.replaceChildren(
    html("div", "hero", `<div>
      <div class="eyebrow">Topic ${i + 1} of ${COURSE.length}</div>
      <h1>${topic.title}</h1><p>${topic.blurb}</p></div>`),
    html("div", "panel card", `<h2>Key ideas</h2><ul>${topic.ideas.map((x) => `<li>${x}</li>`).join("")}</ul>`),
    html("div", "panel card", `<h2>What it costs</h2><div class="table-wrap"><table class="ops">
      <thead><tr><th>Operation</th><th>Time</th></tr></thead>
      <tbody>${topic.ops.map(([op, cost]) => `<tr><td>${op}</td><td>${cost}</td></tr>`).join("")}</tbody></table></div>`),
    html("div", "panel card", `<h2>In Java</h2><pre><code></code></pre>`),
    html("div", "panel card watch", `<h2>Watch out for</h2><ul>${topic.pitfalls.map((x) => `<li>${x}</li>`).join("")}</ul>`),
  );
  page.querySelector("pre code").textContent = topic.java; // code as text, so < and > stay as written

  const practice = html("div", "panel card", `<h2>Practice</h2>`);
  const grid = html("div", "practice-grid", "");
  if (topic.lab)
    grid.append(practiceCard("lab", topic.lab.name, topic.lab.about, labUrl(topic.lab.file), "Open the lab →", topic.id));
  for (const g of topic.games)
    grid.append(practiceCard("game", g.name, g.about, gameUrl(g.scene), "▶ Play in browser", topic.id));
  practice.append(grid, html("p", "hint", "The games need a keyboard and mouse (not a phone) and take a moment to load. Tab or M opens the game's menu."));
  page.append(practice);

  const footer = html("div", "topic-footer", "");
  const prev = COURSE[i - 1], next = COURSE[i + 1];
  const doneButton = html("button", done ? "secondary" : "primary", done ? "✓ Marked done (undo)" : "Mark this topic done");
  doneButton.type = "button";
  doneButton.addEventListener("click", () => { markProgress(topic.id, "done", !done); route(); });
  footer.append(
    prev ? Object.assign(html("a", "secondary", `← ${prev.title}`), { href: `#/topic/${prev.id}` }) : html("span", "", ""),
    doneButton,
    next ? Object.assign(html("a", "secondary", `${next.title} →`), { href: `#/topic/${next.id}` }) : html("span", "", ""));
  page.append(footer);
}

const PAGES = ["page-home", "page-topic", "page-results", "page-board"];

function route() {
  const path = location.hash.replace(/^#\/?/, "");
  const progress = loadProgress();
  const topic = path.startsWith("topic/") && COURSE.find((t) => `topic/${t.id}` === path);
  renderSidebar(progress, topic && topic.id);
  let page = "page-home", crumb = "Home";
  if (topic) { renderTopic(topic, progress); page = "page-topic"; crumb = `Topics / <strong>${topic.title}</strong>`; }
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
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
