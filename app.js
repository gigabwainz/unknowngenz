/**
 * UnknownGenz - client-side viral Roblox game generator
 * Generates a viral Roblox game blueprint + starter Lua scripts from a prompt.
 */

(() => {
  // ---------- DOM ----------
  const ideaInput = document.getElementById('ideaInput');
  const buildBtn = document.getElementById('buildBtn');
  const resetBtn = document.getElementById('resetBtn');
  const outputSection = document.getElementById('outputSection');
  const outputEyebrow = document.getElementById('outputEyebrow');
  const outputTitle = document.getElementById('outputTitle');
  const statusDot = document.getElementById('statusDot');
  const outputPlaceholder = document.getElementById('outputPlaceholder');
  const result = document.getElementById('result');
  const gameNameEl = document.getElementById('gameName');
  const gamePitchEl = document.getElementById('gamePitch');
  const genreRow = document.getElementById('genreRow');
  const viralHookEl = document.getElementById('viralHook');
  const hookList = document.getElementById('hookList');
  const loopList = document.getElementById('loopList');
  const moneyList = document.getElementById('moneyList');
  const paidItemsEl = document.getElementById('paidItems');
  const codeBlock = document.getElementById('codeBlock');
  const codeFileName = document.getElementById('codeFileName');
  const copyBtn = document.getElementById('copyBtn');
  const scrollToBuilder = document.getElementById('scrollToBuilder');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const stepOrder = ['idea', 'design', 'script', 'polish'];
  let currentPlan = null;
  let currentTab = 'server';
  let isBuilding = false;

  // ---------- Utilities ----------
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function titleCase(str) {
    return str.replace(/\b\w/g, c => c.toUpperCase()).replace(/\s+/g, ' ').trim();
  }

  function cleanIdea(raw) {
    return raw.replace(/\s+/g, ' ').trim();
  }

  function extractName(idea) {
    // Try to pull a quoted name or a "called X" / "named X"
    const quoted = idea.match(/["“]([^"”]{3,40})["”]/);
    if (quoted) return quoted[1].trim();
    const named = idea.match(/(?:called|named|title[d]?)\s+([A-Za-z0-9][A-Za-z0-9 ':-]{2,35})/i);
    if (named) return named[1].trim();

    // Build a name from genre + a keyword
    const genre = detectGenre(idea);
    const themes = extractThemes(idea);
    const noun = themes.find(t => !/game|roblox|make|build|where|players|with|and|the|for|you|can|let|like/i.test(t));
    if (noun) {
      const base = titleCase(noun);
      const suffixes = {
        simulator: ['Simulator', 'Sim', 'World'],
        tycoon: ['Tycoon', 'Empire', 'Factory'],
        obby: ['Obby', 'Tower', 'Run'],
        horror: ['Horror', 'Escape', 'Nightmare'],
        survival: ['Survival', 'Showdown', 'Mayhem'],
        rpg: ['Quest', 'Legends', 'RPG'],
        shooter: ['Blaster', 'Arena', 'Strike'],
        racing: ['Racers', 'Rush', 'Speedway'],
        roleplay: ['Life', 'Roleplay', 'World'],
        fighting: ['Battlegrounds', 'Brawl', 'Fighters'],
        default: ['Adventures', 'World', 'Rush']
      };
      const pool = suffixes[genre.key] || suffixes.default;
      return `${base} ${pick(pool)}`;
    }
    return genre.defaultName;
  }

  function extractThemes(idea) {
    const stop = new Set(['make','a','an','the','where','with','and','or','to','for','in','of','that','you','can','let','me','my','i','it','is','be','on','up','as','by','but','like','game','roblox','players','player','new','get','have','make','build','create']);
    return idea
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !stop.has(w));
  }

  // ---------- Genre detection ----------
  function detectGenre(idea) {
    const s = idea.toLowerCase();
    if (/tower defense|\btd\b/.test(s)) return { key: 'simulator', defaultName: 'Tower Defense Tycoon' };
    const rules = [
      { key: 'obby',      test: /obby|parkour|tower|stage|jump|platformer/, defaultName: 'Tower of Chaos' },
      { key: 'tycoon',    test: /tycoon|factory|restaurant|business|empire|build.*(base|shop|store)|steal|brainrot|meme.*base|base.*steal/, defaultName: 'Mega Tycoon' },
      { key: 'horror',    test: /horror|scary|monster|escape|survive.*(night|monster)|creepy|haunted|maze/, defaultName: 'Midnight Escape' },
      { key: 'survival',  test: /survival|last one|battle royale|shrinking|island|zombie|apocalypse|disaster/, defaultName: 'Last One Standing' },
      { key: 'racing',    test: /race|racing|car|drive|driving|speedway|vehicle/, defaultName: 'Turbo Racers' },
      { key: 'shooting',  test: /shooter|gun|fps|shoot|weapon|blaster|pvp arena/, defaultName: 'Blaster Arena' },
      { key: 'roleplay',  test: /roleplay|\brp\b|cafe|school|city|life|job|adopt|hangout/, defaultName: 'Dream Life RP' },
      { key: 'fighting',  test: /fight|battleground|combat|sword|ninja|warrior|arena/, defaultName: 'Battle Arena' },
      { key: 'simulator', test: /simulator|\bsim\b|click|clicker|hatch|pet|prestige|collect.*(coin|gem|power)|rng|luck|aura|roll|tower defense|td|merge|summon/, defaultName: 'Power Simulator' },
    ];
    for (const r of rules) {
      if (r.test.test(s)) return r;
    }
    return { key: 'simulator', defaultName: 'Viral Simulator', fallback: true };
  }

  function hasAny(idea, words) {
    const s = idea.toLowerCase();
    return words.some(w => s.includes(w));
  }

  function extractFeatureFlags(idea) {
    const s = idea.toLowerCase();
    return {
      pets: /pet|hatch|egg|companion/.test(s),
      prestige: /prestige|prestige|reset/.test(s),
      pvp: /pvp|fight|battle|arena|kill/.test(s),
      tycoon: /tycoon|factory|upgrade|machine|worker|hire/.test(s),
      obby: /obby|stage|parkour|jump|checkpoint/.test(s),
      horror: /horror|monster|scary|escape|haunted/.test(s),
      rounds: /round|timer|last one|survive/.test(s),
      leaderboards: /leaderboard|rank|top|compete|win streak/.test(s),
      currency: /coin|cash|gem|money|gold|strength|power|point/.test(s),
      worlds: /world|island|zone|unlock|area|map/.test(s),
      trading: /trad/.test(s),
      codes: /code/.test(s),
    };
  }

  // ---------- Plan builder ----------
  function buildPlan(rawIdea) {
    const idea = cleanIdea(rawIdea);
    const genre = detectGenre(idea);
    const flags = extractFeatureFlags(idea);
    const name = extractName(idea);
    const themes = extractThemes(idea);
    const mainTheme = themes.find(t => t.length > 3) || 'epic';

    const plan = {
      idea,
      genre: genre.key,
      name,
      pitch: '',
      viralHook: '',
      hooks: [],
      loop: [],
      monetization: [],
      paidItems: [],
      tags: [],
      serverScript: '',
      clientScript: '',
      worldScript: ''
    };

    // Genre-specific content
    const builders = {
      simulator: buildSimulator,
      tycoon: buildTycoon,
      obby: buildObby,
      horror: buildHorror,
      survival: buildSurvival,
      racing: buildRacing,
      shooting: buildShooter,
      roleplay: buildRoleplay,
      fighting: buildFighting
    };

    const builder = builders[genre.key] || buildSimulator;
    builder(plan, idea, flags, mainTheme);

    // If user mentioned specific extras not covered, weave them in
    if (flags.pets && !plan.tags.includes('Pets')) plan.tags.push('Pets');
    if (flags.prestige && !plan.tags.includes('Prestiges')) plan.tags.push('Prestiges');
    if (flags.pvp && !plan.tags.includes('PvP')) plan.tags.push('PvP');
    if (flags.trading && !plan.hooks.some(h => h.toLowerCase().includes('trad'))) {
      plan.hooks.push('Trading lets players flex rare items and brings friends in to compare collections.');
    }

    // Ensure we always have the basics
    if (!plan.monetization.some(m => m.toLowerCase().includes('gamepass'))) {
      plan.monetization.push('Gamepass: "2x Boost" (149 Robux) — a permanent multiplier that feels worth it without breaking balance.');
    }
    if (!plan.monetization.some(m => m.toLowerCase().includes('starter'))) {
      plan.monetization.push('Dev product: Starter Pack (99 Robux) — a small jump-start for new players who want to catch up fast.');
    }

    // Ensure paid items exist
    if (!plan.paidItems || plan.paidItems.length === 0) {
      const currencyGuess = hasAny(idea, ['strength','muscle','power']) ? 'Strength'
        : hasAny(idea, ['coin','gold','cash']) ? 'Cash'
        : hasAny(idea, ['gem','diamond','crystal']) ? 'Gems'
        : 'Coins';
      plan.paidItems = defaultPaidItems(currencyGuess);
    }

    // Inject monetization wiring into scripts
    plan.serverScript = injectServerMonetization(plan);
    plan.clientScript = injectClientMonetization(plan);

    plan.worldScript = buildWorld(plan, idea, flags, mainTheme);
    plan.allInOne = buildAllInOne(plan);
    return plan;
  }

  function buildSimulator(plan, idea, flags, theme) {
    const isRng = hasAny(idea, ['rng','luck','roll','aura','rare pull']);
    const isTd = hasAny(idea, ['tower defense',' td','defend waves','summon unit','merge unit']);
    const isClicker = hasAny(idea, ['clicker','click','tap']);
    const currency = isRng ? 'Luck'
      : isTd ? 'Gems'
      : hasAny(idea, ['strength','muscle','power']) ? 'Strength'
      : hasAny(idea, ['coin','gold','cash']) ? 'Coins'
      : hasAny(idea, ['gem','diamond','crystal']) ? 'Gems'
      : hasAny(idea, ['click','tap']) ? 'Clicks'
      : 'Power';
    const action = hasAny(idea, ['click','tap']) ? 'click' : hasAny(idea, ['train','lift']) ? 'train' : 'grind';
    const themeWord = titleCase(theme);

    if (isRng) {
      plan.pitch = `An RNG luck game where players roll for rare auras/items, stack luck boosts, and flex ultra-rare pulls. The thrill of the next roll makes it insanely replayable and clip-worthy.`;
      plan.viralHook = `Rare pulls create instant hype moments. Players screenshot/flex rares, which pulls their friends in.`;
      plan.loop = [
        'Roll for a random aura/item.',
        'Equip or sell what you get and boost your luck.',
        'Unlock new zones and crafting upgrades.',
        'Chase rarer pulls and show them off.',
        'Trade/flex with friends and repeat.'
      ];
      plan.tags = ['RNG', 'Luck', 'Collecting', 'Trading'];
    } else if (isTd) {
      plan.pitch = `A tower defense game where players summon units, merge/upgrades them, and survive waves for rewards. Simple to start, deep to optimize — perfect for "one more wave" sessions.`;
      plan.viralHook = `Big wave clears and rare unit pulls make satisfying clips. Progression and map unlocks keep players grinding.`;
      plan.loop = [
        'Summon units and place your defense.',
        'Survive waves to earn gems/cash.',
        'Merge and upgrade units for stronger builds.',
        'Unlock new maps and harder modes.',
        'Show off rare units and compete with friends.'
      ];
      plan.tags = ['Tower Defense', 'Units', 'Waves', 'Upgrades'];
    } else {
      plan.pitch = `A ${themeWord.toLowerCase()}-themed simulator where players ${action} to earn ${currency.toLowerCase()}, unlock new zones, and chase bigger multipliers. Simple to learn, addictive to master — built for "one more prestige" sessions.`;
    }
    if (!plan.viralHook) plan.viralHook = `The ${currency.toLowerCase()} number goes up fast, and every prestige makes the next run feel insanely powerful.`;
    if (!plan.hooks.length) plan.hooks = [
      `Big number pops and satisfying feedback on every ${action} — perfect for short-form clips.`,
      `Prestiges reset progress but multiply gains, so players always have a fresh goal within reach.`,
      `New zones/worlds unlock visibly, giving players something to flex and friends something to chase.`,
      `Leaderboards + rare rewards create social pressure and replayability.`
    ];
    if (!plan.loop.length) plan.loop = [
      `${titleCase(action)} to earn ${currency.toLowerCase()}.`,
      `Spend ${currency.toLowerCase()} on upgrades and unlocks.`,
      `Hatch/buy boosts or pets to multiply gains.`,
      `Prestige for permanent multipliers and new zones.`,
      `Show off progress, compete on leaderboards, repeat.`
    ];
    if (!plan.monetization.length) plan.monetization = [
      `Gamepass: 2x ${currency} (149 Robux) — permanent, feels good value.`,
      `Gamepass: Auto-${titleCase(action)} (199 Robux) — huge QoL, great for retention.`,
      `Dev product: +500 ${currency} boost (49 Robux) — cheap impulse buy for new players.`,
      `Dev product: Lucky Egg / Rare Boost (99 Robux) — a fun gamble moment.`
    ];
    if (!plan.tags.length) plan.tags = ['Simulator', 'Progression', 'Leaderstats', 'Prestiges'];

    plan.serverScript = `-- ServerScriptService/GameServer.lua
-- ${plan.name} | Core server logic
-- Drop this in ServerScriptService as a Script

local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local SAVE_KEY = "${plan.name.replace(/[^A-Za-z0-9]/g,'')}_v1"
local store = DataStoreService:GetDataStore(SAVE_KEY)

-- RemoteEvents (created automatically)
local remotes = Instance.new("Folder")
remotes.Name = "Remotes"
remotes.Parent = ReplicatedStorage

local function makeRemote(name)
\tlocal re = Instance.new("RemoteEvent")
\tre.Name = name
\tre.Parent = remotes
\treturn re
end

local ActionEvent = makeRemote("Action")        -- client -> server: do the main action
local PrestigeEvent = makeRemote("Prestige")      -- client -> server: request prestige
local UpdateEvent  = makeRemote("Update")       -- server -> client: push stats

local DEFAULTS = {
\t${currency} = 0,
\tPrestiges = 0,
\tMultiplier = 1,
\tBest = 0,
}

local function getMultiplier(prestiges)
\t-- Each prestige gives +50% multiplier (tweak to taste)
\treturn 1 + (prestiges * 0.5)
end

local function prestigeCost(prestiges)
\t-- Cost scales up. Early prestiges are quick to hook players.
\treturn math.floor(100 * ((prestiges + 1) ^ 1.6))
end

local function loadData(player)
\tlocal ok, data = pcall(function()
\t\treturn store:GetAsync("Player_" .. player.UserId)
\tend)
\tif ok and type(data) == "table" then
\t\tfor k, v in pairs(DEFAULTS) do
\t\t\tif data[k] == nil then data[k] = v end
\t\tend
\t\treturn data
\tend
\t-- Fresh player or store unavailable: return defaults
\tlocal copy = {}
\tfor k, v in pairs(DEFAULTS) do copy[k] = v end
\treturn copy
end

local function saveData(player, data)
\tpcall(function()
\t\tstore:SetAsync("Player_" .. player.UserId, data)
\tend)
end

local session = {} -- [player] = data

local function setupLeaderstats(player, data)
\tlocal ls = Instance.new("Folder")
\tls.Name = "leaderstats"
\tls.Parent = player

\tlocal currencyVal = Instance.new("IntValue")
\tcurrencyVal.Name = "${currency}"
\tcurrencyVal.Value = data.${currency}
\tcurrencyVal.Parent = ls

\tlocal prestigeVal = Instance.new("IntValue")
\tprestigeVal.Name = "Prestiges"
\tprestigeVal.Value = data.Prestiges
\tprestigeVal.Parent = ls

\treturn ls
end

local function sync(player)
\tlocal data = session[player]
\tif not data then return end
\tlocal ls = player:FindFirstChild("leaderstats")
\tif ls then
\t\tlocal c = ls:FindFirstChild("${currency}")
\t\tlocal r = ls:FindFirstChild("Prestiges")
\t\tif c then c.Value = data.${currency} end
\t\tif r then r.Value = data.Prestiges end
\tend
\tUpdateEvent:FireClient(player, {
\t\t${currency} = data.${currency},
\t\tPrestiges = data.Prestiges,
\t\tMultiplier = data.Multiplier,
\t\tNextPrestigeCost = prestigeCost(data.Prestiges),
\t})
end

Players.PlayerAdded:Connect(function(player)
\tlocal data = loadData(player)
\tdata.Multiplier = getMultiplier(data.Prestiges)
\tsession[player] = data
\tsetupLeaderstats(player, data)
\t-- Small delay so client listeners are ready
\ttask.delay(1, function()
\t\tif player.Parent then sync(player) end
\tend)
end)

Players.PlayerRemoving:Connect(function(player)
\tlocal data = session[player]
\tif data then
\t\tsaveData(player, data)
\t\tsession[player] = nil
\tend
end)

-- Main action: earn currency (with a simple server-side cooldown)
local lastAction = {} -- [userId] = tick()

ActionEvent.OnServerEvent:Connect(function(player)
\tlocal data = session[player]
\tif not data then return end

\tlocal now = tick()
\tlocal last = lastAction[player.UserId] or 0
\tif now - last < 0.25 then return end -- basic anti-spam
\tlastAction[player.UserId] = now

\tlocal gain = math.floor(1 * data.Multiplier)
\tdata.${currency} = data.${currency} + gain
\tif data.${currency} > data.Best then data.Best = data.${currency} end
\tsync(player)
end)

PrestigeEvent.OnServerEvent:Connect(function(player)
\tlocal data = session[player]
\tif not data then return end

\tlocal cost = prestigeCost(data.Prestiges)
\tif data.${currency} < cost then
\t\t-- Not enough: tell client
\t\tUpdateEvent:FireClient(player, { Error = "Need " .. cost .. " ${currency.toLowerCase()} to prestige!" })
\t\treturn
\tend

\tdata.Prestiges = data.Prestiges + 1
\tdata.${currency} = 0
\tdata.Multiplier = getMultiplier(data.Prestiges)
\tsync(player)
end)

-- Auto-save loop
task.spawn(function()
\twhile true do
\t\ttask.wait(60)
\t\tfor player, data in pairs(session) do
\t\t\tif player.Parent then
\t\t\t\tsaveData(player, data)
\t\t\tend
\t\tend
\tend
end)

game:BindToClose(function()
\tfor player, data in pairs(session) do
\t\tsaveData(player, data)
\tend
end)

print("[${plan.name}] Server ready.")`;

    plan.clientScript = `-- StarterPlayerScripts/GameClient.lua
-- ${plan.name} | Client UI + input
-- Drop this in StarterPlayer > StarterPlayerScripts as a LocalScript

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")
local remotes = ReplicatedStorage:WaitForChild("Remotes")

local ActionEvent = remotes:WaitForChild("Action")
local PrestigeEvent = remotes:WaitForChild("Prestige")
local UpdateEvent = remotes:WaitForChild("Update")

local state = { ${currency} = 0, Prestiges = 0, Multiplier = 1, NextPrestigeCost = 100 }

-- Simple UI
local screen = Instance.new("ScreenGui")
screen.Name = "${plan.name.replace(/[^A-Za-z0-9]/g,'')}UI"
screen.ResetOnSpawn = false
screen.Parent = playerGui

local frame = Instance.new("Frame")
frame.Size = UDim2.new(0, 320, 0, 180)
frame.Position = UDim2.new(0, 20, 0.5, -90)
frame.BackgroundColor3 = Color3.fromRGB(20, 26, 22)
frame.BorderSizePixel = 0
frame.Parent = screen
Instance.new("UICorner", frame).CornerRadius = UDim.new(0, 14)

local stroke = Instance.new("UIStroke", frame)
stroke.Color = Color3.fromRGB(70, 100, 80)
stroke.Thickness = 1

local title = Instance.new("TextLabel")
title.Size = UDim2.new(1, -24, 0, 30)
title.Position = UDim2.new(0, 12, 0, 12)
title.BackgroundTransparency = 1
title.Text = "${plan.name}"
title.TextColor3 = Color3.fromRGB(182, 240, 156)
title.Font = Enum.Font.GothamBold
title.TextSize = 16
title.TextXAlignment = Enum.TextXAlignment.Left
title.Parent = frame

local statsLabel = Instance.new("TextLabel")
statsLabel.Size = UDim2.new(1, -24, 0, 52)
statsLabel.Position = UDim2.new(0, 12, 0, 44)
statsLabel.BackgroundTransparency = 1
statsLabel.Text = "${currency}: 0\\nPrestiges: 0 (x1)"
statsLabel.TextColor3 = Color3.fromRGB(230, 240, 232)
statsLabel.Font = Enum.Font.GothamMedium
statsLabel.TextSize = 14
statsLabel.TextXAlignment = Enum.TextXAlignment.Left
statsLabel.TextYAlignment = Enum.TextYAlignment.Top
statsLabel.Parent = frame

local function makeButton(text, y, color)
\tlocal btn = Instance.new("TextButton")
\tbtn.Size = UDim2.new(1, -24, 0, 36)
\tbtn.Position = UDim2.new(0, 12, 0, y)
\tbtn.BackgroundColor3 = color
\tbtn.Text = text
\tbtn.TextColor3 = Color3.fromRGB(18, 48, 26)
\tbtn.Font = Enum.Font.GothamBold
\tbtn.TextSize = 14
\tbtn.AutoButtonColor = true
\tbtn.Parent = frame
\tInstance.new("UICorner", btn).CornerRadius = UDim.new(0, 10)
\treturn btn
end

local actionBtn = makeButton("${titleCase(action)} (+1 ${currency.toLowerCase()})", 100, Color3.fromRGB(182, 240, 156))
local prestigeBtn = makeButton("Prestige (cost: 100)", 142, Color3.fromRGB(140, 200, 170))

local function render()
\tstatsLabel.Text = string.format("${currency}: %d\\nPrestiges: %d (x%.1f multiplier)", state.${currency} or 0, state.Prestiges or 0, state.Multiplier or 1)
\tprestigeBtn.Text = string.format("Prestige (cost: %d)", state.NextPrestigeCost or 100)
end

actionBtn.MouseButton1Click:Connect(function()
\tActionEvent:FireServer()
end)

prestigeBtn.MouseButton1Click:Connect(function()
\tPrestigeEvent:FireServer()
end)

-- Optional: press E to ${action}
UserInputService.InputBegan:Connect(function(input, gp)
\tif gp then return end
\tif input.KeyCode == Enum.KeyCode.E then
\t\tActionEvent:FireServer()
\tend
end)

UpdateEvent.OnClientEvent:Connect(function(payload)
\tif typeof(payload) ~= "table" then return end
\tfor k, v in pairs(payload) do
\t\tstate[k] = v
\tend
\trender()
end)

render()
print("[${plan.name}] Client ready. Press E or click the button to ${action}!")`;
  }

  function buildTycoon(plan, idea, flags, theme) {
    const product = hasAny(idea, ['pizza']) ? 'Pizza' : hasAny(idea, ['burger']) ? 'Burgers' : hasAny(idea, ['car']) ? 'Cars' : hasAny(idea, ['military','army']) ? 'Weapons' : titleCase(theme);
    plan.pitch = `A ${product.toLowerCase()} tycoon where players build up their base, unlock upgrades, and earn cash faster with every tier. The progression is visible, satisfying, and perfect for flexing your empire to friends.`;
    plan.viralHook = `Watching your base grow from nothing to a money-printing machine is insanely satisfying — and friends can see it happen live.`;
    plan.hooks = [
      `Visible base growth gives a constant sense of progress and a great "before/after" clip.`,
      `Tier unlocks create natural goals: "just one more upgrade."`,
      `Prestige/expand mechanics let players restart stronger and chase bigger bases.`,
      `Leaderboards and visiting friends' bases add social flex and competition.`
    ];
    plan.loop = [
      `Claim a plot and start generating cash.`,
      `Buy droppers/upgrades to increase income.`,
      `Unlock new areas and better machines.`,
      `Prestige for multipliers and prestige items.`,
      `Show off your base and compete with friends.`
    ];
    plan.monetization = [
      `Gamepass: 2x Cash (149 Robux) — permanent income boost.`,
      `Gamepass: Auto-Collect (99 Robux) — quality of life that players love.`,
      `Dev product: Cash Bundle (79 Robux) — quick catch-up for new players.`,
      `Gamepass: VIP Area (249 Robux) — exclusive room/gear for status.`
    ];
    plan.tags = ['Tycoon', 'Upgrades', 'Cash', 'Prestiges'];

    plan.serverScript = `-- ServerScriptService/TycoonServer.lua
-- ${plan.name} | Tycoon core server
-- Drop this in ServerScriptService as a Script

local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local SAVE_KEY = "${plan.name.replace(/[^A-Za-z0-9]/g,'')}_v1"
local store = DataStoreService:GetDataStore(SAVE_KEY)

local remotes = Instance.new("Folder")
remotes.Name = "Remotes"
remotes.Parent = ReplicatedStorage

local function makeRemote(name)
\tlocal r = Instance.new("RemoteEvent")
\tr.Name = name
\tr.Parent = remotes
\treturn r
end

local CollectEvent = makeRemote("Collect")
local UpgradeEvent = makeRemote("Upgrade")
local PrestigeEvent = makeRemote("Prestige")
local UpdateEvent  = makeRemote("Update")

local DEFAULTS = { Cash = 0, IncomeLevel = 1, Prestiges = 0, Multiplier = 1 }

local function incomePerTick(data)
\treturn math.floor(5 * data.IncomeLevel * data.Multiplier)
end

local function upgradeCost(data)
\treturn math.floor(50 * (data.IncomeLevel ^ 1.5))
end

local function prestigeCost(data)
\treturn math.floor(5000 * ((data.Prestiges + 1) ^ 1.7))
end

local function loadData(player)
\tlocal ok, data = pcall(function() return store:GetAsync("Player_" .. player.UserId) end)
\tif ok and type(data) == "table" then
\t\tfor k,v in pairs(DEFAULTS) do if data[k] == nil then data[k] = v end end
\t\treturn data
\tend
\tlocal copy = {}
\tfor k,v in pairs(DEFAULTS) do copy[k] = v end
\treturn copy
end

local function saveData(player, data)
\tpcall(function() store:SetAsync("Player_" .. player.UserId, data) end)
end

local session = {}

local function setupLeaderstats(player, data)
\tlocal ls = Instance.new("Folder")
\tls.Name = "leaderstats"
\tls.Parent = player

\tlocal cash = Instance.new("IntValue")
\tcash.Name = "Cash"
\tcash.Value = data.Cash
\tcash.Parent = ls

\tlocal reb = Instance.new("IntValue")
\treb.Name = "Prestiges"
\treb.Value = data.Prestiges
\treb.Parent = ls
end

local function sync(player)
\tlocal data = session[player]
\tif not data then return end
\tlocal ls = player:FindFirstChild("leaderstats")
\tif ls then
\t\tls.Cash.Value = data.Cash
\t\tls.Prestiges.Value = data.Prestiges
\tend
\tUpdateEvent:FireClient(player, {
\t\tCash = data.Cash,
\t\tIncomeLevel = data.IncomeLevel,
\t\tPrestiges = data.Prestiges,
\t\tMultiplier = data.Multiplier,
\t\tIncomePerTick = incomePerTick(data),
\t\tUpgradeCost = upgradeCost(data),
\t\tPrestigeCost = prestigeCost(data),
\t})
end

Players.PlayerAdded:Connect(function(player)
\tlocal data = loadData(player)
\tdata.Multiplier = 1 + (data.Prestiges * 0.5)
\tsession[player] = data
\tsetupLeaderstats(player, data)
\ttask.delay(1, function() if player.Parent then sync(player) end end)
end)

Players.PlayerRemoving:Connect(function(player)
\tlocal data = session[player]
\tif data then saveData(player, data) session[player] = nil end
end)

CollectEvent.OnServerEvent:Connect(function(player)
\tlocal data = session[player]
\tif not data then return end
\tdata.Cash = data.Cash + incomePerTick(data)
\tsync(player)
end)

UpgradeEvent.OnServerEvent:Connect(function(player)
\tlocal data = session[player]
\tif not data then return end
\tlocal cost = upgradeCost(data)
\tif data.Cash < cost then
\t\tUpdateEvent:FireClient(player, { Error = "Not enough cash! Need $" .. cost })
\t\treturn
\tend
\tdata.Cash = data.Cash - cost
\tdata.IncomeLevel = data.IncomeLevel + 1
\tsync(player)
end)

PrestigeEvent.OnServerEvent:Connect(function(player)
\tlocal data = session[player]
\tif not data then return end
\tlocal cost = prestigeCost(data)
\tif data.Cash < cost then
\t\tUpdateEvent:FireClient(player, { Error = "Need $" .. cost .. " to prestige!" })
\t\treturn
\tend
\tdata.Prestiges = data.Prestiges + 1
\tdata.Multiplier = 1 + (data.Prestiges * 0.5)
\tdata.Cash = 0
\tdata.IncomeLevel = 1
\tsync(player)
end)

-- Passive income tick (every 2 seconds)
task.spawn(function()
\twhile true do
\t\ttask.wait(2)
\t\tfor player, data in pairs(session) do
\t\t\tif player.Parent then
\t\t\t\tdata.Cash = data.Cash + incomePerTick(data)
\t\t\t\tsync(player)
\t\t\tend
\t\tend
\tend
end)

task.spawn(function()
\twhile true do
\t\ttask.wait(60)
\t\tfor player, data in pairs(session) do
\t\t\tif player.Parent then saveData(player, data) end
\t\tend
\tend
end)

game:BindToClose(function()
\tfor player, data in pairs(session) do saveData(player, data) end
end)

print("[${plan.name}] Tycoon server ready.")`;

    plan.clientScript = `-- StarterPlayerScripts/TycoonClient.lua
-- ${plan.name} | Client UI
-- Drop this in StarterPlayer > StarterPlayerScripts as a LocalScript

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")
local remotes = ReplicatedStorage:WaitForChild("Remotes")

local CollectEvent = remotes:WaitForChild("Collect")
local UpgradeEvent = remotes:WaitForChild("Upgrade")
local PrestigeEvent = remotes:WaitForChild("Prestige")
local UpdateEvent  = remotes:WaitForChild("Update")

local state = { Cash = 0, IncomeLevel = 1, Prestiges = 0, Multiplier = 1, IncomePerTick = 5, UpgradeCost = 50, PrestigeCost = 5000 }

local screen = Instance.new("ScreenGui")
screen.Name = "TycoonUI"
screen.ResetOnSpawn = false
screen.Parent = playerGui

local frame = Instance.new("Frame")
frame.Size = UDim2.new(0, 340, 0, 220)
frame.Position = UDim2.new(0, 20, 0.5, -110)
frame.BackgroundColor3 = Color3.fromRGB(20, 26, 22)
frame.BorderSizePixel = 0
frame.Parent = screen
Instance.new("UICorner", frame).CornerRadius = UDim.new(0, 14)
local stroke = Instance.new("UIStroke", frame)
stroke.Color = Color3.fromRGB(70, 100, 80)

local title = Instance.new("TextLabel")
title.Size = UDim2.new(1, -24, 0, 28)
title.Position = UDim2.new(0, 12, 0, 12)
title.BackgroundTransparency = 1
title.Text = "${plan.name}"
title.Font = Enum.Font.GothamBold
title.TextSize = 16
title.TextColor3 = Color3.fromRGB(182, 240, 156)
title.TextXAlignment = Enum.TextXAlignment.Left
title.Parent = frame

local info = Instance.new("TextLabel")
info.Size = UDim2.new(1, -24, 0, 56)
info.Position = UDim2.new(0, 12, 0, 42)
info.BackgroundTransparency = 1
info.TextColor3 = Color3.fromRGB(230, 240, 232)
info.Font = Enum.Font.GothamMedium
info.TextSize = 14
info.TextXAlignment = Enum.TextXAlignment.Left
info.TextYAlignment = Enum.TextYAlignment.Top
info.TextWrapped = true
info.Parent = frame

local function makeButton(text, y, color)
\tlocal btn = Instance.new("TextButton")
\tbtn.Size = UDim2.new(1, -24, 0, 34)
\tbtn.Position = UDim2.new(0, 12, 0, y)
\tbtn.BackgroundColor3 = color
\tbtn.Text = text
\tbtn.TextColor3 = Color3.fromRGB(18, 48, 26)
\tbtn.Font = Enum.Font.GothamBold
\tbtn.TextSize = 13
\tbtn.Parent = frame
\tInstance.new("UICorner", btn).CornerRadius = UDim.new(0, 10)
\treturn btn
end

local collectBtn = makeButton("Collect Cash", 104, Color3.fromRGB(182, 240, 156))
local upgradeBtn = makeButton("Upgrade ( $50 )", 144, Color3.fromRGB(150, 210, 180))
local prestigeBtn = makeButton("Prestige ( $5000 )", 184, Color3.fromRGB(255, 220, 140))

local function render()
\tinfo.Text = string.format("Cash: $%d\\nIncome: $%d / tick  |  Level: %d  |  Prestiges: %d", state.Cash, state.IncomePerTick, state.IncomeLevel, state.Prestiges)
\tupgradeBtn.Text = string.format("Upgrade ( $%d )", state.UpgradeCost)
\tprestigeBtn.Text = string.format("Prestige ( $%d )", state.PrestigeCost)
end

collectBtn.MouseButton1Click:Connect(function() CollectEvent:FireServer() end)
upgradeBtn.MouseButton1Click:Connect(function() UpgradeEvent:FireServer() end)
prestigeBtn.MouseButton1Click:Connect(function() PrestigeEvent:FireServer() end)

UpdateEvent.OnClientEvent:Connect(function(payload)
\tif typeof(payload) ~= "table" then return end
\tfor k,v in pairs(payload) do state[k] = v end
\tif payload.Error then
\t\tcollectBtn.Text = payload.Error
\t\ttask.delay(1.5, function() collectBtn.Text = "Collect Cash" end)
\tend
\trender()
end)

render()
print("[${plan.name}] Client ready.")`;
  }

  function buildObby(plan, idea, flags, theme) {
    const stages = (idea.match(/(\d+)\s*(stage|level)/i) || [null, '50'])[1];
    plan.paidItems = [
      { type: 'Dev Product', name: 'Stage Skip', price: 29, id: 222222101, desc: 'Skip the stage you are stuck on.', effect: 'skip' },
      { type: 'Game Pass', name: 'Gravity Coil', price: 99, id: 111111101, desc: 'Jump higher to clear tough stages.', effect: 'coil' },
      { type: 'Game Pass', name: 'Speed Coil', price: 99, id: 111111102, desc: 'Run faster for speedruns.', effect: 'speed' },
      { type: 'Game Pass', name: 'VIP Trail', price: 149, id: 111111103, desc: 'A flashy trail to flex your clears.', effect: 'vip' },
    ];
    plan.pitch = `A ${stages}-stage obby packed with satisfying jumps, sneaky traps, and checkpoints that keep players pushing forward. Easy to start, hard to master — and hilarious to watch friends fail.`;
    plan.viralHook = `Troll moments and near-misses make this perfect for clips. Players share their fails, which brings in more players.`;
    plan.hooks = [
      `Short, punchy stages give constant "I can do one more" momentum.`,
      `Troll traps and surprise mechanics create clip-worthy rage/laugh moments.`,
      `A visible stage counter and timer make progress feel real and competitive.`,
      `Skips and coils monetize frustration without ruining the fun for free players.`
    ];
    plan.loop = [
      `Spawn and hit stage 1.`,
      `Clear stages, hit checkpoints, learn traps.`,
      `Race the timer / friends to the end.`,
      `Unlock trails or titles for finishing.`,
      `Replay for a better time or flex on friends.`
    ];
    plan.monetization = [
      `Dev product: Stage Skip (29 Robux) — cheap impulse buy when stuck.`,
      `Gamepass: Gravity Coil (99 Robux) — fun movement boost.`,
      `Gamepass: Speed Coil (99 Robux) — helps with speedruns.`,
      `Gamepass: VIP Trail (149 Robux) — cosmetic flex for finishers.`
    ];
    plan.tags = ['Obby', 'Stages', 'Checkpoints', 'Leaderstats'];

    plan.serverScript = `-- ServerScriptService/ObbyServer.lua
-- ${plan.name} | Obby server logic
-- Drop this in ServerScriptService as a Script

local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local SAVE_KEY = "${plan.name.replace(/[^A-Za-z0-9]/g,'')}_v1"
local store = DataStoreService:GetDataStore(SAVE_KEY)
local TOTAL_STAGES = ${stages}

local remotes = Instance.new("Folder")
remotes.Name = "Remotes"
remotes.Parent = ReplicatedStorage

local SkipEvent = Instance.new("RemoteEvent")
SkipEvent.Name = "SkipStage"
SkipEvent.Parent = remotes

local UpdateEvent = Instance.new("RemoteEvent")
UpdateEvent.Name = "Update"
UpdateEvent.Parent = remotes

local session = {}

local function loadData(player)
\tlocal ok, data = pcall(function() return store:GetAsync("Player_" .. player.UserId) end)
\tif ok and type(data) == "table" then return data end
\treturn { Stage = 1, BestTime = 0 }
end

local function saveData(player, data)
\tpcall(function() store:SetAsync("Player_" .. player.UserId, data) end)
end

local function setupLeaderstats(player, data)
\tlocal ls = Instance.new("Folder")
\tls.Name = "leaderstats"
\tls.Parent = player

\tlocal stage = Instance.new("IntValue")
\tstage.Name = "Stage"
\tstage.Value = data.Stage or 1
\tstage.Parent = ls

\tlocal wins = Instance.new("IntValue")
\twins.Name = "Wins"
\twins.Value = data.Wins or 0
\twins.Parent = ls
end

local function sync(player)
\tlocal data = session[player]
\tif not data then return end
\tlocal ls = player:FindFirstChild("leaderstats")
\tif ls then
\t\tls.Stage.Value = data.Stage
\t\tls.Wins.Value = data.Wins or 0
\tend
\tUpdateEvent:FireClient(player, { Stage = data.Stage, Wins = data.Wins or 0, Total = TOTAL_STAGES })
end

local function teleportToStage(player, stageNum)
\tlocal character = player.Character
\tif not character then return end
\tlocal hrp = character:FindFirstChild("HumanoidRootPart")
\tif not hrp then return end
\t-- Checkpoints should be named "Checkpoint1", "Checkpoint2", etc. in Workspace/Checkpoints
\tlocal checkpoints = workspace:FindFirstChild("Checkpoints")
\tif checkpoints then
\t\tlocal cp = checkpoints:FindFirstChild("Checkpoint" .. tostring(stageNum))
\t\tif cp and cp:IsA("BasePart") then
\t\t\thrp.CFrame = cp.CFrame + Vector3.new(0, 3, 0)
\t\tend
\tend
end

Players.PlayerAdded:Connect(function(player)
\tlocal data = loadData(player)
\tdata.Stage = math.clamp(data.Stage or 1, 1, TOTAL_STAGES)
\tdata.Wins = data.Wins or 0
\tsession[player] = data
\tsetupLeaderstats(player, data)

\tplayer.CharacterAdded:Connect(function()
\t\ttask.wait(0.5)
\t\tteleportToStage(player, session[player] and session[player].Stage or 1)
\tend)

\ttask.delay(1, function() if player.Parent then sync(player) end end)
end)

Players.PlayerRemoving:Connect(function(player)
\tlocal data = session[player]
\tif data then saveData(player, data) session[player] = nil end
end)

-- Call this when a player touches a checkpoint part
-- Example: place parts named Checkpoint1..CheckpointN in Workspace/Checkpoints
local function onCheckpointTouched(player, stageNum)
\tlocal data = session[player]
\tif not data then return end
\tif stageNum == data.Stage + 1 or (stageNum > data.Stage and stageNum <= data.Stage + 2) then
\t\tdata.Stage = stageNum
\t\tif data.Stage >= TOTAL_STAGES then
\t\t\tdata.Wins = (data.Wins or 0) + 1
\t\t\t-- Optional: reset to start for replay
\t\t\t-- data.Stage = 1
\t\tend
\t\tsync(player)
\tend
end

-- Hook up checkpoint parts automatically
local function hookCheckpoints()
\tlocal folder = workspace:FindFirstChild("Checkpoints")
\tif not folder then
\t\tfolder = Instance.new("Folder")
\t\tfolder.Name = "Checkpoints"
\t\tfolder.Parent = workspace
\t\twarn("[${plan.name}] Created Workspace/Checkpoints. Add parts named Checkpoint1, Checkpoint2, etc.")
\t\treturn
\tend
\tfor _, part in ipairs(folder:GetChildren()) do
\t\tif part:IsA("BasePart") then
\t\t\tlocal n = tonumber(part.Name:match("(%d+)"))
\t\t\tif n then
\t\t\t\tpart.Touched:Connect(function(hit)
\t\t\t\t\tlocal char = hit.Parent
\t\t\t\t\tlocal plr = char and Players:GetPlayerFromCharacter(char)
\t\t\t\t\tif plr then onCheckpointTouched(plr, n) end
\t\t\t\tend)
\t\t\tend
\t\tend
\tend
end

hookCheckpoints()

-- Dev product / skip (wire to MarketplaceService for real purchases)
SkipEvent.OnServerEvent:Connect(function(player)
\tlocal data = session[player]
\tif not data then return end
\t-- For a real game, prompt a Developer Product purchase here.
\t-- This free template simply advances one stage as a placeholder.
\tif data.Stage < TOTAL_STAGES then
\t\tdata.Stage = data.Stage + 1
\t\tsync(player)
\t\tteleportToStage(player, data.Stage)
\tend
end)

task.spawn(function()
\twhile true do
\t\ttask.wait(60)
\t\tfor player, data in pairs(session) do
\t\t\tif player.Parent then saveData(player, data) end
\t\tend
\tend
end)

game:BindToClose(function()
\tfor player, data in pairs(session) do saveData(player, data) end
end)

print("[${plan.name}] Obby server ready. Total stages:", TOTAL_STAGES)`;

    plan.clientScript = `-- StarterPlayerScripts/ObbyClient.lua
-- ${plan.name} | Client UI
-- Drop this in StarterPlayer > StarterPlayerScripts as a LocalScript

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")
local remotes = ReplicatedStorage:WaitForChild("Remotes")
local SkipEvent = remotes:WaitForChild("SkipStage")
local UpdateEvent = remotes:WaitForChild("Update")

local state = { Stage = 1, Wins = 0, Total = ${stages} }

local screen = Instance.new("ScreenGui")
screen.Name = "ObbyUI"
screen.ResetOnSpawn = false
screen.Parent = playerGui

local frame = Instance.new("Frame")
frame.Size = UDim2.new(0, 260, 0, 130)
frame.Position = UDim2.new(1, -280, 0, 20)
frame.BackgroundColor3 = Color3.fromRGB(20, 26, 22)
frame.BorderSizePixel = 0
frame.Parent = screen
Instance.new("UICorner", frame).CornerRadius = UDim.new(0, 14)
local stroke = Instance.new("UIStroke", frame)
stroke.Color = Color3.fromRGB(70, 100, 80)

local title = Instance.new("TextLabel")
title.Size = UDim2.new(1, -24, 0, 26)
title.Position = UDim2.new(0, 12, 0, 10)
title.BackgroundTransparency = 1
title.Text = "${plan.name}"
title.Font = Enum.Font.GothamBold
title.TextSize = 15
title.TextColor3 = Color3.fromRGB(182, 240, 156)
title.TextXAlignment = Enum.TextXAlignment.Left
title.Parent = frame

local label = Instance.new("TextLabel")
label.Size = UDim2.new(1, -24, 0, 40)
label.Position = UDim2.new(0, 12, 0, 38)
label.BackgroundTransparency = 1
label.TextColor3 = Color3.fromRGB(230, 240, 232)
label.Font = Enum.Font.GothamMedium
label.TextSize = 14
label.TextXAlignment = Enum.TextXAlignment.Left
label.TextYAlignment = Enum.TextYAlignment.Top
label.Parent = frame

local skipBtn = Instance.new("TextButton")
skipBtn.Size = UDim2.new(1, -24, 0, 34)
skipBtn.Position = UDim2.new(0, 12, 0, 84)
skipBtn.BackgroundColor3 = Color3.fromRGB(182, 240, 156)
skipBtn.Text = "Skip Stage (dev product)"
skipBtn.TextColor3 = Color3.fromRGB(18, 48, 26)
skipBtn.Font = Enum.Font.GothamBold
skipBtn.TextSize = 13
skipBtn.Parent = frame
Instance.new("UICorner", skipBtn).CornerRadius = UDim.new(0, 10)

local function render()
\tlabel.Text = string.format("Stage: %d / %d\\nWins: %d", state.Stage, state.Total, state.Wins)
end

skipBtn.MouseButton1Click:Connect(function()
\tSkipEvent:FireServer()
end)

UpdateEvent.OnClientEvent:Connect(function(payload)
\tif typeof(payload) ~= "table" then return end
\tfor k,v in pairs(payload) do state[k] = v end
\trender()
end)

render()`;
  }

  function buildHorror(plan, idea, flags, theme) {
    plan.paidItems = [
      { type: 'Game Pass', name: 'Flashlight+', price: 79, id: 111111201, desc: 'A brighter flashlight to see further.', effect: 'flashlight' },
      { type: 'Game Pass', name: 'Extra Life', price: 149, id: 111111202, desc: 'One revive per round.', effect: 'revive' },
      { type: 'Dev Product', name: 'Monster Radar', price: 49, id: 222222201, desc: 'Briefly reveal the monster location.', effect: 'radar' },
      { type: 'Game Pass', name: 'VIP Skin', price: 199, id: 111111203, desc: 'Exclusive cosmetic to stand out.', effect: 'vip' },
    ];
    plan.pitch = `A tense horror escape where players explore, collect key items, and avoid the monster before time runs out. Every round is a new story — and every close call is clip material.`;
    plan.viralHook = `Jump scares + near-escapes = instant shareable moments. Players bring friends because surviving together is the whole fun.`;
    plan.hooks = [
      `Round-based tension keeps sessions short and replayable.`,
      `A roaming threat creates unpredictable, clip-worthy moments.`,
      `Co-op objectives (keys, doors, revives) make playing with friends the meta.`,
      `Hardcore/speedrun modes give skilled players something to flex.`
    ];
    plan.loop = [
      `Spawn in the map and search for objectives (keys/items).`,
      `Avoid the monster and help teammates.`,
      `Unlock the exit and escape before the timer ends.`,
      `Earn coins/rewards for surviving.`,
      `Buy cosmetics/perks and queue for the next round.`
    ];
    plan.monetization = [
      `Gamepass: Flashlight+ (79 Robux) — small QoL perk.`,
      `Gamepass: Extra Life (149 Robux) — one revive per round.`,
      `Dev product: Monster Radar (49 Robux) — temporary reveal, great impulse buy.`,
      `Cosmetics: skins/trails (99-299 Robux) — social flex.`
    ];
    plan.tags = ['Horror', 'Rounds', 'Co-op', 'Escape'];

    plan.serverScript = `-- ServerScriptService/HorrorServer.lua
-- ${plan.name} | Round-based horror server
-- Drop this in ServerScriptService as a Script

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local remotes = Instance.new("Folder")
remotes.Name = "Remotes"
remotes.Parent = ReplicatedStorage

local RoundEvent = Instance.new("RemoteEvent")
RoundEvent.Name = "RoundUpdate"
RoundEvent.Parent = remotes

local state = {
\tPhase = "Intermission", -- Intermission | Active | Ending
\tTimeLeft = 20,
\tKeysFound = 0,
\tKeysNeeded = 3,
}

local function broadcast()
\tRoundEvent:FireAllClients({
\t\tPhase = state.Phase,
\t\tTimeLeft = state.TimeLeft,
\t\tKeysFound = state.KeysFound,
\t\tKeysNeeded = state.KeysNeeded,
\t\tPlayersAlive = #Players:GetPlayers(),
\t})
end

local function setPhase(phase, timeLeft)
\tstate.Phase = phase
\tstate.TimeLeft = timeLeft
\tbroadcast()
end

local function teleportAllTo(spawnName)
\tlocal spawns = workspace:FindFirstChild("Spawns")
\tif not spawns then return end
\tlocal spawnPart = spawns:FindFirstChild(spawnName)
\tif not spawnPart then return end
\tfor _, plr in ipairs(Players:GetPlayers()) do
\t\tlocal char = plr.Character
\t\tlocal hrp = char and char:FindFirstChild("HumanoidRootPart")
\t\tif hrp then hrp.CFrame = spawnPart.CFrame + Vector3.new(math.random(-4,4), 3, math.random(-4,4)) end
\tend
end

-- Key collection: place Parts named "Key" in Workspace/Keys
local function hookKeys()
\tlocal keysFolder = workspace:FindFirstChild("Keys")
\tif not keysFolder then
\t\tkeysFolder = Instance.new("Folder")
\t\tkeysFolder.Name = "Keys"
\t\tkeysFolder.Parent = workspace
\t\twarn("[${plan.name}] Add key Parts inside Workspace/Keys")
\t\treturn
\tend
\tfor _, key in ipairs(keysFolder:GetChildren()) do
\t\tif key:IsA("BasePart") then
\t\t\tkey.Touched:Connect(function(hit)
\t\t\t\tif state.Phase ~= "Active" then return end
\t\t\t\tif not key:GetAttribute("Active") then return end
\t\t\t\tlocal plr = Players:GetPlayerFromCharacter(hit.Parent)
\t\t\t\tif not plr then return end
\t\t\t\tkey:SetAttribute("Active", false)
\t\t\t\tkey.Transparency = 1
\t\t\t\tkey.CanCollide = false
\t\t\t\tstate.KeysFound += 1
\t\t\t\tbroadcast()
\t\t\t\tif state.KeysFound >= state.KeysNeeded then
\t\t\t\t\tstate.Phase = "Escape"
\t\t\t\t\tbroadcast()
\t\t\t\tend
\t\t\tend)
\t\tend
\tend
end

local function resetKeys()
\tlocal keysFolder = workspace:FindFirstChild("Keys")
\tif not keysFolder then return end
\tlocal keys = {}
\tfor _, k in ipairs(keysFolder:GetChildren()) do if k:IsA("BasePart") then table.insert(keys, k) end end
\tstate.KeysNeeded = math.min(3, #keys)
\tstate.KeysFound = 0
\tfor i, key in ipairs(keys) do
\t\tlocal active = i <= state.KeysNeeded
\t\tkey:SetAttribute("Active", active)
\t\tkey.Transparency = active and 0 or 1
\t\tkey.CanCollide = active
\tend
end

hookKeys()

local function runRound()
\twhile true do
\t\t-- Intermission
\t\tsetPhase("Intermission", 15)
\t\tfor i = 15, 1, -1 do state.TimeLeft = i broadcast() task.wait(1) end

\t\t-- Active round
\t\tresetKeys()
\t\tteleportAllTo("LobbySpawn") -- replace/make spawns as needed
\t\tsetPhase("Active", 120)
\t\tfor i = 120, 1, -1 do
\t\t\tstate.TimeLeft = i
\t\t\tbroadcast()
\t\t\ttask.wait(1)
\t\t\tif state.Phase == "Escape" then
\t\t\t\t-- give players 20s to reach exit
\t\t\t\tfor j = 20, 1, -1 do state.TimeLeft = j broadcast() task.wait(1) end
\t\t\t\tbreak
\t\t\tend
\t\t\tif #Players:GetPlayers() == 0 then break end
\t\tend

\t\t-- Ending
\t\tsetPhase("Ending", 5)
\t\tfor i = 5, 1, -1 do state.TimeLeft = i broadcast() task.wait(1) end
\tend
end

task.spawn(runRound)
print("[${plan.name}] Horror server ready.")`;

    plan.clientScript = `-- StarterPlayerScripts/HorrorClient.lua
-- ${plan.name} | Client HUD
-- Drop this in StarterPlayer > StarterPlayerScripts as a LocalScript

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")
local remotes = ReplicatedStorage:WaitForChild("Remotes")
local RoundEvent = remotes:WaitForChild("RoundUpdate")

local screen = Instance.new("ScreenGui")
screen.Name = "HorrorUI"
screen.ResetOnSpawn = false
screen.Parent = playerGui

local frame = Instance.new("Frame")
frame.Size = UDim2.new(0, 320, 0, 90)
frame.Position = UDim2.new(0.5, -160, 0, 20)
frame.BackgroundColor3 = Color3.fromRGB(20, 26, 22)
frame.BorderSizePixel = 0
frame.Parent = screen
Instance.new("UICorner", frame).CornerRadius = UDim.new(0, 14)
local stroke = Instance.new("UIStroke", frame)
stroke.Color = Color3.fromRGB(70, 100, 80)

local title = Instance.new("TextLabel")
title.Size = UDim2.new(1, -24, 0, 24)
title.Position = UDim2.new(0, 12, 0, 10)
title.BackgroundTransparency = 1
title.Text = "${plan.name}"
title.Font = Enum.Font.GothamBold
title.TextSize = 15
title.TextColor3 = Color3.fromRGB(182, 240, 156)
title.Parent = frame

local status = Instance.new("TextLabel")
status.Size = UDim2.new(1, -24, 0, 40)
status.Position = UDim2.new(0, 12, 0, 38)
status.BackgroundTransparency = 1
status.TextColor3 = Color3.fromRGB(230, 240, 232)
status.Font = Enum.Font.GothamMedium
status.TextSize = 14
status.TextWrapped = true
status.TextYAlignment = Enum.TextYAlignment.Top
status.Parent = frame

RoundEvent.OnClientEvent:Connect(function(data)
\tif typeof(data) ~= "table" then return end
\tlocal phase = data.Phase or "..."
\tlocal timeLeft = data.TimeLeft or 0
\tlocal keys = string.format("%d/%d keys", data.KeysFound or 0, data.KeysNeeded or 0)
\tif phase == "Intermission" then
\t\tstatus.Text = "Intermission: starting in " .. timeLeft .. "s"
\telseif phase == "Active" then
\t\tstatus.Text = "Find the keys! " .. keys .. " | Time: " .. timeLeft .. "s"
\telseif phase == "Escape" then
\t\tstatus.Text = "EXIT OPEN! Escape now! " .. timeLeft .. "s left"
\telse
\t\tstatus.Text = "Round over. Next round in " .. timeLeft .. "s"
\tend
end)`;
  }

  function buildSurvival(plan, idea, flags, theme) {
    plan.paidItems = [
      { type: 'Game Pass', name: '2x Rewards', price: 149, id: 111111301, desc: 'Double round rewards permanently.', effect: 'double' },
      { type: 'Dev Product', name: 'Revive Token', price: 75, id: 222222301, desc: 'Revive once during a round.', effect: 'revive' },
      { type: 'Game Pass', name: 'VIP Lobby', price: 199, id: 111111302, desc: 'Access a VIP lounge and badge.', effect: 'vip' },
      { type: 'Dev Product', name: 'Power Boost', price: 49, id: 222222302, desc: 'Temporary in-round boost.', effect: 'boost500' },
    ];
    plan.pitch = `A fast survival game where players scramble for resources, outplay everyone else, and fight to be the last one standing. Short rounds, high tension, instant "play again" energy.`;
    plan.viralHook = `Last-second clutches and unexpected wins are perfect clip bait. Short rounds mean players always queue again.`;
    plan.hooks = [
      `Short rounds keep the pace high and reduce drop-off.`,
      `A shrinking safe zone / rising danger forces action (no hiding forever).`,
      `Win streaks and leaderboards make every round matter.`,
      `Simple loadouts keep it fair while still rewarding skill.`
    ];
    plan.loop = [
      `Drop into the map and grab resources/gear.`,
      `Survive hazards and eliminate opponents.`,
      `Outlast everyone to win the round.`,
      `Earn rewards and climb the leaderboard.`,
      `Queue again for a new round.`
    ];
    plan.monetization = [
      `Gamepass: 2x Rewards (149 Robux) — faster progression.`,
      `Dev product: Revive Token (75 Robux) — one-time clutch purchase.`,
      `Cosmetics: skins/emotes (99-299 Robux) — pure flex, no pay-to-win.`,
      `Gamepass: VIP Lobby (199 Robux) — social status.`
    ];
    plan.tags = ['Survival', 'Rounds', 'PvP', 'Leaderstats'];

    // Reuse a round-based script similar to horror but framed for survival
    plan.serverScript = `-- ServerScriptService/SurvivalServer.lua
-- ${plan.name} | Round-based survival server
-- Drop this in ServerScriptService as a Script

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local remotes = Instance.new("Folder")
remotes.Name = "Remotes"
remotes.Parent = ReplicatedStorage

local RoundEvent = Instance.new("RemoteEvent")
RoundEvent.Name = "RoundUpdate"
RoundEvent.Parent = remotes

local state = { Phase = "Intermission", TimeLeft = 15, Winner = nil }
local alive = {}

local function broadcast()
\tRoundEvent:FireAllClients({
\t\tPhase = state.Phase,
\t\tTimeLeft = state.TimeLeft,
\t\tAlive = #alive,
\t\tWinner = state.Winner,
\t})
end

local function setAliveList()
\talive = {}
\tfor _, plr in ipairs(Players:GetPlayers()) do
\t\ttable.insert(alive, plr)
\tend
end

local function removeAlive(plr)
\tfor i, p in ipairs(alive) do
\t\tif p == plr then table.remove(alive, i) break end
\tend
end

local function spawnPlayer(plr)
\tlocal char = plr.Character
\tlocal hrp = char and char:FindFirstChild("HumanoidRootPart")
\tlocal spawns = workspace:FindFirstChild("Spawns")
\tif hrp and spawns then
\t\tlocal points = spawns:GetChildren()
\t\tif #points > 0 then
\t\t\tlocal pickSpawn = points[math.random(1, #points)]
\t\t\tif pickSpawn:IsA("BasePart") then
\t\t\t\thrp.CFrame = pickSpawn.CFrame + Vector3.new(0, 3, 0)
\t\t\tend
\t\tend
\tend
end

local function onCharacterAdded(char)
\tlocal hum = char:WaitForChild("Humanoid")
\thum.Died:Connect(function()
\t\tlocal plr = Players:GetPlayerFromCharacter(char)
\t\tif plr and state.Phase == "Active" then
\t\t\tremoveAlive(plr)
\t\t\tbroadcast()
\t\tend
\tend)
end

Players.PlayerAdded:Connect(function(plr)
\tplr.CharacterAdded:Connect(onCharacterAdded)
end)
for _, plr in ipairs(Players:GetPlayers()) do
\tplr.CharacterAdded:Connect(onCharacterAdded)
end

local function awardWin(plr)
\tlocal ls = plr:FindFirstChild("leaderstats")
\tif not ls then
\t\tls = Instance.new("Folder")
\t\tls.Name = "leaderstats"
\t\tls.Parent = plr
\t\tlocal wins = Instance.new("IntValue")
\t\twins.Name = "Wins"
\t\twins.Value = 0
\t\twins.Parent = ls
\tend
\tlocal wins = ls:FindFirstChild("Wins")
\tif wins then wins.Value += 1 end
end

local function run()
\twhile true do
\t\tstate.Winner = nil
\t\tstate.Phase = "Intermission"
\t\tstate.TimeLeft = 10
\t\tbroadcast()
\t\tfor i = 10, 1, -1 do state.TimeLeft = i broadcast() task.wait(1) end

\t\tsetAliveList()
\t\tfor _, plr in ipairs(alive) do spawnPlayer(plr) end
\t\tstate.Phase = "Active"
\t\tstate.TimeLeft = 90
\t\tbroadcast()

\t\tfor i = 90, 1, -1 do
\t\t\tstate.TimeLeft = i
\t\t\t-- prune disconnected
\t\t\tfor idx = #alive, 1, -1 do
\t\t\t\tif not alive[idx].Parent then table.remove(alive, idx) end
\t\t\tend
\t\t\tbroadcast()
\t\t\tif #alive <= 1 then break end
\t\t\ttask.wait(1)
\t\tend

\t\tstate.Phase = "Ending"
\t\tif #alive == 1 and alive[1].Parent then
\t\t\tstate.Winner = alive[1].DisplayName
\t\t\tawardWin(alive[1])
\t\tend
\t\tstate.TimeLeft = 5
\t\tbroadcast()
\t\tfor i = 5, 1, -1 do state.TimeLeft = i broadcast() task.wait(1) end
\tend
end

task.spawn(run)
print("[${plan.name}] Survival server ready. Add spawn parts in Workspace/Spawns.")`;

    plan.clientScript = `-- StarterPlayerScripts/SurvivalClient.lua
-- ${plan.name} | Client HUD
-- Drop this in StarterPlayer > StarterPlayerScripts as a LocalScript

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")
local remotes = ReplicatedStorage:WaitForChild("Remotes")
local RoundEvent = remotes:WaitForChild("RoundUpdate")

local screen = Instance.new("ScreenGui")
screen.Name = "SurvivalUI"
screen.ResetOnSpawn = false
screen.Parent = playerGui

local frame = Instance.new("Frame")
frame.Size = UDim2.new(0, 320, 0, 90)
frame.Position = UDim2.new(0.5, -160, 0, 20)
frame.BackgroundColor3 = Color3.fromRGB(20, 26, 22)
frame.BorderSizePixel = 0
frame.Parent = screen
Instance.new("UICorner", frame).CornerRadius = UDim.new(0, 14)
local stroke = Instance.new("UIStroke", frame)
stroke.Color = Color3.fromRGB(70, 100, 80)

local title = Instance.new("TextLabel")
title.Size = UDim2.new(1, -24, 0, 24)
title.Position = UDim2.new(0, 12, 0, 10)
title.BackgroundTransparency = 1
title.Text = "${plan.name}"
title.Font = Enum.Font.GothamBold
title.TextSize = 15
title.TextColor3 = Color3.fromRGB(182, 240, 156)
title.Parent = frame

local status = Instance.new("TextLabel")
status.Size = UDim2.new(1, -24, 0, 40)
status.Position = UDim2.new(0, 12, 0, 38)
status.BackgroundTransparency = 1
status.TextColor3 = Color3.fromRGB(230, 240, 232)
status.Font = Enum.Font.GothamMedium
status.TextSize = 14
status.TextWrapped = true
status.TextYAlignment = Enum.TextYAlignment.Top
status.Parent = frame

RoundEvent.OnClientEvent:Connect(function(data)
\tif typeof(data) ~= "table" then return end
\tlocal phase = data.Phase
\tif phase == "Intermission" then
\t\tstatus.Text = "Next round in " .. (data.TimeLeft or 0) .. "s. Get ready!"
\telseif phase == "Active" then
\t\tstatus.Text = "Players alive: " .. (data.Alive or 0) .. " | Time: " .. (data.TimeLeft or 0) .. "s"
\telseif phase == "Ending" then
\t\tlocal winner = data.Winner or "No one"
\t\tstatus.Text = "Winner: " .. winner .. "! Next round in " .. (data.TimeLeft or 0) .. "s"
\tend
end)`;
  }

  function buildRacing(plan, idea, flags, theme) {
    plan.pitch = `A fast-paced racing game where players compete for the best times, unlock faster vehicles, and flex their wins. Tight tracks and quick races keep players coming back for "one more run."`;
    plan.viralHook = `Photo-finish wins and insane shortcuts are perfect clip material. Time leaderboards make every second matter.`;
    plan.hooks = [
      `Short races = quick dopamine and high replay rate.`,
      `Time leaderboards and ghost-race vibes push players to improve.`,
      `Unlockable cars/trails give long-term goals and a flex factor.`,
      `Daily/weekly tracks keep the game fresh and shareable.`
    ];
    plan.loop = [
      `Join a race and sprint to the finish.`,
      `Earn cash based on placement and time.`,
      `Buy faster cars and cosmetic trails.`,
      `Grind better times and climb leaderboards.`,
      `Show off your ride and challenge friends.`
    ];
    plan.monetization = [
      `Gamepass: 2x Race Cash (149 Robux).`,
      `Gamepass: VIP Car (299 Robux) — fast but not unbeatable.`,
      `Dev product: Nitro Boost (49 Robux) — per-race burst.`,
      `Cosmetics: car skins/trails (79-249 Robux).`
    ];
    plan.tags = ['Racing', 'Leaderboards', 'Unlocks', 'Speed'];
    // Use simulator-style script but with race-themed currency
    const original = plan.name;
    plan._currency = 'Cash';
    buildActionPlan(plan, 'Cash', 'race', 'Finish races to earn cash, buy faster cars, and beat the leaderboard.');
  }

  function buildShooter(plan, idea, flags, theme) {
    plan.pitch = `A snappy arena shooter where players jump into fast matches, rack up eliminations, and unlock new gear. Quick rounds and big plays keep the action addictive.`;
    plan.viralHook = `Big plays and clutch eliminations are made for clips. Fast matchmaking means no downtime, just action.`;
    plan.hooks = [
      `Fast rounds and instant respawns keep energy high.`,
      `Skill-based outplays create shareable highlight moments.`,
      `Unlockable loadouts/skins give progression without heavy pay-to-win.`,
      `Leaderboards and kill streaks fuel competition.`
    ];
    plan.loop = [
      `Join the arena and pick a loadout.`,
      `Compete in fast rounds to earn coins.`,
      `Unlock weapons, skins, and perks.`,
      `Climb the leaderboard and flex your rank.`,
      `Queue for another match.`
    ];
    plan.monetization = [
      `Cosmetics: weapon skins (79-249 Robux) — no pay-to-win.`,
      `Gamepass: 2x Coins (149 Robux).`,
      `Dev product: XP Boost (49 Robux).`,
      `Battle-pass style seasonal rewards (premium tier).`
    ];
    plan.tags = ['Shooter', 'PvP', 'Rounds', 'Leaderboards'];
    buildActionPlan(plan, 'Coins', 'train', 'Score eliminations and complete rounds to earn coins and unlock gear.');
  }

  function buildRoleplay(plan, idea, flags, theme) {
    plan.pitch = `A cozy roleplay world where players take on jobs, earn money, customize their space, and hang out with friends. Social, chill, and full of stories players create themselves.`;
    plan.viralHook = `Roleplay moments are naturally shareable. Players bring friends because the fun multiplies with more people.`;
    plan.hooks = [
      `Jobs and earning loops give purpose beyond just hanging out.`,
      `Customization (homes, outfits, spaces) gives players identity and flex.`,
      `Social roles create emergent stories that players clip and share.`,
      `Regular updates/events keep the world feeling alive.`
    ];
    plan.loop = [
      `Pick a role/job and start earning money.`,
      `Use money to customize your character and space.`,
      `Meet other players and roleplay scenarios.`,
      `Unlock new areas, items, and roles.`,
      `Invite friends to build your story together.`
    ];
    plan.monetization = [
      `Gamepass: VIP (249 Robux) — exclusive area and perks.`,
      `Gamepass: 2x Earnings (149 Robux).`,
      `Cosmetics: outfits, furniture, accessories (49-199 Robux).`,
      `Dev product: Cash Pack (79 Robux) for quick upgrades.`
    ];
    plan.tags = ['Roleplay', 'Social', 'Jobs', 'Customization'];
    buildActionPlan(plan, 'Cash', 'work', 'Do jobs to earn cash, unlock roles, and customize your world.');
  }

  function buildFighting(plan, idea, flags, theme) {
    plan.pitch = `A high-energy fighting game where players train, unlock abilities, and battle in the arena. Simple controls, satisfying hits, and a clear path to becoming the strongest.`;
    plan.viralHook = `Big combos and underdog wins make great clips. Power progression keeps players grinding "one more fight."`;
    plan.hooks = [
      `Fast fights with visible skill expression create highlight moments.`,
      `Training + unlocks give a satisfying grind loop.`,
      `Arena showdowns create social stakes and rivalries.`,
      `New abilities/areas keep the meta fresh.`
    ];
    plan.loop = [
      `Train to build power.`,
      `Unlock new abilities and areas.`,
      `Fight other players in the arena.`,
      `Earn wins and climb the leaderboard.`,
      `Prestige for multipliers and stronger moves.`
    ];
    plan.monetization = [
      `Gamepass: 2x Power (149 Robux).`,
      `Gamepass: Extra Ability Slot (199 Robux).`,
      `Dev product: Instant Boost (49 Robux).`,
      `Cosmetics: auras/trails (99-249 Robux).`
    ];
    plan.tags = ['Fighting', 'PvP', 'Progression', 'Arena'];
    buildActionPlan(plan, 'Power', 'train', 'Train to gain power, unlock abilities, and dominate the arena.');
  }

  function buildActionPlan(plan, currency, action, extraNote) {
    // Generic but solid server+client script (currency + action + prestige)
    // Keeps any pitch/hooks/loop/monetization already set on plan.
    if (!plan.tags || plan.tags.length === 0) plan.tags = ['Progression', 'Leaderstats'];
    const safeName = plan.name.replace(/[^A-Za-z0-9]/g, '');

    plan.serverScript = `-- ServerScriptService/GameServer.lua
-- ${plan.name} | Core server logic
-- ${extraNote}
-- Drop this in ServerScriptService as a Script

local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local SAVE_KEY = "${safeName}_v1"
local store = DataStoreService:GetDataStore(SAVE_KEY)

local remotes = Instance.new("Folder")
remotes.Name = "Remotes"
remotes.Parent = ReplicatedStorage

local function makeRemote(name)
\tlocal re = Instance.new("RemoteEvent")
\tre.Name = name
\tre.Parent = remotes
\treturn re
end

local ActionEvent = makeRemote("Action")
local PrestigeEvent = makeRemote("Prestige")
local UpdateEvent  = makeRemote("Update")

local DEFAULTS = { ${currency} = 0, Prestiges = 0, Multiplier = 1 }

local function getMultiplier(prestiges) return 1 + (prestiges * 0.5) end
local function prestigeCost(prestiges) return math.floor(100 * ((prestiges + 1) ^ 1.6)) end

local function loadData(player)
\tlocal ok, data = pcall(function() return store:GetAsync("Player_" .. player.UserId) end)
\tif ok and type(data) == "table" then
\t\tfor k, v in pairs(DEFAULTS) do if data[k] == nil then data[k] = v end end
\t\treturn data
\tend
\tlocal copy = {}
\tfor k, v in pairs(DEFAULTS) do copy[k] = v end
\treturn copy
end

local function saveData(player, data)
\tpcall(function() store:SetAsync("Player_" .. player.UserId, data) end)
end

local session = {}

local function setupLeaderstats(player, data)
\tlocal ls = Instance.new("Folder")
\tls.Name = "leaderstats"
\tls.Parent = player

\tlocal c = Instance.new("IntValue")
\tc.Name = "${currency}"
\tc.Value = data.${currency}
\tc.Parent = ls

\tlocal r = Instance.new("IntValue")
\tr.Name = "Prestiges"
\tr.Value = data.Prestiges
\tr.Parent = ls
end

local function sync(player)
\tlocal data = session[player]
\tif not data then return end
\tlocal ls = player:FindFirstChild("leaderstats")
\tif ls then
\t\tif ls:FindFirstChild("${currency}") then ls["${currency}"].Value = data.${currency} end
\t\tif ls:FindFirstChild("Prestiges") then ls.Prestiges.Value = data.Prestiges end
\tend
\tUpdateEvent:FireClient(player, {
\t\t${currency} = data.${currency},
\t\tPrestiges = data.Prestiges,
\t\tMultiplier = data.Multiplier,
\t\tNextPrestigeCost = prestigeCost(data.Prestiges),
\t})
end

Players.PlayerAdded:Connect(function(player)
\tlocal data = loadData(player)
\tdata.Multiplier = getMultiplier(data.Prestiges)
\tsession[player] = data
\tsetupLeaderstats(player, data)
\ttask.delay(1, function() if player.Parent then sync(player) end end)
end)

Players.PlayerRemoving:Connect(function(player)
\tlocal data = session[player]
\tif data then saveData(player, data) session[player] = nil end
end)

local lastAction = {}
ActionEvent.OnServerEvent:Connect(function(player)
\tlocal data = session[player]
\tif not data then return end
\tlocal now = tick()
\tif now - (lastAction[player.UserId] or 0) < 0.25 then return end
\tlastAction[player.UserId] = now
\tdata.${currency} = data.${currency} + math.floor(1 * data.Multiplier)
\tsync(player)
end)

PrestigeEvent.OnServerEvent:Connect(function(player)
\tlocal data = session[player]
\tif not data then return end
\tlocal cost = prestigeCost(data.Prestiges)
\tif data.${currency} < cost then
\t\tUpdateEvent:FireClient(player, { Error = "Need " .. cost .. " ${currency.toLowerCase()} to prestige!" })
\t\treturn
\tend
\tdata.Prestiges += 1
\tdata.${currency} = 0
\tdata.Multiplier = getMultiplier(data.Prestiges)
\tsync(player)
end)

task.spawn(function()
\twhile true do
\t\ttask.wait(60)
\t\tfor player, data in pairs(session) do
\t\t\tif player.Parent then saveData(player, data) end
\t\tend
\tend
end)

game:BindToClose(function()
\tfor player, data in pairs(session) do saveData(player, data) end
end)

print("[${plan.name}] Server ready.")`;

    const actionLabel = action.charAt(0).toUpperCase() + action.slice(1);
    plan.clientScript = `-- StarterPlayerScripts/GameClient.lua
-- ${plan.name} | Client UI
-- Drop this in StarterPlayer > StarterPlayerScripts as a LocalScript

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")
local remotes = ReplicatedStorage:WaitForChild("Remotes")

local ActionEvent = remotes:WaitForChild("Action")
local PrestigeEvent = remotes:WaitForChild("Prestige")
local UpdateEvent = remotes:WaitForChild("Update")

local state = { ${currency} = 0, Prestiges = 0, Multiplier = 1, NextPrestigeCost = 100 }

local screen = Instance.new("ScreenGui")
screen.Name = "${safeName}UI"
screen.ResetOnSpawn = false
screen.Parent = playerGui

local frame = Instance.new("Frame")
frame.Size = UDim2.new(0, 320, 0, 180)
frame.Position = UDim2.new(0, 20, 0.5, -90)
frame.BackgroundColor3 = Color3.fromRGB(20, 26, 22)
frame.BorderSizePixel = 0
frame.Parent = screen
Instance.new("UICorner", frame).CornerRadius = UDim.new(0, 14)
local stroke = Instance.new("UIStroke", frame)
stroke.Color = Color3.fromRGB(70, 100, 80)

local title = Instance.new("TextLabel")
title.Size = UDim2.new(1, -24, 0, 30)
title.Position = UDim2.new(0, 12, 0, 12)
title.BackgroundTransparency = 1
title.Text = "${plan.name}"
title.TextColor3 = Color3.fromRGB(182, 240, 156)
title.Font = Enum.Font.GothamBold
title.TextSize = 16
title.TextXAlignment = Enum.TextXAlignment.Left
title.Parent = frame

local statsLabel = Instance.new("TextLabel")
statsLabel.Size = UDim2.new(1, -24, 0, 52)
statsLabel.Position = UDim2.new(0, 12, 0, 44)
statsLabel.BackgroundTransparency = 1
statsLabel.TextColor3 = Color3.fromRGB(230, 240, 232)
statsLabel.Font = Enum.Font.GothamMedium
statsLabel.TextSize = 14
statsLabel.TextXAlignment = Enum.TextXAlignment.Left
statsLabel.TextYAlignment = Enum.TextYAlignment.Top
statsLabel.Parent = frame

local function makeButton(text, y, color)
\tlocal btn = Instance.new("TextButton")
\tbtn.Size = UDim2.new(1, -24, 0, 36)
\tbtn.Position = UDim2.new(0, 12, 0, y)
\tbtn.BackgroundColor3 = color
\tbtn.Text = text
\tbtn.TextColor3 = Color3.fromRGB(18, 48, 26)
\tbtn.Font = Enum.Font.GothamBold
\tbtn.TextSize = 14
\tbtn.Parent = frame
\tInstance.new("UICorner", btn).CornerRadius = UDim.new(0, 10)
\treturn btn
end

local actionBtn = makeButton("${actionLabel} (+1)", 100, Color3.fromRGB(182, 240, 156))
local prestigeBtn = makeButton("Prestige (cost: 100)", 142, Color3.fromRGB(140, 200, 170))

local function render()
\tstatsLabel.Text = string.format("${currency}: %d\\nPrestiges: %d (x%.1f multiplier)", state.${currency} or 0, state.Prestiges or 0, state.Multiplier or 1)
\tprestigeBtn.Text = string.format("Prestige (cost: %d)", state.NextPrestigeCost or 100)
end

actionBtn.MouseButton1Click:Connect(function() ActionEvent:FireServer() end)
prestigeBtn.MouseButton1Click:Connect(function() PrestigeEvent:FireServer() end)

UserInputService.InputBegan:Connect(function(input, gp)
\tif gp then return end
\tif input.KeyCode == Enum.KeyCode.E then ActionEvent:FireServer() end
end)

UpdateEvent.OnClientEvent:Connect(function(payload)
\tif typeof(payload) ~= "table" then return end
\tfor k, v in pairs(payload) do state[k] = v end
\trender()
end)

render()
print("[${plan.name}] Client ready. Press E to ${action}!")`;
  }

  // ---------- Paid items / monetization helpers ----------
  function defaultPaidItems(currencyName) {
    return [
      { type: 'Game Pass', name: `2x ${currencyName}`, price: 149, id: 111111001, desc: `Double your ${currencyName.toLowerCase()} gains permanently.`, effect: 'double' },
      { type: 'Game Pass', name: 'Auto Farm', price: 199, id: 111111002, desc: 'Automatically earn while you play (QoL boost).', effect: 'autofarm' },
      { type: 'Dev Product', name: `+500 ${currencyName}`, price: 49, id: 222222001, desc: `Instant ${currencyName.toLowerCase()} boost to get ahead.`, effect: 'boost500' },
      { type: 'Dev Product', name: 'Starter Pack', price: 99, id: 222222002, desc: 'A quick bundle to kickstart progress.', effect: 'starter' },
    ];
  }

  function monetizationServerLua(plan, currencyName) {
    const items = plan.paidItems || [];
    const passLines = items.filter(i => i.type === 'Game Pass').map(i => `\t["${i.name}"] = ${i.id}, -- ${i.effect}`).join('\n');
    const prodLines = items.filter(i => i.type !== 'Game Pass').map(i => `\t[${i.id}] = "${i.effect}", -- ${i.name}`).join('\n');
    return `
-- =====================
-- MONETIZATION (PAID ITEMS)
-- =====================
local MarketplaceService = game:GetService("MarketplaceService")

-- TODO: Replace these placeholder IDs with your real Roblox IDs
local GAME_PASS_IDS = {
${passLines || '\t["2x Boost"] = 111111001,'}
}

local DEV_PRODUCT_EFFECTS = {
${prodLines || '\t[222222001] = "boost500",'}
}

local function ownsPass(player, passId)
\tlocal ok, owns = pcall(function()
\t\treturn MarketplaceService:UserOwnsGamePassAsync(player.UserId, passId)
\tend)
\treturn ok and owns == true
end

local function applyPassBenefits(player, data)
	-- 2x pass (adjust if you rename)
	local doubleId = GAME_PASS_IDS["2x ${currencyName}"] or GAME_PASS_IDS["2x Boost"]
	if not doubleId then
		for name, id in pairs(GAME_PASS_IDS) do
			if string.find(string.lower(name), "2x") then doubleId = id break end
		end
	end
	if doubleId and ownsPass(player, doubleId) then
		data.HasDouble = true
	else
		data.HasDouble = false
	end

local function grantProduct(player, data, productId)
\tlocal effect = DEV_PRODUCT_EFFECTS[productId]
\tif effect == "boost500" then
\t\tif data.${currencyName} ~= nil then data.${currencyName} = (data.${currencyName} or 0) + 500 end
\t\treturn true
\telseif effect == "starter" then
\t\tif data.${currencyName} ~= nil then data.${currencyName} = (data.${currencyName} or 0) + 250 end
\t\treturn true
\telseif effect == "skip" then
\t\tif data.Stage ~= nil then data.Stage = math.min((data.Stage or 1) + 1, 999) end
\t\treturn true
\telseif effect == "revive" or effect == "radar" then
\t\t-- Grant a consumable flag the client/server can use
\t\tdata[effect .. "Tokens"] = (data[effect .. "Tokens"] or 0) + 1
\t\treturn true
\tend
\treturn false
end

MarketplaceService.ProcessReceipt = function(receiptInfo)
\tlocal player = Players:GetPlayerByUserId(receiptInfo.PlayerId)
\tif not player then
\t\treturn Enum.ProductPurchaseDecision.NotProcessedYet
\tend
\tlocal data = session[player]
\tif not data then
\t\treturn Enum.ProductPurchaseDecision.NotProcessedYet
\tend
\tlocal ok = grantProduct(player, data, receiptInfo.ProductId)
\tif ok then
\t\tsync(player)
\t\treturn Enum.ProductPurchaseDecision.PurchaseGranted
\tend
\treturn Enum.ProductPurchaseDecision.NotProcessedYet
end

-- Remote for client purchase prompts
local PurchaseEvent = remotes:FindFirstChild("Purchase") or Instance.new("RemoteEvent")
PurchaseEvent.Name = "Purchase"
PurchaseEvent.Parent = remotes

PurchaseEvent.OnServerEvent:Connect(function(player, kind, key)
\tif kind == "pass" then
\t\tlocal id = GAME_PASS_IDS[tostring(key)]
\t\tif id then MarketplaceService:PromptGamePassPurchase(player, id) end
\telseif kind == "product" then
\t\tlocal id = tonumber(key)
\t\tif id then MarketplaceService:PromptProductPurchase(player, id) end
\tend
end)

MarketplaceService.PromptGamePassPurchaseFinished:Connect(function(player, passId, purchased)
\tif not purchased then return end
\tlocal data = session[player]
\tif not data then return end
\tapplyPassBenefits(player, data)
\tsync(player)
end)
`;
  }

  function monetizationClientLua(plan) {
    const items = plan.paidItems || [];
    const passItems = items.filter(i => i.type === 'Game Pass');
    const prodItems = items.filter(i => i.type !== 'Game Pass');
    // build buttons
    let buttons = '';
    let y = 0;
    passItems.forEach((it, idx) => {
      buttons += `
local passBtn${idx} = makeShopButton("${it.name} - R$${it.price}", ${y}, Color3.fromRGB(255, 220, 120))
passBtn${idx}.MouseButton1Click:Connect(function()
\tPurchaseEvent:FireServer("pass", "${it.name}")
end)`;
      y += 38;
    });
    prodItems.forEach((it, idx) => {
      buttons += `
local prodBtn${idx} = makeShopButton("${it.name} - R$${it.price}", ${y}, Color3.fromRGB(180, 235, 255))
prodBtn${idx}.MouseButton1Click:Connect(function()
\tPurchaseEvent:FireServer("product", ${it.id})
end)`;
      y += 38;
    });
    const height = Math.max(120, 60 + y);
    return `
-- Paid items shop UI
local PurchaseEvent = remotes:WaitForChild("Purchase")

local shopFrame = Instance.new("Frame")
shopFrame.Size = UDim2.new(0, 260, 0, ${height})
shopFrame.Position = UDim2.new(1, -280, 1, -${height + 20})
shopFrame.BackgroundColor3 = Color3.fromRGB(20, 26, 22)
shopFrame.BorderSizePixel = 0
shopFrame.Parent = screen
Instance.new("UICorner", shopFrame).CornerRadius = UDim.new(0, 14)
local shopStroke = Instance.new("UIStroke", shopFrame)
shopStroke.Color = Color3.fromRGB(70, 100, 80)

local shopTitle = Instance.new("TextLabel")
shopTitle.Size = UDim2.new(1, -24, 0, 28)
shopTitle.Position = UDim2.new(0, 12, 0, 10)
shopTitle.BackgroundTransparency = 1
shopTitle.Text = "Shop (Robux)"
shopTitle.Font = Enum.Font.GothamBold
shopTitle.TextSize = 15
shopTitle.TextColor3 = Color3.fromRGB(255, 220, 120)
shopTitle.TextXAlignment = Enum.TextXAlignment.Left
shopTitle.Parent = shopFrame

local function makeShopButton(text, yOffset, color)
\tlocal btn = Instance.new("TextButton")
\tbtn.Size = UDim2.new(1, -24, 0, 32)
\tbtn.Position = UDim2.new(0, 12, 0, 44 + yOffset)
\tbtn.BackgroundColor3 = color
\tbtn.Text = text
\tbtn.TextColor3 = Color3.fromRGB(20, 30, 24)
\tbtn.Font = Enum.Font.GothamBold
\tbtn.TextSize = 12
\tbtn.Parent = shopFrame
\tInstance.new("UICorner", btn).CornerRadius = UDim.new(0, 8)
\treturn btn
end
${buttons}
`;
  }

  function getCurrencyName(plan) {
    // try to detect from paid items or script, skipping non-currency fields
    const ignore = new Set(['Stage','BestTime','Prestiges','Wins','Multiplier','HasDouble','IncomeLevel']);
    const defaults = (plan.serverScript || '').match(/DEFAULTS\s*=\s*\{([^}]+)\}/);
    if (defaults) {
      const fields = [...defaults[1].matchAll(/([A-Za-z_][A-Za-z0-9_]*)\s*=/g)].map(x => x[1]);
      const currency = fields.find(f => !ignore.has(f));
      if (currency) return currency;
    }
    return 'Coins';
  }

  function injectServerMonetization(plan) {
    let s = plan.serverScript || '';
    const currency = getCurrencyName(plan);
    const hasSession = s.includes('local session') && s.includes('function sync');

    if (hasSession) {
      // Add HasDouble to DEFAULTS if present
      s = s.replace(/local DEFAULTS = \{([^}]+)\}/, (match, inner) => {
        if (inner.includes('HasDouble')) return match;
        return `local DEFAULTS = {${inner.trimEnd()}, HasDouble = false }`;
      });

      // Apply pass benefits on join
      if (s.includes('session[player] = data') && !s.includes('applyPassBenefits(player, data)')) {
        s = s.replace('session[player] = data', 'applyPassBenefits(player, data)\n\tsession[player] = data');
      }

      // Make gains respect HasDouble (common patterns)
      s = s.replace(
        /local gain = math\.floor\(1 \* data\.Multiplier\)/g,
        'local gain = math.floor(1 * data.Multiplier * (data.HasDouble and 2 or 1))'
      );
      s = s.replace(
        /data\.Cash = data\.Cash \+ incomePerTick\(data\)/g,
        'data.Cash = data.Cash + (incomePerTick(data) * (data.HasDouble and 2 or 1))'
      );

      const monetization = monetizationServerLua(plan, currency);
      const lastPrint = s.lastIndexOf('print(');
      if (lastPrint !== -1) {
        s = s.slice(0, lastPrint) + monetization + '\n' + s.slice(lastPrint);
      } else {
        s = s + monetization;
      }
      return s;
    }

    // Lightweight monetization for round/obby-style scripts (no session/sync pattern)
    const items = plan.paidItems || [];
    const passLines = items.filter(i => i.type === 'Game Pass').map(i => `\t["${i.name}"] = ${i.id},`).join('\n');
    const prodLines = items.filter(i => i.type !== 'Game Pass').map(i => `\t[${i.id}] = "${i.effect}", -- ${i.name}`).join('\n');
    const light = `
-- =====================
-- MONETIZATION (PAID ITEMS)
-- =====================
local MarketplaceService = game:GetService("MarketplaceService")
-- TODO: Replace these placeholder IDs with your real Roblox IDs
local GAME_PASS_IDS = {
${passLines || '\t["VIP"] = 111111001,'}
}
local DEV_PRODUCT_EFFECTS = {
${prodLines || '\t[222222001] = "boost500",'}
}

local PurchaseEvent = remotes:FindFirstChild("Purchase") or Instance.new("RemoteEvent")
PurchaseEvent.Name = "Purchase"
PurchaseEvent.Parent = remotes

PurchaseEvent.OnServerEvent:Connect(function(player, kind, key)
\tif kind == "pass" then
\t\tlocal id = GAME_PASS_IDS[tostring(key)]
\t\tif id then MarketplaceService:PromptGamePassPurchase(player, id) end
\telseif kind == "product" then
\t\tlocal id = tonumber(key)
\t\tif id then MarketplaceService:PromptProductPurchase(player, id) end
\tend
end)

MarketplaceService.ProcessReceipt = function(receiptInfo)
\tlocal player = Players:GetPlayerByUserId(receiptInfo.PlayerId)
\tif not player then return Enum.ProductPurchaseDecision.NotProcessedYet end
\t-- Handle product effects here (grant currency/item based on DEV_PRODUCT_EFFECTS[receiptInfo.ProductId])
\treturn Enum.ProductPurchaseDecision.PurchaseGranted
end
`;
    const lastPrint = s.lastIndexOf('print(');
    if (lastPrint !== -1) {
      s = s.slice(0, lastPrint) + light + '\n' + s.slice(lastPrint);
    } else {
      s = s + light;
    }
    return s;
  }

  function buildAllInOne(plan) {
    return `-- ============================================================
-- ${plan.name} | ALL-IN-ONE SETUP
-- ============================================================
-- FULLY READY SETUP (do these in order):
--
-- STEP 1 (MAP + PROPS + ASSETS)  — RUN IN EDIT MODE
--   - Open View > Command Bar in Roblox Studio
--   - Paste the "MAP & ASSETS" script (from the Map & assets tab) into Command Bar and press Enter
--   - This builds the full map/props/assets into Workspace/GeneratedMap
--
-- STEP 2 (SERVER GAME LOGIC)
--   - Insert a Script in ServerScriptService
--   - Open it, select all, paste the "Server script"
--
-- STEP 3 (CLIENT UI/CONTROLS)
--   - Insert a LocalScript in StarterPlayer > StarterPlayerScripts
--   - Open it, select all, paste the "Local script"
--
-- STEP 4 (PLAY)
--   - Press Play to test
--   - Replace placeholder Game Pass / Dev Product IDs with your real Roblox IDs
--
-- TIP: Make changes in EDIT MODE (not during Play), or they will disappear when you stop.
-- ============================================================

-- =========================
-- MAP & ASSETS (Command Bar)
-- =========================
${plan.worldScript}

-- =========================
-- SERVER SCRIPT (paste into ServerScriptService > Script)
-- =========================
--[[
${plan.serverScript}
]]

-- =========================
-- CLIENT SCRIPT (paste into StarterPlayer > StarterPlayerScripts > LocalScript)
-- =========================
--[[
${plan.clientScript}
]]
`;
  }

  function injectClientMonetization(plan) {
    let s = plan.clientScript || '';
    const shop = monetizationClientLua(plan);

    // Insert before last print if present, else append
    const lastPrint = s.lastIndexOf('print(');
    if (lastPrint !== -1) {
      s = s.slice(0, lastPrint) + shop + '\n' + s.slice(lastPrint);
    } else {
      s = s + shop;
    }
    return s;
  }

  // ---------- World / map builder generation ----------
  function buildWorld(plan, idea, flags, theme) {
    const name = plan.name.replace(/[^A-Za-z0-9 ]/g, '');
    const safe = plan.name.replace(/[^A-Za-z0-9]/g, '');
    const genre = plan.genre;
    const builders = {
      simulator: worldSimulator,
      tycoon: worldTycoon,
      obby: worldObby,
      horror: worldHorror,
      survival: worldSurvival,
      racing: worldRacing,
      shooting: worldArena,
      roleplay: worldRoleplay,
      fighting: worldArena,
    };
    const fn = builders[genre] || worldSimulator;
    return fn(plan, idea, flags, theme, name, safe);
  }

  function worldHeader(name, safe) {
    return `-- ServerScriptService/BuildWorld.lua
-- ${name} | Map & assets builder (run once)
-- HOW TO USE:
-- 1) Put this Script in ServerScriptService
-- 2) Press Play (or Run) once — it builds the map into Workspace/GeneratedMap
-- 3) Stop, then disable or delete this script so it doesn't rebuild again
-- You can tweak colors, sizes, and positions below.

local Workspace = game:GetService("Workspace")
local Lighting = game:GetService("Lighting")

-- Clean previous build
local old = Workspace:FindFirstChild("GeneratedMap")
if old then old:Destroy() end

local map = Instance.new("Folder")
map.Name = "GeneratedMap"
map.Parent = Workspace

local function part(props)
\tlocal p = Instance.new("Part")
\tp.Anchored = true
\tp.TopSurface = Enum.SurfaceType.Smooth
\tp.BottomSurface = Enum.SurfaceType.Smooth
\tfor k, v in pairs(props) do p[k] = v end
\tp.Parent = props.Parent or map
\treturn p
end

local function model(name, parent)
\tlocal m = Instance.new("Model")
\tm.Name = name
\tm.Parent = parent or map
\treturn m
end

local function spawnAt(pos)
\tlocal sp = Instance.new("SpawnLocation")
\tsp.Name = "SpawnLocation"
\tsp.Size = Vector3.new(12, 1, 12)
\tsp.Position = pos
\tsp.Anchored = true
\tsp.Material = Enum.Material.SmoothPlastic
\tsp.Color = Color3.fromRGB(99, 190, 110)
\tsp.TopSurface = Enum.SurfaceType.Smooth
\tsp.Parent = map
\treturn sp
end

local function addLight(parent, pos, color, brightness, range)
\tlocal a = Instance.new("Part")
\ta.Name = "LightPart"
\ta.Anchored = true
\ta.Transparency = 1
\ta.CanCollide = false
\ta.Size = Vector3.new(1,1,1)
\ta.Position = pos
\ta.Parent = parent
\tlocal l = Instance.new("PointLight")
\tl.Color = color or Color3.fromRGB(255, 244, 220)
\tl.Brightness = brightness or 1.5
\tl.Range = range or 30
\tl.Parent = a
\treturn a
end

local function makeSign(text, pos, parent)
\tlocal b = part({Name="SignBoard", Size=Vector3.new(10,5,1), Position=pos, Color=Color3.fromRGB(60, 45, 30), Material=Enum.Material.Wood, Parent=parent})
\tlocal gui = Instance.new("SurfaceGui")
\tgui.Face = Enum.NormalId.Front
\tgui.Parent = b
\tlocal lbl = Instance.new("TextLabel")
\tlbl.Size = UDim2.new(1,0,1,0)
\tlbl.BackgroundTransparency = 1
\tlbl.Text = text
\tlbl.TextScaled = true
\tlbl.Font = Enum.Font.GothamBold
\tlbl.TextColor3 = Color3.fromRGB(255,255,255)
\tlbl.Parent = gui
\treturn b
end

`;
  }

  function worldFooter(name) {
    return `
-- Basic lighting
Lighting.Ambient = Color3.fromRGB(140, 140, 150)
Lighting.OutdoorAmbient = Color3.fromRGB(140, 140, 150)
Lighting.ClockTime = 14
Lighting.Brightness = 2

print("[Map Builder] ${name} map generated! Check Workspace/GeneratedMap.")
`;
  }

  function setStepState(step, state, label) {
    const el = document.querySelector(`.build-step[data-step="${step}"]`);
    const stateEl = document.getElementById(`state-${step}`);
    if (!el || !stateEl) return;
    el.classList.remove('active', 'done');
    if (state) el.classList.add(state);
    stateEl.textContent = label;
  }

  function resetSteps() {
    stepOrder.forEach(s => setStepState(s, null, 'waiting'));
  }

  async function animateBuild() {
    resetSteps();
    statusDot.className = 'output-status-dot live';
    outputEyebrow.textContent = 'Building your game';
    outputTitle.textContent = 'Cooking up something viral...';

    const stages = [
      { step: 'idea',   active: 'reading idea...',     done: 'locked in',  ms: 650 },
      { step: 'design', active: 'designing loop...',   done: 'mapped out', ms: 850 },
      { step: 'script', active: 'writing scripts...',  done: 'ready',      ms: 950 },
      { step: 'polish', active: 'adding viral hooks...',done: 'done',       ms: 700 },
    ];

    for (const s of stages) {
      setStepState(s.step, 'active', s.active);
      await sleep(s.ms);
      setStepState(s.step, 'done', s.done);
    }
  }

  function worldSimulator(plan, idea, flags, theme, name, safe) {
    return worldHeader(name, safe) + `
-- Baseplate
part({Name="Baseplate", Size=Vector3.new(300,2,300), Position=Vector3.new(0,-1,0), Color=Color3.fromRGB(75, 151, 75), Material=Enum.Material.Grass})

spawnAt(Vector3.new(0, 1, 0))

-- Central hub
local hub = model("Hub", map)
part({Name="HubFloor", Size=Vector3.new(60,2,60), Position=Vector3.new(0,0,0), Color=Color3.fromRGB(163, 162, 165), Material=Enum.Material.SmoothPlastic, Parent=hub})
makeSign("${name}", Vector3.new(0, 10, -28), hub)

-- Action pads
for i = 1, 6 do
\tlocal angle = (i/6) * math.pi * 2
\tlocal x = math.cos(angle) * 18
\tlocal z = math.sin(angle) * 18
\tlocal pad = part({Name="ActionPad"..i, Size=Vector3.new(8,1,8), Position=Vector3.new(x,1.5,z), Color=Color3.fromRGB(182, 240, 156), Material=Enum.Material.Neon, Parent=hub})
\tlocal light = Instance.new("PointLight", pad)
\tlight.Color = Color3.fromRGB(182, 240, 156)
\tlight.Brightness = 0.8
\tlight.Range = 12
end

-- Upgrade shop model
local shop = model("UpgradeShop", map)
part({Name="ShopFloor", Size=Vector3.new(24,1,20), Position=Vector3.new(-50,0.5,-10), Color=Color3.fromRGB(120, 90, 60), Material=Enum.Material.WoodPlanks, Parent=shop})
part({Name="ShopBack", Size=Vector3.new(24,12,1), Position=Vector3.new(-50,6,-20), Color=Color3.fromRGB(90, 65, 45), Material=Enum.Material.WoodPlanks, Parent=shop})
part({Name="ShopRoof", Size=Vector3.new(26,1,22), Position=Vector3.new(-50,12,-10), Color=Color3.fromRGB(160, 80, 60), Material=Enum.Material.SmoothPlastic, Parent=shop})
makeSign("UPGRADES", Vector3.new(-50, 8, -19.4), shop)
addLight(shop, Vector3.new(-50, 9, -10), Color3.fromRGB(255, 220, 150), 2, 25)

-- Prestige shrine
local shrine = model("PrestigeShrine", map)
part({Name="ShrineBase", Size=Vector3.new(20,2,20), Position=Vector3.new(50,1,0), Color=Color3.fromRGB(80, 60, 120), Material=Enum.Material.SmoothPlastic, Parent=shrine})
part({Name="ShrinePillar", Size=Vector3.new(4,14,4), Position=Vector3.new(50,9,0), Color=Color3.fromRGB(140, 110, 200), Material=Enum.Material.Neon, Parent=shrine})
makeSign("PRESTIGE", Vector3.new(50, 7, -9.4), shrine)
addLight(shrine, Vector3.new(50, 14, 0), Color3.fromRGB(170, 130, 255), 2, 30)

-- Trees
local function makeTree(pos)
\tlocal t = model("Tree", map)
\tpart({Name="Trunk", Size=Vector3.new(2,8,2), Position=pos + Vector3.new(0,4,0), Color=Color3.fromRGB(102, 66, 33), Material=Enum.Material.Wood, Parent=t})
\tpart({Name="Leaves", Size=Vector3.new(8,8,8), Position=pos + Vector3.new(0,10,0), Color=Color3.fromRGB(56, 120, 56), Material=Enum.Material.Grass, Parent=t, Shape=Enum.PartType.Ball})
end
for _, pos in ipairs({Vector3.new(-80,0,60), Vector3.new(-100,0,-40), Vector3.new(90,0,70), Vector3.new(110,0,-60), Vector3.new(-60,0,-90), Vector3.new(70,0,-100), Vector3.new(-120,0,10), Vector3.new(120,0,20)}) do makeTree(pos) end

-- Collectible coin placeholders
local coins = model("CoinSpawns", map)
for i = 1, 12 do
\tlocal x = math.random(-100, 100)
\tlocal z = math.random(-100, 100)
\tlocal coin = part({Name="Coin"..i, Size=Vector3.new(2,2,0.4), Position=Vector3.new(x,3,z), Color=Color3.fromRGB(255, 220, 80), Material=Enum.Material.Neon, Parent=coins, Shape=Enum.PartType.Cylinder})
\tcoin.Orientation = Vector3.new(0,0,90)
end
` + worldFooter(name);
  }

  function worldTycoon(plan, idea, flags, theme, name, safe) {
    return worldHeader(name, safe) + `
part({Name="Baseplate", Size=Vector3.new(400,2,400), Position=Vector3.new(0,-1,0), Color=Color3.fromRGB(80, 160, 80), Material=Enum.Material.Grass})
spawnAt(Vector3.new(0, 1, 80))
part({Name="Road", Size=Vector3.new(30,1,300), Position=Vector3.new(0,0.1,0), Color=Color3.fromRGB(60,60,60), Material=Enum.Material.Asphalt})

local function makePlot(x, z, ownerName)
\tlocal plot = model(ownerName, map)
\tpart({Name="Floor", Size=Vector3.new(80,1,100), Position=Vector3.new(x,0.5,z), Color=Color3.fromRGB(140, 140, 140), Material=Enum.Material.Concrete, Parent=plot})
\tpart({Name="Dropper", Size=Vector3.new(6,8,6), Position=Vector3.new(x-20,4,z-20), Color=Color3.fromRGB(255, 180, 60), Material=Enum.Material.Metal, Parent=plot})
\tpart({Name="Conveyor", Size=Vector3.new(8,1,50), Position=Vector3.new(x-20,1.5,z+10), Color=Color3.fromRGB(50,50,55), Material=Enum.Material.DiamondPlate, Parent=plot})
\tpart({Name="Collector", Size=Vector3.new(10,6,10), Position=Vector3.new(x-20,3,z+38), Color=Color3.fromRGB(80, 200, 120), Material=Enum.Material.SmoothPlastic, Parent=plot})
\tpart({Name="UpgradeButton", Size=Vector3.new(6,1,6), Position=Vector3.new(x+20,1.5,z-20), Color=Color3.fromRGB(182, 240, 156), Material=Enum.Material.Neon, Parent=plot})
\tmakeSign(ownerName, Vector3.new(x, 8, z-49), plot)
\treturn plot
end
makePlot(-90, -30, "Plot 1")
makePlot(90, -30, "Plot 2")
makeSign("${name}", Vector3.new(0, 12, -80), map)
local fountain = model("Fountain", map)
part({Name="FountainBase", Size=Vector3.new(16,2,16), Position=Vector3.new(0,1,-60), Color=Color3.fromRGB(150,150,160), Material=Enum.Material.Marble, Parent=fountain, Shape=Enum.PartType.Cylinder})
part({Name="Water", Size=Vector3.new(12,1.5,12), Position=Vector3.new(0,2.5,-60), Color=Color3.fromRGB(90,170,255), Material=Enum.Material.Glass, Parent=fountain, Transparency=0.3, Shape=Enum.PartType.Cylinder})
` + worldFooter(name);
  }

  function worldObby(plan, idea, flags, theme, name, safe) {
    return worldHeader(name, safe) + `
part({Name="Start", Size=Vector3.new(30,2,30), Position=Vector3.new(0,0,0), Color=Color3.fromRGB(90, 170, 90), Material=Enum.Material.SmoothPlastic})
spawnAt(Vector3.new(0, 2, 0))
makeSign("${name}", Vector3.new(0, 10, -14), map)

local checkpoints = Instance.new("Folder")
checkpoints.Name = "Checkpoints"
checkpoints.Parent = Workspace

local function checkpoint(n, pos)
\tlocal p = part({Name="Checkpoint"..n, Size=Vector3.new(10,1,10), Position=pos, Color=Color3.fromRGB(255, 220, 90), Material=Enum.Material.Neon})
\tp.Parent = checkpoints
\tpart({Name="Marker"..n, Size=Vector3.new(1,10,1), Position=pos + Vector3.new(0,5,0), Color=Color3.fromRGB(255,255,255), Material=Enum.Material.Neon, Transparency=0.4})
\treturn p
end

local stages = 10
local z = 20
for i = 1, stages do
\tlocal px = (i % 2 == 0) and 12 or -12
\tpart({Name="Stage"..i, Size=Vector3.new(10,1,10), Position=Vector3.new(px, 2 + (i*0.5), z), Color=Color3.fromHSV((i/stages), 0.5, 0.9), Material=Enum.Material.SmoothPlastic})
\tif i < stages then
\t\tpart({Name="Jump"..i, Size=Vector3.new(6,1,6), Position=Vector3.new(0, 2 + (i*0.5) + 0.25, z + 10), Color=Color3.fromRGB(200, 80, 80), Material=Enum.Material.Neon})
\tend
\tif i % 2 == 0 then checkpoint(i, Vector3.new(px, 3 + (i*0.5), z)) end
\tz = z + 20
end
part({Name="Finish", Size=Vector3.new(30,2,30), Position=Vector3.new(0, 2 + (stages*0.5) + 1, z + 10), Color=Color3.fromRGB(255, 215, 80), Material=Enum.Material.Neon})
makeSign("FINISH!", Vector3.new(0, 12 + (stages*0.5), z + 10), map)
` + worldFooter(name);
  }

  function worldHorror(plan, idea, flags, theme, name, safe) {
    return worldHeader(name, safe) + `
part({Name="Floor", Size=Vector3.new(200,2,200), Position=Vector3.new(0,-1,0), Color=Color3.fromRGB(45, 45, 50), Material=Enum.Material.Concrete})
spawnAt(Vector3.new(0, 1, 80))

local spawns = Instance.new("Folder")
spawns.Name = "Spawns"
spawns.Parent = Workspace
local lobbySpawn = part({Name="LobbySpawn", Size=Vector3.new(10,1,10), Position=Vector3.new(0,0.5,70), Color=Color3.fromRGB(80,80,90), Material=Enum.Material.SmoothPlastic})
lobbySpawn.Parent = spawns

local walls = model("MazeWalls", map)
local wallData = {
\t{size=Vector3.new(120,14,2), pos=Vector3.new(0,7,-60)},
\t{size=Vector3.new(120,14,2), pos=Vector3.new(0,7,60)},
\t{size=Vector3.new(2,14,120), pos=Vector3.new(-60,7,0)},
\t{size=Vector3.new(2,14,120), pos=Vector3.new(60,7,0)},
\t{size=Vector3.new(60,14,2), pos=Vector3.new(-20,7,-20)},
\t{size=Vector3.new(2,14,50), pos=Vector3.new(10,7,5)},
\t{size=Vector3.new(50,14,2), pos=Vector3.new(25,7,20)},
\t{size=Vector3.new(2,14,60), pos=Vector3.new(-30,7,20)},
\t{size=Vector3.new(40,14,2), pos=Vector3.new(-10,7,35)},
}
for i, w in ipairs(wallData) do
\tpart({Name="Wall"..i, Size=w.size, Position=w.pos, Color=Color3.fromRGB(55, 50, 55), Material=Enum.Material.Slate, Parent=walls})
end

local keysFolder = Instance.new("Folder")
keysFolder.Name = "Keys"
keysFolder.Parent = Workspace
local keyPositions = {Vector3.new(-40,3,-40), Vector3.new(40,3,-10), Vector3.new(-10,3,45)}
for i, pos in ipairs(keyPositions) do
\tlocal k = part({Name="Key", Size=Vector3.new(2,2,2), Position=pos, Color=Color3.fromRGB(255, 230, 80), Material=Enum.Material.Neon, Shape=Enum.PartType.Ball})
\tk.Parent = keysFolder
\taddLight(map, pos + Vector3.new(0,2,0), Color3.fromRGB(255, 230, 120), 1, 18)
end

part({Name="ExitDoor", Size=Vector3.new(10,14,2), Position=Vector3.new(0,7,59), Color=Color3.fromRGB(80, 200, 120), Material=Enum.Material.Neon})
makeSign("EXIT", Vector3.new(0, 10, 58), map)

Lighting.Ambient = Color3.fromRGB(20, 20, 25)
Lighting.OutdoorAmbient = Color3.fromRGB(20, 20, 25)
Lighting.ClockTime = 0
Lighting.Brightness = 0.5
Lighting.FogEnd = 120
Lighting.FogColor = Color3.fromRGB(10,10,15)

print("[Map Builder] ${name} horror map generated!")
`;
  }

  function worldSurvival(plan, idea, flags, theme, name, safe) {
    return worldHeader(name, safe) + `
part({Name="Arena", Size=Vector3.new(220,3,220), Position=Vector3.new(0,-1,0), Color=Color3.fromRGB(86, 140, 86), Material=Enum.Material.Grass})
part({Name="Water", Size=Vector3.new(500,2,500), Position=Vector3.new(0,-6,0), Color=Color3.fromRGB(60, 130, 200), Material=Enum.Material.Water, Transparency=0.2})
spawnAt(Vector3.new(0, 2, 90))

local spawns = Instance.new("Folder")
spawns.Name = "Spawns"
spawns.Parent = Workspace
for i = 1, 8 do
\tlocal angle = (i/8) * math.pi * 2
\tlocal x = math.cos(angle) * 70
\tlocal z = math.sin(angle) * 70
\tlocal sp = part({Name="Spawn"..i, Size=Vector3.new(8,1,8), Position=Vector3.new(x,1,z), Color=Color3.fromRGB(120,120,130), Material=Enum.Material.SmoothPlastic})
\tsp.Parent = spawns
end

local props = model("Props", map)
for i, pos in ipairs({Vector3.new(-30,3,0), Vector3.new(30,3,10), Vector3.new(0,3,-35), Vector3.new(-50,3,40), Vector3.new(50,3,-30)}) do
\tpart({Name="Crate"..i, Size=Vector3.new(8,8,8), Position=pos, Color=Color3.fromRGB(140, 100, 60), Material=Enum.Material.WoodPlanks, Parent=props})
end

local tower = model("CenterTower", map)
part({Name="TowerBase", Size=Vector3.new(20,2,20), Position=Vector3.new(0,2,0), Color=Color3.fromRGB(120,120,130), Material=Enum.Material.Concrete, Parent=tower})
part({Name="TowerPillar", Size=Vector3.new(6,24,6), Position=Vector3.new(0,14,0), Color=Color3.fromRGB(150,150,160), Material=Enum.Material.Concrete, Parent=tower})
makeSign("${name}", Vector3.new(0, 24, -9.4), tower)
` + worldFooter(name);
  }

  function worldRacing(plan, idea, flags, theme, name, safe) {
    return worldHeader(name, safe) + `
part({Name="Ground", Size=Vector3.new(500,2,500), Position=Vector3.new(0,-1,0), Color=Color3.fromRGB(70, 130, 70), Material=Enum.Material.Grass})
spawnAt(Vector3.new(0, 2, 0))
local track = model("Track", map)
local function trackPiece(pos, size)
\treturn part({Name="TrackPiece", Size=size, Position=pos, Color=Color3.fromRGB(55,55,60), Material=Enum.Material.Asphalt, Parent=track})
end
trackPiece(Vector3.new(0,0.2,0), Vector3.new(60,1,200))
trackPiece(Vector3.new(160,0.2,0), Vector3.new(60,1,200))
trackPiece(Vector3.new(80,0.2,-100), Vector3.new(220,1,60))
trackPiece(Vector3.new(80,0.2,100), Vector3.new(220,1,60))
part({Name="FinishLine", Size=Vector3.new(60,1.1,6), Position=Vector3.new(0,0.25,0), Color=Color3.fromRGB(255,255,255), Material=Enum.Material.SmoothPlastic, Parent=track})
makeSign("START / FINISH", Vector3.new(0, 10, -12), map)
` + worldFooter(name);
  }

  function worldArena(plan, idea, flags, theme, name, safe) {
    return worldHeader(name, safe) + `
part({Name="Baseplate", Size=Vector3.new(260,2,260), Position=Vector3.new(0,-1,0), Color=Color3.fromRGB(95, 95, 105), Material=Enum.Material.Concrete})
spawnAt(Vector3.new(0, 1, 90))
local arena = model("Arena", map)
part({Name="ArenaFloor", Size=Vector3.new(120,1,120), Position=Vector3.new(0,0.5,0), Color=Color3.fromRGB(130, 70, 70), Material=Enum.Material.SmoothPlastic, Parent=arena})
part({Name="WallN", Size=Vector3.new(124,10,2), Position=Vector3.new(0,5,-61), Color=Color3.fromRGB(70,70,80), Material=Enum.Material.Metal, Parent=arena})
part({Name="WallS", Size=Vector3.new(124,10,2), Position=Vector3.new(0,5,61), Color=Color3.fromRGB(70,70,80), Material=Enum.Material.Metal, Parent=arena})
part({Name="WallE", Size=Vector3.new(2,10,124), Position=Vector3.new(61,5,0), Color=Color3.fromRGB(70,70,80), Material=Enum.Material.Metal, Parent=arena})
part({Name="WallW", Size=Vector3.new(2,10,124), Position=Vector3.new(-61,5,0), Color=Color3.fromRGB(70,70,80), Material=Enum.Material.Metal, Parent=arena})
makeSign("${name}", Vector3.new(0, 12, -60), arena)

local spawns = Instance.new("Folder")
spawns.Name = "Spawns"
spawns.Parent = Workspace
for i = 1, 8 do
\tlocal angle = (i/8) * math.pi * 2
\tlocal x = math.cos(angle) * 45
\tlocal z = math.sin(angle) * 45
\tlocal sp = part({Name="Spawn"..i, Size=Vector3.new(6,1,6), Position=Vector3.new(x,1.2,z), Color=Color3.fromRGB(182,240,156), Material=Enum.Material.Neon})
\tsp.Parent = spawns
end
for _, pos in ipairs({Vector3.new(-20,3,-20), Vector3.new(20,3,20), Vector3.new(-20,3,20), Vector3.new(20,3,-20)}) do
\tpart({Name="Cover", Size=Vector3.new(8,6,8), Position=pos, Color=Color3.fromRGB(100,100,110), Material=Enum.Material.DiamondPlate, Parent=arena})
end
` + worldFooter(name);
  }

  function worldRoleplay(plan, idea, flags, theme, name, safe) {
    return worldHeader(name, safe) + `
part({Name="Ground", Size=Vector3.new(400,2,400), Position=Vector3.new(0,-1,0), Color=Color3.fromRGB(85, 160, 85), Material=Enum.Material.Grass})
spawnAt(Vector3.new(0, 1, 60))
part({Name="MainRoad", Size=Vector3.new(30,1,260), Position=Vector3.new(0,0.1,0), Color=Color3.fromRGB(55,55,60), Material=Enum.Material.Asphalt})
part({Name="SideRoad", Size=Vector3.new(200,1,20), Position=Vector3.new(0,0.1,-40), Color=Color3.fromRGB(55,55,60), Material=Enum.Material.Asphalt})

local function makeBuilding(label, pos, size, color)
\tlocal b = model(label, map)
\tpart({Name="Building", Size=size, Position=pos, Color=color, Material=Enum.Material.SmoothPlastic, Parent=b})
\tpart({Name="Roof", Size=Vector3.new(size.X+2,1,size.Z+2), Position=pos + Vector3.new(0, size.Y/2 + 0.5, 0), Color=Color3.fromRGB(90,70,60), Material=Enum.Material.SmoothPlastic, Parent=b})
\tmakeSign(label, pos + Vector3.new(0, 2, size.Z/2 + 0.6), b)
\taddLight(b, pos + Vector3.new(0, size.Y/2 - 2, 0), Color3.fromRGB(255, 240, 200), 1.5, 30)
\treturn b
end

makeBuilding("Cafe", Vector3.new(-50,8,-40), Vector3.new(30,16,28), Color3.fromRGB(210, 170, 140))
makeBuilding("Shop", Vector3.new(50,8,-40), Vector3.new(28,16,28), Color3.fromRGB(160, 190, 220))
makeBuilding("House", Vector3.new(-60,7,30), Vector3.new(26,14,24), Color3.fromRGB(230, 210, 180))
makeBuilding("House 2", Vector3.new(60,7,30), Vector3.new(26,14,24), Color3.fromRGB(200, 220, 200))

local function makeTree(pos)
\tlocal t = model("Tree", map)
\tpart({Name="Trunk", Size=Vector3.new(2,8,2), Position=pos + Vector3.new(0,4,0), Color=Color3.fromRGB(102, 66, 33), Material=Enum.Material.Wood, Parent=t})
\tpart({Name="Leaves", Size=Vector3.new(8,8,8), Position=pos + Vector3.new(0,10,0), Color=Color3.fromRGB(56, 120, 56), Material=Enum.Material.Grass, Parent=t, Shape=Enum.PartType.Ball})
end
for _, pos in ipairs({Vector3.new(-100,0,-80), Vector3.new(100,0,-80), Vector3.new(-100,0,80), Vector3.new(100,0,80), Vector3.new(0,0,-120)}) do makeTree(pos) end

makeSign("${name}", Vector3.new(0, 10, -90), map)
` + worldFooter(name);
  }


  function renderPlan(plan) {
    currentPlan = plan;
    currentTab = 'server';

    outputEyebrow.textContent = 'Your game is ready';
    outputTitle.textContent = plan.name;
    statusDot.className = 'output-status-dot done';

    gameNameEl.textContent = plan.name;
    gamePitchEl.textContent = plan.pitch;

    genreRow.innerHTML = '';
    const tags = [...new Set([plan.genre.charAt(0).toUpperCase() + plan.genre.slice(1), ...(plan.tags || [])])];
    tags.slice(0, 4).forEach(t => {
      const span = document.createElement('span');
      span.className = 'genre-pill';
      span.textContent = t;
      genreRow.appendChild(span);
    });

    viralHookEl.textContent = plan.viralHook;

    hookList.innerHTML = '';
    plan.hooks.forEach(h => {
      const li = document.createElement('li');
      li.textContent = h;
      hookList.appendChild(li);
    });

    loopList.innerHTML = '';
    plan.loop.forEach(step => {
      const li = document.createElement('li');
      li.textContent = step;
      loopList.appendChild(li);
    });

    moneyList.innerHTML = '';
    plan.monetization.forEach(m => {
      const li = document.createElement('li');
      li.textContent = m;
      moneyList.appendChild(li);
    });

    paidItemsEl.innerHTML = '';
    (plan.paidItems || []).forEach(item => {
      const div = document.createElement('div');
      div.className = 'paid-item';
      div.innerHTML = `
        <div class="paid-item-top">
          <span class="paid-item-type">${esc(item.type)}</span>
          <span class="paid-item-price">R$ ${esc(String(item.price))}</span>
        </div>
        <div class="paid-item-name">${esc(item.name)}</div>
        <div class="paid-item-desc">${esc(item.desc)}</div>
        <div class="paid-item-id">ID: ${esc(String(item.id))} (placeholder)</div>
      `;
      paidItemsEl.appendChild(div);
    });

    // Scripts
    syncCodeTab();

    outputPlaceholder.hidden = true;
    result.hidden = false;

    // Scroll output into view (gently)
    const top = outputSection.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  function syncCodeTab() {
    if (!currentPlan) return;
    const tabs = document.querySelectorAll('.tab[data-tab]');
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === currentTab));

    if (currentTab === 'server') {
      codeFileName.textContent = 'ServerScriptService/GameServer.lua';
      codeBlock.textContent = currentPlan.serverScript;
    } else if (currentTab === 'client') {
      codeFileName.textContent = 'StarterPlayerScripts/GameClient.lua';
      codeBlock.textContent = currentPlan.clientScript;
    } else if (currentTab === 'world') {
      codeFileName.textContent = 'ServerScriptService/BuildWorld.lua  (run once, then disable/delete)';
      codeBlock.textContent = currentPlan.worldScript;
    } else {
      codeFileName.textContent = 'ALL-IN-ONE SETUP (follow steps below)';
      codeBlock.textContent = currentPlan.allInOne || buildAllInOne(currentPlan);
    }
  }

  async function handleBuild() {
    const idea = cleanIdea(ideaInput.value);
    if (!idea) {
      ideaInput.focus();
      ideaInput.placeholder = "Try: make a simulator where you hatch pets and prestige for multipliers...";
      shake(ideaInput.closest('.prompt-card'));
      return;
    }
    if (isBuilding) return;
    isBuilding = true;
    buildBtn.disabled = true;
    buildBtn.querySelector('.build-btn-text').textContent = 'building...';

    try {
      // Hide previous result while building
      result.hidden = true;
      outputPlaceholder.hidden = true;

      // Scroll to output so user sees progress
      const top = outputSection.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });

      // small staged animation, then render
      const plan = buildPlan(idea);
      await animateBuild();
      renderPlan(plan);
    } catch (err) {
      console.error('Build failed:', err);
      outputEyebrow.textContent = 'Something went wrong';
      outputTitle.textContent = 'Could not build that idea';
      statusDot.className = 'output-status-dot';
      outputPlaceholder.hidden = false;
      result.hidden = true;
    } finally {
      buildBtn.disabled = false;
      buildBtn.querySelector('.build-btn-text').textContent = 'build it';
      isBuilding = false;
    }
  }

  function shake(el) {
    if (!el) return;
    el.animate([
      { transform: 'translateX(0)' },
      { transform: 'translateX(-6px)' },
      { transform: 'translateX(6px)' },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(4px)' },
      { transform: 'translateX(0)' }
    ], { duration: 320, easing: 'ease-in-out' });
  }

  function resetOutput() {
    currentPlan = null;
    currentTab = 'server';
    resetSteps();
    statusDot.className = 'output-status-dot';
    outputEyebrow.textContent = 'Ready to build';
    outputTitle.textContent = 'Your game will appear here';
    outputPlaceholder.hidden = false;
    result.hidden = true;
    ideaInput.value = '';
    ideaInput.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- Events ----------
  buildBtn.addEventListener('click', handleBuild);

  ideaInput.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleBuild();
    }
  });

  resetBtn.addEventListener('click', resetOutput);

  // Suggestion chips
  document.querySelectorAll('.chip[data-idea]').forEach(chip => {
    chip.addEventListener('click', () => {
      ideaInput.value = chip.dataset.idea;
      ideaInput.focus();
      // auto build for convenience
      handleBuild();
    });
  });

  // Example cards
  document.querySelectorAll('.example-card[data-idea]').forEach(card => {
    card.addEventListener('click', () => {
      ideaInput.value = card.dataset.idea;
      handleBuild();
    });
  });

  // Tabs
  document.querySelectorAll('.tab[data-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      currentTab = tab.dataset.tab;
      syncCodeTab();
    });
  });

  // Copy
  copyBtn.addEventListener('click', async () => {
    const text = codeBlock.textContent || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showCopied();
    } catch (err) {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showCopied(); }
      catch(e) { /* ignore */ }
      document.body.removeChild(ta);
    }
  });

  function showCopied() {
    copyBtn.classList.add('copied');
    const span = copyBtn.querySelector('span');
    const original = span.textContent;
    span.textContent = 'Copied!';
    setTimeout(() => {
      copyBtn.classList.remove('copied');
      span.textContent = original;
    }, 1400);
  }

  // FAQ accordion
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    const panel = item.querySelector('.faq-a');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // close others
      document.querySelectorAll('.faq-item.open').forEach(other => {
        if (other === item) return;
        other.classList.remove('open');
        other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-a').style.maxHeight = '0px';
      });
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = !isOpen ? panel.scrollHeight + 'px' : '0px';
    });
  });

  // Mobile menu
  mobileMenu.addEventListener('click', () => {
    const open = mobileDrawer.classList.toggle('open');
    mobileMenu.setAttribute('aria-expanded', String(open));
  });
  mobileDrawer.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      mobileMenu.setAttribute('aria-expanded', 'false');
    });
  });

  // Scroll to builder
  scrollToBuilder.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => ideaInput.focus(), 350);
  });

  // Close mobile drawer on outside click
  document.addEventListener('click', (e) => {
    if (!mobileDrawer.classList.contains('open')) return;
    if (mobileDrawer.contains(e.target) || mobileMenu.contains(e.target)) return;
    mobileDrawer.classList.remove('open');
    mobileMenu.setAttribute('aria-expanded', 'false');
  });

  // If URL has ?idea=..., prefill
  const params = new URLSearchParams(window.location.search);
  const preset = params.get('idea');
  if (preset) {
    ideaInput.value = preset;
  }
})();
