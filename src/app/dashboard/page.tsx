"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import JSZip from "jszip";

export default function DashboardPage() {
  const [games, setGames] = useState<any[]>([]);
  useEffect(() => {
    try { setGames(JSON.parse(localStorage.getItem("vgs_games") || "[]")); } catch { setGames([]); }
  }, []);

  function remove(id: string) {
    const next = games.filter(g => g.id !== id);
    setGames(next);
    localStorage.setItem("vgs_games", JSON.stringify(next));
  }

  async function download(project: any) {
    const zip = new JSZip();
    for (const file of project.files || []) {
      zip.file(file.path, file.content);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(project.config?.name || "game").replace(/[^A-Za-z0-9_-]/g, "_")}_roblox_project.zip`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-[#09090d] text-white">
      <header className="border-b border-white/10 bg-[#09090d]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-sm font-bold tracking-[0.22em]">VIRAL GAME STUDIO</Link>
          <div className="flex gap-5 text-sm text-zinc-400">
            <Link href="/generator" className="hover:text-white">Generator</Link>
            <Link href="/presets" className="hover:text-white">Presets</Link>
            <Link href="/docs" className="hover:text-white">Docs</Link>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-violet-300">DASHBOARD</p>
            <h1 className="mt-3 text-4xl font-bold">My Games</h1>
            <p className="mt-2 text-zinc-400">Projects generated on this device (saved locally in your browser).</p>
          </div>
          <Link href="/generator" className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold hover:bg-violet-500">New Game</Link>
        </div>

        {games.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center">
            <p className="text-lg font-medium">No games yet</p>
            <p className="mt-2 text-sm text-zinc-400">Generate your first Roblox game project.</p>
            <Link href="/generator" className="mt-6 inline-flex rounded-xl bg-white px-5 py-3 text-sm font-bold text-black">Open Generator</Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {games.map(g => (
              <div key={g.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="mb-4 h-28 rounded-xl bg-gradient-to-br from-violet-600/20 to-blue-600/10 border border-white/5" />
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold">{g.name}</h3>
                  <span className="text-[10px] uppercase tracking-wider text-violet-300">{g.genre}</span>
                </div>
                <p className="mt-2 text-xs text-zinc-500">{new Date(g.createdAt).toLocaleString()}</p>
                <div className="mt-4 flex gap-2">
                  <button onClick={()=>download(g.project)} className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-black">Download</button>
                  <button onClick={()=>remove(g.id)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 hover:bg-white/5">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
