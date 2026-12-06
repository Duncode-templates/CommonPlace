import { Download, ExternalLink, Trash2 } from 'lucide-react';
import type { SavedNotebookItem } from '../types/knowledge';

interface NotebookSectionProps {
  items: SavedNotebookItem[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onOpenDeepDive: (title: string) => void;
}

const KIND_LABELS: Record<SavedNotebookItem['kind'], string> = {
  fact: 'Wikipedia Fact',
  history: 'Historical Milestone',
  word: 'Lexicon Entry',
  artwork: 'Museum Object',
  country: 'World Atlas',
};

export function NotebookSection({
  items,
  onRemove,
  onClearAll,
  onOpenDeepDive,
}: NotebookSectionProps) {
  const handleExportMarkdown = () => {
    const lines = [
      '# Commonplace — Saved Discoveries',
      '',
      ...items.flatMap((item) => [
        `## ${item.title}`,
        `*${KIND_LABELS[item.kind]}*${item.subtitle ? ` — ${item.subtitle}` : ''}`,
        '',
        item.body,
        item.url ? `Source: ${item.url}` : '',
        '',
        '---',
        '',
      ]),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `commonplace-notes-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="notebook" className="py-14 bg-surface border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
          <div>
            <p className="text-xs font-medium text-ink-subtle mb-2">
              03. Personal Archive · Stored Locally in Browser
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-[-0.025em]">
              Your Commonplace Notebook
            </h2>
          </div>

          {items.length > 0 && (
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-canvas border border-hairline text-ink hover:bg-surface-subtle rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export Markdown</span>
              </button>
              <button
                type="button"
                onClick={onClearAll}
                className="px-3.5 py-2 text-xs font-semibold text-ink-muted hover:text-ink border border-hairline bg-canvas hover:bg-surface-subtle rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Clear All
              </button>
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-8 p-10 bg-canvas border border-hairline rounded-2xl text-center">
            <h3 className="text-lg font-semibold text-ink">
              Your notebook is open and ready
            </h3>
            <p className="mt-2 text-sm text-ink-muted max-w-lg mx-auto leading-relaxed">
              Save any Wikipedia fact, historical milestone, dictionary word, artwork, or country above to build a personal archive of curiosities.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {items.map((item) => (
              <article
                key={item.id}
                className="bg-canvas border border-hairline rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-ink-subtle">
                    <div className="flex items-center gap-2 truncate">
                      <span className="font-semibold text-lapis">{KIND_LABELS[item.kind]}</span>
                      {item.subtitle && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{item.subtitle}</span>
                        </>
                      )}
                    </div>
                    <span className="font-mono tabular-nums shrink-0">
                      {new Date(item.savedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  <h3 className="mt-2 text-lg font-bold tracking-tight text-ink leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted line-clamp-4">
                    {item.body}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-hairline flex items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    {(item.kind === 'fact' || item.kind === 'word' || item.kind === 'country') && (
                      <button
                        type="button"
                        onClick={() => onOpenDeepDive(item.title)}
                        className="text-xs font-semibold text-ink hover:underline cursor-pointer"
                      >
                        Read full extract
                      </button>
                    )}
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-ink"
                      >
                        <span>Source</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove ${item.title} from notebook`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink-subtle hover:text-ink cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
