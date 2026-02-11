# Ping Pong Rally

A lightweight Pong clone built with vanilla HTML, CSS, and JavaScript. Play with W/S keys against a smooth AI paddle. Designed to be dropped into GitHub Pages with no build step.

## Local preview

```bash
cd projects/pingpong-game
python3 -m http.server 4000
# visit http://localhost:4000
```

## Deploying to GitHub Pages

1. Create a repository (for example `pingpong-rally`).
2. Copy the contents of this folder into the repo root and commit:
   ```bash
   git init
   git add .
   git commit -m "Add Ping Pong Rally"
   git branch -M main
   ```
3. Push to GitHub and enable Pages (Settings → Pages → deploy from `main` branch / root).
4. The game will be live at `https://<username>.github.io/<repo>/` once Pages finishes building.

## Controls

- **W / S** – move your paddle
- **Space** – quick pause/resume toggle
- Toggle the hit sound from the control panel if needed.
