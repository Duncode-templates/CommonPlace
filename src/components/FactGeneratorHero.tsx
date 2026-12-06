import { useState } from 'react';
import { Bookmark, BookOpen, Check, Copy, ExternalLink, RefreshCw, RotateCcw } from 'lucide-react';
import type { FactTopic, WikiFact } from '../types/knowledge';
import { ArchivalPlate } from './ArchivalPlate';

interface FactGeneratorHeroProps {
  fact: WikiFact | null;
  isLoading: boolean;
  error: string | null;
  selectedTopic: FactTopic;
  isDailyMode: boolean;
  isSaved: boolean;
  exploredCount: number;
  savedCount: number;
  todayHistorySummary?: string;
  spotlightWord?: { word: string; phonetic?: string };
  spotlightCountry?: { name: string; population: number };
  onSelectTopic: (topic: FactTopic) => void;
  onGenerateRandom: (topic?: FactTopic) => void;
  onResetToDaily: () => void;
  onOpenDeepDive: (title: string) => void;
  onToggleSave: (fact: WikiFact) => void;
}

const TOPIC_OPTIONS: Array<{ id: FactTopic; label: string }> = [
  { id: 'all', label: 'All Topics' },
  { id: 'science', label: 'Science' },
  { id: 'history', label: 'History' },
  { id: 'cosmos', label: 'Cosmos' },
  { id: 'art', label: 'Art & Culture' },
  { id: 'nature', label: 'Nature' },
];

