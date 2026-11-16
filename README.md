# SPICE Review website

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
