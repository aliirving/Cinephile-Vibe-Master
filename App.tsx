import React, { useState, useCallback, useEffect, useRef } from 'react';
import { getRecommendations } from './services/gemini';
import { getSuggestions, Suggestion } from './services/tmdb';
import { MovieRecommendation, LoadingState, Language, SearchMode, ComparisonResult } from './types';
import MovieCard from './components/MovieCard';
import ComparisonView from './components/ComparisonView';
import LibrarySidebar from './components/LibrarySidebar';
import { AlignRight, RefreshCw, User, Clapperboard, Megaphone, Trophy, ScanEye, Swords, Brain, Search, ArrowRight, Zap, FileSpreadsheet, UploadCloud, Tv, Music, MonitorPlay, Command } from 'lucide-react';
import Papa from 'papaparse';

const App: React.FC = () => {
  const [inputMovie, setInputMovie] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recommendations, setRecommendations] = useState<MovieRecommendation[]>([]);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  
  const [language, setLanguage] = useState<Language>('tr');
  const [searchMode, setSearchMode] = useState<SearchMode>('movie');
  const [seenMovies, setSeenMovies] = useState<Set<string>>(new Set());
  
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [watchlist, setWatchlist] = useState<MovieRecommendation[]>(() => {
    const saved = localStorage.getItem('cinephile_watchlist');
    return saved ? JSON.parse(saved) : [];
  });
  const [history, setHistory] = useState<MovieRecommendation[]>(() => {
    const saved = localStorage.getItem('cinephile_history');
    return saved ? JSON.parse(saved) : [];
  });

  const suggestionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('cinephile_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('cinephile_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    let interval: any;
    if (loadingState === LoadingState.LOADING) {
      setProgress(5);
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) return prev; 
          return prev + Math.random() * 5;
        });
      }, 200);
    } else if (loadingState === LoadingState.SUCCESS) {
      setProgress(100);
    }
    return () => clearInterval(interval);
  }, [loadingState]);

  // Autocomplete fetcher
  useEffect(() => {
    const debounceTimer = setTimeout(async () => {
      if (inputMovie.length >= 2 && !['lyrics', 'abstract', 'import'].includes(searchMode)) {
        const results = await getSuggestions(inputMovie, searchMode);
        setSuggestions(results);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [inputMovie, searchMode]);

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleWatchlist = (movie: MovieRecommendation) => {
    setWatchlist(prev => {
      const exists = prev.find(m => m.title === movie.title);
      if (exists) {
        return prev.filter(m => m.title !== movie.title);
      }
      return [movie, ...prev];
    });
  };

  const addToHistory = (movies: MovieRecommendation[]) => {
    setHistory(prev => {
      const newMovies = movies.filter(m => !prev.some(h => h.title === m.title));
      return [...newMovies, ...prev].slice(0, 50); 
    });
  };

  const removeFromHistory = (title: string) => {
    setHistory(prev => prev.filter(m => m.title !== title));
  };
  
  const removeFromWatchlist = (title: string) => {
    setWatchlist(prev => prev.filter(m => m.title !== title));
  };

  const t = {
    en: {
      placeholder: "Type a title, artist, or abstract concept...",
      analyze: "Analyze",
      analyzing: "Processing...",
      curated: "Recommendation Matrix",
      analysis_result: "Diagnostic Report",
      comparison_result: "Protocol: Versus",
      quote: "Form Follows Function.",
      refresh: "Refresh Data",
      error: "Error encountered.",
      modeMovie: "Movie",
      modeSeries: "Series",
      modeSeriesAnalysis: "S. Analysis",
      modeActor: "Actor",
      modeDirector: "Director",
      modeMVP: "MVP",
      modeAnalysis: "Analysis",
      modeComparison: "Versus",
      modeAbstract: "Abstract",
      modeLyrics: "Lyrics",
      modeImport: "Import",
      library: "Library",
      dropCSV: "Drop Letterboxd CSV",
      clickCSV: "Click to upload"
    },
    tr: {
      placeholder: "Bir başlık, sanatçı veya kavram girin...",
      analyze: "Analiz Et",
      analyzing: "İşleniyor...",
      curated: "Öneri Matrisi",
      analysis_result: "Analiz Raporu",
      comparison_result: "Protokol: Karşılaştırma",
      quote: "Biçim işlevi takip eder.",
      refresh: "Verileri Yenile",
      error: "Hata oluştu.",
      modeMovie: "Film",
      modeSeries: "Dizi",
      modeSeriesAnalysis: "Dizi Analiz",
      modeActor: "Oyuncu",
      modeDirector: "Yönetmen",
      modeMVP: "MVP",
      modeAnalysis: "Analiz",
      modeComparison: "VS",
      modeAbstract: "Soyut",
      modeLyrics: "Söz",
      modeImport: "İçe Aktar",
      library: "Arşiv",
      dropCSV: "Letterboxd CSV Bırak",
      clickCSV: "Yüklemek için tıkla"
    }
  }[language];

  const executeSearch = async (query: string, mode: SearchMode, seen: Set<string> = new Set()) => {
      setLoadingState(LoadingState.LOADING);
      setError(null);
      setRecommendations([]);
      setComparisonResult(null);
      setShowSuggestions(false);
      
      try {
        const excludeList: string[] = Array.from(seen);
        const data = await getRecommendations(query, language, excludeList, mode);
        
        if (mode === 'comparison' && data.comparison) {
          setComparisonResult(data.comparison);
        } else {
          setRecommendations(data.recommendations);
          const newSeen = new Set(seen);
          data.recommendations.forEach(m => newSeen.add(m.title));
          setSeenMovies(newSeen);
          addToHistory(data.recommendations);
        }
        
        setLoadingState(LoadingState.SUCCESS);
      } catch (err) {
        console.error(err);
        setError(t.error);
        setLoadingState(LoadingState.ERROR);
      }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMovie.trim()) return;
    const newSeen = new Set<string>();
    setSeenMovies(newSeen);
    executeSearch(inputMovie, searchMode, newSeen);
  };

  const handleRefresh = useCallback(() => {
    if (searchMode === 'import' && inputMovie) {
         executeSearch(inputMovie, 'import', seenMovies);
         return;
    }

    if (!inputMovie.trim()) return;
    if (searchMode === 'analysis' || searchMode === 'series_analysis' || searchMode === 'comparison') return;
    executeSearch(inputMovie, searchMode, seenMovies);
  }, [inputMovie, searchMode, seenMovies]);

  const handleActorClick = (actorName: string) => {
      setSearchMode('actor');
      setInputMovie(actorName);
      const newSeen = new Set<string>();
      setSeenMovies(newSeen);
      executeSearch(actorName, 'actor', newSeen);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'tr' : 'en');
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file: File) => {
    if (file.type !== "text/csv" && !file.name.endsWith('.csv')) {
        setError("CSV Required.");
        setLoadingState(LoadingState.ERROR);
        return;
    }

    setLoadingState(LoadingState.LOADING);
    
    Papa.parse(file, {
        header: true,
        complete: (results: any) => {
            try {
                const rows = results.data;
                const ratedMovies = rows.filter((row: any) => row.Name && row.Rating);
                ratedMovies.sort((a: any, b: any) => parseFloat(b.Rating) - parseFloat(a.Rating));
                
                const topMovies = ratedMovies.slice(0, 40).map((row: any) => {
                    return `${row.Name} (${row.Year}) - ${row.Rating}/5`;
                });

                if (topMovies.length === 0) {
                     const recentMovies = rows.slice(0, 30).map((row: any) => `${row.Name} (${row.Year})`);
                     if (recentMovies.length === 0) throw new Error("No valid movies found");
                     const query = recentMovies.join("\n");
                     setInputMovie(query);
                     const importedSeen = new Set<string>();
                     rows.forEach((r: any) => { if(r.Name) importedSeen.add(r.Name) });
                     setSeenMovies(importedSeen);
                     executeSearch(query, 'import', importedSeen);
                     return;
                }

                const query = topMovies.join("\n");
                setInputMovie(query);
                const importedSeen = new Set<string>();
                rows.forEach((r: any) => { if(r.Name) importedSeen.add(r.Name) });
                setSeenMovies(importedSeen);

                executeSearch(query, 'import', importedSeen);
            } catch (err) {
                console.error(err);
                setError("CSV Error");
                setLoadingState(LoadingState.ERROR);
            }
        },
        error: (err: any) => {
            console.error(err);
            setError("Read Error");
            setLoadingState(LoadingState.ERROR);
        }
    });
  };

  const handleSelectSuggestion = (s: Suggestion) => {
    const fullTitle = s.year ? `${s.title} (${s.year})` : s.title;
    setInputMovie(fullTitle);
    setShowSuggestions(false);
    const newSeen = new Set<string>();
    setSeenMovies(newSeen);
    executeSearch(fullTitle, searchMode, newSeen);
  };

  const ModeButton = ({ mode, icon: Icon, label }: { mode: SearchMode, icon: any, label: string }) => (
    <button 
        onClick={() => {
            setSearchMode(mode);
            setInputMovie('');
            setError(null);
            setSuggestions([]);
            setShowSuggestions(false);
        }}
        className={`
            flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all rounded-full
            ${searchMode === mode 
                ? 'bg-swiss-text text-black shadow-md' 
                : 'bg-swiss-surface text-swiss-muted hover:text-swiss-text hover:bg-zinc-800'
            }
        `}
    >
        <Icon size={14} strokeWidth={2} />
        {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-swiss-base bg-swiss-grid text-swiss-text font-sans selection:bg-swiss-red selection:text-white">
      
      <LibrarySidebar 
        isOpen={isLibraryOpen} 
        onClose={() => setIsLibraryOpen(false)}
        watchlist={watchlist}
        history={history}
        onRemoveFromWatchlist={removeFromWatchlist}
        onRemoveFromHistory={removeFromHistory}
        language={language}
      />

      {/* Swiss Header */}
      <header className="sticky top-0 z-50 w-full bg-swiss-base/90 backdrop-blur-md border-b border-swiss-border">
        <div className="max-w-[1600px] mx-auto px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3 select-none cursor-pointer group" onClick={() => window.location.reload()}>
                <div className="w-8 h-8 bg-swiss-red flex items-center justify-center text-white">
                    <span className="font-grotesk font-bold text-lg">C</span>
                </div>
                <h1 className="text-lg font-bold tracking-tight text-swiss-text hidden md:block">
                  Cinephile<span className="font-normal text-swiss-muted mx-1">/</span>Vibe Master
                </h1>
            </div>

            <div className="flex items-center gap-6">
                <button 
                    onClick={() => setIsLibraryOpen(true)}
                    className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-swiss-text hover:text-swiss-red transition-colors"
                >
                    <AlignRight size={20} strokeWidth={2} />
                    <span className="hidden sm:inline">{t.library}</span>
                </button>
                <button 
                    onClick={toggleLanguage}
                    className="text-xs font-mono font-bold text-swiss-muted hover:text-swiss-text transition-colors"
                >
                    {language === 'en' ? 'TR' : 'EN'}
                </button>
            </div>
        </div>
      </header>

      <main className="relative z-10 max-w-[1600px] mx-auto px-6 pt-20 pb-40">
        
        {/* Search Hero */}
        <div className="flex flex-col items-center mb-32 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <h2 className="text-7xl md:text-9xl font-black text-swiss-text mb-12 text-center tracking-tighter leading-none select-none">
                {language === 'tr' ? 'VIBE ANALİZİ' : 'VIBE CHECK'}
                <span className="text-swiss-red">.</span>
            </h2>

            {/* Mode Switcher */}
            <div className="w-full max-w-4xl mb-12">
                <div className="flex flex-wrap justify-center gap-2">
                    <ModeButton mode="movie" icon={Clapperboard} label={t.modeMovie} />
                    <ModeButton mode="analysis" icon={ScanEye} label={t.modeAnalysis} />
                    <ModeButton mode="series" icon={Tv} label={t.modeSeries} />
                    <ModeButton mode="series_analysis" icon={MonitorPlay} label={t.modeSeriesAnalysis} />
                    <ModeButton mode="actor" icon={User} label={t.modeActor} />
                    <ModeButton mode="director" icon={Megaphone} label={t.modeDirector} />
                    <ModeButton mode="mvp" icon={Trophy} label={t.modeMVP} />
                    <ModeButton mode="lyrics" icon={Music} label={t.modeLyrics} />
                    <ModeButton mode="comparison" icon={Swords} label={t.modeComparison} />
                    <ModeButton mode="abstract" icon={Brain} label={t.modeAbstract} />
                    <ModeButton mode="import" icon={FileSpreadsheet} label={t.modeImport} />
                </div>
            </div>

            {/* Swiss Input */}
            <div className="w-full max-w-2xl relative" ref={suggestionRef}>
                {searchMode === 'import' ? (
                     <div 
                        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                        onDragLeave={() => setIsDragOver(false)}
                        onDrop={handleDrop}
                        className={`
                            relative w-full h-32 border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center cursor-pointer rounded-lg
                            ${isDragOver ? 'border-swiss-red bg-red-900/10' : 'border-swiss-border hover:border-swiss-muted bg-swiss-base'}
                        `}
                     >
                        <input 
                            type="file" 
                            accept=".csv"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div className="flex flex-col items-center gap-2 pointer-events-none text-swiss-muted">
                            <UploadCloud size={32} />
                            <p className="font-medium text-sm uppercase tracking-wide">{t.dropCSV}</p>
                        </div>
                     </div>
                ) : (
                    <form onSubmit={handleSearch} className="group relative">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 text-swiss-muted pl-4">
                             <Command size={20} strokeWidth={1.5} />
                        </div>
                        {searchMode === 'lyrics' ? (
                            <textarea
                                value={inputMovie}
                                onChange={(e) => setInputMovie(e.target.value)}
                                placeholder={t.placeholder}
                                rows={1}
                                className="w-full bg-swiss-base border-b-2 border-swiss-border py-6 pl-14 pr-20 text-2xl md:text-3xl text-swiss-text placeholder-zinc-700 focus:outline-none focus:border-swiss-text font-medium transition-colors resize-none overflow-hidden h-[84px]"
                            />
                        ) : (
                            <input
                                type="text"
                                value={inputMovie}
                                onChange={(e) => setInputMovie(e.target.value)}
                                placeholder={t.placeholder}
                                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                                className="w-full bg-swiss-base border-b-2 border-swiss-border py-6 pl-14 pr-20 text-2xl md:text-3xl text-swiss-text placeholder-zinc-700 focus:outline-none focus:border-swiss-text font-medium transition-colors"
                            />
                        )}
                        <button 
                            type="submit" 
                            disabled={loadingState === LoadingState.LOADING || !inputMovie.trim()}
                            className="absolute right-0 top-1/2 -translate-y-1/2 p-4 text-swiss-text hover:text-swiss-red transition-colors disabled:opacity-30"
                        >
                            {loadingState === LoadingState.LOADING ? (
                               <div className="w-5 h-5 border-2 border-zinc-700 border-t-swiss-text rounded-full animate-spin"></div>
                            ) : (
                                <ArrowRight size={32} strokeWidth={1.5} />
                            )}
                        </button>

                        {/* Suggestions List */}
                        {showSuggestions && suggestions.length > 0 && (
                          <div className="absolute top-full left-0 w-full bg-swiss-surface border border-swiss-border border-t-0 shadow-soft z-[100] animate-in fade-in slide-in-from-top-1 duration-200">
                             {suggestions.map((s) => (
                               <button
                                 key={`${s.mediaType}-${s.id}`}
                                 type="button"
                                 onClick={() => handleSelectSuggestion(s)}
                                 className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-swiss-base group transition-colors border-b border-swiss-border last:border-0"
                               >
                                 <div className="flex flex-col">
                                   <span className="text-swiss-text font-bold text-lg group-hover:text-swiss-red transition-colors">{s.title}</span>
                                   <span className="text-xs font-mono text-swiss-muted uppercase tracking-widest">{s.year || 'N/A'} — {s.mediaType}</span>
                                 </div>
                                 <ArrowRight size={16} className="text-swiss-muted group-hover:text-swiss-text -translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                               </button>
                             ))}
                          </div>
                        )}
                    </form>
                )}
            </div>
        </div>

        {/* Loading Line */}
        {loadingState === LoadingState.LOADING && (
            <div className="fixed top-20 left-0 w-full h-1 z-40 bg-transparent">
                <div 
                    className="h-full bg-swiss-red" 
                    style={{ width: `${progress}%`, transition: 'width 0.2s ease-out' }}
                />
            </div>
        )}

        {/* Error */}
        {loadingState === LoadingState.ERROR && (
            <div className="max-w-md mx-auto text-center p-4 bg-red-900/20 text-red-500 font-medium mb-12 rounded border border-red-900/50">
                <p>{error}</p>
            </div>
        )}

        {/* Results */}
        {loadingState === LoadingState.SUCCESS && (
            <div className="space-y-24 animate-in fade-in slide-in-from-bottom-8 duration-700">
                
                <div className="flex items-center gap-3 border-b border-swiss-border pb-4">
                    <span className="w-2 h-2 bg-swiss-text rounded-full"></span>
                    <span className="text-swiss-text font-bold text-xs uppercase tracking-widest">
                        {searchMode === 'comparison' ? t.comparison_result : (searchMode === 'analysis' || searchMode === 'series_analysis' ? t.analysis_result : t.curated)}
                    </span>
                </div>

                {searchMode === 'comparison' && comparisonResult ? (
                    <ComparisonView data={comparisonResult} language={language} />
                ) : (
                    <div className="flex flex-col gap-16">
                        {recommendations.map((movie, idx) => (
                            <MovieCard 
                                key={`${movie.title}-${idx}`} 
                                movie={movie} 
                                index={idx} 
                                language={language}
                                onBookmark={toggleWatchlist}
                                isBookmarked={watchlist.some(m => m.title === movie.title)}
                                onSearchActor={handleActorClick}
                            />
                        ))}
                    </div>
                )}

                {/* Refresh Button */}
                {searchMode !== 'analysis' && searchMode !== 'series_analysis' && searchMode !== 'comparison' && (
                    <div className="flex justify-center pt-8">
                        <button 
                            onClick={handleRefresh}
                            className="group flex items-center gap-3 px-8 py-4 bg-swiss-base border border-swiss-border hover:border-swiss-muted hover:shadow-soft transition-all rounded-full"
                        >
                            <RefreshCw size={18} strokeWidth={2} className="text-swiss-muted group-hover:text-swiss-text group-hover:rotate-180 transition-all duration-500" />
                            <span className="font-bold text-sm tracking-widest uppercase text-swiss-text">{t.refresh}</span>
                        </button>
                    </div>
                )}

                <div className="text-center pt-32 pb-10 opacity-40">
                    <p className="font-mono text-xs text-swiss-muted uppercase tracking-widest">{t.quote}</p>
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default App;