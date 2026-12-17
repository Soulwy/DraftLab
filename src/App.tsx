
import { useEffect, useState } from "react";
import {
  Swords,
  LayoutDashboard,
  Users,
  Trophy,
  Activity,
  Search,
  Bell,
  Settings,
  Flame,
  Heart,
  Zap,
  Coins,
  Shield,
} from "lucide-react";

import Draft from "./components/Draft";
import "./App.css";

type Page = "overview" | "draft" | "teams" | "meta";

type GsiState = {
  connected: boolean;
  receivedAt?: string;
  state?: {
    map?: {
      name?: string;
      game_state?: string;
      game_time?: number;
      radiant_score?: number;
      dire_score?: number;
    };
    player?: {
      name?: string;
      team_name?: string;
      kills?: number;
      deaths?: number;
      assists?: number;
      gold?: number;
      gpm?: number;
      xpm?: number;
    };
    hero?: {
      name?: string;
      level?: number;
      health?: number;
      max_health?: number;
      health_percent?: number;
      mana?: number;
      max_mana?: number;
      mana_percent?: number;
      alive?: boolean;
    };
  };
};

const navigation = [
  { id: "overview" as Page, name: "Обзор", icon: LayoutDashboard },
  { id: "draft" as Page, name: "Анализ драфта", icon: Swords },
  { id: "teams" as Page, name: "Команды", icon: Users },
  { id: "meta" as Page, name: "Про-мета", icon: Trophy },
];

