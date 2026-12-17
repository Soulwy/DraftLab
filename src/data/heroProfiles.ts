
export type HeroProfile = {
  initiation: number;
  control: number;
  teamfight: number;
  save: number;
  damage: number;
  push: number;
  positions: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
};

// Ручные профили героев. Они имеют приоритет над автоматическими.
export const heroProfiles: Record<string, HeroProfile> = {
  "Anti-Mage": {
    initiation: 1,
    control: 1,
    teamfight: 2,
    save: 0,
    damage: 5,
    push: 2,
    positions: { 1: 5, 2: 1, 3: 0, 4: 0, 5: 0 },
  },

  Axe: {
    initiation: 5,
    control: 5,
    teamfight: 5,
    save: 0,
    damage: 3,
    push: 2,
    positions: { 1: 0, 2: 0, 3: 5, 4: 1, 5: 0 },
  },

  Bane: {
    initiation: 2,
    control: 5,
    teamfight: 3,
    save: 1,
    damage: 2,
    push: 0,
    positions: { 1: 0, 2: 0, 3: 0, 4: 4, 5: 5 },
  },

  "Crystal Maiden": {
    initiation: 1,
    control: 4,
    teamfight: 4,
    save: 1,
    damage: 3,
    push: 1,
    positions: { 1: 0, 2: 0, 3: 0, 4: 4, 5: 5 },
  },

  "Drow Ranger": {
    initiation: 0,
    control: 2,
    teamfight: 3,
    save: 0,
    damage: 5,
    push: 4,
    positions: { 1: 5, 2: 2, 3: 0, 4: 0, 5: 0 },
  },

  Pudge: {
    initiation: 4,
    control: 5,
    teamfight: 4,
    save: 0,
    damage: 3,
    push: 1,
    positions: { 1: 0, 2: 1, 3: 3, 4: 4, 5: 1 },
  },

  Puck: {
    initiation: 5,
    control: 4,
    teamfight: 5,
    save: 1,
    damage: 4,
    push: 1,
    positions: { 1: 0, 2: 5, 3: 2, 4: 1, 5: 0 },
  },

  Earthshaker: {
    initiation: 5,
    control: 5,
    teamfight: 5,
    save: 0,
    damage: 4,
    push: 1,
    positions: { 1: 0, 2: 1, 3: 3, 4: 4, 5: 4 },
  },

  Lion: {
    initiation: 2,
    control: 5,
    teamfight: 3,
    save: 1,
    damage: 4,
    push: 0,
    positions: { 1: 0, 2: 0, 3: 0, 4: 4, 5: 5 },
  },

  "Shadow Fiend": {
    initiation: 2,
    control: 1,
    teamfight: 4,
    save: 0,
    damage: 5,
    push: 4,
    positions: { 1: 2, 2: 5, 3: 1, 4: 0, 5: 0 },
  },

  Mirana: {
    initiation: 3,
    control: 3,
    teamfight: 3,
    save: 1,
    damage: 3,
    push: 1,
    positions: { 1: 1, 2: 2, 3: 1, 4: 4, 5: 2 },
  },

  Juggernaut: {
    initiation: 1,
    control: 1,
    teamfight: 3,
    save: 1,
    damage: 5,
    push: 3,
    positions: { 1: 5, 2: 1, 3: 0, 4: 0, 5: 0 },
  },

  Bloodseeker: {
    initiation: 3,
    control: 3,
    teamfight: 3,
    save: 0,
    damage: 5,
    push: 2,
    positions: { 1: 4, 2: 3, 3: 2, 4: 0, 5: 0 },
  },

  "Phantom Lancer": {
    initiation: 1,
    control: 1,
    teamfight: 3,
    save: 0,
    damage: 5,
    push: 4,
    positions: { 1: 5, 2: 1, 3: 0, 4: 0, 5: 0 },
  },

  Razor: {
    initiation: 2,
    control: 2,
    teamfight: 4,
    save: 0,
    damage: 5,
    push: 3,
    positions: { 1: 2, 2: 4, 3: 4, 4: 0, 5: 0 },
  },

  "Storm Spirit": {
    initiation: 5,
    control: 3,
    teamfight: 4,
    save: 0,
    damage: 5,
    push: 1,
    positions: { 1: 0, 2: 5, 3: 1, 4: 0, 5: 0 },
  },

  Sven: {
    initiation: 3,
    control: 3,
    teamfight: 4,
    save: 0,
    damage: 5,
    push: 3,
    positions: { 1: 5, 2: 2, 3: 2, 4: 0, 5: 0 },
  },
};

type HeroRole = {
  positions?: Partial<Record<1 | 2 | 3 | 4 | 5, number>>;
  initiation?: number;
  control?: number;
  teamfight?: number;
  save?: number;
  damage?: number;
  push?: number;
};

// Базовые характеристики ролей OpenDota.
const roleProfiles: Record<string, HeroRole> = {
  Carry: {
    positions: { 1: 5, 2: 2, 3: 1 },
    damage: 4,
    teamfight: 2,
    push: 2,
  },

  Support: {
    positions: { 4: 4, 5: 5 },
    control: 1,
    teamfight: 2,
    save: 1,
  },

  Nuker: {
    positions: { 1: 1, 2: 4, 3: 1, 4: 2 },
    damage: 3,
    teamfight: 2,
  },

  Disabler: {
    positions: { 2: 2, 3: 2, 4: 4, 5: 3 },
    control: 4,
    initiation: 2,
    teamfight: 2,
  },

  Durable: {
    positions: { 1: 2, 3: 5, 4: 1 },
    initiation: 1,
    teamfight: 3,
  },

  Escape: {
    positions: { 1: 3, 2: 3, 3: 2 },
    damage: 1,
  },

  Pusher: {
    positions: { 1: 3, 2: 3, 3: 2 },
    push: 4,
  },

  Initiator: {
    positions: { 2: 2, 3: 4, 4: 3 },
    initiation: 4,
    teamfight: 3,
    control: 2,
  },

  Jungler: {
    positions: { 3: 2, 4: 1 },
    damage: 1,
  },
};

function clampScore(value: number): number {
  return Math.min(5, Math.max(0, value));
}

// Создание приблизительного профиля для героя без ручных характеристик.
export function getHeroProfile(hero: {
  englishName: string;
  roles: string[];
}): HeroProfile {
  const manualProfile = heroProfiles[hero.englishName];

  if (manualProfile) {
    return manualProfile;
  }

  const result: HeroProfile = {
    initiation: 0,
    control: 0,
    teamfight: 0,
    save: 0,
    damage: 0,
    push: 0,
    positions: {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    },
  };

  const stats = [
    "initiation",
    "control",
    "teamfight",
    "save",
    "damage",
    "push",
  ] as const;

  for (const role of hero.roles) {
    const profile = roleProfiles[role];

    if (!profile) continue;

    for (const stat of stats) {
      result[stat] += profile[stat] ?? 0;
    }

    if (profile.positions) {
      for (const position of [1, 2, 3, 4, 5] as const) {
        result.positions[position] = Math.max(
          result.positions[position],
          profile.positions[position] ?? 0
        );
      }
    }
  }

  for (const stat of stats) {
    result[stat] = clampScore(result[stat]);
  }

  return result;
}
