
import type { Hero } from "../data/heroes";

import {
  getHeroProfile,
  type HeroProfile,
} from "../data/heroProfiles";

import type { MatchupsByHeroId } from "../services/openDotaMatchups";

export type RoleAssignment = {
  hero: string;
  position: number | null;
};

export type DraftAnalysis = {
  score: number;
  roleScore: number;
  synergyScore: number;
  counterScore: number;
  roleAssignments: RoleAssignment[];
  missingPositions: number[];
  strengths: string[];
  weaknesses: string[];
  counters: string[];
  verdict: string;
};

type ProfileKey =
  | "initiation"
  | "control"
  | "teamfight"
  | "save"
  | "damage"
  | "push";

const positionNames: Record<number, string> = {
  1: "Carry",
  2: "Mid",
  3: "Offlane",
  4: "Soft Support",
  5: "Hard Support",
};

const profileKeys: ProfileKey[] = [
  "initiation",
  "control",
  "teamfight",
  "save",
  "damage",
  "push",
];

function getProfile(hero: Hero): HeroProfile {
  return getHeroProfile(hero);
}

function getAverage(
  heroes: Hero[],
  key: ProfileKey
): number {
  const values = heroes.map(getProfile).map(
    (profile) => profile[key]
  );

  if (values.length === 0) return 0;

  return (
    values.reduce((sum, value) => sum + value, 0) /
    values.length
  );
}

// Назначение уникальных позиций на основе профилей героев.
function assignPositions(heroes: Hero[]): RoleAssignment[] {
  const assignments: RoleAssignment[] = heroes.map((hero) => ({
    hero: hero.englishName,
    position: null,
  }));

  let bestScore = -Infinity;
  let bestAssignment: (number | null)[] = heroes.map(() => null);

  function search(
    heroIndex: number,
    usedPositions: Set<number>,
    currentAssignment: (number | null)[],
    currentScore: number
  ) {
    if (heroIndex === heroes.length) {
      if (currentScore > bestScore) {
        bestScore = currentScore;
        bestAssignment = [...currentAssignment];
      }
      return;
    }

    const hero = heroes[heroIndex];
    const profile = getProfile(hero);
    const positionScores = profile.positions;

    for (let position = 1; position <= 5; position++) {
      const score =
        positionScores[position as keyof typeof positionScores];

      if (score < 3 || usedPositions.has(position)) {
        continue;
      }

      usedPositions.add(position);
      currentAssignment.push(position);

      search(
        heroIndex + 1,
        usedPositions,
        currentAssignment,
        currentScore + score
      );

      currentAssignment.pop();
      usedPositions.delete(position);
    }

    // Также проверяем вариант без назначенной позиции.
    currentAssignment.push(null);

    search(
      heroIndex + 1,
      usedPositions,
      currentAssignment,
      currentScore
    );

    currentAssignment.pop();
  }

  search(0, new Set<number>(), [], 0);

  assignments.forEach((assignment, index) => {
    assignment.position = bestAssignment[index];
  });

  return assignments;
}

function calculateRoleScore(
  assignments: RoleAssignment[]
): number {
  const assignedCount = assignments.filter(
    (item) => item.position !== null
  ).length;

  return Math.round((assignedCount / 5) * 100);
}

function calculateSynergyScore(heroes: Hero[]): number {
  const profiles = heroes.map(getProfile);

  if (profiles.length === 0) return 0;

  const average =
    profileKeys.reduce(
      (sum, key) => sum + getAverage(heroes, key),
      0
    ) / profileKeys.length;

  return Math.round((average / 5) * 100);
}

function calculateCounterScore(
  heroes: Hero[],
  enemyHeroes: Hero[],
  matchups: MatchupsByHeroId
): number {
  let totalWins = 0;
  let totalGames = 0;

  for (const hero of heroes) {
    const heroMatchups = matchups[hero.id];

    if (!heroMatchups) continue;

    for (const enemy of enemyHeroes) {
      const matchup = heroMatchups.find(
        (item) => item.hero_id === enemy.id
      );

      if (!matchup || matchup.games_played <= 0) continue;

      totalWins += matchup.wins;
      totalGames += matchup.games_played;
    }
  }

  if (totalGames === 0) return 50;

  const winRate = totalWins / totalGames;

  return Math.max(
    0,
    Math.min(100, Math.round(winRate * 100))
  );
}

