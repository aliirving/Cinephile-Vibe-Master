import React, { useEffect, useState, useRef } from 'react';
import { MovieRecommendation, Language } from '../types';
import VibeMeter from './VibeMeter';
import { getMovieImages } from '../services/tmdb';
import { Bookmark, Check, Film, Download, ArrowUpRight, Plus } from 'lucide-react';
import html2canvas from 'html2canvas';

interface MovieCardProps {
  movie: MovieRecommendation;
  index: number;
  language: Language;
  onBookmark: (movie: MovieRecommendation) => void;
  isBookmarked: boolean;
  onSearchActor?: (actorName: string) => void;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie, index, language, onBookmark, isBookmarked, onSearchActor }) => {
  const [images, setImages] = useState<{poster?: string, backdrop?: string} | undefined>(movie.images);
  const [isDownloading, setIsDownloading] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (movie.images) {
        setImages(movie.images);
        return;
    }

    getMovieImages(movie.title, movie.year, movie.media_type).then(fetchedImages => {
      if (fetchedImages) {
        setImages(fetchedImages);
        movie.images = fetchedImages;
      }
    });
  }, [movie.title, movie.year, movie.media_type]);

  const { substance, characters, acting, direction, technical, impact } = movie.critical_metrics;
  const averageScore = ((substance + characters + acting + direction + technical + impact) / 6).toFixed(1); 

  const handleDownload = async () => {
    if (!printRef.current) return;
    setIsDownloading(true);
    try {
        await new Promise(resolve => setTimeout(resolve, 100));

        const canvas = await html2canvas(printRef.current, {
            useCORS: true,
            allowTaint: true,
            scale: 2, 
            backgroundColor: '#000000', // Save as dark mode card
            logging: false,
            width: 540,
            height: 960
        });

        const link = document.createElement('a');
        link.download = `${movie.title.replace(/[\s/:]+/g, '_')}_SwissSpec.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (err) {
        console.error("Download failed:", err);
    } finally {
        setIsDownloading(false);
    }
  };

  const t = {
    dir: language === 'tr' ? 'YÖNETMEN' : 'DIRECTOR',
    cast: language === 'tr' ? 'OYUNCULAR' : 'CAST',
    dealbreaker: language === 'tr' ? 'UYARI' : 'CAUTION',
    metrics: language === 'tr' ? 'KARAKTERİSTİK' : 'CHARACTERISTICS',
    critical: language === 'tr' ? 'KRİTİK' : 'CRITICAL',
    average: language === 'tr' ? 'SKOR' : 'SCORE',
    mvp: 'MVP',
    labels: {
      pace: language === 'tr' ? ['TEMPO', 'Ağır', 'Hızlı'] : ['PACE', 'Slow', 'Fast'],
      dialogue: language === 'tr' ? ['DİYALOG', 'Doğal', 'Şiirsel'] : ['DIALOGUE', 'Natural', 'Poetic'],
      screenplay: language === 'tr' ? ['YAPI', 'Deneysel', 'Klasik'] : ['STRUCTURE', 'Abstract', 'Classic'],
      cinematography: language === 'tr' ? ['GÖRSEL', 'Ham', 'Cilalı'] : ['VISUAL', 'Raw', 'Polished']
    },
    criticalLabels: {
      substance: language === 'tr' ? ['Senaryo', '', ''] : ['Script', '', ''],
      characters: language === 'tr' ? ['Karakter', '', ''] : ['Char.', '', ''],
      acting: language === 'tr' ? ['Oyunculuk', '', ''] : ['Acting', '', ''],
      direction: language === 'tr' ? ['Yönetim', '', ''] : ['Directing', '', ''],
      technical: language === 'tr' ? ['Teknik', '', ''] : ['Tech', '', ''],
      impact: language === 'tr' ? ['Etki', '', ''] : ['Impact', '', '']
    }
  };

  return (
    <div 
      className="bg-swiss-base border border-swiss-border transition-all duration-500 hover:shadow-soft animate-in fade-in slide-in-from-bottom-4"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex flex-col lg:flex-row min-h-[500px]">
          
          {/* COLUMN 1: Visual & Core Info */}
          <div className="lg:w-[350px] border-b lg:border-b-0 lg:border-r border-swiss-border flex flex-col">
              <div className="p-8 pb-0 flex-1">
                <div className="relative aspect-[2/3] w-full bg-zinc-900 overflow-hidden mb-6 group cursor-pointer">
                    {images?.poster ? (
                        <img 
                            src={images.poster} 
                            alt={movie.title} 
                            crossOrigin="anonymous"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-700">
                            <Film size={32} strokeWidth={1} />
                        </div>
                    )}
                    {/* Score Overlay */}
                    <div className="absolute top-0 right-0 bg-swiss-text text-black w-12 h-12 flex items-center justify-center font-bold text-lg">
                        {averageScore}
                    </div>
                </div>

                <div className="mb-6">
                    <p className="text-[10px] font-bold text-swiss-muted uppercase tracking-widest mb-1">{t.dir}</p>
                    <p className="text-xl font-bold text-swiss-text leading-tight">{movie.director}</p>
                    <p className="text-xs font-mono text-swiss-muted mt-1">{movie.year}</p>
                </div>

                <div className="mb-8">
                     <p className="text-[10px] font-bold text-swiss-muted uppercase tracking-widest mb-2">{t.cast}</p>
                     <div className="flex flex-wrap gap-x-2 gap-y-1">
                        {movie.cast.map((actor, i) => (
                           <button 
                                key={i}
                                onClick={() => onSearchActor && onSearchActor(actor)}
                                className="text-sm text-swiss-text hover:text-swiss-red underline decoration-1 underline-offset-4 decoration-zinc-700 transition-colors"
                           >
                               {actor}
                           </button>
                        ))}
                     </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="border-t border-swiss-border grid grid-cols-2 divide-x divide-swiss-border">
                  <button 
                     onClick={handleDownload}
                     disabled={isDownloading}
                     className="h-14 flex items-center justify-center hover:bg-swiss-surface transition-colors text-swiss-text"
                  >
                     {isDownloading ? <span className="w-4 h-4 border-2 border-zinc-500 border-t-white rounded-full animate-spin"/> : <Download size={20} strokeWidth={1.5} />}
                  </button>
                  <button 
                     onClick={() => onBookmark(movie)}
                     className={`h-14 flex items-center justify-center transition-colors ${isBookmarked ? 'bg-swiss-text text-black' : 'hover:bg-swiss-surface text-swiss-text'}`}
                  >
                     {isBookmarked ? <Check size={20} strokeWidth={1.5} /> : <Plus size={20} strokeWidth={1.5} />}
                  </button>
              </div>
          </div>

          {/* COLUMN 2: Typographic Content */}
          <div className="flex-1 p-8 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-swiss-border bg-swiss-base relative overflow-hidden">
               
               <div>
                   <h1 className="text-5xl lg:text-7xl font-black text-swiss-text uppercase tracking-tighter leading-[0.9] mb-8 break-words hyphens-auto">
                      {movie.title}
                   </h1>
                   
                   <div className="max-w-xl">
                       <p className="text-xl lg:text-2xl font-medium leading-relaxed text-swiss-text mb-8">
                           {movie.connection}
                       </p>
                   </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
                   {/* MVP Module */}
                   {movie.mvp && (
                       <div className="bg-swiss-surface p-6">
                           <div className="flex items-center gap-2 mb-2">
                               <span className="w-2 h-2 bg-swiss-red rounded-full"></span>
                               <span className="text-xs font-bold text-swiss-text uppercase tracking-widest">{t.mvp}</span>
                           </div>
                           <p className="text-lg font-bold text-swiss-text mb-1">{movie.mvp.name}</p>
                           <p className="text-xs font-mono uppercase text-swiss-muted mb-3">{movie.mvp.role}</p>
                           <p className="text-sm text-zinc-400 leading-snug">{movie.mvp.reason}</p>
                       </div>
                   )}

                   {/* Warning Module */}
                   <div className="border border-swiss-border p-6 flex flex-col justify-between">
                       <span className="text-xs font-bold text-swiss-muted uppercase tracking-widest mb-2">{t.dealbreaker}</span>
                       <p className="text-sm font-medium text-swiss-text">{movie.deal_breaker}</p>
                   </div>
               </div>
          </div>

          {/* COLUMN 3: Data Visualization */}
          <div className="lg:w-[320px] bg-swiss-surface p-8 flex flex-col overflow-y-auto max-h-[800px]">
               <div className="mb-10">
                   <h4 className="text-[10px] font-bold text-swiss-muted uppercase tracking-widest mb-6 border-b border-swiss-border pb-2">{t.metrics}</h4>
                   <div className="space-y-6">
                       <VibeMeter label={t.labels.pace[0]} value={movie.metrics.pace} leftLabel={t.labels.pace[1]} rightLabel={t.labels.pace[2]} />
                       <VibeMeter label={t.labels.dialogue[0]} value={movie.metrics.dialogue} leftLabel={t.labels.dialogue[1]} rightLabel={t.labels.dialogue[2]} />
                       <VibeMeter label={t.labels.screenplay[0]} value={movie.metrics.screenplay} leftLabel={t.labels.screenplay[1]} rightLabel={t.labels.screenplay[2]} />
                       <VibeMeter label={t.labels.cinematography[0]} value={movie.metrics.cinematography} leftLabel={t.labels.cinematography[1]} rightLabel={t.labels.cinematography[2]} />
                   </div>
               </div>

               <div>
                   <h4 className="text-[10px] font-bold text-swiss-muted uppercase tracking-widest mb-6 border-b border-swiss-border pb-2">{t.critical}</h4>
                   <div className="space-y-6">
                       <VibeMeter label={t.criticalLabels.substance[0]} value={movie.critical_metrics.substance} leftLabel="" rightLabel="" />
                       <VibeMeter label={t.criticalLabels.characters[0]} value={movie.critical_metrics.characters} leftLabel="" rightLabel="" />
                       <VibeMeter label={t.criticalLabels.acting[0]} value={movie.critical_metrics.acting} leftLabel="" rightLabel="" />
                       <VibeMeter label={t.criticalLabels.direction[0]} value={movie.critical_metrics.direction} leftLabel="" rightLabel="" />
                       <VibeMeter label={t.criticalLabels.technical[0]} value={movie.critical_metrics.technical} leftLabel="" rightLabel="" />
                       <VibeMeter label={t.criticalLabels.impact[0]} value={movie.critical_metrics.impact} leftLabel="" rightLabel="" />
                   </div>
               </div>
          </div>
      </div>

      {/* --- PRINT TEMPLATE (UPDATED) --- */}
      <div 
        ref={printRef}
        className="fixed left-[-9999px] top-0 w-[540px] h-[960px] bg-black text-white flex flex-col font-sans box-border"
      >
        <div className="h-full w-full flex flex-col p-14 relative">
             {/* Header */}
             <div className="border-b-2 border-white pb-6 mb-8 flex justify-between items-start">
                 <div>
                     <h1 className="text-5xl font-black uppercase leading-[0.85] tracking-tighter mb-4">{movie.title}</h1>
                     <div className="flex gap-4 font-mono text-sm text-zinc-500 uppercase">
                        <span>{movie.year}</span>
                        <span>//</span>
                        <span>{movie.director}</span>
                     </div>
                 </div>
                 <span className="text-4xl font-bold">{averageScore}</span>
             </div>

             <div className="flex-1 flex flex-col">
                 {/* Poster & Connection */}
                 <div className="flex gap-6 mb-8">
                     <div className="w-5/12">
                        {images?.poster && <img src={images.poster} crossOrigin="anonymous" className="w-full grayscale border-2 border-zinc-800" />}
                     </div>
                     <div className="w-7/12 flex flex-col justify-center">
                         {/* Removed VIBE CONNECTION label */}
                         <p className="text-lg font-bold leading-snug tracking-tight">{movie.connection}</p>
                     </div>
                 </div>

                 {/* NEW BOTTOM SECTION: MVP & WARNING */}
                 <div className="mt-auto space-y-5 border-t border-zinc-900 pt-8">
                    {/* MVP */}
                    {movie.mvp && (
                        <div className="bg-zinc-900 p-5 border-l-4 border-white">
                            <span className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1">MVP // {movie.mvp.role}</span>
                            <h3 className="text-2xl font-black uppercase mb-1">{movie.mvp.name}</h3>
                            <p className="font-mono text-[10px] text-zinc-400 leading-relaxed uppercase">{movie.mvp.reason}</p>
                        </div>
                    )}

                    {/* WARNING */}
                    <div className="border-2 border-zinc-800 p-5">
                        <span className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1">{t.dealbreaker}</span>
                        <p className="text-base font-bold uppercase leading-tight">{movie.deal_breaker}</p>
                    </div>
                 </div>
             </div>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;