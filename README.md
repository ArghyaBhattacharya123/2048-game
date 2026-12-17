# 2048 Game — Online

<img src="./public/icon.svg" alt="2048 Game Icon" width="128" height="128" />

🔥 **Live Web Demo:** [Play Here](https://2048-game.arghyapersonalhandel.workers.dev)

## 🚀 Overview

A fast, zero-cost, browser-based 2048 puzzle game with a global Top-100 guest leaderboard, real-time speedrun timer, and move counter—built to run cleanly on Cloudflare's edge with no accounts or login walls.

## 🛠️ Tech Stack

- **Frontend:** Vanilla HTML, CSS, and JavaScript (no external frameworks or dependencies)
- **Audio:** Procedural Web Audio API sound effects
- **Backend:** Cloudflare Workers (`src/index.js`)
- **Database:** Cloudflare D1 (serverless SQLite)
- **Security:** Strict CSP with SHA-256 hashes, parameterized SQL, Origin & body-size validation

## 🎮 Controls

- **Arrow Keys / W, A, S, D** — Slide and merge tiles
- **Touch / Pointer Swipes** — Swipe in any direction on the board
- **Undo** — Revert the previous move (locked after reaching 2048)
- **New Game** — Start a fresh board while keeping your saved Best Score
- **Top 100** — View the global leaderboard

## 🏆 Global Leaderboard Logic

- **Guest-Only & Manual Submit:** Players choose when to submit their score and enter a display name (2–16 characters). Runs never auto-submit.
- **Two Categories:** Top 100 by Highest Score and Top 100 by Fastest 2048 Time.
- **Personal Best Only:** If a finished run doesn't beat your personal best, the name input and submit button stay hidden. Better runs replace your existing row instead of creating duplicates.
- **Zero-Bloat Token Design:** A random browser token is SHA-256 hashed and stored only on qualifying Top-100 rows. When an entry is pruned out of the leaderboard, its token is removed with it.
- **Safety & Anti-Abuse:** Includes server-side sanity checks (move/time/score bounds, power-of-2 validation, 2 KB streamed payload limit, Origin check) and a multilingual profanity filter (English, Hindi, and Bengali, including transliterated spellings).
