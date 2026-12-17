
export type HeroCounter = {
  hero: string;
  counters: string[];
};

export const heroCounters: HeroCounter[] = [
  {
    hero: "Axe",
    counters: ["Anti-Mage", "Slark"],
  },
  {
    hero: "Anti-Mage",
    counters: ["Crystal Maiden", "Pudge"],
  },
  {
    hero: "Dazzle",
    counters: ["Axe", "Juggernaut"],
  },
  {
    hero: "Sven",
    counters: ["Slark", "Crystal Maiden"],
  },
  {
    hero: "Shadow Fiend",
    counters: ["Pudge", "Crystal Maiden"],
  },
  {
    hero: "Juggernaut",
    counters: ["Crystal Maiden", "Dazzle"],
  },
  {
    hero: "Crystal Maiden",
    counters: ["Slark", "Shadow Fiend"],
  },
  {
    hero: "Mars",
    counters: ["Anti-Mage", "Juggernaut"],
  },
  {
    hero: "Slark",
    counters: ["Dazzle", "Crystal Maiden"],
  },
  {
    hero: "Pudge",
    counters: ["Anti-Mage", "Shadow Fiend"],
  },
  {
    hero: "Mirana",
    counters: ["Crystal Maiden", "Dazzle"],
  },
  {
    hero: "Lina",
    counters: ["Axe", "Pudge"],
  },
];
