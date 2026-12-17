
import { useEffect, useMemo, useState } from "react";
import { Search, X, Swords, Radio, UserRound } from "lucide-react";

import { heroes as fallbackHeroes, type Hero } from "../data/heroes";
import {
  fetchOpenDotaHeroes,
  fetchOpenDotaMatch,
} from "../services/openDota";
import { fetchOpenDotaMatchups } from "../services/openDotaMatchups";
import {
  analyzeDraft,
  type DraftAnalysis,
} from "../utils/analyzeDraft";

import "./Draft.css";

type Team = "radiant" | "dire";
type DraftMode = "manual" | "live";

type GsiResponse = {
  connected: boolean;
  receivedAt?: string;
  state?: {
    map?: {
      name?: string;
      game_state?: string;
      matchid?: string | number;
    };
    player?: {
      team_name?: string;
      player_slot?: number;
      team_slot?: number;
    };
    hero?: {
      id?: number;
      name?: string;
    };
  };
};

const positionNames: Record<number, string> = {
  1: "Carry",
  2: "Mid",
  3: "Offlane",
  4: "Soft Support",
  5: "Hard Support",
};

const GAME_IN_PROGRESS = "DOTA_GAMERULES_STATE_GAME_IN_PROGRESS";
const POST_GAME = "DOTA_GAMERULES_STATE_POST_GAME";

