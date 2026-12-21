"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const GENRES = [
  { id: "simulator", label: "Simulator" },
  { id: "tycoon", label: "Tycoon" },
  { id: "obby", label: "Obby" },
  { id: "horror", label: "Horror" },
  { id: "survival", label: "Survival" },
  { id: "roleplay", label: "Roleplay" },
  { id: "racing", label: "Racing" },
  { id: "shooter", label: "Shooter" },
  { id: "rpg", label: "RPG" },
  { id: "fighting", label: "Fighting" },
];

const PRESETS = [
  { name: "Pet Collector Simulator", genre: "simulator", desc: "Collect pets, earn coins, unlock zones, prestige for multipliers." },
  { name: "Brainrot Steal Tycoon", genre: "tycoon", desc: "Build a base, generate income, steal/defend, and upgrade." },
  { name: "Tower Obby Challenge", genre: "obby", desc: "Climb stages, avoid traps, hit checkpoints, race to the top." },
  { name: "Monster Escape Horror", genre: "horror", desc: "Survive rounds, complete objectives, escape the monster." },
  { name: "RNG Luck Game", genre: "simulator", desc: "Roll for rare auras, upgrade luck, flex and trade." },
  { name: "Zombie Survival", genre: "survival", desc: "Fight waves, earn cash, buy weapons, survive longer." },
];

