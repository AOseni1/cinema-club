import {
  ENVIRONMENT_CATALOGUE,
  type EnvironmentTag,
} from "./environmentCatalogue";

type TMDBKeyword = {
  id: number;
  name: string;
};

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9 ]/g, "")
    .trim()
    .replace(/\s+/g, " ");

// TMDB terminology -> names in our master catalogue.
const KEYWORD_ALIASES: Record<string, string[]> = {
  // Geography
  usa: ["United States", "North America"],
  america: ["United States", "North America"],
  american: ["United States", "North America"],
  british: ["United Kingdom"],
  england: ["United Kingdom", "The English Countryside"],
  english: ["United Kingdom"],
  french: ["France"],
  italian: ["Italy"],
  japanese: ["Japan"],
  chinese: ["China"],
  korean: ["South Korea"],
  russian: ["Russia"],
  australian: ["Australia"],
  canadian: ["Canada"],
  mexican: ["Mexico"],
  indian: ["India"],
  african: ["Africa"],
  european: ["Europe"],
  parisian: ["Paris"],
  "new york": ["New York City"],
  "new york city": ["New York City"],
  "los angeles": ["Los Angeles"],
  "hong kong": ["Hong Kong"],
  "rio de janeiro": ["Rio de Janeiro"],

  // Natural environments
  forest: ["Forests"],
  woods: ["Woodlands", "Forests"],
  jungle: ["Jungles", "Tropical Forests"],
  rainforest: ["Rainforests"],
  mountain: ["Mountains"],
  alpine: ["Alpine Landscapes"],
  wilderness: ["Wilderness"],
  desert: ["Deserts"],
  dune: ["Sand Dunes"],
  canyon: ["Canyons"],
  cave: ["Caves"],
  caves: ["Caves"],
  glacier: ["Glaciers", "Glacial Landscapes"],
  volcano: ["Volcanic Landscapes"],
  volcanic: ["Volcanic Landscapes"],
  tundra: ["Tundra"],
  prairie: ["Prairies"],
  meadow: ["Meadows"],
  savannah: ["Savannah"],
  swamp: ["Swamps"],
  marsh: ["Marshes"],
  waterfall: ["Waterfalls"],
  wildlife: ["Wildlife Habitats"],

  // Water
  ocean: ["Oceans"],
  sea: ["Sea"],
  underwater: ["Underwater"],
  submarine: ["Submarine Environments", "Deep Sea"],
  beach: ["Beaches"],
  island: ["Islands"],
  coastal: ["Coastlines"],
  river: ["Rivers"],
  lake: ["Lakes"],
  fishing: ["Fishing Villages"],
  harbour: ["Harbours"],
  harbor: ["Harbours"],
  shipwreck: ["Shipwrecks"],

  // Weather
  snow: ["Snow", "Snow-Covered Landscapes"],
  winter: ["Winter", "Deep Winter"],
  ice: ["Ice", "Frozen Landscapes"],
  rain: ["Rain", "Rainy Weather"],
  rainy: ["Rain", "Rainy Weather"],
  fog: ["Fog", "Foggy Cities"],
  mist: ["Mist", "Misty Landscapes"],
  storm: ["Storms"],
  blizzard: ["Blizzards"],
  hurricane: ["Hurricanes"],
  tropical: ["Tropical Climate"],
  heatwave: ["Heatwaves"],
  drought: ["Dry Landscapes"],

  // Cities and urban life
  city: ["Historic Cities", "Urban Environments"],
  urban: ["Urban Environments"],
  metropolis: ["Megacities"],
  skyscraper: ["Skyscrapers"],
  nightclub: ["Nightclubs", "Urban Nightlife"],
  nightlife: ["Nightlife", "Urban Nightlife"],
  neon: ["Neon Lights"],
  cyberpunk: ["Cyberpunk Cities", "Cyberpunk Worlds"],
  slum: ["Slums"],
  alley: ["Back Alleys"],
  subway: ["Subway Stations", "Underground Railways"],
  metro: ["Metro Systems"],
  downtown: ["Downtown", "City Centres"],
  graffiti: ["Graffiti", "Street Art"],

  // Rural life
  countryside: ["Countryside"],
  village: ["Villages"],
  ranch: ["Ranches"],
  farm: ["Farms"],
  farmhouse: ["Farmhouses"],
  rural: ["Rural Life", "Rural Landscapes"],
  smalltown: ["Small Towns"],
  "small town": ["Small Towns"],
  western: ["Wild West", "American Frontier"],

  // Architecture
  medieval: ["Medieval", "Medieval Architecture", "Medieval Castles"],
  castle: ["Castles"],
  palace: ["Palaces"],
  mansion: ["Mansions"],
  gothic: ["Gothic Architecture"],
  victorian: ["Victorian Architecture", "Victorian Era"],
  ancient: ["Ancient Civilisations", "Ancient Ruins"],
  roman: ["Roman Architecture", "Ancient Rome"],
  egyptian: ["Ancient Egyptian Architecture", "Ancient Egypt"],
  temple: ["Temples"],
  church: ["Churches"],
  cathedral: ["Cathedrals"],
  monastery: ["Monasteries"],
  prison: ["Prisons"],
  hospital: ["Hospitals"],
  hotel: ["Hotels"],
  factory: ["Factories"],
  warehouse: ["Warehouses"],
  abandoned: ["Abandoned Buildings", "Abandoned Places"],

  // Historical periods
  prehistoric: ["Prehistoric World", "Stone Age"],
  viking: ["Viking Age"],
  samurai: ["Samurai Era", "Feudal Japan"],
  pirate: ["Pirate Era", "Age of Sail", "Oceans"],
  "world war ii": ["World War Two"],
  "world war 2": ["World War Two"],
  "world war i": ["World War One"],
  "world war 1": ["World War One"],
  "cold war": ["Cold War"],
  "wild west": ["Wild West", "Old West"],
  "roaring twenties": ["Roaring Twenties"],
  "great depression": ["Great Depression"],

  // Travel and lifestyle
  roadtrip: ["Road Trips"],
  "road trip": ["Road Trips"],
  highway: ["Highways"],
  driving: ["Long Distance Driving"],
  camping: ["Camping"],
  hiking: ["Hiking"],
  expedition: ["Expeditions"],
  exploration: ["Exploration"],
  backpacking: ["Backpacking"],
  sailing: ["Sailing"],
  train: ["Train Travel", "Train Journeys"],
  cruise: ["Cruises"],
  survival: ["Survival Situations", "Survival Wilderness"],
  isolation: ["Isolation", "Solitude"],
  stranded: ["Stranded Environments"],
  nomadic: ["Nomadic Life"],

  // Fiction and fantasy
  fantasy: ["Fantasy Worlds"],
  magical: ["Magical Realms"],
  fairy: ["Fairy Tale Worlds"],
  dragon: ["Dragon Realms"],
  dystopia: ["Dystopian Worlds"],
  utopia: ["Utopian Worlds"],
  apocalypse: ["Post-Apocalyptic Worlds"],
  postapocalyptic: ["Post-Apocalyptic Worlds"],
  zombie: ["Zombie Apocalypse Settings"],
  alien: ["Alien Worlds", "Alien Landscapes"],
  extraterrestrial: ["Extraterrestrial Environments"],
  spaceship: ["Spaceships", "Spacecraft"],
  space: ["Outer Space"],
  planet: ["Alien Planets"],
  mars: ["Mars"],
  moon: ["Moon Landscapes", "Lunar Surface"],
  astronaut: ["Space Exploration"],
  robot: ["Robot Societies"],
  virtual: ["Virtual Reality Worlds"],
  "time travel": ["Time Travel Settings"],
  dream: ["Dream Worlds"],
  surreal: ["Surreal Landscapes"],

  // Atmosphere and lighting
  night: ["Night", "Late Night"],
  midnight: ["Midnight"],
  sunset: ["Sunset"],
  sunrise: ["Sunrise"],
  dawn: ["Dawn"],
  dusk: ["Dusk"],
  twilight: ["Twilight"],
  moonlight: ["Moonlight"],
  candlelight: ["Candlelight"],
  neonlighting: ["Neon Lighting"],
  gloomy: ["Gloomy Atmosphere"],
  eerie: ["Eerie"],
  haunted: ["Haunting"],
  claustrophobic: ["Claustrophobic"],
  melancholic: ["Melancholic Landscapes"],
};

