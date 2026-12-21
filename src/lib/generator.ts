import { GameConfig, GeneratedFile, GeneratedProject } from "./types";

function uid() {
  return "g_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function safeName(name: string) {
  return (name || "ViralGame").replace(/[^A-Za-z0-9 _-]/g, "").trim() || "ViralGame";
}
function idName(name: string) {
  return safeName(name).replace(/[^A-Za-z0-9]/g, "") || "ViralGame";
}

function luaString(s: string) {
  return JSON.stringify(s); // safe quoted string
}

export function defaultConfig(partial: Partial<GameConfig> = {}): GameConfig {
  return {
    name: "My Viral Game",
    description: "A fun viral Roblox game.",
    genre: "simulator",
    theme: "Neon",
    multiplayer: true,
    maxPlayers: 30,
    difficulty: "Medium",
    coreLoop: "Collect, upgrade, unlock, and prestige.",
    monetization: { gamePasses: true, devProducts: true, cosmetics: true, vip: true },
    features: { leaderstats: true, datastores: true, pets: false, trading: false, combat: false, rounds: false, quests: true, shop: true },
    ...partial,
  };
}

export function generateProject(input: Partial<GameConfig>): GeneratedProject {
  const config = defaultConfig(input);
  config.name = safeName(config.name);
  const name = config.name;
  const id = idName(name);
  const currency = config.genre === "tycoon" ? "Cash" : config.genre === "horror" ? "Survivals" : "Coins";
  const mainStat = config.genre === "simulator" ? "Power" : config.genre === "tycoon" ? "Cash" : "Coins";

  const files: GeneratedFile[] = [];

  // ReplicatedStorage/Config
  files.push({
    path: "ReplicatedStorage/Config.lua",
    content: `-- ReplicatedStorage/Config
-- Generated for: ${name}
local Config = {}

Config.GameName = ${luaString(name)}
Config.Genre = ${luaString(config.genre)}
Config.MaxPlayers = ${config.maxPlayers}
Config.Difficulty = ${luaString(config.difficulty)}
Config.CurrencyName = ${luaString(currency)}
Config.MainStat = ${luaString(mainStat)}

Config.PrestigeCostBase = 250
Config.PrestigeScaling = 1.6
Config.StartingValue = 0

Config.GamePasses = {
\tDoubleCurrency = 0, -- replace with real Game Pass ID
\tVIP = 0,            -- replace with real Game Pass ID
}

Config.DevProducts = {
\tSmallBoost = 0,  -- replace with real Developer Product ID
\tBigBoost = 0,    -- replace with real Developer Product ID
}

return Config
`,
  });

  // ReplicatedStorage/Remotes (ModuleScript that ensures remotes exist)
  files.push({
    path: "ReplicatedStorage/Remotes.lua",
    content: `-- ReplicatedStorage/Remotes
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Remotes = {}

local function getOrCreate(name, className)
\tlocal existing = ReplicatedStorage:FindFirstChild(name)
\tif existing then return existing end
\tlocal inst = Instance.new(className)
\tinst.Name = name
\tinst.Parent = ReplicatedStorage
\treturn inst
end

Remotes.Action = getOrCreate("ActionRemote", "RemoteEvent")
Remotes.Prestige = getOrCreate("PrestigeRemote", "RemoteEvent")
Remotes.Purchase = getOrCreate("PurchaseRemote", "RemoteEvent")
Remotes.Sync = getOrCreate("SyncRemote", "RemoteEvent")
Remotes.ClaimReward = getOrCreate("ClaimRewardRemote", "RemoteEvent")

return Remotes
`,
  });

  // ServerScriptService/DataManager
  files.push({
    path: "ServerScriptService/DataManager.module.lua",
    content: `-- ServerScriptService/DataManager
local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage:WaitForChild("Config"))

local DataManager = {}
local store = nil
pcall(function()
\tstore = DataStoreService:GetDataStore(${luaString(id + "_v1")})
end)

local profiles = {}

local function defaultData()
\treturn {
\t\t[Config.MainStat] = Config.StartingValue,
\t\tPrestiges = 0,
\t\tMultiplier = 1,
\t\tCoins = 0,
\t\tLastDaily = 0,
\t\tOwnedPasses = {},
\t}
end

function DataManager:Load(player)
\tlocal data = defaultData()
\tif store then
\t\tlocal ok, result = pcall(function()
\t\t\treturn store:GetAsync("p_" .. player.UserId)
\t\tend)
\t\tif ok and type(result) == "table" then
\t\t\tfor k,v in pairs(result) do data[k] = v end
\t\tend
\tend
\tprofiles[player] = data
\treturn data
end

function DataManager:Get(player)
\treturn profiles[player]
end

function DataManager:Save(player)
\tlocal data = profiles[player]
\tif not data or not store then return end
\tpcall(function()
\t\tstore:SetAsync("p_" .. player.UserId, data)
\tend)
end

function DataManager:Release(player)
\tself:Save(player)
\tprofiles[player] = nil
end

function DataManager:PrestigeCost(data)
\tlocal p = data.Prestiges or 0
\treturn math.floor(Config.PrestigeCostBase * ((p + 1) ^ Config.PrestigeScaling))
end

function DataManager:RecalcMultiplier(data)
\tdata.Multiplier = 1 + (data.Prestiges or 0) * 0.5
\treturn data.Multiplier
end

return DataManager
`,
  });

  // ServerScriptService/MainServer
  files.push({
    path: "ServerScriptService/MainServer.server.lua",
    content: `-- ServerScriptService/MainServer
-- ${name} | Main server script
local Players = game:GetService("Players")
local MarketplaceService = game:GetService("MarketplaceService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage:WaitForChild("Config"))
local Remotes = require(ReplicatedStorage:WaitForChild("Remotes"))
local DataManager = require(script.Parent:WaitForChild("DataManager"))

local function setupLeaderstats(player, data)
\tlocal ls = Instance.new("Folder")
\tls.Name = "leaderstats"
\tls.Parent = player

\tlocal main = Instance.new("IntValue")
\tmain.Name = Config.MainStat
\tmain.Value = data[Config.MainStat] or 0
\tmain.Parent = ls

\tlocal prestige = Instance.new("IntValue")
\tprestige.Name = "Prestiges"
\tprestige.Value = data.Prestiges or 0
\tprestige.Parent = ls
end

local function sync(player)
\tlocal data = DataManager:Get(player)
\tif not data then return end
\tlocal ls = player:FindFirstChild("leaderstats")
\tif ls then
\t\tif ls:FindFirstChild(Config.MainStat) then ls[Config.MainStat].Value = math.floor(data[Config.MainStat] or 0) end
\t\tif ls:FindFirstChild("Prestiges") then ls.Prestiges.Value = data.Prestiges or 0 end
\tend
\tRemotes.Sync:FireClient(player, {
\t\t[Config.MainStat] = data[Config.MainStat] or 0,
\t\tPrestiges = data.Prestiges or 0,
\t\tMultiplier = data.Multiplier or 1,
\t\tNextPrestigeCost = DataManager:PrestigeCost(data),
\t})
end

Players.PlayerAdded:Connect(function(player)
\tlocal data = DataManager:Load(player)
\tDataManager:RecalcMultiplier(data)
\tsetupLeaderstats(player, data)
\ttask.delay(1, function()
\t\tif player.Parent then sync(player) end
\tend)
end)

Players.PlayerRemoving:Connect(function(player)
\tDataManager:Release(player)
end)

for _, p in ipairs(Players:GetPlayers()) do
\tlocal data = DataManager:Load(p)
\tDataManager:RecalcMultiplier(data)
\tsetupLeaderstats(p, data)
\ttask.delay(1, function() if p.Parent then sync(p) end end)
end

-- Main action (earn)
local lastAction = {}
Remotes.Action.OnServerEvent:Connect(function(player)
\tlocal data = DataManager:Get(player)
\tif not data then return end
\tlocal now = os.clock()
\tif now - (lastAction[player.UserId] or 0) < 0.2 then return end
\tlastAction[player.UserId] = now
\tlocal gain = math.max(1, math.floor(1 * (data.Multiplier or 1)))
\tdata[Config.MainStat] = (data[Config.MainStat] or 0) + gain
\tsync(player)
end)

-- Prestige
Remotes.Prestige.OnServerEvent:Connect(function(player)
\tlocal data = DataManager:Get(player)
\tif not data then return end
\tlocal cost = DataManager:PrestigeCost(data)
\tlocal val = data[Config.MainStat] or 0
\tif val < cost then
\t\tRemotes.Sync:FireClient(player, { Error = "Need " .. cost .. " to prestige." })
\t\treturn
\tend
\tdata.Prestiges = (data.Prestiges or 0) + 1
\tdata[Config.MainStat] = 0
\tDataManager:RecalcMultiplier(data)
\tsync(player)
end)

-- Monetization (placeholder IDs - replace with real ones)
local function ownsPass(player, passId)
\tif not passId or passId == 0 then return false end
\tlocal ok, owns = pcall(function()
\t\treturn MarketplaceService:UserOwnsGamePassAsync(player.UserId, passId)
\tend)
\treturn ok and owns == true
end

Remotes.Purchase.OnServerEvent:Connect(function(player, kind, id)
\tif kind == "pass" then
\t\tlocal passId = tonumber(id) or 0
\t\tif passId > 0 then MarketplaceService:PromptGamePassPurchase(player, passId) end
\telseif kind == "product" then
\t\tlocal productId = tonumber(id) or 0
\t\tif productId > 0 then MarketplaceService:PromptProductPurchase(player, productId) end
\tend
end)

MarketplaceService.ProcessReceipt = function(receiptInfo)
\tlocal player = Players:GetPlayerByUserId(receiptInfo.PlayerId)
\tif not player then return Enum.ProductPurchaseDecision.NotProcessedYet end
\tlocal data = DataManager:Get(player)
\tif not data then return Enum.ProductPurchaseDecision.NotProcessedYet end
\t-- Grant simple boost for any configured product (customize per ID)
\tdata[Config.MainStat] = (data[Config.MainStat] or 0) + 500
\tsync(player)
\treturn Enum.ProductPurchaseDecision.PurchaseGranted
end

-- Auto-save
task.spawn(function()
\twhile true do
\t\ttask.wait(60)
\t\tfor _, player in ipairs(Players:GetPlayers()) do
\t\t\tDataManager:Save(player)
\t\tend
\tend
end)

game:BindToClose(function()
\tfor _, player in ipairs(Players:GetPlayers()) do
\t\tDataManager:Save(player)
\tend
end)

print("[${name}] Server started")
`,
  });

  // Client
  files.push({
    path: "StarterPlayer/StarterPlayerScripts/ClientMain.client.lua",
    content: `-- StarterPlayerScripts/ClientMain
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local Remotes = require(ReplicatedStorage:WaitForChild("Remotes"))

local state = { [Config.MainStat] = 0, Prestiges = 0, Multiplier = 1, NextPrestigeCost = 250 }

local screen = Instance.new("ScreenGui")
screen.Name = "MainHud"
screen.ResetOnSpawn = false
screen.Parent = playerGui

local frame = Instance.new("Frame")
frame.Size = UDim2.new(0, 320, 0, 190)
frame.Position = UDim2.new(0, 20, 0.5, -95)
frame.BackgroundColor3 = Color3.fromRGB(18, 18, 24)
frame.BorderSizePixel = 0
frame.Parent = screen
Instance.new("UICorner", frame).CornerRadius = UDim.new(0, 14)
local stroke = Instance.new("UIStroke", frame)
stroke.Color = Color3.fromRGB(100, 80, 160)

local title = Instance.new("TextLabel")
title.Size = UDim2.new(1, -24, 0, 28)
title.Position = UDim2.new(0, 12, 0, 10)
title.BackgroundTransparency = 1
title.Text = Config.GameName
title.Font = Enum.Font.GothamBold
title.TextSize = 16
title.TextColor3 = Color3.fromRGB(200, 180, 255)
title.TextXAlignment = Enum.TextXAlignment.Left
title.Parent = frame

local stats = Instance.new("TextLabel")
stats.Size = UDim2.new(1, -24, 0, 50)
stats.Position = UDim2.new(0, 12, 0, 42)
stats.BackgroundTransparency = 1
stats.Font = Enum.Font.GothamMedium
stats.TextSize = 14
stats.TextColor3 = Color3.fromRGB(235, 235, 240)
stats.TextXAlignment = Enum.TextXAlignment.Left
stats.TextYAlignment = Enum.TextYAlignment.Top
stats.Parent = frame

local function makeButton(text, y, color)
\tlocal b = Instance.new("TextButton")
\tb.Size = UDim2.new(1, -24, 0, 36)
\tb.Position = UDim2.new(0, 12, 0, y)
\tb.BackgroundColor3 = color
\tb.Text = text
\tb.Font = Enum.Font.GothamBold
\tb.TextSize = 14
\tb.TextColor3 = Color3.fromRGB(15, 10, 25)
\tb.BorderSizePixel = 0
\tb.Parent = frame
\tInstance.new("UICorner", b).CornerRadius = UDim.new(0, 10)
\treturn b
end

local actionBtn = makeButton("Earn " .. Config.MainStat .. " (E)", 98, Color3.fromRGB(180, 150, 255))
local prestigeBtn = makeButton("Prestige", 142, Color3.fromRGB(120, 220, 200))

local function render()
\tlocal val = state[Config.MainStat] or 0
\tstats.Text = string.format("%s: %s\\nPrestiges: %d (x%.1f)", Config.MainStat, tostring(val), state.Prestiges or 0, state.Multiplier or 1)
\tprestigeBtn.Text = "Prestige (Cost: " .. tostring(state.NextPrestigeCost or 0) .. ")"
end

actionBtn.MouseButton1Click:Connect(function()
\tRemotes.Action:FireServer()
end)
prestigeBtn.MouseButton1Click:Connect(function()
\tRemotes.Prestige:FireServer()
end)

UserInputService.InputBegan:Connect(function(input, gp)
\tif gp then return end
\tif input.KeyCode == Enum.KeyCode.E then
\t\tRemotes.Action:FireServer()
\tend
end)

Remotes.Sync.OnClientEvent:Connect(function(payload)
\tif type(payload) ~= "table" then return end
\tfor k,v in pairs(payload) do state[k] = v end
\tif payload.Error then
\t\tstats.Text = tostring(payload.Error)
\t\ttask.delay(1.5, render)
\t\treturn
\tend
\trender()
end)

render()
print("[${name}] Client ready")
`,
  });

  // Map builder
  files.push({
    path: "ServerScriptService/MapBuilder.server.lua",
    content: `-- ServerScriptService/MapBuilder
-- Builds a starter map into Workspace/GeneratedMap (run once in Studio Command Bar for edit-mode persistence,
-- or let it run on first server start).
local Workspace = game:GetService("Workspace")
local Lighting = game:GetService("Lighting")

if Workspace:FindFirstChild("GeneratedMap") then
\tprint("[MapBuilder] Map already exists, skipping.")
\treturn
end

local map = Instance.new("Folder")
map.Name = "GeneratedMap"
map.Parent = Workspace

local function part(props)
\tlocal p = Instance.new("Part")
\tp.Anchored = true
\tp.TopSurface = Enum.SurfaceType.Smooth
\tp.BottomSurface = Enum.SurfaceType.Smooth
\tfor k,v in pairs(props) do p[k] = v end
\tif not p.Parent then p.Parent = map end
\treturn p
end

local function model(name, parent)
\tlocal m = Instance.new("Model")
\tm.Name = name
\tm.Parent = parent or map
\treturn m
end

local function makeSign(text, pos, parent)
\tlocal b = part({Name="Sign", Size=Vector3.new(10,5,1), Position=pos, Color=Color3.fromRGB(50,40,70), Material=Enum.Material.SmoothPlastic, Parent=parent or map})
\tlocal sg = Instance.new("SurfaceGui", b)
\tsg.Face = Enum.NormalId.Front
\tlocal tl = Instance.new("TextLabel", sg)
\ttl.Size = UDim2.new(1,0,1,0)
\ttl.BackgroundTransparency = 1
\ttl.TextScaled = true
\ttl.Font = Enum.Font.GothamBold
\ttl.TextColor3 = Color3.fromRGB(255,255,255)
\ttl.Text = text
\treturn b
end

-- Ground
part({Name="Baseplate", Size=Vector3.new(400,2,400), Position=Vector3.new(0,-1,0), Color=Color3.fromRGB(60,60,80), Material=Enum.Material.SmoothPlastic})

-- Spawn
local spawn = Instance.new("SpawnLocation")
spawn.Name = "MainSpawn"
spawn.Size = Vector3.new(12,1,12)
spawn.Position = Vector3.new(0,1,0)
spawn.Anchored = true
spawn.Material = Enum.Material.Neon
spawn.Color = Color3.fromRGB(120, 90, 255)
spawn.Parent = map

makeSign(${luaString(name)}, Vector3.new(0,8,-20), map)

-- Central platform
local hub = model("Hub")
part({Name="HubFloor", Size=Vector3.new(60,2,60), Position=Vector3.new(0,0,0), Color=Color3.fromRGB(40,40,55), Material=Enum.Material.SmoothPlastic, Parent=hub})

-- Props: crystals/pillars
local props = model("Props")
local positions = {
\tVector3.new(-40,4,-40), Vector3.new(40,4,-40), Vector3.new(-40,4,40), Vector3.new(40,4,40),
\tVector3.new(-80,4,0), Vector3.new(80,4,0), Vector3.new(0,4,-80), Vector3.new(0,4,80)
}
for i,pos in ipairs(positions) do
\tlocal p = part({Name="Crystal"..i, Size=Vector3.new(4,10,4), Position=pos, Color=Color3.fromRGB(130, 90, 255), Material=Enum.Material.Neon, Parent=props})
\tp.Orientation = Vector3.new(0, i*20, 0)
end

-- Collectible zones
local zones = model("Zones")
for i=1,6 do
\tlocal angle = (i/6)*math.pi*2
\tlocal x = math.cos(angle)*55
\tlocal z = math.sin(angle)*55
\tlocal pad = part({Name="ZonePad"..i, Size=Vector3.new(14,1,14), Position=Vector3.new(x,1.2,z), Color=Color3.fromRGB(80, 200, 255), Material=Enum.Material.Neon, Parent=zones, Transparency=0.2})
\tmakeSign("ZONE "..i, Vector3.new(x,6,z-6), zones)
end

-- Shop area
local shop = model("ShopArea")
part({Name="ShopFloor", Size=Vector3.new(30,1,24), Position=Vector3.new(-70,0.5,0), Color=Color3.fromRGB(70,50,90), Material=Enum.Material.SmoothPlastic, Parent=shop})
part({Name="ShopWall", Size=Vector3.new(30,12,1), Position=Vector3.new(-70,6,-12), Color=Color3.fromRGB(55,40,75), Material=Enum.Material.SmoothPlastic, Parent=shop})
makeSign("SHOP", Vector3.new(-70,8,-11.3), shop)

Lighting.Ambient = Color3.fromRGB(120,120,140)
Lighting.OutdoorAmbient = Color3.fromRGB(120,120,140)
Lighting.ClockTime = 18
Lighting.Brightness = 2

print("[MapBuilder] Map created for ${name}")
`,
  });

  // README
  files.push({
    path: "README.md",
    content: `# ${name}

Generated Roblox game project (${config.genre}).

## What's included
- ReplicatedStorage/Config.lua
- ReplicatedStorage/Remotes.lua
- ServerScriptService/DataManager.module.lua
- ServerScriptService/MainServer.server.lua
- ServerScriptService/MapBuilder.server.lua
- StarterPlayer/StarterPlayerScripts/ClientMain.client.lua

## Setup in Roblox Studio
1. Create/open a place in Roblox Studio.
2. Copy the files into matching services/folders.
3. For the map: run \`ServerScriptService/MapBuilder.server.lua\` logic in Command Bar (edit mode) or let it run once on Play.
4. Replace Game Pass / Dev Product IDs in \`ReplicatedStorage/Config.lua\`.
5. Press Play to test.

## Notes
- DataStore saving works in published Roblox games (Studio API access may need to be enabled).
- Monetization IDs are placeholders.
`,
  });

  const validation = [
    { name: "Config module", ok: files.some(f=>f.path.endsWith("Config.lua")), detail: "Config.lua generated" },
    { name: "Remotes module", ok: files.some(f=>f.path.endsWith("Remotes.lua")), detail: "Remotes.lua generated" },
    { name: "Server main script", ok: files.some(f=>f.path.includes("MainServer")), detail: "MainServer.server.lua generated" },
    { name: "Client script", ok: files.some(f=>f.path.includes("ClientMain")), detail: "ClientMain.client.lua generated" },
    { name: "Data manager", ok: files.some(f=>f.path.includes("DataManager")), detail: "DataManager.module.lua generated" },
    { name: "Map builder", ok: files.some(f=>f.path.includes("MapBuilder")), detail: "MapBuilder.server.lua generated" },
    { name: "Monetization hooks", ok: files.some(f=>f.content.includes("MarketplaceService")), detail: "MarketplaceService wired (placeholder IDs)" },
    { name: "Leaderstats", ok: files.some(f=>f.content.includes("leaderstats")), detail: "Leaderstats created" },
  ];

  return {
    id: uid(),
    createdAt: new Date().toISOString(),
    config,
    files,
    summary: `Generated ${files.length} files for a ${config.genre} game named "${name}".`,
    validation,
  };
}