export default function GeneratorPage() {
  const [name, setName] = useState("My Viral Game");
  const [genre, setGenre] = useState("simulator");
  const [description, setDescription] = useState("A multiplayer simulator where players collect, upgrade, unlock zones, and prestige for multipliers.");
  const [theme, setTheme] = useState("Neon");
  const [maxPlayers, setMaxPlayers] = useState(30);
  const [difficulty, setDifficulty] = useState("Medium");
  const [loading, setLoading] = useState(false);
  const [project, setProject] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<string>("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset');
    const g = params.get('genre');
    const d = params.get('desc');
    if (p) setName(p);
    if (g) setGenre(g.toLowerCase());
    if (d) setDescription(d);
  }, []);

  async function generate() {
    setLoading(true);
    setError(null);
    setProject(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, genre, description, theme, maxPlayers, difficulty, multiplayer: true }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Generation failed");
      setProject(data.project);
      setSelectedFile(data.project.files?.[0]?.path || "");
      // save to local "My Games"
      const saved = JSON.parse(localStorage.getItem("vgs_games") || "[]");
      saved.unshift({ id: data.project.id, name: data.project.config.name, genre: data.project.config.genre, createdAt: data.project.createdAt, project: data.project });
      localStorage.setItem("vgs_games", JSON.stringify(saved.slice(0, 20)));
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function downloadZip() {
    if (!project) return;
    const res = await fetch("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project }),
    });
    if (!res.ok) { setError("Export failed"); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(project.config?.name || "game").replace(/[^A-Za-z0-9_-]/g, "_")}_roblox_project.zip`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function applyPreset(p: any) {
    setName(p.name);
    setGenre(p.genre);
    setDescription(p.desc);
  }

  const selected = project?.files?.find((f: any) => f.path === selectedFile) || project?.files?.[0];

  return (
    <main className="min-h-screen bg-[#09090d] text-white">
      <header className="border-b border-white/10 bg-[#09090d]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-sm font-bold tracking-[0.22em]">VIRAL GAME STUDIO</Link>
          <div className="flex gap-5 text-sm text-zinc-400">
            <Link href="/presets" className="hover:text-white">Presets</Link>
            <Link href="/dashboard" className="hover:text-white">My Games</Link>
            <Link href="/docs" className="hover:text-white">Docs</Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-[420px_1fr]">
        <div className="space-y-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs font-semibold tracking-widest text-violet-300">GAME GENERATOR</p>
            <h1 className="mt-2 text-2xl font-bold">Create your game</h1>
            <p className="mt-2 text-sm text-zinc-400">Configure your game and generate a real Roblox project.</p>

            <label className="mt-5 block text-xs font-medium text-zinc-400">Game name</label>
            <input value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-violet-500" />

            <label className="mt-4 block text-xs font-medium text-zinc-400">Genre</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {GENRES.map(g => (
                <button key={g.id} onClick={()=>setGenre(g.id)} className={`rounded-full px-3 py-1.5 text-xs border ${genre===g.id ? "bg-violet-600 border-violet-500 text-white" : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"}`}>{g.label}</button>
              ))}
            </div>

            <label className="mt-4 block text-xs font-medium text-zinc-400">Game idea / description</label>
            <textarea value={description} onChange={e=>setDescription(e.target.value)} rows={5} className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-violet-500" />

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400">Theme</label>
                <input value={theme} onChange={e=>setTheme(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-violet-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400">Max players</label>
                <input type="number" value={maxPlayers} onChange={e=>setMaxPlayers(Number(e.target.value)||10)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-violet-500" />
              </div>
            </div>

            <label className="mt-4 block text-xs font-medium text-zinc-400">Difficulty</label>
            <div className="mt-2 flex gap-2">
              {["Easy","Medium","Hard"].map(d => (
                <button key={d} onClick={()=>setDifficulty(d)} className={`rounded-lg px-3 py-2 text-xs border ${difficulty===d ? "bg-violet-600 border-violet-500" : "border-white/10 bg-white/5 text-zinc-300"}`}>{d}</button>
              ))}
            </div>

            <button onClick={generate} disabled={loading} className="mt-6 w-full rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-bold hover:bg-violet-500 disabled:opacity-60">
              {loading ? "Generating project..." : "Generate Game Project"}
            </button>
            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs font-semibold tracking-widest text-zinc-400">VIRAL PRESETS</p>
            <div className="mt-3 space-y-2">
              {PRESETS.map(p => (
                <button key={p.name} onClick={()=>applyPreset(p)} className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-left hover:border-violet-500/40">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">{p.name}</span>
                    <span className="text-[10px] uppercase tracking-wider text-violet-300">{p.genre}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{p.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="text-xs font-semibold tracking-widest text-violet-300">OUTPUT</p>
              <h2 className="mt-1 text-xl font-bold">{project ? project.config.name : "Your generated project"}</h2>
              <p className="mt-1 text-sm text-zinc-400">{project ? project.summary : "Generate a game to see scripts, structure, and export."}</p>
            </div>
            {project && (
              <button onClick={downloadZip} className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-black hover:bg-zinc-200">Download ZIP</button>
            )}
          </div>

          {!project && (
            <div className="flex min-h-[420px] items-center justify-center text-center">
              <div>
                <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-violet-500/10 border border-violet-500/20" />
                <p className="text-zinc-300">No project generated yet.</p>
                <p className="mt-2 text-sm text-zinc-500">Pick a preset or describe your game, then click Generate.</p>
              </div>
            </div>
          )}

          {project && (
            <div className="grid gap-4 pt-4 lg:grid-cols-[260px_1fr] min-w-0">
              <div className="space-y-4 min-w-0">
                <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                  <p className="mb-2 text-xs font-semibold text-zinc-400">VALIDATION</p>
                  <div className="space-y-1.5">
                    {project.validation.map((v: any) => (
                      <div key={v.name} className="flex items-center gap-2 text-xs text-zinc-300">
                        <span className={`h-2 w-2 rounded-full ${v.ok ? "bg-emerald-400" : "bg-red-400"}`} />
                        <span>{v.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                  <p className="mb-2 text-xs font-semibold text-zinc-400">FILES</p>
                  <div className="space-y-1">
                    {project.files.map((f: any) => (
                      <button key={f.path} onClick={()=>setSelectedFile(f.path)} className={`block w-full rounded-md px-2 py-1.5 text-left text-[11px] ${selectedFile===f.path?"bg-violet-500/20 text-violet-200":"text-zinc-400 hover:bg-white/5"}`}>
                        {f.path}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="min-w-0 rounded-xl border border-white/10 bg-[#0b0b10] overflow-hidden">
                <div className="border-b border-white/10 px-4 py-2 text-xs text-zinc-400 font-mono">{selected?.path}</div>
                <pre className="overflow-auto p-4 text-xs leading-6 text-zinc-300 max-h-[620px]"><code>{selected?.content}</code></pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