// Build a lookup containing only real catalogue entries.
const catalogueLookup = new Map<string, EnvironmentTag>();

for (const tag of ENVIRONMENT_CATALOGUE) {
  catalogueLookup.set(normalize(tag.name), tag);
}

function addTag(results: Map<string, EnvironmentTag>, name: string) {
  const tag = catalogueLookup.get(normalize(name));

  if (tag) {
    results.set(normalize(tag.name), tag);
  }
}

export function getEnvironmentTags(keywords: TMDBKeyword[]): string[] {
  const results = new Map<string, EnvironmentTag>();

  for (const keyword of keywords ?? []) {
    const normalized = normalize(keyword.name);

    if (!normalized) continue;

    // 1. Exact catalogue match.
    addTag(results, normalized);

    // 2. Explicit synonym / TMDB keyword mapping.
    for (const [phrase, matches] of Object.entries(KEYWORD_ALIASES)) {
      const normalizedPhrase = normalize(phrase);

      const matchesKeyword =
        normalized === normalizedPhrase ||
        ` ${normalized} `.includes(` ${normalizedPhrase} `);

      if (matchesKeyword) {
        matches.forEach((name) => addTag(results, name));
      }
    }

    // 3. Match catalogue names contained in longer keywords.
    // Only use names with multiple words to avoid overly broad matches.
    for (const tag of ENVIRONMENT_CATALOGUE) {
      const name = normalize(tag.name);

      if (
        name.length >= 5 &&
        name.includes(" ") &&
        ` ${normalized} `.includes(` ${name} `)
      ) {
        addTag(results, tag.name);
      }
    }
  }

  return Array.from(results.values()).map((tag) => tag.name);
}
