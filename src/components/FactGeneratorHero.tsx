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
    <section id="daily-fact" className="studio-dot-grid pt-7 pb-12 sm:pt-10 sm:pb-14 border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Quiet unboxed studio frame metadata bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 text-xs text-ink-subtle">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-ink">{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span>Wikipedia Random Fact Studio</span>
          </div>
          <div className="font-mono tabular-nums text-ink-subtle">
            {isDailyMode ? 'Daily Edition' : 'Random Discovery'}
          </div>
        </div>

        {/* Main Figma-style Artboard Frame */}
        <div className="bg-surface border border-hairline rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_14px_36px_-14px_rgba(0,0,0,0.08)] overflow-hidden">
          {/* Interactive Generator Toolbar */}
          <div className="px-5 sm:px-8 py-3.5 bg-canvas/70 border-b border-hairline flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div
              className="flex items-center gap-1 p-1 bg-surface-subtle rounded-lg overflow-x-auto"
              role="tablist"
              aria-label="Filter random facts by topic"
            >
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
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lapis ${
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

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {!isDailyMode && (
                <button
                  type="button"
                  onClick={onResetToDaily}
                  disabled={isLoading}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-ink-muted hover:text-ink bg-surface border border-hairline rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Today&apos;s Daily Fact</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onGenerateRandom(selectedTopic)}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold bg-lapis text-white hover:bg-lapis-hover disabled:opacity-60 rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{isLoading ? 'Discovering...' : 'Generate Random Fact'}</span>
              </button>
            </div>
          </div>

          {/* Artboard Content Canvas */}
          <div className="p-6 sm:p-8 lg:p-10">
            {error ? (
              <div className="p-6 bg-canvas border border-hairline rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-ink">Unable to reach Wikipedia right now</h2>
                  <p className="mt-1 text-sm text-ink-muted">{error}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onGenerateRandom(selectedTopic)}
                  className="px-4 py-2 text-sm font-semibold bg-lapis text-white rounded-lg hover:bg-lapis-hover cursor-pointer whitespace-nowrap shrink-0"
                >
                  Try Again
                </button>
              </div>
            ) : isLoading && !fact ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch animate-pulse">
                <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                  <div className="h-4 w-48 bg-surface-subtle rounded" />
                  <div className="h-12 w-4/5 bg-surface-subtle rounded" />
                  <div className="space-y-3">
                    <div className="h-4 w-full bg-surface-subtle rounded" />
                    <div className="h-4 w-11/12 bg-surface-subtle rounded" />
                    <div className="h-4 w-4/5 bg-surface-subtle rounded" />
                  </div>
                </div>
                <div className="lg:col-span-5 min-h-[300px] bg-surface-subtle rounded-xl" />
              </div>
            ) : fact ? (
              <article
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch transition-opacity duration-200 ${
                  isLoading ? 'opacity-55' : 'opacity-100'
                }`}
              >
                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle mb-3">
                      <span className="font-semibold text-lapis">{fact.sourceLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{fact.readTimeMinutes} min read</span>
                      {fact.description && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{fact.description}</span>
                        </>
                      )}
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-bold leading-[1.1] tracking-[-0.03em] text-ink text-balance">
                      {fact.title}
                    </h1>

                    <p className="mt-5 text-base sm:text-[1.0625rem] leading-[1.7] text-ink-muted max-w-[62ch]">
                      {fact.extract}
                    </p>
                  </div>

                  <div className="mt-8 pt-6 border-t border-hairline flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenDeepDive(fact.title)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-ink text-white hover:bg-ink/90 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      <span>Read Full Extract</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSave(fact)}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold border rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis ${
                        isSaved
                          ? 'bg-lapis/8 border-lapis text-lapis'
                          : 'bg-surface border-hairline text-ink hover:bg-surface-subtle'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-surface border border-hairline text-ink hover:bg-surface-subtle rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-lapis" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <span>Copy</span>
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

                <div className="lg:col-span-5 flex flex-col justify-center">
                  <ArchivalPlate
                    src={fact.imageUrl}
                    alt={fact.imageAlt || fact.title}
                    fallbackVariant="observatory"
                    maxHeightClassName="max-h-[460px]"
                    caption={
                      fact.imageUrl
                        ? `Fig. 1 — Visual reference accompanying "${fact.title}" via Wikimedia Commons.`
                        : `Fig. 1 — Studio illustration plate for "${fact.title}".`
                    }
                  />
                </div>
              </article>
            ) : null}
          </div>
        </div>

        {/* 4-Column Figma Bento Overview Strip */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <a
            href="#on-this-day"
            className="p-4 bg-surface border border-hairline rounded-xl hover:border-lapis/50 transition-colors flex flex-col justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
          >
            <span className="text-xs font-medium text-ink-subtle">On This Day</span>
            <span className="text-sm font-semibold text-ink line-clamp-2">
              {todayHistorySummary || 'Explore milestones from this calendar date'}
            </span>
          </a>

          <a
            href="#curiosities"
            className="p-4 bg-surface border border-hairline rounded-xl hover:border-lapis/50 transition-colors flex flex-col justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
          >
            <span className="text-xs font-medium text-ink-subtle">Lexicon Spotlight</span>
            <span className="text-sm font-semibold text-ink truncate">
              {spotlightWord ? (
                <>
                  <span className="capitalize">{spotlightWord.word}</span>
                  {spotlightWord.phonetic && (
                    <span className="ml-2 font-mono font-normal text-xs text-ink-muted">
                      {spotlightWord.phonetic}
                    </span>
                  )}
                </>
              ) : (
                'Loading vocabulary entry...'
              )}
            </span>
          </a>

          <a
            href="#curiosities"
            className="p-4 bg-surface border border-hairline rounded-xl hover:border-lapis/50 transition-colors flex flex-col justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
          >
            <span className="text-xs font-medium text-ink-subtle">World Atlas</span>
            <span className="text-sm font-semibold text-ink truncate">
              {spotlightCountry ? (
                <>
                  <span>{spotlightCountry.name}</span>
                  <span className="ml-2 font-mono font-normal text-xs tabular-nums text-ink-muted">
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
            className="p-4 bg-surface border border-hairline rounded-xl hover:border-lapis/50 transition-colors flex flex-col justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
          >
            <span className="text-xs font-medium text-ink-subtle">Your Curiosity Log</span>
            <span className="text-sm font-semibold text-ink font-mono tabular-nums">
              {exploredCount} explored · {savedCount} saved
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
