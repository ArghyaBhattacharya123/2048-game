# 2048 — Wenge & Glass

[![Play Now](https://img.shields.io/badge/Play%20Now-2048--game.pages.dev-e6a91e?style=for-the-badge)](https://2048-game.pages.dev)  
*(Live once connected on Cloudflare Pages — swap in your actual `.pages.dev` URL if needed.)*

A single-file 2048 puzzle game featuring a wenge neumorphic diamond background, frosted glassmorphic board & buttons, glossy jewel-tone tiles (with shiny obsidian beyond 2048), water-droplet merge morphing, zoom-in spawn animations, and 150ms+ non-blocking commit-on-interrupt input.

## Controls

- **Arrow Keys** or **W / A / S / D** — Slide and merge tiles (`Arrow` keys prevent page scrolling; held-key OS repeats are ignored).
- **Touch / Pointer Swipes** — Swipe at least `24px` in any direction on the board.
- **1-Step Undo** — Reverts the board and score by 1 step (resets on **New Game**).
- **New Game** — Starts a fresh board while preserving your in-memory session Best Score.

## Run Locally

Open `index.html` directly in your browser, or start a lightweight local HTTP server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.
