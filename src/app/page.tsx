import Link from "next/link";

const features = [
  { title: "AI Game Generation", desc: "Turn an idea into a structured Roblox project with scripts, systems, and maps." },
  { title: "Viral Game Presets", desc: "Start from proven genre templates inspired by top Roblox game loops." },
  { title: "Automatic Lua Scripting", desc: "Generate interconnected server/client Lua scripts with leaderstats and remotes." },
  { title: "World & Map Generation", desc: "Create starter maps, zones, props, and spawn setups automatically." },
  { title: "Monetization Systems", desc: "Game Pass and Developer Product hooks wired into the project." },
  { title: "One-Click Project Export", desc: "Download a ZIP project ready to move into Roblox Studio." },
];

const presets = ["Pet Simulator", "Obby Tower", "Tycoon", "Horror Escape", "RNG Luck", "Survival"];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#09090d] text-white overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22),transparent_45%),radial-gradient(ellipse_at_bottom_right,rgba(59,130,246,0.16),transparent_35%)]" />
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090d]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 shadow-[0_0_30px_rgba(139,92,246,0.45)]" />
            <span className="text-sm font-bold tracking-[0.22em] text-zinc-100">VIRAL GAME STUDIO</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
            <Link href="/presets" className="hover:text-white">Presets</Link>
            <Link href="/generator" className="hover:text-white">Generator</Link>
            <Link href="/dashboard" className="hover:text-white">My Games</Link>
            <Link href="/docs" className="hover:text-white">Docs</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="hidden rounded-lg px-4 py-2 text-sm text-zinc-300 hover:text-white sm:block">Sign In</Link>
            <Link href="/generator" className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 shadow-[0_0_24px_rgba(139,92,246,0.35)]">Get Started</Link>
          </div>
        </div>
      </header>

      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-20 md:pt-28">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-violet-200">
            <span className="h-2 w-2 rounded-full bg-violet-400" /> AI-POWERED ROBLOX GAME BUILDER
          </div>
          <h1 className="text-5xl font-black leading-[0.95] tracking-tight md:text-7xl">
            YOUR NEXT VIRAL
            <span className="block bg-gradient-to-r from-violet-300 via-violet-500 to-blue-400 bg-clip-text text-transparent">ROBLOX GAME STARTS HERE.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-zinc-400">
            Turn any idea into a playable Roblox game project with AI. Choose a genre, customize your world, generate scripts, and export your next hit in minutes.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/generator" className="rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-black hover:bg-zinc-200">Generate My Game</Link>
            <Link href="/presets" className="rounded-xl border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/10">Explore Viral Templates</Link>
          </div>
        </div>

        <div className="mx-auto mt-16 max-w-5xl rounded-2xl border border-white/10 bg-[#121218]/80 p-3 shadow-2xl shadow-violet-950/20">
          <div className="rounded-xl border border-white/10 bg-[#0d0d12] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-400/70" />
                <span className="h-3 w-3 rounded-full bg-yellow-400/70" />
                <span className="h-3 w-3 rounded-full bg-green-400/70" />
                <span className="ml-3 text-xs text-zinc-500">Viral Game Studio / Generator</span>
              </div>
              <span className="rounded-md bg-violet-500/15 px-2 py-1 text-[10px] font-semibold text-violet-300">LIVE GENERATION</span>
            </div>
            <div className="grid gap-6 pt-6 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold tracking-widest text-zinc-500">PROMPT</p>
                <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-7 text-zinc-300">
                  "Create a multiplayer simulator where players collect strange creatures, upgrade their base, unlock rare mutations, and compete on global leaderboards."
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {presets.map(p => <span key={p} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">{p}</span>)}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold tracking-widest text-zinc-500">OUTPUT</p>
                <div className="mt-3 space-y-2">
                  {["Game architecture planned","Server scripts generated","Client UI generated","Map builder generated","Project validated","ZIP export ready"].map((s, i) => (
                    <div key={s} className="flex items-center gap-3 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2.5 text-sm text-zinc-300">
                      <span className={`h-2 w-2 rounded-full ${i < 5 ? "bg-emerald-400" : "bg-violet-400"}`} /> {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-semibold tracking-widest text-violet-300">FEATURES</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">Everything you need to ship a viral Roblox game.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map(f => (
            <div key={f.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 hover:border-violet-500/30 transition-colors">
              <div className="mb-4 h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500/30 to-blue-500/20 border border-violet-400/20" />
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-7 text-zinc-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="rounded-3xl border border-violet-500/20 bg-gradient-to-r from-violet-600/10 via-[#121218] to-blue-600/10 p-10 text-center">
          <h2 className="text-3xl font-bold md:text-5xl">Build your next hit.</h2>
          <p className="mx-auto mt-4 max-w-xl text-zinc-400">Generate a real Roblox project with scripts, systems, and a starter map.</p>
          <Link href="/generator" className="mt-8 inline-flex rounded-xl bg-violet-600 px-7 py-3.5 text-sm font-bold text-white hover:bg-violet-500">Open Generator</Link>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="text-sm font-bold tracking-[0.22em]">VIRAL GAME STUDIO</div>
            <p className="mt-2 text-sm text-zinc-500">AI-powered Roblox game project generator.</p>
          </div>
          <div className="flex gap-6 text-sm text-zinc-400">
            <Link href="/presets" className="hover:text-white">Presets</Link>
            <Link href="/generator" className="hover:text-white">Generator</Link>
            <Link href="/docs" className="hover:text-white">Docs</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
