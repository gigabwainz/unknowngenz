# VIRAL GAME STUDIO

AI-powered Roblox game project generator (Next.js static export).

## What it does
- Premium web UI for generating Roblox game projects
- Genre/preset-based generator
- Generates real Lua/Luau starter scripts (server/client/data/remotes/map builder)
- Exports a downloadable ZIP project
- Saves generated projects locally in browser (My Games)

## Local dev
```bash
pnpm install
pnpm dev
```
Open http://localhost:3000/unknowngenz/

## Build (static export for GitHub Pages)
```bash
pnpm build
```
Output is generated in `out/`.

## Deploy to GitHub Pages
1. Push this repo to GitHub.
2. In GitHub repo settings: **Pages** → Source: **GitHub Actions** (recommended) or deploy the `out/` folder.
3. If using project pages, the site will be at `https://YOUR_USERNAME.github.io/unknowngenz/`.

Note: This static version runs generation/export in the browser (no backend required).