function formatHeroName(name?: string) {
  if (!name) return "Ожидание героя";

  return name
    .replace("npc_dota_hero_", "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatGameState(state?: string) {
  if (!state) return "Ожидание игры";

  const states: Record<string, string> = {
    DOTA_GAMERULES_STATE_HERO_SELECTION: "Выбор героев",
    DOTA_GAMERULES_STATE_STRATEGY_TIME: "Подготовка",
    DOTA_GAMERULES_STATE_PRE_GAME: "До начала матча",
    DOTA_GAMERULES_STATE_GAME_IN_PROGRESS: "Матч идёт",
    DOTA_GAMERULES_STATE_POST_GAME: "Матч завершён",
  };

  return states[state] ?? state.replace("DOTA_GAMERULES_STATE_", "");
}

function App() {
  const [apiStatus, setApiStatus] = useState("Проверяем соединение...");
  const [currentPage, setCurrentPage] = useState<Page>("overview");
  const [gsi, setGsi] = useState<GsiState | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((response) => {
        if (!response.ok) throw new Error("API недоступен");
        return response.json();
      })
      .then((data) => setApiStatus(data.message))
      .catch(() => setApiStatus("Сервер API недоступен"));
  }, []);

  useEffect(() => {
    let active = true;

    const updateGsi = async () => {
      try {
        const response = await fetch("/api/gsi/state", {
          cache: "no-store",
        });

        if (!response.ok) throw new Error("GSI недоступен");

        const data = (await response.json()) as GsiState;

        if (active) setGsi(data);
      } catch {
        if (active) setGsi(null);
      }
    };

    updateGsi();

    const interval = window.setInterval(updateGsi, 1000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const currentPageName =
    navigation.find((item) => item.id === currentPage)?.name ?? "Обзор";

  const connected = gsi?.connected === true;
  const map = gsi?.state?.map;
  const player = gsi?.state?.player;
  const hero = gsi?.state?.hero;

  const healthPercent =
    hero?.health_percent ??
    (hero?.max_health
      ? ((hero.health ?? 0) / hero.max_health) * 100
      : 0);

  const manaPercent =
    hero?.mana_percent ??
    (hero?.max_mana
      ? ((hero.mana ?? 0) / hero.max_mana) * 100
      : 0);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon"><Flame /></div>
          <span>DRAFT<span className="accent">LAB</span></span>
        </div>

        <div className="nav-label">МЕНЮ</div>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                className={`nav-item ${currentPage === item.id ? "active" : ""}`}
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {currentPage === item.id && <div className="active-line" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <Settings size={18} />
          <span>Настройки</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">
            DRAFTLAB / {currentPageName.toUpperCase()}
          </div>

          <div className="top-actions">
            <Search size={19} />
            <Bell size={19} />
            <div className="avatar">D</div>
          </div>
        </header>

        <section className="content">
          {currentPage === "draft" ? (
            <Draft />
          ) : currentPage === "overview" ? (
            <>
              <div className="welcome">
                <div>
                  <div className="eyebrow">DOTA 2 ANALYTICS PLATFORM</div>
                  <h1>Центр <span>аналитики</span></h1>
                  <p>
                    Изучай матчи, анализируй драфты и находи преимущества.
                  </p>
                </div>

                <div className="live-status">
                  <span className="live-dot" /> {apiStatus}
                </div>
              </div>

              <div className="gsi-panel">
                <div className="gsi-header">
                  <div>
                    <div className="eyebrow">GAME STATE INTEGRATION</div>
                    <h2>LIVE MATCH</h2>
                  </div>

                  <div className={`gsi-connection ${connected ? "online" : "offline"}`}>
                    <span className="live-dot" />
                    {connected ? "CONNECTED" : "DISCONNECTED"}
                  </div>
                </div>

                {connected ? (
                  <>
                    <div className="gsi-match-info">
                      <span>
                        <Activity size={15} />
                        {formatGameState(map?.game_state)}
                      </span>
                      <span>
                        <Shield size={15} />
                        {player?.team_name?.toUpperCase() ?? "TEAM UNKNOWN"}
                      </span>
                      <span>
                        {map?.name ?? "Dota 2"}
                      </span>
                    </div>

                    <div className="gsi-hero">
                      <div className="gsi-hero-icon">
                        <Swords size={32} />
                      </div>

                      <div className="gsi-hero-main">
                        <div className="gsi-hero-label">ТВОЙ ГЕРОЙ</div>
                        <h3>{formatHeroName(hero?.name)}</h3>
                        <span>Уровень {hero?.level ?? "—"}</span>
                      </div>
                    </div>

                    <div className="gsi-bars">
                      <div className="gsi-bar-block">
                        <div className="gsi-bar-label">
                          <span><Heart size={15} /> ЗДОРОВЬЕ</span>
                          <span>{hero?.health ?? 0} / {hero?.max_health ?? 0}</span>
                        </div>
                        <div className="gsi-bar-track health">
                          <div
                            className="gsi-bar-fill"
                            style={{ width: `${Math.min(100, Math.max(0, healthPercent))}%` }}
                          />
                        </div>
                      </div>

                      <div className="gsi-bar-block">
                        <div className="gsi-bar-label">
                          <span><Zap size={15} /> МАНА</span>
                          <span>{hero?.mana ?? 0} / {hero?.max_mana ?? 0}</span>
                        </div>
                        <div className="gsi-bar-track mana">
                          <div
                            className="gsi-bar-fill"
                            style={{ width: `${Math.min(100, Math.max(0, manaPercent))}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="gsi-stats">
                      <div className="gsi-stat">
                        <span>KILLS</span>
                        <strong>{player?.kills ?? 0}</strong>
                      </div>
                      <div className="gsi-stat">
                        <span>DEATHS</span>
                        <strong>{player?.deaths ?? 0}</strong>
                      </div>
                      <div className="gsi-stat">
                        <span>ASSISTS</span>
                        <strong>{player?.assists ?? 0}</strong>
                      </div>
                      <div className="gsi-stat">
                        <span><Coins size={13} /> GOLD</span>
                        <strong>{player?.gold ?? 0}</strong>
                      </div>
                      <div className="gsi-stat">
                        <span>GPM</span>
                        <strong>{player?.gpm ?? 0}</strong>
                      </div>
                      <div className="gsi-stat">
                        <span>XPM</span>
                        <strong>{player?.xpm ?? 0}</strong>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="gsi-empty">
                    <div className="empty-icon">
                      <Activity size={30} />
                    </div>
                    <h3>Ожидаем подключение к матчу</h3>
                    <p>
                      Запусти Dota 2. Когда игра начнёт отправлять данные,
                      информация появится здесь автоматически.
                    </p>
                  </div>
                )}
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <Activity />
                  <div className="stat-label">АКТИВНЫЕ МАТЧИ</div>
                  <div className="stat-note">
                    {connected ? "Получаем данные из Dota 2" : "Ожидание игры"}
                  </div>
                </div>

                <div className="stat-card">
                  <Swords />
                  <div className="stat-label">АНАЛИЗЫ ДРАФТОВ</div>
                  <div className="stat-value">0</div>
                  <div className="stat-note">Пока нет анализов</div>
                </div>

                <div className="stat-card">
                  <Trophy />
                  <div className="stat-label">ДАННЫЕ ПРО-МЕТЫ</div>
                  <div className="stat-value">—</div>
                  <div className="stat-note">Ожидаем загрузку данных</div>
                </div>
              </div>

              <div className="section-heading">
                <div>
                  <h2>Активные матчи</h2>
                  <p>Матчи, доступные для анализа в реальном времени</p>
                </div>

                <span className="coming-soon">
                  LIVE GSI · ПОДКЛЮЧЕНО
                </span>
              </div>

              <div className="empty-state">
                <div className="empty-icon">
                  <Swords size={30} />
                </div>
                <h3>Анализ команд в разработке</h3>
                <p>
                  Следующий этап — получение составов команд и автоматический
                  анализ доступных данных матча.
                </p>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Trophy size={30} />
              </div>
              <h3>{currentPageName}</h3>
              <p>Этот раздел пока находится в разработке.</p>
            </div>
          )}

          <div className="footer">
            DRAFTLAB <span>·</span> DOTA 2 DRAFT ANALYTICS
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
