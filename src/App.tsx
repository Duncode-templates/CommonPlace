import { useCallback, useEffect, useMemo, useState } from 'react';
import { BannerAdSlot, NativeAdBlock, useGlobalAdScript } from './components/AdSlot';
import { CuriositiesSection } from './components/CuriositiesSection';
import { FactGeneratorHero } from './components/FactGeneratorHero';
import { NotebookSection } from './components/NotebookSection';
import { OnThisDaySection } from './components/OnThisDaySection';
import { ReaderModal } from './components/ReaderModal';
import { TopBar } from './components/TopBar';
import {
  CURATED_LEXICON_WORDS,
  fetchAtlasCountries,
  fetchDailyFeaturedFact,
  fetchLexiconEntry,
  fetchMuseumArtworks,
  fetchOnThisDay,
  fetchRandomWikipediaFact,
  fetchWikipediaDeepDive,
} from './services/knowledgeApis';
import type {
  AtlasCountry,
  FactTopic,
  LexiconEntry,
  MuseumArtwork,
  OnThisDayEvent,
  SavedNotebookItem,
  WikiDeepDive,
  WikiFact,
} from './types/knowledge';

const STORAGE_KEY = 'commonplace_notebook_v1';

function readStoredNotebook(): SavedNotebookItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  useGlobalAdScript();

  const now = useMemo(() => new Date(), []);
  const todayMonth = now.getMonth() + 1;
  const todayDay = now.getDate();

  // Primary Wikipedia Fact State
  const [fact, setFact] = useState<WikiFact | null>(null);
  const [factLoading, setFactLoading] = useState(true);
  const [factError, setFactError] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<FactTopic>('all');
  const [isDailyMode, setIsDailyMode] = useState(false);

  // On This Day State
  const [historyDate, setHistoryDate] = useState({ month: todayMonth, day: todayDay });
  const [historyEvents, setHistoryEvents] = useState<OnThisDayEvent[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // Lexicon State
  const [wordIndex, setWordIndex] = useState(() =>
    Math.floor(Math.random() * CURATED_LEXICON_WORDS.length)
  );
  const [lexicon, setLexicon] = useState<LexiconEntry | null>(null);
  const [lexiconLoading, setLexiconLoading] = useState(true);
  const [lexiconError, setLexiconError] = useState<string | null>(null);

  // Museum Artwork State
  const [artworks, setArtworks] = useState<MuseumArtwork[]>([]);
  const [artworkIndex, setArtworkIndex] = useState(0);
  const [artworkLoading, setArtworkLoading] = useState(true);
  const [artworkError, setArtworkError] = useState<string | null>(null);

  // World Atlas State
  const [countries, setCountries] = useState<AtlasCountry[]>([]);
  const [countryIndex, setCountryIndex] = useState(0);
  const [countryLoading, setCountryLoading] = useState(true);
  const [countryError, setCountryError] = useState<string | null>(null);

  // Notebook & Deep Dive Modal State
  const [savedItems, setSavedItems] = useState<SavedNotebookItem[]>(readStoredNotebook);
  const [exploredCount, setExploredCount] = useState(1);

  const [readerOpen, setReaderOpen] = useState(false);
  const [readerArticle, setReaderArticle] = useState<WikiDeepDive | null>(null);
  const [readerLoading, setReaderLoading] = useState(false);
  const [readerError, setReaderError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedItems]);

  const savedIdSet = useMemo(() => new Set(savedItems.map((item) => item.id)), [savedItems]);

  const loadDailyFact = useCallback(async () => {
    setFactLoading(true);
    setFactError(null);
    try {
      const daily = await fetchDailyFeaturedFact(new Date());
      setFact(daily);
      setIsDailyMode(true);
      setSelectedTopic('all');
    } catch (err) {
      setFactError(err instanceof Error ? err.message : 'Unable to load daily Wikipedia fact.');
    } finally {
      setFactLoading(false);
    }
  }, []);

  const handleGenerateRandomFact = useCallback(
    async (topicOverride?: FactTopic) => {
      const activeTopic = topicOverride ?? selectedTopic;
      setFactLoading(true);
      setFactError(null);
      try {
        const nextFact = await fetchRandomWikipediaFact(activeTopic);
        setFact(nextFact);
        setIsDailyMode(false);
        setExploredCount((c) => c + 1);
      } catch (err) {
        setFactError(err instanceof Error ? err.message : 'Unable to fetch random Wikipedia fact.');
      } finally {
        setFactLoading(false);
      }
    },
    [selectedTopic]
  );

  const loadHistoryForDate = useCallback(async (month: number, day: number) => {
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const events = await fetchOnThisDay(month, day);
      setHistoryEvents(events);
      setHistoryDate({ month, day });
    } catch (err) {
      setHistoryError(err instanceof Error ? err.message : 'Unable to load historical events.');
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const loadLexiconWord = useCallback(async (word: string) => {
    setLexiconLoading(true);
    setLexiconError(null);
    try {
      const entry = await fetchLexiconEntry(word);
      setLexicon(entry);
    } catch (err) {
      setLexiconError(err instanceof Error ? err.message : 'Word lookup failed.');
    } finally {
      setLexiconLoading(false);
    }
  }, []);

  // Initial parallel data load for the first page (fresh random discoveries on every visit/refresh)
  useEffect(() => {
    setFactLoading(true);
    setFactError(null);
    fetchRandomWikipediaFact('all')
      .then((initialFact) => {
        setFact(initialFact);
        setIsDailyMode(false);
      })
      .catch((err) => {
        setFactError(err instanceof Error ? err.message : 'Unable to fetch random Wikipedia fact.');
      })
      .finally(() => setFactLoading(false));

    void loadHistoryForDate(todayMonth, todayDay);
    void loadLexiconWord(CURATED_LEXICON_WORDS[wordIndex]);

    fetchMuseumArtworks()
      .then((list) => {
        setArtworks(list);
        if (list.length > 0) {
          setArtworkIndex(Math.floor(Math.random() * list.length));
        }
      })
      .catch((err) => {
        setArtworkError(err instanceof Error ? err.message : 'Unable to load museum artwork.');
      })
      .finally(() => setArtworkLoading(false));

    fetchAtlasCountries()
      .then((list) => {
        setCountries(list);
        if (list.length > 0) {
          setCountryIndex(Math.floor(Math.random() * list.length));
        }
      })
      .catch((err) => {
        setCountryError(err instanceof Error ? err.message : 'Unable to load atlas data.');
      })
      .finally(() => setCountryLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRandomHistoryDate = () => {
    const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const randMonth = Math.floor(Math.random() * 12) + 1;
    const randDay = Math.floor(Math.random() * daysInMonth[randMonth - 1]) + 1;
    setExploredCount((c) => c + 1);
    void loadHistoryForDate(randMonth, randDay);
  };

  const handleNextWord = () => {
    const nextIdx = (wordIndex + 1) % CURATED_LEXICON_WORDS.length;
    setWordIndex(nextIdx);
    setExploredCount((c) => c + 1);
    void loadLexiconWord(CURATED_LEXICON_WORDS[nextIdx]);
  };

  const handleLookupWord = (query: string) => {
    setExploredCount((c) => c + 1);
    void loadLexiconWord(query);
  };

  const handleNextArtwork = () => {
    if (artworks.length === 0) return;
    setArtworkIndex((prev) => (prev + 1) % artworks.length);
    setExploredCount((c) => c + 1);
  };

  const handleNextCountry = () => {
    if (countries.length === 0) return;
    const nextIdx = Math.floor(Math.random() * countries.length);
    setCountryIndex(nextIdx);
    setExploredCount((c) => c + 1);
  };

  const handleOpenDeepDive = async (title: string) => {
    setReaderOpen(true);
    setReaderLoading(true);
    setReaderError(null);
    setReaderArticle(null);
    try {
      const detail = await fetchWikipediaDeepDive(title);
      setReaderArticle(detail);
    } catch (err) {
      setReaderError(err instanceof Error ? err.message : 'Unable to load article extract.');
    } finally {
      setReaderLoading(false);
    }
  };

  const toggleSaveItem = (item: SavedNotebookItem) => {
    setSavedItems((prev) => {
      const exists = prev.some((existing) => existing.id === item.id);
      if (exists) {
        return prev.filter((existing) => existing.id !== item.id);
      }
      return [item, ...prev];
    });
  };

  const handleToggleSaveFact = (target: WikiFact) => {
    const id = `fact-${target.title}`;
    toggleSaveItem({
      id,
      kind: 'fact',
      title: target.title,
      subtitle: target.description || target.sourceLabel,
      body: target.extract,
      url: target.url,
      savedAt: new Date().toISOString(),
    });
  };

  const handleSaveEvent = (event: OnThisDayEvent) => {
    toggleSaveItem({
      id: event.id,
      kind: 'history',
      title: event.pageTitle || `Year ${event.year}`,
      subtitle: String(event.year),
      body: event.text,
      url: event.pageUrl,
      savedAt: new Date().toISOString(),
    });
  };

  const handleSaveWord = (entry: LexiconEntry) => {
    toggleSaveItem({
      id: `word-${entry.word}`,
      kind: 'word',
      title: entry.word,
      subtitle: entry.phonetic ? `${entry.phonetic} · ${entry.partOfSpeech}` : entry.partOfSpeech,
      body: entry.definition,
      savedAt: new Date().toISOString(),
    });
  };

  const handleSaveArtwork = (art: MuseumArtwork) => {
    toggleSaveItem({
      id: `art-${art.id}`,
      kind: 'artwork',
      title: art.title,
      subtitle: `${art.artistDisplay} (${art.dateDisplay})`,
      body: `${art.mediumDisplay}. ${art.placeOfOrigin}.`,
      url: art.articUrl,
      savedAt: new Date().toISOString(),
    });
  };

  const handleSaveCountry = (nation: AtlasCountry) => {
    toggleSaveItem({
      id: `country-${nation.code}`,
      kind: 'country',
      title: nation.name,
      subtitle: `${nation.capital} · ${nation.region}`,
      body: `Official name: ${nation.officialName}. Population: ${nation.population.toLocaleString()}. Languages: ${nation.languages.join(', ')}.`,
      savedAt: new Date().toISOString(),
    });
  };

  const currentArtwork = artworks[artworkIndex] || null;
  const currentCountry = countries[countryIndex] || null;
  const isCurrentFactSaved = fact ? savedIdSet.has(`fact-${fact.title}`) : false;
  const leadHistorySummary = historyEvents[0]
    ? `${historyEvents[0].year}: ${historyEvents[0].text}`
    : undefined;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-canvas text-ink">
      <TopBar
        onGenerateRandom={() => {
          void handleGenerateRandomFact();
          document.getElementById('daily-fact')?.scrollIntoView({ behavior: 'smooth' });
        }}
        isGenerating={factLoading}
      />

      <main className="flex-1">
        {/* Top responsive leaderboard */}
        <div className="bg-canvas pt-4 pb-2 border-b border-hairline">
          <div className="hidden md:flex justify-center">
            <BannerAdSlot adKey="801b860778b747a59dfae6a947c40244" width={728} height={90} />
          </div>
          <div className="flex md:hidden justify-center">
            <BannerAdSlot adKey="9a973538de7914d04c7931d564032dc6" width={320} height={50} />
          </div>
        </div>

        {/* Desktop side skyscrapers flanking main content on wide screens */}
        <div className="relative">
          <aside
            aria-label="Left advertisement"
            className="hidden 2xl:flex fixed left-4 top-24 z-20"
          >
            <BannerAdSlot adKey="c170f2c7a40a9d878dfa99a6d2f44d98" width={160} height={600} />
          </aside>

          <aside
            aria-label="Right advertisement"
            className="hidden 2xl:flex fixed right-4 top-24 z-20"
          >
            <BannerAdSlot adKey="c170f2c7a40a9d878dfa99a6d2f44d98" width={160} height={600} />
          </aside>

          <FactGeneratorHero
            fact={fact}
            isLoading={factLoading}
            error={factError}
            selectedTopic={selectedTopic}
            isDailyMode={isDailyMode}
            isSaved={isCurrentFactSaved}
            exploredCount={exploredCount}
            savedCount={savedItems.length}
            todayHistorySummary={leadHistorySummary}
            spotlightWord={lexicon ? { word: lexicon.word, phonetic: lexicon.phonetic } : undefined}
            spotlightCountry={
              currentCountry
                ? { name: currentCountry.name, population: currentCountry.population }
                : undefined
            }
            onSelectTopic={setSelectedTopic}
            onGenerateRandom={handleGenerateRandomFact}
            onResetToDaily={loadDailyFact}
            onOpenDeepDive={handleOpenDeepDive}
            onToggleSave={handleToggleSaveFact}
          />

          <div className="bg-canvas border-b border-hairline">
            <NativeAdBlock />
          </div>

          <OnThisDaySection
            month={historyDate.month}
            day={historyDate.day}
            events={historyEvents}
            isLoading={historyLoading}
            error={historyError}
            savedIds={savedIdSet}
            onResetToday={() => void loadHistoryForDate(todayMonth, todayDay)}
            onRandomDate={handleRandomHistoryDate}
            onOpenDeepDive={handleOpenDeepDive}
            onSaveEvent={handleSaveEvent}
          />

          <div className="bg-canvas py-5 border-b border-hairline">
            <div className="hidden md:flex justify-center">
              <BannerAdSlot adKey="801b860778b747a59dfae6a947c40244" width={728} height={90} />
            </div>
            <div className="flex md:hidden justify-center">
              <BannerAdSlot adKey="9a973538de7914d04c7931d564032dc6" width={320} height={50} />
            </div>
          </div>

          <CuriositiesSection
            lexicon={lexicon}
            lexiconLoading={lexiconLoading}
            lexiconError={lexiconError}
            artwork={currentArtwork}
            artworkLoading={artworkLoading}
            artworkError={artworkError}
            country={currentCountry}
            countryLoading={countryLoading}
            countryError={countryError}
            savedIds={savedIdSet}
            onNextWord={handleNextWord}
            onLookupWord={handleLookupWord}
            onNextArtwork={handleNextArtwork}
            onNextCountry={handleNextCountry}
            onOpenDeepDive={handleOpenDeepDive}
            onSaveWord={handleSaveWord}
            onSaveArtwork={handleSaveArtwork}
            onSaveCountry={handleSaveCountry}
          />

          <div className="bg-surface py-5 border-b border-hairline">
            <div className="hidden md:flex justify-center">
              <BannerAdSlot adKey="801b860778b747a59dfae6a947c40244" width={728} height={90} />
            </div>
            <div className="flex md:hidden justify-center">
              <BannerAdSlot adKey="9a973538de7914d04c7931d564032dc6" width={320} height={50} />
            </div>
          </div>

          <NotebookSection
            items={savedItems}
            onRemove={(id) => setSavedItems((prev) => prev.filter((item) => item.id !== id))}
            onClearAll={() => setSavedItems([])}
            onOpenDeepDive={handleOpenDeepDive}
          />
        </div>
      </main>

      <footer className="bg-canvas py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ink-subtle">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-logo text-2xl leading-none text-ink">Commonplace</span>
            <span aria-hidden="true">·</span>
            <span>Wikipedia API</span>
            <span aria-hidden="true">·</span>
            <span>Free Dictionary API</span>
            <span aria-hidden="true">·</span>
            <span>Art Institute of Chicago</span>
            <span aria-hidden="true">·</span>
            <span>REST Countries</span>
          </div>

          <a
            href="#top"
            className="text-xs font-semibold text-ink-muted hover:text-ink hover:underline underline-offset-4"
          >
            Back to top
          </a>
        </div>
      </footer>

      <ReaderModal
        isOpen={readerOpen}
        article={readerArticle}
        isLoading={readerLoading}
        error={readerError}
        onClose={() => setReaderOpen(false)}
      />
    </div>
  );
}
