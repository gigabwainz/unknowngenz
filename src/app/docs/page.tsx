import Link from "next/link";

export default function DocsPage() {
  return (
    <main className="min-h-screen bg-[#09090d] text-white">
      <header className="border-b border-white/10 bg-[#09090d]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-sm font-bold tracking-[0.22em]">VIRAL GAME STUDIO</Link>
          <div className="flex gap-5 text-sm text-zinc-400">
            <Link href="/generator" className="hover:text-white">Generator</Link>
            <Link href="/presets" className="hover:text-white">Presets</Link>
            <Link href="/dashboard" className="hover:text-white">My Games</Link>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-6 py-10">
        <p className="text-xs font-semibold tracking-widest text-violet-300">DOCUMENTATION</p>
        <h1 className="mt-3 text-4xl font-bold">Getting started</h1>
        <div className="mt-8 space-y-6 text-zinc-300 leading-8">
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-semibold text-white">1. Generate a game</h2>
            <p className="mt-2 text-sm text-zinc-400">Open the Generator, pick a genre/preset, describe your game, and click Generate. The app generates a real Roblox project structure with Lua scripts in your browser.</p>
          </section>
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-semibold text-white">2. Download the ZIP</h2>
            <p className="mt-2 text-sm text-zinc-400">Click Download ZIP to export the generated project files.</p>
          </section>
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-semibold text-white">3. Put it in Roblox Studio</h2>
            <ul className="mt-2 list-disc pl-5 text-sm text-zinc-400 space-y-2">
              <li>Create a Script in <code>ServerScriptService</code> for each server script (MainServer, MapBuilder) and ModuleScripts for Config/Remotes/DataManager in their matching locations.</li>
              <li>Create a LocalScript in <code>StarterPlayer/StarterPlayerScripts</code> for ClientMain.</li>
              <li>For the map, run the MapBuilder in the Command Bar (edit mode) so it persists.</li>
              <li>Replace placeholder Game Pass / Developer Product IDs in <code>ReplicatedStorage/Config.lua</code>.</li>
            </ul>
          </section>
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-semibold text-white">4. Test and publish</h2>
            <p className="mt-2 text-sm text-zinc-400">Press Play in Studio to test. Use Output for errors. When ready, use Roblox Studio&apos;s publish flow (File &gt; Publish to Roblox). Configure monetization IDs in the Creator Dashboard.</p>
          </section>
          <section className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6">
            <h2 className="text-xl font-semibold text-white">Notes / limitations</h2>
            <p className="mt-2 text-sm text-zinc-400">This MVP generates real, functional starter Roblox Lua projects (scripts, remotes, leaderstats, data, monetization hooks, map builder). It does not claim to auto-publish to Roblox or guarantee virality. Always test in Roblox Studio before publishing.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