function getMissingPositions(
  assignments: RoleAssignment[]
): number[] {
  const assigned = new Set(
    assignments
      .map((item) => item.position)
      .filter(
        (position): position is number => position !== null
      )
  );

  return [1, 2, 3, 4, 5].filter(
    (position) => !assigned.has(position)
  );
}

function getStrengths(heroes: Hero[]): string[] {
  const strengths: string[] = [];

  if (getAverage(heroes, "initiation") >= 3.5) {
    strengths.push("Есть инструменты для начала сражений");
  }

  if (getAverage(heroes, "control") >= 3.5) {
    strengths.push("Есть способности контроля противников");
  }

  if (getAverage(heroes, "teamfight") >= 3.5) {
    strengths.push("Сильный потенциал в командных сражениях");
  }

  if (getAverage(heroes, "damage") >= 4) {
    strengths.push("Высокий потенциал урона");
  }

  if (getAverage(heroes, "push") >= 3) {
    strengths.push("Есть возможности для давления на строения");
  }

  if (getAverage(heroes, "save") >= 2.5) {
    strengths.push("Есть инструменты для спасения союзников");
  }

  return strengths;
}

function getWeaknesses(
  heroes: Hero[],
  missingPositions: number[]
): string[] {
  const weaknesses: string[] = [];

  if (missingPositions.length > 0) {
    const names = missingPositions
      .map((position) => positionNames[position])
      .join(", ");

    weaknesses.push(`Не закрыты позиции: ${names}`);
  }

  if (getAverage(heroes, "initiation") < 2.5) {
    weaknesses.push(
      "Недостаточно инструментов для начала сражений"
    );
  }

  if (getAverage(heroes, "control") < 2.5) {
    weaknesses.push("Мало контроля противников");
  }

  if (getAverage(heroes, "teamfight") < 2.5) {
    weaknesses.push(
      "Слабый потенциал в командных сражениях"
    );
  }

  if (getAverage(heroes, "damage") < 2.5) {
    weaknesses.push("Недостаточно урона");
  }

  if (getAverage(heroes, "push") < 2) {
    weaknesses.push(
      "Слабый потенциал для разрушения строений"
    );
  }

  if (getAverage(heroes, "save") < 1) {
    weaknesses.push(
      "Мало инструментов для спасения союзников"
    );
  }

  return weaknesses;
}

function getCounters(
  heroes: Hero[],
  enemyHeroes: Hero[],
  matchups: MatchupsByHeroId
): string[] {
  const counters: string[] = [];

  for (const hero of heroes) {
    const heroMatchups = matchups[hero.id];

    if (!heroMatchups) continue;

    for (const enemy of enemyHeroes) {
      const matchup = heroMatchups.find(
        (item) => item.hero_id === enemy.id
      );

      if (!matchup || matchup.games_played < 100) continue;

      const winRate = matchup.wins / matchup.games_played;

      if (winRate >= 0.55) {
        counters.push(
          `${hero.englishName} has a favorable matchup against ${enemy.englishName}`
        );
      }
    }
  }

  return counters;
}

function getVerdict(score: number): string {
  if (score >= 75) {
    return "Сильный драфт по текущей модели";
  }

  if (score >= 60) {
    return "Хорошо сбалансированный драфт";
  }

  if (score >= 40) {
    return "Есть заметные слабые стороны";
  }

  return "Драфт нуждается в доработке";
}

export function analyzeDraft(
  heroes: Hero[],
  enemyHeroes: Hero[],
  matchups: MatchupsByHeroId = {}
): DraftAnalysis {
  if (heroes.length !== 5 || enemyHeroes.length !== 5) {
    throw new Error(
      "Для анализа необходимо выбрать по 5 героев в каждую команду"
    );
  }

  const roleAssignments = assignPositions(heroes);
  const missingPositions = getMissingPositions(roleAssignments);

  const roleScore = calculateRoleScore(roleAssignments);
  const synergyScore = calculateSynergyScore(heroes);

  const counterScore = calculateCounterScore(
    heroes,
    enemyHeroes,
    matchups
  );

  const score = Math.round(
    roleScore * 0.4 +
    synergyScore * 0.3 +
    counterScore * 0.3
  );

  return {
    score,
    roleScore,
    synergyScore,
    counterScore,
    roleAssignments,
    missingPositions,
    strengths: getStrengths(heroes),
    weaknesses: getWeaknesses(heroes, missingPositions),
    counters: getCounters(heroes, enemyHeroes, matchups),
    verdict: getVerdict(score),
  };
}
