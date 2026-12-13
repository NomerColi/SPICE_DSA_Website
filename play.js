// The play page: play.html?game=<Scene> shows games/<Scene>/ with the game's guide on the left and a way back.
// Only scenes named in GAME_GUIDES are loaded, so the address can't point the frame anywhere else.
(function () {
  if (!requireAccount()) return; // web games play as the signed-in student
  const scene = new URLSearchParams(location.search).get("game");
  const guide = Object.prototype.hasOwnProperty.call(GAME_GUIDES, scene) ? GAME_GUIDES[scene] : null;
  const panel = document.getElementById("guide");
  const frame = document.getElementById("game");
  const cover = document.getElementById("cover");
  if (!guide) {
    panel.innerHTML = `<h1>Game not found</h1><p>Pick a game from the <a href="index.html">course home</a>.</p>`;
    frame.remove();
    cover.remove();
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
  } else {
    back.textContent = "← Back to the course";
    document.getElementById("crumb").innerHTML = `CS 2400 / <strong>${name}</strong>`;
  }

  let account = null;
  try { account = JSON.parse(localStorage.getItem(ACCOUNT_KEY)); } catch (e) { /* not signed in */ }
  const saved = account && account.key
    ? `<p class="hint">Signed in as <b>${escapeText(account.name)}</b>: finishing this activity is saved to your account.</p>`
    : `<p class="hint">Finishing this activity is saved in this browser. <a href="index.html#/account">Sign in</a> to keep it across devices and in VR.</p>`;

  // Guide text is our own (course.js), so it may hold <code> tags.
  const list = (rows) => `<dl class="terms">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`;
  const length = game && game.minutes ? `<span class="tag">About ${game.minutes} min</span>` : "";
  panel.innerHTML = `
    <div class="eyebrow">${topic ? `Topic ${i + 1} · ${topic.title}` : "Every activity"}</div>
    <h1>${name}</h1>${length}
    <h2>The problem</h2>${guide.problem.map((p) => `<p>${p}</p>`).join("")}
    <h2>Words to know</h2>${list(guide.terms)}
    <h2>Controls</h2>${list(GAME_CONTROLS)}
    ${saved}
    ${topic ? `<p class="hint">More on ${topic.title.toLowerCase()} in the <a href="index.html#/topic/${topic.id}">topic guide</a>.</p>` : ""}`;

  // Unity's default page draws a fixed 960×600 canvas. Same-origin, so a style added to it lets the game fill
  // the frame instead (Unity sizes its render target to the canvas). The game's footer keeps the full-screen button.
  frame.addEventListener("load", () => {
    const doc = frame.contentDocument;
    if (!doc) return;
    const style = doc.createElement("style");
    style.textContent = `body { background: #10243d; overflow: hidden }
      #unity-container.unity-desktop { left: 0; top: 0; right: 0; bottom: 38px; transform: none }
      .unity-desktop #unity-canvas { width: 100% !important; height: 100% !important; display: block }
      #unity-loading-bar { display: none !important }
      #unity-footer { background: #fff }`;
    doc.head.append(style);
    watchLoading(doc);
  });

  // Our own loading note replaces Unity's logo bar: the games are tens of MB, so say so and show the share.
  function watchLoading(doc) {
    const bar = cover.querySelector(".load-bar span");
    const text = cover.querySelector(".load-text");
    const timer = setInterval(() => {
      const full = doc.getElementById("unity-progress-bar-full");
      const share = full ? parseFloat(full.style.width) || 0 : 0;
      bar.style.width = `${share}%`;
      if (share >= 90) text.textContent = "Starting the game…";
      // Unity hides its loading bar when the game is running.
      const unityBar = doc.getElementById("unity-loading-bar");
      if (unityBar && unityBar.style.display === "none") {
        clearInterval(timer);
        cover.hidden = true;
      }
    }, 300);
  }

  function start() {
    cover.innerHTML = `<div class="load-box"><b>Loading ${name}</b>
      <p class="load-text">The first load downloads the game (30–70 MB) and can take a minute. Later visits are faster.</p>
      <div class="load-bar"><span></span></div></div>`;
    markGamePlayed(scene);
    frame.src = `games/${scene}/`;
  }

  // Phones and tablets have no keyboard or mouse, so ask before downloading a game they can't play.
  const touchOnly = matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches;
  if (touchOnly) {
    cover.innerHTML = `<div class="load-box"><b>This game needs a keyboard and mouse</b>
      <p class="load-text">It won't work on a phone or tablet, and it downloads 30–70 MB. Open this page on a computer, or play it in a VR headset.</p>
      <button type="button" class="secondary">Load it anyway</button></div>`;
    cover.querySelector("button").addEventListener("click", start);
  } else {
    start();
  }

  function escapeText(text) {
    const span = document.createElement("span");
    span.textContent = String(text || "");
    return span.innerHTML;
  }
})();
