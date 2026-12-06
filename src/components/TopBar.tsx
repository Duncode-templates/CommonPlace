interface TopBarProps {
  onGenerateRandom: () => void;
  isGenerating: boolean;
}

export function TopBar({ onGenerateRandom, isGenerating }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lapis"
        >
          Commonplace
        </a>

        <nav aria-label="Primary sections" className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted">
          <a
            href="#daily-fact"
            className="hover:text-ink hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lapis"
          >
            Daily Fact
          </a>
          <a
            href="#on-this-day"
            className="hover:text-ink hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lapis"
          >
            On This Day
          </a>
          <a
            href="#curiosities"
            className="hover:text-ink hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lapis"
          >
            Curiosities
          </a>
          <a
            href="#notebook"
            className="hover:text-ink hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lapis"
          >
            Notebook
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onGenerateRandom}
            disabled={isGenerating}
            className="px-4 py-2 text-sm font-medium bg-lapis text-white rounded-md hover:bg-lapis-hover disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lapis"
          >
            {isGenerating ? 'Fetching...' : 'New Fact'}
          </button>
        </div>
      </div>
    </header>
  );
}
