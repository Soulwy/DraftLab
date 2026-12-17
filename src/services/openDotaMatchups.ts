
import type { Hero } from "../data/heroes";

export type HeroMatchup = {
  hero_id: number;
  games_played: number;
  wins: number;
};

export type MatchupsByHeroId = Record<number, HeroMatchup[]>;

export async function fetchOpenDotaMatchups(
  heroes: Hero[]
): Promise<MatchupsByHeroId> {
  const uniqueHeroes = Array.from(
    new Map(heroes.map((hero) => [hero.id, hero])).values()
  );

  const results = await Promise.all(
    uniqueHeroes.map(async (hero) => {
      const response = await fetch(
        `/api/opendota/heroes/${hero.id}/matchups`
      );

      if (!response.ok) {
        throw new Error(
          `Не удалось получить матчапы героя ${hero.englishName}: HTTP ${response.status}`
        );
      }

      const data: HeroMatchup[] = await response.json();

      return [hero.id, data] as const;
    })
  );

  return Object.fromEntries(results);
}
