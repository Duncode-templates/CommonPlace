import { Bookmark, BookOpen, Calendar, Shuffle } from 'lucide-react';
import type { OnThisDayEvent } from '../types/knowledge';
import { ArchivalPlate } from './ArchivalPlate';

interface OnThisDaySectionProps {
  month: number;
  day: number;
  events: OnThisDayEvent[];
  isLoading: boolean;
  error: string | null;
  savedIds: Set<string>;
  onResetToday: () => void;
  onRandomDate: () => void;
  onOpenDeepDive: (title: string) => void;
  onSaveEvent: (event: OnThisDayEvent) => void;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function OnThisDaySection({
  month,
  day,
  events,
  isLoading,
  error,
  savedIds,
  onResetToday,
  onRandomDate,
  onOpenDeepDive,
  onSaveEvent,
}: OnThisDaySectionProps) {
  const dateLabel = `${MONTH_NAMES[month - 1]} ${day}`;
  const leadEvent = events.find((e) => e.thumbnailUrl) || events[0];
  const remainingEvents = events.filter((e) => e.id !== leadEvent?.id).slice(0, 6);

  return (
    <section id="on-this-day" className="py-14 bg-surface border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
          <div>
            <p className="text-xs font-medium text-ink-subtle mb-2">
              01. Historical Record · Wikimedia Archive
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-[-0.025em] text-balance">
              On This Day: {dateLabel}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onResetToday}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-canvas border border-hairline text-ink hover:bg-surface-subtle rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Today</span>
            </button>
            <button
              type="button"
              onClick={onRandomDate}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-canvas border border-hairline text-ink hover:bg-surface-subtle rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Random Date</span>
            </button>
          </div>
        </div>

        {error ? (
          <div className="mt-8 p-6 bg-canvas border border-hairline rounded-xl text-sm text-ink-muted">
            {error}
          </div>
        ) : isLoading && events.length === 0 ? (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-5 h-72 bg-surface-subtle rounded-xl" />
            <div className="lg:col-span-7 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-16 bg-surface-subtle rounded-lg" />
              ))}
            </div>
          </div>
        ) : (
          <div
            className={`mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start transition-opacity duration-200 ${
              isLoading ? 'opacity-55' : 'opacity-100'
            }`}
          >
            {leadEvent && (
              <div className="lg:col-span-5 bg-canvas border border-hairline rounded-2xl p-5 sm:p-6">
                <ArchivalPlate
                  src={leadEvent.thumbnailUrl}
                  alt={leadEvent.pageTitle || `${dateLabel}, ${leadEvent.year}`}
                  fallbackVariant="cabinet"
                  maxHeightClassName="max-h-[380px]"
                />
                <div className="mt-5">
                  <div className="flex items-center gap-2 text-xs text-ink-subtle">
                    <span className="font-mono tabular-nums font-semibold text-lapis">
                      {leadEvent.year}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Featured Milestone</span>
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-ink tracking-tight leading-snug">
                    {leadEvent.pageTitle || `Events of ${leadEvent.year}`}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                    {leadEvent.text}
                  </p>
                  <div className="mt-5 flex items-center gap-2.5">
                    {leadEvent.pageTitle && (
                      <button
                        type="button"
                        onClick={() => onOpenDeepDive(leadEvent.pageTitle!)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-ink text-white hover:bg-ink/90 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Read Context</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSaveEvent(leadEvent)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        savedIds.has(leadEvent.id)
                          ? 'border-lapis text-lapis bg-lapis/8'
                          : 'border-hairline text-ink bg-surface hover:bg-surface-subtle'
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${savedIds.has(leadEvent.id) ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{savedIds.has(leadEvent.id) ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="lg:col-span-7 bg-canvas border border-hairline rounded-2xl divide-y divide-hairline overflow-hidden">
              {remainingEvents.map((event) => {
                const isSaved = savedIds.has(event.id);
                return (
                  <div
                    key={event.id}
                    className="p-4 sm:p-5 bg-surface hover:bg-canvas/80 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="flex gap-4 min-w-0">
                      <span className="font-mono tabular-nums text-sm font-semibold text-lapis w-14 shrink-0 pt-0.5">
                        {event.year}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm sm:text-[0.9375rem] leading-relaxed text-ink">
                          {event.text}
                        </p>
                        {event.pageTitle && (
                          <p className="mt-1 text-xs text-ink-subtle">
                            Related: {event.pageTitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 sm:pl-4">
                      {event.pageTitle && (
                        <button
                          type="button"
                          onClick={() => onOpenDeepDive(event.pageTitle!)}
                          className="px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink border border-hairline bg-canvas hover:bg-surface-subtle rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Inspect
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSaveEvent(event)}
                        aria-label={isSaved ? 'Remove saved milestone' : 'Save historical milestone'}
                        className={`p-2 border rounded-lg transition-colors cursor-pointer shrink-0 ${
                          isSaved
                            ? 'border-lapis text-lapis bg-lapis/8'
                            : 'border-hairline text-ink-muted hover:text-ink bg-canvas'
                        }`}
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
