
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const STRATZ_API_URL = "https://api.stratz.com/graphql";
const OPENDOTA_URL = "https://api.opendota.com/api";

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ==========================================
// GAME STATE INTEGRATION (GSI)
// ==========================================

let latestGsiState = null;
let gsiLastUpdate = null;

const GSI_TIMEOUT = 15000;

// Приём данных от Dota 2
app.post("/api/gsi", (req, res) => {
  const state = req.body;

  if (!state || typeof state !== "object" || Array.isArray(state)) {
    return res.status(400).json({
      success: false,
      message: "Некорректные данные GSI",
    });
  }

  latestGsiState = state;
  gsiLastUpdate = Date.now();

  console.log(
    "[GSI] Data received:",
    new Date(gsiLastUpdate).toLocaleTimeString()
  );

  console.log("[GSI] Available sections:", Object.keys(state));

  res.status(200).json({
    success: true,
  });
});

// Статус подключения
app.get("/api/gsi/status", (req, res) => {
  const connected =
    gsiLastUpdate !== null &&
    Date.now() - gsiLastUpdate < GSI_TIMEOUT;

  res.json({
    connected,
    lastUpdate: gsiLastUpdate
      ? new Date(gsiLastUpdate).toISOString()
      : null,
    secondsSinceUpdate: gsiLastUpdate
      ? Math.floor((Date.now() - gsiLastUpdate) / 1000)
      : null,
  });
});

// Последнее состояние игры
app.get("/api/gsi/state", (req, res) => {
  const connected =
    gsiLastUpdate !== null &&
    Date.now() - gsiLastUpdate < GSI_TIMEOUT;

  res.json({
    connected,
    receivedAt: gsiLastUpdate
      ? new Date(gsiLastUpdate).toISOString()
      : null,
    state: latestGsiState,
  });
});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "DraftLab server is running",
  });
});

// ==========================================
// STRATZ
// ==========================================

app.get("/api/stratz/status", (req, res) => {
  res.json({
    configured: Boolean(process.env.STRATZ_API_TOKEN),
    provider: "STRATZ",
    endpoint: STRATZ_API_URL,
  });
});

app.get("/api/stratz/test", async (req, res) => {
  const token = process.env.STRATZ_API_TOKEN;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "STRATZ_API_TOKEN не найден",
    });
  }

  try {
    const response = await fetch(STRATZ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        query: "{ live { matches { matchId } } }",
      }),
    });

    const responseText = await response.text();

    if (!response.ok) {
      return res.status(502).json({
        success: false,
        message: "STRATZ вернул HTTP-ошибку",
        upstreamStatus: response.status,
        contentType: response.headers.get("content-type"),
        responsePreview: responseText.slice(0, 500),
      });
    }

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      return res.status(502).json({
        success: false,
        message: "STRATZ вернул не JSON",
        upstreamStatus: response.status,
        contentType: response.headers.get("content-type"),
        responsePreview: responseText.slice(0, 500),
      });
    }

    if (data.errors) {
      return res.status(502).json({
        success: false,
        message: "Ошибка GraphQL",
        errors: data.errors,
      });
    }

    res.json({
      success: true,
      message: "Подключение к STRATZ работает",
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Не удалось подключиться к STRATZ",
      error: error.message,
    });
  }
});

// ==========================================
// OPENDOTA
// ==========================================

const openDotaCache = new Map();

async function fetchOpenDota(path, options = {}) {
  const useCache = options.useCache !== false;

  if (useCache) {
    const cached = openDotaCache.get(path);

    if (cached && Date.now() - cached.time < 10 * 60 * 1000) {
      return cached.data;
    }
  }

  const url = new URL(`${OPENDOTA_URL}${path}`);

  if (process.env.OPENDOTA_API_KEY) {
    url.searchParams.set("api_key", process.env.OPENDOTA_API_KEY);
  }

  const response = await fetch(url, {
    signal: AbortSignal.timeout(60000),
  });

  if (!response.ok) {
    throw new Error(`OpenDota HTTP ${response.status}`);
  }

  const data = await response.json();

  if (useCache) {
    openDotaCache.set(path, {
      data,
      time: Date.now(),
    });
  }

  return data;
}

