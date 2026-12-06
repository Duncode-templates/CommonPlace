import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { WikiDeepDive } from '../types/knowledge';
import { ArchivalPlate } from './ArchivalPlate';

interface ReaderModalProps {
  isOpen: boolean;
  article: WikiDeepDive | null;
  isLoading: boolean;
  error: string | null;
  onClose: () => void;
}

export function ReaderModal({ isOpen, article, isLoading, error, onClose }: ReaderModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const paragraphs = article?.extract
    ? article.extract
        .split('\n')
        .map((p) => p.trim())
        .filter((p) => p.length > 0 && !p.startsWith('=='))
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-canvas border border-hairline rounded-md w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 bg-surface border-b border-hairline flex items-center justify-between gap-4">
          <span className="text-xs font-medium text-ink-subtle">
            Wikipedia Extended Extract
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reader"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink border border-hairline rounded-md cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto">
          {isLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-9 w-2/3 bg-surface-subtle rounded" />
              <div className="h-56 w-full bg-surface-subtle rounded" />
              <div className="h-4 w-full bg-surface-subtle rounded" />
              <div className="h-4 w-11/12 bg-surface-subtle rounded" />
              <div className="h-4 w-4/5 bg-surface-subtle rounded" />
            </div>
          ) : error ? (
            <div className="py-8 text-center">
              <p className="text-sm text-ink-muted">{error}</p>
            </div>
          ) : article ? (
            <div>
              <h2 id="reader-modal-title" className="font-serif text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
                {article.title}
              </h2>

              {article.imageUrl && (
                <div className="mt-6">
                  <ArchivalPlate
                    src={article.imageUrl}
                    alt={article.title}
                    fallbackVariant="observatory"
                    aspectClassName="aspect-[16/9]"
                  />
                </div>
              )}

              <div className="mt-6 space-y-4 max-w-[65ch]">
                {paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={`text-[0.96875rem] leading-[1.78] text-ink-muted ${
                      idx === 0 ? 'editorial-dropcap' : ''
                    }`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="mt-8 pt-5 border-t border-hairline flex items-center justify-between gap-4">
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-lapis text-white hover:bg-lapis-hover rounded-md transition-colors"
                >
                  <span>Continue Reading on Wikipedia</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-ink-muted hover:text-ink border border-hairline bg-surface rounded-md cursor-pointer"
                >
                  Done Reading
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
