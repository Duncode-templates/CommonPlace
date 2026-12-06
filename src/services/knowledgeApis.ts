import type {
  AtlasCountry,
  FactTopic,
  LexiconEntry,
  MuseumArtwork,
  OnThisDayEvent,
  WikiDeepDive,
  WikiFact,
} from '../types/knowledge';

const TOPIC_QUERIES: Record<Exclude<FactTopic, 'all'>, string[]> = {
  science: [
    'quantum mechanics phenomenon',
    'bioluminescence organism',
    'thermodynamics discovery',
    'neuroscience memory',
    'crystallography mineral',
    'superconductivity physics',
    'genetics enzyme discovery',
  ],
  history: [
    'ancient library manuscript',
    'silk road trade city',
    'renaissance astronomical clock',
    'archaeological excavation bronze age',
    'printing press incunabula',
    'maritime navigation astrolabe',
    'ancient mesopotamia mathematics',
  ],
  cosmos: [
    'neutron star pulsar',
    'exoplanet atmosphere',
    'voyager interstellar',
    'nebula supernova remnant',
    'gravitational lensing galaxy',
    'saturn moon enceladus',
    'cosmic microwave background',
  ],
  art: [
    'chiaroscuro painting technique',
    'japanese woodblock print',
    'gothic cathedral stained glass',
    'bauhaus typography design',
    'islamic geometric tessellation',
    'fresco pigment ultramarine',
    'classical sculpture marble',
  ],
  nature: [
    'deep sea hydrothermal vent',
    'mycorrhizal forest network',
    'monarch butterfly migration',
    'tardigrade extremophile',
    'old growth sequoia',
    'coral reef symbiosis',
    'geothermal geyser mineral',
  ],
};

const DAILY_SEED_TOPICS = [
  'Antikythera_mechanism',
  'Voyager_Golden_Record',
  'Petrichor',
  'Rosetta_Stone',
  'Tardigrade',
  'Library_of_Alexandria',
  'Biosphere_2',
  'Golden_ratio',
  'Machu_Picchu',
  'James_Webb_Space_Telescope',
  'Svalbard_Global_Seed_Vault',
  'Ada_Lovelace',
  'Bioluminescence',
  'Pale_Blue_Dot',
  'Gutenberg_Bible',
  'Hagia_Sophia',
  'Marie_Curie',
  'Great_Barrier_Reef',
  'Celestial_sphere',
  'Astrolabe',
  'Foucault_pendulum',
  'Pando_(tree)',
  'Carl_Sagan',
  'Silk_Road',
  'Chiaroscuro',
  'Archimedes_palimpsest',
  'Aurora',
  'Eratosthenes',
  'Octopus',
  'Fibonacci_sequence',
  'Deep_sea_hydrothermal_vent',
];

export const CURATED_LEXICON_WORDS = [
  'petrichor',
  'ephemeral',
  'serendipity',
  'halcyon',
  'verisimilitude',
  'labyrinthine',
  'chiaroscuro',
  'mellifluous',
  'laconic',
  'penumbra',
  'perspicacious',
  'quixotic',
  'effervescent',
  'syzygy',
  'susurrus',
  'zenith',
  'mercurial',
  'quintessence',
  'incandescent',
  'polymath',
  'phosphorescence',
  'catharsis',
  'liminal',
  'esoteric',
  'axiom',
  'cartography',
  'astrolabe',
  'solstice',
  'ubiquitous',
  'eloquence',
];

function estimateReadTime(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 180));
}

function getDateSeed(date: Date): number {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return y * 10000 + m * 100 + d;
}

interface WikiSummaryResponse {
  type?: string;
  title: string;
  description?: string;
  extract: string;
  thumbnail?: {
    source: string;
  };
  originalimage?: {
    source: string;
  };
  content_urls?: {
    desktop?: {
      page: string;
    };
  };
}

