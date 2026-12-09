# SPICE website (CS2400)

One course site in the CS2400 labs' design (navy sidebar, teal and gold). Plain HTML/CSS/JS, no build step, hosted on Netlify (publish directory: the repo root).

- `index.html` + `learn.js`: the course shell. Hash routes: `#/` home (topic cards), `#/topic/<id>` a topic guide (key ideas, costs, Java, pitfalls, then its lab and games, previous/next, mark done), `#/results` and `#/leaderboard` (the review pages, `app.js`). The sidebar shows how much of each topic is done (lab, game, marked done) and lists the open topic's lab and games.
- `course.js`: the nine topics in teaching order with all their text, which lab and games each has, and progress. **Edit topics here**; the course pages and the labs both read it.
- `labs/*.html`: the five CS2400 interactive labs, unchanged except two lines each that load `course.js` and `lab-shell.js` (`data-topic` = topic id). `lab-shell.js` turns the lab's logo into a link home and adds a Course group (home, the topic guide, its games) and previous/next topic links to the lab's sidebar.
- `games/<Scene>/`: one WebGL build per activity, with no hub, and `games/Full/`, the whole game starting in the hub. Made in the SPICE_DSA Unity project with **Tools > SPICE > Activity Builds > Build every activity and the full game for the website**. They use decompression fallback, so Netlify needs no gzip headers.
- `play.html?game=<Scene>` (`play.js`): shows a game in a frame, with a back link and a guide on the left (the problem, words to know, controls; text in `GAME_GUIDES` in `course.js`). The frame needs `X-Frame-Options: SAMEORIGIN` in `netlify.toml`.
- Progress (labs opened, games started, topics marked done) is kept in the browser's localStorage (`spice-course-progress`): no cookies, no account, nothing sent anywhere.

## Review

Students type the 4-digit review code from the Haunted Cube's results screen, or the name they used in the Graph Cube, to see their pre and post tests: every question, their answer, the right answer and an explanation. A second tab shows the Haunted Cube leaderboard.

Plain HTML/CSS/JS, no build step. Deployed on Netlify (publish directory: the repo root).

## How it gets data

The page signs in to Unity Gaming Services anonymously (like the game) and calls Cloud Code scripts in the SPICE_DSA project:

- `SpiceReview` (`Assets/CloudCode/SpiceReview.js`): tests by review code (Haunted Cube) or name (Graph Cube).
- `HauntedCubeLeaderboard` with `submit: false`: the board.

Codes are made by `HauntedCubeQuiz.js` when a post test is saved. Explanations come from each question's optional `"explanation"` field in the question sets in Cloud Save (`haunted-cube-questions`, `graph-cube-questions`); code goes between ``` lines.

## Run locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.
