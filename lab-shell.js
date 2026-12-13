// Ties a lab page (labs/*.html) into the course: the sidebar's brand links home, a "Course" group links to the
// topic guide and its games, and previous/next topic links sit above the lab's progress box.
// Each lab includes course.js and this file with data-topic set to its topic id.
(function () {
  if (!requireAccount()) return;
  const topicId = document.currentScript.dataset.topic;
  const i = COURSE.findIndex((t) => t.id === topicId);
  const topic = COURSE[i];
  if (!topic) return;
  markLab(topic.id);
  document.title = `${topic.lab.name} · SPICE CS 2400`;

  const home = "../index.html";
  const sidebar = document.querySelector(".sidebar");
  const brand = sidebar.querySelector(".brand");
  const link = (href, icon, text) => `<a href="${href}"><i>${icon}</i><span>${text}</span></a>`;

  // The brand becomes the way home, keeping the lab's own logo and name.
  const homeBrand = document.createElement("a");
  homeBrand.className = "brand";
  homeBrand.href = home;
  homeBrand.innerHTML = brand.innerHTML;
  const small = homeBrand.querySelector("small");
  if (small) small.textContent = `SPICE • CS 2400 • Topic ${i + 1} of ${COURSE.length}`;
  brand.replaceWith(homeBrand);

  const course = document.createElement("div");
  course.innerHTML = `<div class="label">Course</div><nav class="nav course-nav">
    ${link(home, "⌂", "Course home")}
    ${link(`${home}#/topic/${topic.id}`, topic.icon, `${topic.title} guide`)}
    ${topic.games.map((g) => link(`../play.html?game=${g.scene}`, "▶", `Play ${g.name}`)).join("")}
  </nav>`;
  homeBrand.after(course);

  // On narrow screens the sidebar shows icons only, so each keeps its label as a tooltip.
  sidebar.querySelectorAll(".nav button, .course-nav a").forEach((el) => {
    const label = el.textContent.replace(el.querySelector("i") ? el.querySelector("i").textContent : "", "").trim();
    if (!el.title) el.title = label;
    if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", label);
  });

  const prev = COURSE[i - 1], next = COURSE[i + 1];
  const steps = document.createElement("div");
  steps.className = "course-steps";
  steps.innerHTML = (prev ? `<a href="${home}#/topic/${prev.id}">← ${prev.title}</a>` : "<span></span>")
    + (next ? `<a href="${home}#/topic/${next.id}">${next.title} →</a>` : "");
  const progressBox = sidebar.querySelector(".progress");
  if (progressBox) progressBox.before(steps); else sidebar.append(steps);
})();
