export type FactTopic = 'all' | 'science' | 'history' | 'cosmos' | 'art' | 'nature';

export interface WikiFact {
  id: string;
  title: string;
  description?: string;
  extract: string;
  topic: FactTopic;
  sourceLabel: string;
  url: string;
  imageUrl?: string;
  imageAlt?: string;
  readTimeMinutes: number;
  fetchedAt: string;
}

export interface WikiDeepDive {
  title: string;
  extract: string;
  url: string;
  imageUrl?: string;
}

export interface OnThisDayEvent {
  id: string;
  year: number;
  text: string;
  pageTitle?: string;
  pageExtract?: string;
  pageUrl?: string;
  thumbnailUrl?: string;
}

export interface LexiconEntry {
  word: string;
  phonetic?: string;
  audioUrl?: string;
  partOfSpeech: string;
  definition: string;
  example?: string;
  synonyms: string[];
}

export interface MuseumArtwork {
  id: number;
  title: string;
  artistDisplay: string;
  dateDisplay: string;
  mediumDisplay: string;
  dimensions: string;
  placeOfOrigin: string;
  departmentTitle: string;
  imageUrl?: string;
  articUrl: string;
}

export interface AtlasCountry {
  code: string;
  name: string;
  officialName: string;
  capital: string;
  region: string;
  subregion: string;
  population: number;
  areaKm2: number;
  languages: string[];
  currencies: string[];
}

export interface SavedNotebookItem {
  id: string;
  kind: 'fact' | 'history' | 'word' | 'artwork' | 'country';
  title: string;
  subtitle?: string;
  body: string;
  url?: string;
  savedAt: string;
}
