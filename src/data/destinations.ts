export type Destination = {
  name: string;
  description: string;
  color: string;
  environments: string[];
  image: string;
};

export const DESTINATIONS: Destination[] = [
  {
    name: "New York City",
    description: "Neon lights, busy streets and late nights",
    color: "from-blue-950 to-slate-900",
    image:
      "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1200&q=85",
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
    color: "from-pink-950 to-purple-950",
    image:
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&q=85",
    environments: ["Tokyo", "Japan", "Neon Lights", "Urban Nightlife", "Rain"],
  },
  {
    name: "Scottish Highlands",
    description: "Mist, mountains and solitude",
    color: "from-emerald-950 to-green-900",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=85",
    environments: ["Mountains", "Wilderness", "Forests", "Fog", "Countryside"],
  },
  {
    name: "The Desert",
    description: "Golden horizons and isolation",
    color: "from-amber-950 to-orange-900",
    image:
      "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200&q=85",
    environments: ["Desert", "Sand Dunes", "Arid Landscapes", "Isolation"],
  },
  {
    name: "Outer Space",
    description: "Somewhere beyond Earth",
    color: "from-indigo-950 to-purple-950",
    image:
      "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1200&q=85",
    environments: ["Space", "Planets", "Alien Worlds", "Science Fiction"],
  },
  {
    name: "Rainy European Cities",
    description: "Romance, rain and old streets",
    color: "from-slate-800 to-blue-950",
    image:
      "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1200&q=85",
    environments: ["Rain", "Historic Cities", "Cobblestone Streets", "Europe"],
  },
  {
    name: "Deep Forests",
    description: "Ancient woods and hidden paths",
    color: "from-green-950 to-emerald-900",
    image:
      "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200&q=85",
    environments: ["Forests", "Wilderness", "Fog", "Nature"],
  },
  {
    name: "Medieval Worlds",
    description: "Old kingdoms and forgotten villages",
    color: "from-stone-800 to-amber-950",
    image:
      "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=1200&q=85",
    environments: ["Medieval", "Small Towns", "Castles", "Countryside"],
  },
  {
    name: "Africa",
    description: "Vast landscapes and wild horizons",
    color: "from-orange-950 to-yellow-900",
    image:
      "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1200&q=85",
    environments: ["Africa", "Savannah", "Wilderness", "Desert"],
  },
  {
    name: "American Road Trips",
    description: "Open highways and endless possibility",
    color: "from-red-950 to-blue-950",
    image:
      "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=85",
    environments: ["America", "Road Trips", "Small Towns", "Countryside"],
  },
];
