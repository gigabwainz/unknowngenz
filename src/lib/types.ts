export type Genre =
  | "simulator" | "horror" | "obby" | "tycoon" | "survival" | "roleplay"
  | "shooter" | "racing" | "rpg" | "fighting" | "rng" | "story" | "social";

export interface GameConfig {
  name: string;
  description: string;
  genre: Genre;
  theme: string;
  multiplayer: boolean;
  maxPlayers: number;
  difficulty: "Easy" | "Medium" | "Hard";
  coreLoop: string;
  monetization: {
    gamePasses: boolean;
    devProducts: boolean;
    cosmetics: boolean;
    vip: boolean;
  };
  features: {
    leaderstats: boolean;
    datastores: boolean;
    pets: boolean;
    trading: boolean;
    combat: boolean;
    rounds: boolean;
    quests: boolean;
    shop: boolean;
  };
}

export interface GeneratedFile {
  path: string; // e.g. ServerScriptService/MainServer.server.lua
  content: string;
}

export interface GeneratedProject {
  id: string;
  createdAt: string;
  config: GameConfig;
  files: GeneratedFile[];
  summary: string;
  validation: { name: string; ok: boolean; detail: string }[];
}
