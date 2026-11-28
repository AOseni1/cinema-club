export type Atmosphere = {
  name: string;
  description: string;
  emoji: string;
  color: string;
  environments: string[];
};

export const ATMOSPHERES: Atmosphere[] = [
  {
    name: "Somewhere Cold",
    description: "Snow, ice and frozen wilderness",
    emoji: "❄️",
    color: "from-blue-950 to-slate-800",
    environments: ["Snow", "Ice", "Frozen Landscapes", "Winter"],
  },
  {
    name: "Somewhere Isolated",
    description: "Far away from everything",
    emoji: "🌌",
    color: "from-slate-900 to-indigo-950",
    environments: ["Isolation", "Wilderness", "Remote Locations", "Desert"],
  },
  {
    name: "Neon Nights",
    description: "Electric cities after dark",
    emoji: "🌆",
    color: "from-purple-950 to-pink-950",
    environments: ["Neon Lights", "Urban Nightlife", "Tokyo", "Night"],
  },
  {
    name: "Deep Wilderness",
    description: "Lost in the natural world",
    emoji: "🌲",
    color: "from-green-950 to-emerald-950",
    environments: ["Forests", "Mountains", "Wilderness", "Nature"],
  },
  {
    name: "Rainy Days",
    description: "Rain-soaked streets and grey skies",
    emoji: "🌧️",
    color: "from-slate-800 to-blue-950",
    environments: ["Rain", "Fog", "Storms", "Cloudy"],
  },
  {
    name: "Golden Horizons",
    description: "Warm light and endless landscapes",
    emoji: "🌅",
    color: "from-orange-950 to-amber-900",
    environments: ["Desert", "Sunsets", "Sand Dunes", "Arid Landscapes"],
  },
  {
    name: "Otherworldly",
    description: "Somewhere beyond our imagination",
    emoji: "🪐",
    color: "from-indigo-950 to-purple-950",
    environments: ["Space", "Alien Worlds", "Planets", "Fantasy"],
  },
  {
    name: "Small Town Life",
    description: "Quiet streets and familiar faces",
    emoji: "🏡",
    color: "from-amber-950 to-stone-900",
    environments: ["Small Towns", "Countryside", "Rural Life"],
  },
];