// ==========================================
// OPENDOTA HEROES
// ==========================================

app.get("/api/opendota/heroes", async (req, res) => {
  try {
    const data = await fetchOpenDota("/heroes");
    res.json(data);
  } catch (error) {
    console.error("OpenDota heroes error:", error.message);

    res.status(502).json({
      success: false,
      message: "Не удалось получить список героев OpenDota",
    });
  }
});

// ==========================================
// OPENDOTA HERO STATS
// ==========================================

app.get("/api/opendota/hero-stats", async (req, res) => {
  try {
    const data = await fetchOpenDota("/heroStats");
    res.json(data);
  } catch (error) {
    console.error("OpenDota stats error:", error.message);

    res.status(502).json({
      success: false,
      message: "Не удалось получить статистику OpenDota",
    });
  }
});

// ==========================================
// OPENDOTA MATCHUPS
// ==========================================

app.get("/api/opendota/heroes/:id/matchups", async (req, res) => {
  const heroId = Number(req.params.id);

  if (!Number.isInteger(heroId) || heroId <= 0) {
    return res.status(400).json({
      success: false,
      message: "Некорректный ID героя",
    });
  }

  try {
    const data = await fetchOpenDota(
      `/heroes/${heroId}/matchups`
    );

    res.json(data);
  } catch (error) {
    console.error("OpenDota matchups error:", error.message);

    res.status(502).json({
      success: false,
      message: "Не удалось получить матчапы героя",
    });
  }
});

// ==========================================
// OPENDOTA MATCH DETAILS
// ==========================================

app.get("/api/opendota/matches/:id", async (req, res) => {
  const matchId = req.params.id;

  if (!/^\d+$/.test(matchId) || Number(matchId) <= 0) {
    return res.status(400).json({
      success: false,
      message: "Некорректный ID матча",
    });
  }

  try {
    // Матчи не кэшируются.
    // Это позволяет повторно получать обновлённые данные OpenDota.
    const match = await fetchOpenDota(`/matches/${matchId}`, {
      useCache: false,
    });

    const players = match.players || [];

    const radiant = players
      .filter(
        (player) =>
          Number.isInteger(player.player_slot) &&
          player.player_slot < 128 &&
          player.hero_id > 0
      )
      .map((player) => ({
        hero_id: player.hero_id,
        player_slot: player.player_slot,
      }))
      .sort((a, b) => a.player_slot - b.player_slot);

    const dire = players
      .filter(
        (player) =>
          Number.isInteger(player.player_slot) &&
          player.player_slot >= 128 &&
          player.hero_id > 0
      )
      .map((player) => ({
        hero_id: player.hero_id,
        player_slot: player.player_slot,
      }))
      .sort((a, b) => a.player_slot - b.player_slot);

    // Проверяем, что OpenDota обработала всех игроков.
    if (radiant.length !== 5 || dire.length !== 5) {
      return res.status(503).json({
        success: false,
        processing: true,
        message: "OpenDota ещё обрабатывает матч",
        radiantPlayers: radiant.length,
        direPlayers: dire.length,
      });
    }

    res.json({
      success: true,
      match_id: match.match_id,
      radiant_win: match.radiant_win,
      duration: match.duration,
      start_time: match.start_time,
      radiant,
      dire,
      picks_bans: match.picks_bans || [],
    });
  } catch (error) {
    console.error("OpenDota match error:", error.message);

    res.status(502).json({
      success: false,
      message: "Матч пока недоступен в OpenDota",
    });
  }
});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, "127.0.0.1", () => {
  console.log(`DraftLab API: http://127.0.0.1:${PORT}`);
  console.log(`GSI endpoint: http://127.0.0.1:${PORT}/api/gsi`);
});