function AnalysisCard({
  team,
  result,
}: {
  team: Team;
  result: DraftAnalysis;
}) {
  return (
    <div className={`analysis-card ${team}-card`}>
      <h3>{team === "radiant" ? "Radiant" : "Dire"}</h3>

      <div className="analysis-score">
        {result.score}
        <span>/100</span>
      </div>

      <h4>{result.verdict}</h4>

      <div className="analysis-stat">
        <span>Role Balance</span>
        <strong>{result.roleScore}/100</strong>
      </div>

      <div className="analysis-stat">
        <span>Synergy</span>
        <strong>{result.synergyScore}/100</strong>
      </div>

      <div className="analysis-stat">
        <span>Matchups</span>
        <strong>{result.counterScore}/100</strong>
      </div>

      <h4>Role Distribution</h4>

      <div className="position-list">
        {result.roleAssignments.map((assignment) => (
          <div className="analysis-stat" key={assignment.hero}>
            <span>
              {assignment.position
                ? `${assignment.position} — ${positionNames[assignment.position]}`
                : "Position not determined"}
            </span>
            <strong>{assignment.hero}</strong>
          </div>
        ))}
      </div>

      {result.missingPositions.length > 0 && (
        <p>Missing positions: {result.missingPositions.join(", ")}</p>
      )}

      <h4>Strengths</h4>

      <ul>
        {result.strengths.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>

      <h4>Matchup Statistics</h4>

      {result.counters.length > 0 ? (
        <ul>
          {result.counters.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      ) : (
        <p>No sufficient matchup data available.</p>
      )}

      <h4>Weaknesses</h4>

      <ul>
        {result.weaknesses.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default function Draft() {
  const [heroes, setHeroes] = useState<Hero[]>(fallbackHeroes);
  const [heroesLoading, setHeroesLoading] = useState(true);
  const [heroesError, setHeroesError] = useState(false);

  const [radiant, setRadiant] = useState<Hero[]>([]);
  const [dire, setDire] = useState<Hero[]>([]);

  const [search, setSearch] = useState("");
  const [activeTeam, setActiveTeam] = useState<Team>("radiant");
  const [mode, setMode] = useState<DraftMode>("manual");

  const [gsi, setGsi] = useState<GsiResponse | null>(null);

  const [analysisLoading, setAnalysisLoading] = useState(false);

  const [analysis, setAnalysis] = useState<{
    radiant: DraftAnalysis;
    dire: DraftAnalysis;
  } | null>(null);

  // Автоматический импорт завершённого матча
  const [trackedMatchId, setTrackedMatchId] = useState<string | null>(null);
  const [sawLiveMatch, setSawLiveMatch] = useState(false);
  const [importedMatchId, setImportedMatchId] = useState<string | null>(null);
  const [matchImportStatus, setMatchImportStatus] = useState("");
  const [matchWinner, setMatchWinner] = useState<Team | null>(null);

  // ==========================================
  // LOAD HEROES
  // ==========================================

  useEffect(() => {
    fetchOpenDotaHeroes()
      .then((data) => {
        setHeroes(data);
        setHeroesError(false);
      })
      .catch((error) => {
        console.error("Hero loading error:", error);
        setHeroesError(true);
      })
      .finally(() => {
        setHeroesLoading(false);
      });
  }, []);

  // ==========================================
  // GSI POLLING
  // ==========================================

  useEffect(() => {
    let active = true;

    const updateGsi = async () => {
      try {
        const response = await fetch("/api/gsi/state", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("GSI unavailable");
        }

        const data = (await response.json()) as GsiResponse;

        if (active) {
          setGsi(data);
        }
      } catch {
        if (active) {
          setGsi(null);
        }
      }
    };

    updateGsi();

    const interval = window.setInterval(updateGsi, 1000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  // ==========================================
  // GSI DATA
  // ==========================================

  const connected = gsi?.connected === true;
  const gameState = gsi?.state?.map?.game_state;
  const playerTeam = gsi?.state?.player?.team_name;
  const playerHeroId = gsi?.state?.hero?.id;
  const mapName = gsi?.state?.map?.name ?? "";

  const rawMatchId = gsi?.state?.map?.matchid;
  const numericMatchId = Number(rawMatchId);

  const currentMatchId =
    Number.isSafeInteger(numericMatchId) && numericMatchId > 0
      ? String(numericMatchId)
      : null;

  const isDemo = mapName.startsWith("hero_demo");

  const isLiveGame =
    connected &&
    gameState === GAME_IN_PROGRESS &&
    Boolean(playerTeam) &&
    Boolean(playerHeroId) &&
    !isDemo;

  const playerHero = useMemo(
    () => heroes.find((hero) => hero.id === playerHeroId),
    [heroes, playerHeroId]
  );

  const selectedHeroes = useMemo(
    () => [...radiant, ...dire],
    [radiant, dire]
  );

  // ==========================================
  // REMEMBER CURRENT MATCH ID
  // ==========================================

  useEffect(() => {
    if (
      !connected ||
      gameState !== GAME_IN_PROGRESS ||
      isDemo ||
      !currentMatchId
    ) {
      return;
    }

    setSawLiveMatch(true);

    setTrackedMatchId((previous) => {
      if (previous === currentMatchId) {
        return previous;
      }

      return currentMatchId;
    });
  }, [
    connected,
    gameState,
    isDemo,
    currentMatchId,
  ]);

  // ==========================================
  // ADD OWN HERO DURING LIVE MATCH
  // ==========================================

  useEffect(() => {
    if (mode !== "live" || !isLiveGame || !playerHero) {
      return;
    }

    const team: Team =
      playerTeam === "radiant" ? "radiant" : "dire";

    if (team === "radiant") {
      setRadiant((current) => {
        if (current.some((hero) => hero.id === playerHero.id)) {
          return current;
        }

        if (current.length >= 5) {
          return current;
        }

        return [...current, playerHero];
      });
    } else {
      setDire((current) => {
        if (current.some((hero) => hero.id === playerHero.id)) {
          return current;
        }

        if (current.length >= 5) {
          return current;
        }

        return [...current, playerHero];
      });
    }

    setActiveTeam(team);
    setAnalysis(null);
  }, [mode, isLiveGame, playerHero, playerTeam]);

  // ==========================================
  // IMPORT COMPLETED MATCH
  // ==========================================

  useEffect(() => {
    const matchFinished =
      mode === "live" &&
      sawLiveMatch &&
      Boolean(trackedMatchId) &&
      gameState === POST_GAME;

    if (
      !matchFinished ||
      !trackedMatchId ||
      heroesLoading ||
      importedMatchId === trackedMatchId
    ) {
      return;
    }

    let cancelled = false;
    let timer: number | undefined;

    const importMatch = async () => {
      const maxAttempts = 12;
      const retryDelay = 15000;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        if (cancelled) {
          return;
        }

        setMatchImportStatus(
          `Loading match ${trackedMatchId}... Attempt ${attempt}/${maxAttempts}`
        );

        try {
          const match = await fetchOpenDotaMatch(trackedMatchId);

          if (cancelled) {
            return;
          }

          if (
            match.radiant.length !== 5 ||
            match.dire.length !== 5
          ) {
            throw new Error("Match data is incomplete.");
          }

          const heroById = new Map(
            heroes.map((hero) => [hero.id, hero])
          );

          const radiantHeroes = match.radiant.map((player) => {
            const hero = heroById.get(player.hero_id);

            if (!hero) {
              throw new Error(
                `Unknown Radiant hero ID: ${player.hero_id}`
              );
            }

            return hero;
          });

          const direHeroes = match.dire.map((player) => {
            const hero = heroById.get(player.hero_id);

            if (!hero) {
              throw new Error(
                `Unknown Dire hero ID: ${player.hero_id}`
              );
            }

            return hero;
          });

          setRadiant(radiantHeroes);
          setDire(direHeroes);

          setActiveTeam("radiant");
          setAnalysis(null);

          setMatchWinner(match.radiant_win ? "radiant" : "dire");
          setImportedMatchId(trackedMatchId);

          setMatchImportStatus(
            `Match ${trackedMatchId} successfully imported.`
          );

          return;
        } catch (error) {
          console.warn(
            `Match import attempt ${attempt} failed:`,
            error
          );

          if (attempt === maxAttempts) {
            setMatchImportStatus(
              "Could not load match yet. OpenDota may still be processing it. You can try again later."
            );

            return;
          }

          setMatchImportStatus(
            `OpenDota is processing the match. Retrying in 15 seconds... (${attempt}/${maxAttempts})`
          );

          await new Promise<void>((resolve) => {
            timer = window.setTimeout(resolve, retryDelay);
          });
        }
      }
    };

    importMatch();

    return () => {
      cancelled = true;

      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [
    mode,
    sawLiveMatch,
    trackedMatchId,
    gameState,
    heroesLoading,
    heroes,
    importedMatchId,
  ]);

  // ==========================================
  // MANUAL HERO SELECTION
  // ==========================================

  const addHero = (hero: Hero) => {
    if (selectedHeroes.some((item) => item.id === hero.id)) {
      return;
    }

    if (activeTeam === "radiant" && radiant.length < 5) {
      setRadiant((current) => [...current, hero]);
    } else if (activeTeam === "dire" && dire.length < 5) {
      setDire((current) => [...current, hero]);
    }

    setAnalysis(null);
  };

  const removeHero = (team: Team, id: number) => {
    setAnalysis(null);

    if (team === "radiant") {
      setRadiant((current) =>
        current.filter((hero) => hero.id !== id)
      );
    } else {
      setDire((current) =>
        current.filter((hero) => hero.id !== id)
      );
    }
  };

  const filteredHeroes = heroes.filter((hero) =>
    `${hero.name} ${hero.englishName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // ==========================================
  // ANALYZE DRAFT
  // ==========================================

  const handleAnalyze = async () => {
    if (radiant.length !== 5 || dire.length !== 5) {
      alert("Select 5 heroes for each team.");
      return;
    }

    try {
      setAnalysisLoading(true);
      setAnalysis(null);

      const matchups = await fetchOpenDotaMatchups([
        ...radiant,
        ...dire,
      ]);

      setAnalysis({
        radiant: analyzeDraft(radiant, dire, matchups),
        dire: analyzeDraft(dire, radiant, matchups),
      });
    } catch (error) {
      console.error("Draft analysis error:", error);

      alert(
        "Failed to load OpenDota statistics. Check the server and try again."
      );
    } finally {
      setAnalysisLoading(false);
    }
  };

  // ==========================================
  // RENDER TEAM
  // ==========================================

  const renderTeam = (team: Team, teamHeroes: Hero[]) => (
    <div className={`team-card ${team}-card`}>
      <div className="team-title">
        <h2>{team === "radiant" ? "Radiant" : "Dire"}</h2>
        <span>{teamHeroes.length}/5</span>
      </div>

      <div className="hero-slots">
        {Array.from({ length: 5 }).map((_, index) => {
          const hero = teamHeroes[index];

          return (
            <div className="hero-slot" key={index}>
              {hero ? (
                <>
                  <img src={hero.image} alt={hero.name} />

                  <div className="slot-info">
                    <strong>{hero.name}</strong>
                    <small>{hero.roles.join(", ")}</small>
                  </div>

                  <button
                    className="remove-hero"
                    onClick={() => removeHero(team, hero.id)}
                    aria-label={`Remove ${hero.name}`}
                  >
                    <X size={16} />
                  </button>
                </>
              ) : (
                <span className="empty-slot">
                  Slot {index + 1}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <button
        className="select-team"
        onClick={() => setActiveTeam(team)}
      >
        Select for {team === "radiant" ? "Radiant" : "Dire"}
      </button>
    </div>
  );

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="draft-page">
      <div className="draft-header">
        <div>
          <div className="eyebrow">DOTA 2 ANALYTICS</div>

          <h1>
            Draft <span>Analysis</span>
          </h1>

          <p>
            Build two team compositions and prepare the draft for analysis.
          </p>
        </div>
      </div>

      <div className="draft-mode-switch">
        <button
          className={mode === "manual" ? "active" : ""}
          onClick={() => setMode("manual")}
        >
          <UserRound size={17} />
          Manual
        </button>

        <button
          className={mode === "live" ? "active" : ""}
          onClick={() => setMode("live")}
        >
          <Radio size={17} />
          Live Match
        </button>
      </div>

      {mode === "live" && (
        <div
          className={`live-draft-status ${
            connected ? "online" : "offline"
          }`}
        >
          <span className="live-dot" />

          <div>
            <strong>
              {connected ? "GSI CONNECTED" : "WAITING FOR DOTA 2"}
            </strong>

            <p>
              {isLiveGame
                ? `Match in progress · ${playerTeam?.toUpperCase()}`
                : connected && isDemo
                  ? "Hero Demo detected. Demo data is not used as a Ranked match."
                  : connected && gameState === POST_GAME
                    ? "Match finished. Loading match data..."
                    : connected
                      ? "Waiting for a supported live match."
                      : "Start Dota 2 and enter a match."}
            </p>

            {isLiveGame && (
              <p>
                {playerHero
                  ? `Your hero: ${playerHero.englishName}`
                  : "Your hero is not yet available in the hero catalog."}
              </p>
            )}

            {trackedMatchId && (
              <p>Tracked match ID: {trackedMatchId}</p>
            )}

            {matchImportStatus && (
              <p>{matchImportStatus}</p>
            )}

            {matchWinner && importedMatchId && (
              <p>
                Winner:{" "}
                <strong>
                  {matchWinner === "radiant" ? "Radiant" : "Dire"}
                </strong>
              </p>
            )}
          </div>
        </div>
      )}

      <div className="teams-grid">
        {renderTeam("radiant", radiant)}
        {renderTeam("dire", dire)}
      </div>

      <div className="hero-picker">
        <div className="picker-heading">
          <div>
            <h2>Select Heroes</h2>

            {heroesLoading && (
              <p>Loading heroes from OpenDota...</p>
            )}

            {heroesError && (
              <p>Failed to load OpenDota. Using fallback list.</p>
            )}

            {!heroesLoading && !heroesError && (
              <p>Loaded heroes: {heroes.length}</p>
            )}

            <p>
              Adding to:{" "}
              <strong>
                {activeTeam === "radiant" ? "Radiant" : "Dire"}
              </strong>
            </p>
          </div>

          <div className="hero-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search hero..."
            />
          </div>
        </div>

        <div className="heroes-grid">
          {filteredHeroes.map((hero) => {
            const selected = selectedHeroes.some(
              (item) => item.id === hero.id
            );

            return (
              <button
                className={`hero-option ${selected ? "selected" : ""}`}
                key={hero.id}
                onClick={() => addHero(hero)}
                disabled={
                  selected ||
                  (activeTeam === "radiant" && radiant.length >= 5) ||
                  (activeTeam === "dire" && dire.length >= 5)
                }
              >
                <img src={hero.image} alt={hero.name} />

                <span>{hero.name}</span>

                {selected && <small>Selected</small>}
              </button>
            );
          })}
        </div>
      </div>

      <button
        className="analyze-button"
        onClick={handleAnalyze}
        disabled={analysisLoading}
      >
        <Swords size={19} />

        {analysisLoading
          ? "Loading statistics..."
          : "Analyze Draft"}
      </button>

      {analysis && (
        <div className="analysis-results">
          <h2>Analysis Results</h2>

          <div className="analysis-grid">
            <AnalysisCard
              team="radiant"
              result={analysis.radiant}
            />

            <AnalysisCard
              team="dire"
              result={analysis.dire}
            />
          </div>

          <p className="analysis-disclaimer">
            Matchup statistics are obtained from OpenDota.
            Results depend on sample size and do not guarantee
            the winner. Positions and synergy are still based
            on a demonstration model.
          </p>
        </div>
      )}
    </div>
  );
}
