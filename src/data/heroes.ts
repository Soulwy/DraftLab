
export type Hero = {
  id: number;
  name: string;
  englishName: string;
  roles: string[];
  image: string;
  tags: string[];
};

export const heroes: Hero[] = [
  {
    id: 1,
    name: "Антимаг",
    englishName: "Anti-Mage",
    roles: ["Керри"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/antimage.png",
    tags: ["мобильность", "фарм", "сильный лейт"],
  },
  {
    id: 2,
    name: "Акс",
    englishName: "Axe",
    roles: ["Оффлейнер"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/axe.png",
    tags: ["инициация", "контроль", "командный бой"],
  },
  {
    id: 3,
    name: "Кристал Мейден",
    englishName: "Crystal Maiden",
    roles: ["Саппорт"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/crystal_maiden.png",
    tags: ["контроль", "урон", "поддержка"],
  },
  {
    id: 4,
    name: "Джаггернаут",
    englishName: "Juggernaut",
    roles: ["Керри"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/juggernaut.png",
    tags: ["урон", "выживаемость", "сильный лейт"],
  },
  {
    id: 5,
    name: "Мирана",
    englishName: "Mirana",
    roles: ["Мид", "Саппорт"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/mirana.png",
    tags: ["инициация", "контроль", "мобильность"],
  },
  {
    id: 6,
    name: "Пудж",
    englishName: "Pudge",
    roles: ["Мид", "Саппорт"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/pudge.png",
    tags: ["инициация", "контроль", "выживаемость"],
  },
  {
    id: 7,
    name: "Лина",
    englishName: "Lina",
    roles: ["Мид", "Керри"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/lina.png",
    tags: ["урон", "бурст", "дальность"],
  },
  {
    id: 8,
    name: "Шадоу Финд",
    englishName: "Shadow Fiend",
    roles: ["Мид", "Керри"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/nevermore.png",
    tags: ["урон", "бурст", "сильный лейт"],
  },
  {
    id: 9,
    name: "Свен",
    englishName: "Sven",
    roles: ["Керри"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/sven.png",
    tags: ["урон", "инициация", "командный бой"],
  },
  {
    id: 10,
    name: "Даззл",
    englishName: "Dazzle",
    roles: ["Саппорт"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/dazzle.png",
    tags: ["поддержка", "сейв", "выживаемость"],
  },
  {
    id: 11,
    name: "Марс",
    englishName: "Mars",
    roles: ["Оффлейнер"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/mars.png",
    tags: ["инициация", "контроль", "командный бой"],
  },
  {
    id: 12,
    name: "Сларк",
    englishName: "Slark",
    roles: ["Керри"],
    image: "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/slark.png",
    tags: ["мобильность", "выживаемость", "сильный лейт"],
  },
];
