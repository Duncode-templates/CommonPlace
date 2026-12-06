import { useState, type FormEvent } from 'react';
import { Bookmark, BookOpen, ExternalLink, RefreshCw, Search, Volume2 } from 'lucide-react';
import type { AtlasCountry, LexiconEntry, MuseumArtwork } from '../types/knowledge';
import { ArchivalPlate } from './ArchivalPlate';

interface CuriositiesSectionProps {
  lexicon: LexiconEntry | null;
  lexiconLoading: boolean;
  lexiconError: string | null;
  artwork: MuseumArtwork | null;
  artworkLoading: boolean;
  artworkError: string | null;
  country: AtlasCountry | null;
  countryLoading: boolean;
  countryError: string | null;
  savedIds: Set<string>;
  onNextWord: () => void;
  onLookupWord: (word: string) => void;
  onNextArtwork: () => void;
  onNextCountry: () => void;
  onOpenDeepDive: (title: string) => void;
  onSaveWord: (entry: LexiconEntry) => void;
  onSaveArtwork: (artwork: MuseumArtwork) => void;
  onSaveCountry: (country: AtlasCountry) => void;
}

export function CuriositiesSection({
  lexicon,
  lexiconLoading,
  lexiconError,
  artwork,
  artworkLoading,
  artworkError,
  country,
  countryLoading,
  countryError,
  savedIds,
  onNextWord,
  onLookupWord,
  onNextArtwork,
  onNextCountry,
  onOpenDeepDive,
  onSaveWord,
  onSaveArtwork,
  onSaveCountry,
}: CuriositiesSectionProps) {
  const [wordQuery, setWordQuery] = useState('');

  const handleWordSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (wordQuery.trim()) {
      onLookupWord(wordQuery.trim());
    }
  };

  const handlePronounce = () => {
    if (!lexicon) return;
    if (lexicon.audioUrl) {
      const audio = new Audio(lexicon.audioUrl);
      audio.play().catch(() => {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.speak(new SpeechSynthesisUtterance(lexicon.word));
        }
      });
      return;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(lexicon.word));
    }
  };

  return (
    <section id="curiosities" className="studio-dot-grid py-14 border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="pb-6 border-b border-hairline">
          <p className="text-xs font-medium text-ink-subtle mb-2">
            02. Multi-Source Discovery · Live Public APIs
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-[-0.025em] text-balance">
            Language, Museum Art &amp; World Atlas
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Inspector Card 1: Free Dictionary API Lexicon */}
          <div className="bg-surface border border-hairline rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-hairline">
                <span className="text-xs font-semibold text-ink-subtle">
                  Lexicon · Dictionary API
                </span>
                <button
                  type="button"
                  onClick={onNextWord}
                  disabled={lexiconLoading}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-ink bg-canvas hover:bg-surface-subtle border border-hairline rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3 h-3 ${lexiconLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>Next Word</span>
                </button>
              </div>

              <form onSubmit={handleWordSubmit} className="mt-4 flex gap-2">
                <label htmlFor="lexicon-search" className="sr-only">
                  Look up an English word
                </label>
                <input
                  id="lexicon-search"
                  type="text"
                  value={wordQuery}
                  onChange={(e) => setWordQuery(e.target.value)}
                  placeholder="Look up any word..."
                  className="w-full min-w-0 px-3 py-2 text-sm bg-canvas border border-hairline rounded-lg text-ink placeholder:text-ink-subtle focus:outline-none focus:border-lapis"
                />
                <button
                  type="submit"
                  aria-label="Search word"
                  className="px-3 py-2 bg-canvas hover:bg-surface-subtle text-ink border border-hairline rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>

              {lexiconError ? (
                <p className="mt-5 text-sm text-ink-muted">{lexiconError}</p>
              ) : lexicon ? (
                <div className={`mt-6 transition-opacity duration-150 ${lexiconLoading ? 'opacity-50' : 'opacity-100'}`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink capitalize">
                      {lexicon.word}
                    </h3>
                    <button
                      type="button"
                      onClick={handlePronounce}
                      aria-label={`Pronounce ${lexicon.word}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-lapis hover:bg-lapis/8 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Listen</span>
                    </button>
                  </div>

                  <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-subtle">
                    {lexicon.phonetic && <span className="font-mono">{lexicon.phonetic}</span>}
                    {lexicon.phonetic && <span aria-hidden="true">·</span>}
                    <span className="italic text-sm text-ink-muted">{lexicon.partOfSpeech}</span>
                  </div>

                  <p className="mt-4 text-sm sm:text-[0.9375rem] leading-relaxed text-ink">
                    {lexicon.definition}
                  </p>

                  {lexicon.example && (
                    <p className="mt-3 pt-3 border-t border-hairline text-xs italic leading-relaxed text-ink-muted">
                      &ldquo;{lexicon.example}&rdquo;
                    </p>
                  )}

                  {lexicon.synonyms.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-hairline flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-subtle">
                      <span>Related:</span>
                      {lexicon.synonyms.map((syn, idx) => (
                        <span key={syn}>
                          <button
                            type="button"
                            onClick={() => onLookupWord(syn)}
                            className="font-medium text-lapis hover:underline cursor-pointer"
                          >
                            {syn}
                          </button>
                          {idx < lexicon.synonyms.length - 1 && <span aria-hidden="true">, </span>}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-6 space-y-3 animate-pulse">
                  <div className="h-8 w-40 bg-surface-subtle rounded" />
                  <div className="h-4 w-full bg-surface-subtle rounded" />
                  <div className="h-4 w-4/5 bg-surface-subtle rounded" />
                </div>
              )}
            </div>

            {lexicon && (
              <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onOpenDeepDive(lexicon.word)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Wikipedia context</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSaveWord(lexicon)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    savedIds.has(`word-${lexicon.word}`)
                      ? 'border-lapis text-lapis bg-lapis/8'
                      : 'border-hairline text-ink bg-canvas hover:bg-surface-subtle'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${savedIds.has(`word-${lexicon.word}`) ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>{savedIds.has(`word-${lexicon.word}`) ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Inspector Card 2: Art Institute of Chicago API */}
          <div className="bg-surface border border-hairline rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-hairline">
                <span className="text-xs font-semibold text-ink-subtle">
                  Archive · Art Institute of Chicago
                </span>
                <button
                  type="button"
                  onClick={onNextArtwork}
                  disabled={artworkLoading}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-ink bg-canvas hover:bg-surface-subtle border border-hairline rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3 h-3 ${artworkLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>Next Artwork</span>
                </button>
              </div>

              {artworkError ? (
                <p className="mt-5 text-sm text-ink-muted">{artworkError}</p>
              ) : artwork ? (
                <div className={`mt-5 transition-opacity duration-150 ${artworkLoading ? 'opacity-50' : 'opacity-100'}`}>
                  <ArchivalPlate
                    src={artwork.imageUrl}
                    alt={artwork.title}
                    fallbackVariant="cabinet"
                    maxHeightClassName="max-h-[360px]"
                  />

                  <h3 className="mt-4 text-lg font-bold tracking-tight text-ink leading-snug line-clamp-2">
                    {artwork.title}
                  </h3>

                  <dl className="mt-4 divide-y divide-hairline border-y border-hairline text-xs">
                    <div className="py-2 flex justify-between gap-4">
                      <dt className="text-ink-subtle shrink-0">Maker</dt>
                      <dd className="text-ink font-medium text-right truncate">{artwork.artistDisplay}</dd>
                    </div>
                    <div className="py-2 flex justify-between gap-4">
                      <dt className="text-ink-subtle shrink-0">Date</dt>
                      <dd className="text-ink font-mono tabular-nums text-right truncate">{artwork.dateDisplay}</dd>
                    </div>
                    <div className="py-2 flex justify-between gap-4">
                      <dt className="text-ink-subtle shrink-0">Medium</dt>
                      <dd className="text-ink text-right truncate">{artwork.mediumDisplay}</dd>
                    </div>
                    <div className="py-2 flex justify-between gap-4">
                      <dt className="text-ink-subtle shrink-0">Origin</dt>
                      <dd className="text-ink text-right truncate">{artwork.placeOfOrigin}</dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <div className="mt-5 space-y-3 animate-pulse">
                  <div className="aspect-[4/3] bg-surface-subtle rounded-xl" />
                  <div className="h-6 w-3/4 bg-surface-subtle rounded" />
                  <div className="h-24 w-full bg-surface-subtle rounded" />
                </div>
              )}
            </div>

            {artwork && (
              <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between gap-3">
                <a
                  href={artwork.articUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
                >
                  <span>Catalog record</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => onSaveArtwork(artwork)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    savedIds.has(`art-${artwork.id}`)
                      ? 'border-lapis text-lapis bg-lapis/8'
                      : 'border-hairline text-ink bg-canvas hover:bg-surface-subtle'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${savedIds.has(`art-${artwork.id}`) ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>{savedIds.has(`art-${artwork.id}`) ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Inspector Card 3: World Atlas (REST Countries API) */}
          <div className="bg-surface border border-hairline rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-hairline">
                <span className="text-xs font-semibold text-ink-subtle">
                  Atlas · World Geography API
                </span>
                <button
                  type="button"
                  onClick={onNextCountry}
                  disabled={countryLoading}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-ink bg-canvas hover:bg-surface-subtle border border-hairline rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3 h-3 ${countryLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>Next Nation</span>
                </button>
              </div>

              {countryError ? (
                <p className="mt-5 text-sm text-ink-muted">{countryError}</p>
              ) : country ? (
                <div className={`mt-6 transition-opacity duration-150 ${countryLoading ? 'opacity-50' : 'opacity-100'}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-lapis font-semibold">
                      {country.code} · {country.region}
                    </span>
                  </div>
                  <h3 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight">
                    {country.name}
                  </h3>
                  <p className="mt-1 text-xs text-ink-subtle">
                    {country.officialName}
                  </p>

                  <dl className="mt-6 divide-y divide-hairline border-y border-hairline text-sm">
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-ink-subtle">Capital</dt>
                      <dd className="font-semibold text-ink text-right">{country.capital}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-ink-subtle">Subregion</dt>
                      <dd className="text-ink text-right">{country.subregion}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-ink-subtle">Population</dt>
                      <dd className="font-mono tabular-nums text-ink text-right">
                        {country.population.toLocaleString()}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-ink-subtle">Land Area</dt>
                      <dd className="font-mono tabular-nums text-ink text-right">
                        {country.areaKm2.toLocaleString()} km²
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-ink-subtle">Languages</dt>
                      <dd className="text-ink text-right truncate max-w-[14rem]">
                        {country.languages.join(', ')}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-ink-subtle">Currency</dt>
                      <dd className="text-ink text-right truncate max-w-[14rem]">
                        {country.currencies.join(', ')}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <div className="mt-6 space-y-3 animate-pulse">
                  <div className="h-8 w-44 bg-surface-subtle rounded" />
                  <div className="h-44 w-full bg-surface-subtle rounded" />
                </div>
              )}
            </div>

            {country && (
              <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onOpenDeepDive(country.name)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Read Wikipedia brief</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSaveCountry(country)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    savedIds.has(`country-${country.code}`)
                      ? 'border-lapis text-lapis bg-lapis/8'
                      : 'border-hairline text-ink bg-canvas hover:bg-surface-subtle'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${savedIds.has(`country-${country.code}`) ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>{savedIds.has(`country-${country.code}`) ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