function mapSummaryToFact(data: WikiSummaryResponse, topic: FactTopic, sourceLabel: string): WikiFact {
  return {
    id: `${data.title}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: data.title,
    description: data.description,
    extract: data.extract,
    topic,
    sourceLabel,
    url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(data.title)}`,
    imageUrl: data.originalimage?.source || data.thumbnail?.source,
    imageAlt: data.title,
    readTimeMinutes: estimateReadTime(data.extract),
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchDailyFeaturedFact(date: Date = new Date()): Promise<WikiFact> {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');

  // Attempt Wikipedia's official Featured Article feed for today's date first
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/feed/featured/${yyyy}/${mm}/${dd}`, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const payload = await res.json();
      if (payload?.tfa?.extract) {
        return mapSummaryToFact(payload.tfa, 'all', 'Wikipedia Featured Article');
      }
    }
  } catch {
    // Fall through to deterministic daily Wikipedia summary
  }

  // Deterministic live Wikipedia summary for today's date
  const seed = getDateSeed(date);
  const chosenSlug = DAILY_SEED_TOPICS[seed % DAILY_SEED_TOPICS.length];
  const summaryRes = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(chosenSlug)}`,
    { headers: { Accept: 'application/json' } }
  );
  if (!summaryRes.ok) {
    throw new Error('Unable to load daily Wikipedia summary.');
  }
  const summary: WikiSummaryResponse = await summaryRes.json();
  return mapSummaryToFact(summary, 'all', 'Wikipedia Daily Edition');
}

export async function fetchRandomWikipediaFact(topic: FactTopic = 'all'): Promise<WikiFact> {
  if (topic === 'all') {
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = await fetch('https://en.wikipedia.org/api/rest_v1/page/random/summary', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error('Wikipedia random fact request failed.');
      }
      const data: WikiSummaryResponse = await res.json();
      if (data.type !== 'disambiguation' && data.extract && data.extract.length >= 90) {
        return mapSummaryToFact(data, 'all', 'Wikipedia Random Discovery');
      }
    }
  }

  const queries = TOPIC_QUERIES[topic === 'all' ? 'science' : topic];
  const randomQuery = queries[Math.floor(Math.random() * queries.length)];
  const randomOffset = Math.floor(Math.random() * 12);

  const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    randomQuery
  )}&srlimit=15&sroffset=${randomOffset}&format=json&origin=*`;

  const searchRes = await fetch(searchUrl);
  if (!searchRes.ok) {
    throw new Error('Wikipedia topic search failed.');
  }
  const searchJson = await searchRes.json();
  const hits: Array<{ title: string }> = searchJson?.query?.search || [];

  if (hits.length === 0) {
    return fetchRandomWikipediaFact('all');
  }

  const picked = hits[Math.floor(Math.random() * hits.length)];
  const summaryRes = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(picked.title)}`,
    { headers: { Accept: 'application/json' } }
  );
  if (!summaryRes.ok) {
    throw new Error('Wikipedia article summary failed.');
  }
  const summary: WikiSummaryResponse = await summaryRes.json();
  const topicLabels: Record<FactTopic, string> = {
    all: 'Wikipedia Random Discovery',
    science: 'Wikipedia · Science',
    history: 'Wikipedia · History',
    cosmos: 'Wikipedia · Cosmos',
    art: 'Wikipedia · Art & Culture',
    nature: 'Wikipedia · Nature',
  };
  return mapSummaryToFact(summary, topic, topicLabels[topic]);
}

export async function fetchWikipediaByTitle(title: string): Promise<WikiFact> {
  const summaryRes = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
    { headers: { Accept: 'application/json' } }
  );
  if (!summaryRes.ok) {
    throw new Error(`Could not find Wikipedia article for "${title}".`);
  }
  const data: WikiSummaryResponse = await summaryRes.json();
  return mapSummaryToFact(data, 'all', 'Wikipedia Encyclopedia');
}

export async function fetchWikipediaDeepDive(title: string): Promise<WikiDeepDive> {
  const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
    title
  )}&prop=extracts|pageimages|info&explaintext=true&exchars=3600&pithumbsize=960&inprop=url&redirects=1&format=json&origin=*`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Unable to fetch extended article extract.');
  }
  const json = await res.json();
  const pages = json?.query?.pages || {};
  const firstKey = Object.keys(pages)[0];
  const page = pages[firstKey];

  if (!page || page.missing) {
    throw new Error('Article extract not available.');
  }

  return {
    title: page.title,
    extract: page.extract || '',
    url: page.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title)}`,
    imageUrl: page.thumbnail?.source,
  };
}

export async function fetchOnThisDay(month: number, day: number): Promise<OnThisDayEvent[]> {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');

  const res = await fetch(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/selected/${mm}/${dd}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error('Unable to load On This Day historical archive.');
  }
  const json = await res.json();
  const items: Array<{
    year: number;
    text: string;
    pages?: Array<{
      titles?: { normalized?: string };
      extract?: string;
      thumbnail?: { source?: string };
      content_urls?: { desktop?: { page?: string } };
    }>;
  }> = json?.selected || [];

  return items
    .slice(0, 8)
    .sort((a, b) => a.year - b.year)
    .map((item, idx) => {
      const leadPage = item.pages?.[0];
      return {
        id: `${mm}-${dd}-${item.year}-${idx}`,
        year: item.year,
        text: item.text,
        pageTitle: leadPage?.titles?.normalized,
        pageExtract: leadPage?.extract,
        pageUrl: leadPage?.content_urls?.desktop?.page,
        thumbnailUrl: leadPage?.thumbnail?.source,
      };
    });
}

