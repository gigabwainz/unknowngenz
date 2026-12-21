# UnknownGenz

UnknownGenz is a free web app that generates viral Roblox game ideas and starter builds.

It creates:
- A viral game blueprint (concept, hook, core loop, monetization)
- Paid items (Game Pass / Developer Product IDs as placeholders) wired into scripts
- Ready-to-paste Roblox Lua scripts:
  - Server script (`ServerScriptService`)
  - Client script (`StarterPlayerScripts`)
  - Map & assets builder script (run once to generate map/models/assets)

## Run locally

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080

## Share

For sharing with friends over the internet, deploy this folder as a static site (GitHub Pages / Netlify / Cloudflare Pages).
