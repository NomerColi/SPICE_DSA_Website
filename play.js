// The play page: play.html?game=<Scene> shows games/<Scene>/ with the game's guide on the left and a way back.
// Only scenes named in GAME_GUIDES are loaded, so the address can't point the frame anywhere else.
(function () {
  const scene = new URLSearchParams(location.search).get("game");
  const guide = Object.prototype.hasOwnProperty.call(GAME_GUIDES, scene) ? GAME_GUIDES[scene] : null;
  const panel = document.getElementById("guide");
  if (!guide) {
    panel.innerHTML = `<h1>Game not found</h1><p>Pick a game from the <a href="index.html">course home</a>.</p>`;
    document.getElementById("game").remove();
    return;
  }

  const i = COURSE.findIndex((t) => t.games.some((g) => g.scene === scene));
  const topic = COURSE[i];
  const game = topic && topic.games.find((g) => g.scene === scene);
  const name = guide.name || game.name;
  document.title = `${name} · SPICE CS 2400`;

  const back = document.getElementById("back");
  if (topic) {
    back.href = `index.html#/topic/${topic.id}`;
    back.textContent = `← Back to ${topic.title}`;
    document.getElementById("crumb").innerHTML = `CS 2400 / ${topic.title} / <strong>${name}</strong>`;
    markProgress(topic.id, "game");
  } else {
    back.textContent = "← Back to the course";
    document.getElementById("crumb").innerHTML = `CS 2400 / <strong>${name}</strong>`;
  }

  // Guide text is our own (course.js), so it may hold <code> tags.
  const list = (rows) => `<dl class="terms">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`;
  panel.innerHTML = `
    <div class="eyebrow">${topic ? `Topic ${i + 1} · ${topic.title}` : "Every activity"}</div>
    <h1>${name}</h1>
    <h2>The problem</h2>${guide.problem.map((p) => `<p>${p}</p>`).join("")}
    <h2>Words to know</h2>${list(guide.terms)}
    <h2>Controls</h2>${list(GAME_CONTROLS)}
    ${topic ? `<p class="hint">More on ${topic.title.toLowerCase()} in the <a href="index.html#/topic/${topic.id}">topic guide</a>.</p>` : ""}`;

  // Unity's default page draws a fixed 960×600 canvas. Same-origin, so a style added to it lets the game fill
  // the frame instead (Unity sizes its render target to the canvas). The game's footer keeps the full-screen button.
  const frame = document.getElementById("game");
  frame.addEventListener("load", () => {
    const doc = frame.contentDocument;
    if (!doc) return;
    const style = doc.createElement("style");
    style.textContent = `body { background: #10243d; overflow: hidden }
      #unity-container.unity-desktop { left: 0; top: 0; right: 0; bottom: 38px; transform: none }
      .unity-desktop #unity-canvas { width: 100% !important; height: 100% !important; display: block }
      #unity-footer { background: #fff }`;
    doc.head.append(style);
  });
  frame.src = `games/${scene}/`;
})();