export async function fetchLexiconEntry(wordInput: string): Promise<LexiconEntry> {
  const cleanWord = wordInput.trim().toLowerCase();
  if (!cleanWord) {
    throw new Error('Enter a word to inspect.');
  }
  const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`);
  if (!res.ok) {
    throw new Error(`No dictionary entry found for "${cleanWord}".`);
  }
  const json = await res.json();
  const first = json[0];
  const phoneticObj = (first.phonetics || []).find((p: { text?: string; audio?: string }) => p.text || p.audio);
  const audioObj = (first.phonetics || []).find((p: { audio?: string }) => Boolean(p.audio));
  const firstMeaning = first.meanings?.[0];
  const firstDef = firstMeaning?.definitions?.[0];

  return {
    word: first.word,
    phonetic: first.phonetic || phoneticObj?.text,
    audioUrl: audioObj?.audio,
    partOfSpeech: firstMeaning?.partOfSpeech || 'noun',
    definition: firstDef?.definition || 'Definition unavailable.',
    example: firstDef?.example,
    synonyms: (firstMeaning?.synonyms || firstDef?.synonyms || []).slice(0, 4),
  };
}

let cachedArtworks: MuseumArtwork[] = [];

export async function fetchMuseumArtworks(): Promise<MuseumArtwork[]> {
  if (cachedArtworks.length > 0) {
    return cachedArtworks;
  }
  const randomPage = Math.floor(Math.random() * 25) + 1;
  const fields = [
    'id',
    'title',
    'artist_display',
    'date_display',
    'medium_display',
    'dimensions',
    'place_of_origin',
    'department_title',
    'image_id',
    'is_public_domain',
  ].join(',');

  const res = await fetch(
    `https://api.artic.edu/api/v1/artworks?page=${randomPage}&limit=20&fields=${fields}`
  );
  if (!res.ok) {
    throw new Error('Unable to load Art Institute of Chicago collection.');
  }
  const json = await res.json();
  const rawList = json?.data || [];

  const formatted: MuseumArtwork[] = rawList
    .filter((item: { image_id?: string; title?: string }) => item.image_id && item.title)
    .map((item: {
      id: number;
      title: string;
      artist_display?: string;
      date_display?: string;
      medium_display?: string;
      dimensions?: string;
      place_of_origin?: string;
      department_title?: string;
      image_id: string;
    }) => ({
      id: item.id,
      title: item.title,
      artistDisplay: item.artist_display || 'Unknown maker',
      dateDisplay: item.date_display || 'Date unknown',
      mediumDisplay: item.medium_display || 'Medium unrecorded',
      dimensions: item.dimensions || 'Dimensions unrecorded',
      placeOfOrigin: item.place_of_origin || 'Origin unrecorded',
      departmentTitle: item.department_title || 'Collection Archive',
      imageUrl: `https://www.artic.edu/iiif/2/${item.image_id}/full/843,/0/default.jpg`,
      articUrl: `https://www.artic.edu/artworks/${item.id}`,
    }));

  if (formatted.length === 0) {
    throw new Error('No illustrated artworks returned in this batch.');
  }
  cachedArtworks = formatted;
  return formatted;
}

let cachedCountries: AtlasCountry[] = [];

export async function fetchAtlasCountries(): Promise<AtlasCountry[]> {
  if (cachedCountries.length > 0) {
    return cachedCountries;
  }
  const res = await fetch(
    'https://restcountries.com/v3.1/independent?status=true&fields=name,capital,region,subregion,population,area,languages,currencies,cca2'
  );
  if (!res.ok) {
    throw new Error('Unable to load World Atlas country data.');
  }
  const raw = await res.json();
  cachedCountries = raw.map(
    (c: {
      cca2: string;
      name: { common: string; official: string };
      capital?: string[];
      region: string;
      subregion?: string;
      population: number;
      area: number;
      languages?: Record<string, string>;
      currencies?: Record<string, { name: string }>;
    }) => ({
      code: c.cca2,
      name: c.name.common,
      officialName: c.name.official,
      capital: c.capital?.[0] || 'None',
      region: c.region,
      subregion: c.subregion || c.region,
      population: c.population || 0,
      areaKm2: c.area || 0,
      languages: c.languages ? Object.values(c.languages).slice(0, 3) : ['Various'],
      currencies: c.currencies ? Object.values(c.currencies).map((cur) => cur.name).slice(0, 2) : ['Local currency'],
    })
  );
  return cachedCountries;
}
