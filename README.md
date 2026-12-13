# SPICE website (CS2400)

One course site in the CS2400 labs' design (navy sidebar, teal and gold). Plain HTML/CSS/JS, no build step, hosted on Netlify (publish directory: the repo root).

- `index.html` + `learn.js`: the course shell. Hash routes: `#/` home (topic cards), `#/topic/<id>` a topic guide (key ideas, costs, Java, pitfalls, its lab and games, then a 5-question quiz; `#/topic/<id>/quiz` jumps to it), `#/account`, `#/teachers` (how long each game takes), `#/results` and `#/leaderboard` (the review pages, `app.js`). The sidebar shows how much of each topic is done and lists the open topic's lab, games and quiz.
- `course.js`: the ten topics in teaching order with all their text, quizzes (placeholders for now; passing 4 of 5 finishes a topic), which lab and games each has (with play times), and the progress helpers. **Edit topics here**; the course pages, the play page and the labs all read it. Its header says where each topic's text comes from.
- `labs/*.html`: the five CS2400 interactive labs, unchanged except two lines each that load `course.js` and `lab-shell.js` (`data-topic` = topic id). `lab-shell.js` turns the lab's logo into a link home, adds a Course group (home, the topic guide, its games) and previous/next topic links, and on narrow screens keeps the lab's icon rail tidy.
- `games/<Scene>/`: one WebGL build per activity, with no hub, and `games/Full/`, the whole game starting in the hub. Made in the SPICE_DSA Unity project with **Tools > SPICE > Activity Builds > Build every activity and the full game for the website**. They use decompression fallback (Netlify ignores a custom Content-Encoding header). Opened on their own, they send the visitor to their play page. On the live site their big Build files come from GitHub Pages (this repo, published from `main`; `.nojekyll` skips Jekyll), since Netlify sent them slowly and dropped downloads. The pages themselves stay on Netlify so they share its storage (account, finished games).
- `play.html?game=<Scene>` (`play.js`): shows a game in a frame, with a back link, a guide on the left (the problem, words to know, controls, play time; text in `GAME_GUIDES` in `course.js`), a loading note, and a warning on phones and tablets before downloading. The frame needs `X-Frame-Options: SAMEORIGIN` in `netlify.toml`.
- Every page needs a signed-in account (`requireAccount` in `course.js`): a first visit goes to `#/account` (sign in or make an account), then back to the page asked for. So web game runs are always one student's: the games skip their group number and name screens.
- `account.js`: SPICE accounts (Cloud Code `SpiceAccount`): name + password, and a 4-digit key for VR. Signed in, progress is synced with the account; the web games read the account from localStorage (`spice-account`) and write finished activities into `spice-course-progress`.
- Progress (labs opened, games played and finished, quiz scores) is in localStorage (`spice-course-progress`, no cookies) and, when signed in, in the account. Signing out clears this browser's copy.
- `404.html`: shown by Netlify for unknown addresses.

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