export function FactGeneratorHero({
  fact,
  isLoading,
  error,
  selectedTopic,
  isDailyMode,
  isSaved,
  exploredCount,
  savedCount,
  todayHistorySummary,
  spotlightWord,
  spotlightCountry,
  onSelectTopic,
  onGenerateRandom,
  onResetToDaily,
  onOpenDeepDive,
  onToggleSave,
}: FactGeneratorHeroProps) {
  const [copied, setCopied] = useState(false);

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const handleCopy = async () => {
    if (!fact) return;
    const text = `${fact.title}\n\n${fact.extract}\n\nSource: ${fact.url}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="daily-fact" className="pt-8 pb-12 sm:pt-12 sm:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Quiet unboxed broadsheet dateline */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-hairline text-xs text-ink-subtle">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-ink">{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span>Wikipedia Random Daily Fact Generator</span>
            <span aria-hidden="true">·</span>
            <span>Open Knowledge Broadsheet</span>
          </div>
          <div className="font-mono tabular-nums text-ink-subtle">
            {isDailyMode ? 'Daily Edition' : 'Random Discovery'}
          </div>
        </div>

        {/* Interactive Fact Generator Toolbar */}
        <div className="py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-hairline">
          <div className="flex items-center gap-1 p-1 bg-surface-subtle rounded-md overflow-x-auto" role="tablist" aria-label="Filter random facts by topic">
            {TOPIC_OPTIONS.map((item) => {
              const active = selectedTopic === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onSelectTopic(item.id);
                    onGenerateRandom(item.id);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lapis ${
                    active
                      ? 'bg-surface text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!isDailyMode && (
              <button
                type="button"
                onClick={onResetToDaily}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-ink-muted hover:text-ink bg-surface border border-hairline rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Today&apos;s Daily Fact</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onGenerateRandom(selectedTopic)}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-lapis text-white hover:bg-lapis-hover disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{isLoading ? 'Discovering...' : 'Generate Random Fact'}</span>
            </button>
          </div>
        </div>

        {/* Lead Broadsheet Split */}
        <div className="py-10 lg:py-12">
          {error ? (
            <div className="p-8 bg-surface border border-hairline rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-ink">Unable to reach Wikipedia right now</h2>
                <p className="mt-1 text-sm text-ink-muted">{error}</p>
              </div>
              <button
                type="button"
                onClick={() => onGenerateRandom(selectedTopic)}
                className="px-4 py-2 text-sm font-medium bg-lapis text-white rounded-md hover:bg-lapis-hover cursor-pointer whitespace-nowrap shrink-0"
              >
                Try Again
              </button>
            </div>
          ) : isLoading && !fact ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch animate-pulse">
              <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                <div className="h-4 w-48 bg-surface-subtle rounded" />
                <div className="h-12 w-4/5 bg-surface-subtle rounded" />
                <div className="space-y-3">
                  <div className="h-4 w-full bg-surface-subtle rounded" />
                  <div className="h-4 w-11/12 bg-surface-subtle rounded" />
                  <div className="h-4 w-4/5 bg-surface-subtle rounded" />
                </div>
              </div>
              <div className="lg:col-span-5 min-h-[300px] bg-surface-subtle rounded-md" />
            </div>
          ) : fact ? (
            <article className={`grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch transition-opacity duration-200 ${isLoading ? 'opacity-55' : 'opacity-100'}`}>
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle mb-3">
                    <span className="font-medium text-lapis">{fact.sourceLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{fact.readTimeMinutes} min read</span>
                    {fact.description && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{fact.description}</span>
                      </>
                    )}
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl lg:text-[3.1rem] font-semibold leading-[1.12] tracking-tight text-ink text-balance">
                    {fact.title}
                  </h1>

                  <p className="mt-6 text-base sm:text-[1.0625rem] leading-[1.75] text-ink-muted max-w-[65ch] editorial-dropcap">
                    {fact.extract}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-hairline flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenDeepDive(fact.title)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-ink text-white hover:bg-ink/90 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    <span>Read Full Extract</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSave(fact)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis ${
                      isSaved
                        ? 'bg-lapis/8 border-lapis text-lapis'
                        : 'bg-surface border-hairline text-ink hover:bg-surface-subtle'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                    <span>{isSaved ? 'Saved' : 'Save to Notebook'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-surface border border-hairline text-ink hover:bg-surface-subtle rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-lapis" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Fact</span>
                      </>
                    )}
                  </button>

                  <a
                    href={fact.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
                  >
                    <span>Wikipedia</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col">
                <ArchivalPlate
                  src={fact.imageUrl}
                  alt={fact.imageAlt || fact.title}
                  fallbackVariant="observatory"
                  aspectClassName="aspect-[4/3] lg:h-full lg:min-h-[340px]"
                  className="h-full"
                  caption={
                    fact.imageUrl
                      ? `Fig. 1 — Archival illustration accompanying "${fact.title}" via Wikimedia Commons.`
                      : `Fig. 1 — Editorial observatory plate for "${fact.title}".`
                  }
                />
              </div>
            </article>
          ) : null}
        </div>

        {/* Full-Width 4-Column Almanac Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-hairline divide-y sm:divide-y-0 sm:divide-x divide-hairline bg-surface">
          <a
            href="#on-this-day"
            className="p-5 hover:bg-surface-subtle/60 transition-colors flex flex-col justify-between gap-2 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-lapis"
          >
            <span className="text-xs font-medium text-ink-subtle">On This Day</span>
            <span className="text-sm font-medium text-ink line-clamp-2">
              {todayHistorySummary || 'Explore milestones from this calendar date'}
            </span>
          </a>

          <a
            href="#curiosities"
            className="p-5 hover:bg-surface-subtle/60 transition-colors flex flex-col justify-between gap-2 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-lapis"
          >
            <span className="text-xs font-medium text-ink-subtle">Lexicon Spotlight</span>
            <span className="text-sm font-medium text-ink truncate">
              {spotlightWord ? (
                <>
                  <span className="font-serif text-base">{spotlightWord.word}</span>
                  {spotlightWord.phonetic && (
                    <span className="ml-2 font-mono text-xs text-ink-muted">{spotlightWord.phonetic}</span>
                  )}
                </>
              ) : (
                'Loading vocabulary entry...'
              )}
            </span>
          </a>

          <a
            href="#curiosities"
            className="p-5 hover:bg-surface-subtle/60 transition-colors flex flex-col justify-between gap-2 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-lapis"
          >
            <span className="text-xs font-medium text-ink-subtle">World Atlas</span>
            <span className="text-sm font-medium text-ink truncate">
              {spotlightCountry ? (
                <>
                  <span>{spotlightCountry.name}</span>
                  <span className="ml-2 font-mono text-xs tabular-nums text-ink-muted">
                    {spotlightCountry.population.toLocaleString()} pop.
                  </span>
                </>
              ) : (
                'Loading atlas spotlight...'
              )}
            </span>
          </a>

          <a
            href="#notebook"
            className="p-5 hover:bg-surface-subtle/60 transition-colors flex flex-col justify-between gap-2 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-lapis"
          >
            <span className="text-xs font-medium text-ink-subtle">Your Curiosity Log</span>
            <span className="text-sm font-medium text-ink font-mono tabular-nums">
              {exploredCount} explored · {savedCount} saved
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
