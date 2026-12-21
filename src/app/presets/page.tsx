import Link from "next/link";

const PRESETS = [
  { name: "Pet Collector Simulator", genre: "Simulator", desc: "Collect pets, earn coins, unlock zones, prestige for multipliers.", mechanics: ["Pets","Prestige","Zones","Leaderstats"] },
  { name: "Brainrot Steal Tycoon", genre: "Tycoon", desc: "Build a base, generate income, defend and upgrade.", mechanics: ["Tycoon","Income","Upgrades","PvP-lite"] },
  { name: "Tower Obby Challenge", genre: "Obby", desc: "Climb stages, avoid traps, hit checkpoints, race to the top.", mechanics: ["Stages","Checkpoints","Timer","Skips"] },
  { name: "Monster Escape Horror", genre: "Horror", desc: "Survive rounds, complete objectives, escape the monster.", mechanics: ["Rounds","Monster","Objectives","Co-op"] },
  { name: "RNG Luck Game", genre: "RNG", desc: "Roll for rare auras, upgrade luck, flex and trade.", mechanics: ["RNG","Luck","Rarity","Trading"] },
  { name: "Zombie Survival", genre: "Survival", desc: "Fight waves, earn cash, buy weapons, survive longer.", mechanics: ["Waves","Shop","Weapons","Teams"] },
  { name: "Anime Battlegrounds", genre: "Fighting", desc: "Train, unlock abilities, fight in arenas, climb ranks.", mechanics: ["Abilities","Arena","Ranks","Progression"] },
  { name: "Racing Rush", genre: "Racing", desc: "Race tracks, earn cash, unlock cars, beat records.", mechanics: ["Racing","Cars","Leaderboards","Unlocks"] },
];

export default function PresetsPage() {
  return (
    <main className="min-h-screen bg-[#09090d] text-white">
      <header className="border-b border-white/10 bg-[#09090d]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-sm font-bold tracking-[0.22em]">VIRAL GAME STUDIO</Link>
          <div className="flex gap-5 text-sm text-zinc-400">
            <Link href="/generator" className="hover:text-white">Generator</Link>
            <Link href="/dashboard" className="hover:text-white">My Games</Link>
            <Link href="/docs" className="hover:text-white">Docs</Link>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-xs font-semibold tracking-widest text-violet-300">VIRAL PRESETS</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Start from a proven game loop</h1>
        <p className="mt-3 max-w-2xl text-zinc-400">Pick a preset, then customize and generate a real Roblox project.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PRESETS.map(p => (
            <div key={p.name} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div className="mb-4 h-32 rounded-xl bg-gradient-to-br from-violet-600/20 to-blue-600/10 border border-white/5" />
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">{p.name}</h3>
                <span className="text-[10px] uppercase tracking-wider text-violet-300">{p.genre}</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{p.desc}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.mechanics.map(m => <span key={m} className="rounded-full border border-white/10 px-2 py-1 text-[10px] text-zinc-400">{m}</span>)}
              </div>
              <Link href={`/generator?preset=${encodeURIComponent(p.name)}&genre=${encodeURIComponent(p.genre.toLowerCase())}&desc=${encodeURIComponent(p.desc)}`} className="mt-5 inline-flex rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-500">Use preset</Link>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
