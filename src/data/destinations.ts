export type Destination = {
  name: string;
  description: string;
  emoji: string;
  color: string;
  environments: string[];
};

export const DESTINATIONS: Destination[] = [
  {
    name: "New York City",
    description: "Neon lights, busy streets and late nights",
    emoji: "🌃",
    color: "from-blue-950 to-slate-900",
    environments: [
      "New York City",
      "Neon Lights",
      "Urban Nightlife",
      "Skyscrapers",
    ],
  },
  {
    name: "Tokyo",
    description: "Electric streets and endless energy",
    emoji: "🏙️",
    color: "from-pink-950 to-purple-950",
    environments: ["Tokyo", "Japan", "Neon Lights", "Urban Nightlife", "Rain"],
  },
  {
    name: "Scottish Highlands",
    description: "Mist, mountains and solitude",
    emoji: "🏔️",
    color: "from-emerald-950 to-green-900",
    environments: ["Mountains", "Wilderness", "Forests", "Fog", "Countryside"],
  },
  {
    name: "The Desert",
    description: "Golden horizons and isolation",
    emoji: "🏜️",
    color: "from-amber-950 to-orange-900",
    environments: ["Desert", "Sand Dunes", "Arid Landscapes", "Isolation"],
  },
  {
    name: "Outer Space",
    description: "Somewhere beyond Earth",
    emoji: "🚀",
    color: "from-indigo-950 to-purple-950",
    environments: ["Space", "Planets", "Alien Worlds", "Science Fiction"],
  },
  {
    name: "Rainy European Cities",
    description: "Romance, rain and old streets",
    emoji: "🌧️",
    color: "from-slate-800 to-blue-950",
    environments: ["Rain", "Historic Cities", "Cobblestone Streets", "Europe"],
  },
  {
    name: "Deep Forests",
    description: "Ancient woods and hidden paths",
    emoji: "🌲",
    color: "from-green-950 to-emerald-900",
    environments: ["Forests", "Wilderness", "Fog", "Nature"],
  },
  {
    name: "Medieval Worlds",
    description: "Old kingdoms and forgotten villages",
    emoji: "🏰",
    color: "from-stone-800 to-amber-950",
    environments: ["Medieval", "Small Towns", "Castles", "Countryside"],
  },
  {
    name: "Africa",
    description: "Vast landscapes and wild horizons",
    emoji: "🌍",
    color: "from-orange-950 to-yellow-900",
    environments: ["Africa", "Savannah", "Wilderness", "Desert"],
  },
  {
    name: "American Road Trips",
    description: "Open highways and endless possibility",
    emoji: "🚗",
    color: "from-red-950 to-blue-950",
    environments: ["America", "Road Trips", "Small Towns", "Countryside"],
  },
];
