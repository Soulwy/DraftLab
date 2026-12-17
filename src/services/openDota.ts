
import type { Hero } from "../data/heroes";

type OpenDotaHero = {
  id: number;
  name: string;
  localized_name: string;
  roles: string[];
};

export type MatchPlayer = {
  hero_id: number;
  player_slot: number;
};

export type OpenDotaMatch = {
  success: boolean;
  match_id: number;
  radiant_win: boolean;
  duration: number;
  start_time: number;
  radiant: MatchPlayer[];
  dire: MatchPlayer[];
  picks_bans: {
    is_pick: boolean;
    hero_id: number;
    team: number;
    order: number;
  }[];
};

const roleNames: Record<string, string> = {
  Carry: "Carry",
  Support: "Support",
  Nuker: "Nuker",
  Disabler: "Disabler",
  Durable: "Durable",
  Escape: "Escape",
  Pusher: "Pusher",
  Initiator: "Initiator",
  Jungler: "Jungler",
};

export async function fetchOpenDotaHeroes(): Promise<Hero[]> {
  const response = await fetch("/api/opendota/heroes");

  if (!response.ok) {
    throw new Error(`OpenDota HTTP ${response.status}`);
  }

  const data: OpenDotaHero[] = await response.json();

  return data.map((apiHero) => {
    const imageName = apiHero.name.replace("npc_dota_hero_", "");

    return {
      id: apiHero.id,
      name: apiHero.localized_name,
      englishName: apiHero.localized_name,
      roles: apiHero.roles.map((role) => roleNames[role] ?? role),
      image: `https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/${imageName}.png`,
      tags: [],
    };
  });
}

export async function fetchOpenDotaMatch(
  matchId: string | number
): Promise<OpenDotaMatch> {
  const response = await fetch(
    `/api/opendota/matches/${encodeURIComponent(String(matchId))}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error(`Match API HTTP ${response.status}`);
  }

  const data: OpenDotaMatch = await response.json();

  if (!data.success) {
    throw new Error("OpenDota не вернул данные матча.");
  }

  return data;
}
