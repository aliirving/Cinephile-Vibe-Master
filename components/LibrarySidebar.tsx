import React, { useState } from 'react';
import { MovieRecommendation, Language } from '../types';
import { X, Trash2, Bookmark, History, Film } from 'lucide-react';

interface LibrarySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  watchlist: MovieRecommendation[];
  history: MovieRecommendation[];
  onRemoveFromWatchlist: (title: string) => void;
  onRemoveFromHistory: (title: string) => void;
  language: Language;
}

const LibrarySidebar: React.FC<LibrarySidebarProps> = ({
  isOpen,
  onClose,
  watchlist,
  history,
  onRemoveFromWatchlist,
  onRemoveFromHistory,
  language
}) => {
  const [activeTab, setActiveTab] = useState<'watchlist' | 'history'>('watchlist');

  const t = {
    library: language === 'tr' ? 'ARŞİV' : 'ARCHIVE',
    watchlist: language === 'tr' ? 'LİSTE' : 'WATCHLIST',
    history: language === 'tr' ? 'GEÇMİŞ' : 'HISTORY',
    emptyWatchlist: language === 'tr' ? 'Veri Bulunamadı' : 'No Data Found',
    emptyHistory: language === 'tr' ? 'Analiz Geçmişi Yok' : 'No Analysis History',
    remove: language === 'tr' ? 'Sil' : 'Del'
  };

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-50 transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      <div className={`fixed top-0 right-0 h-full w-full md:w-[500px] bg-swiss-base border-l border-swiss-border z-50 transform transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="px-8 py-8 flex items-center justify-between bg-swiss-base border-b border-swiss-border">
          <h2 className="text-3xl font-black text-swiss-text tracking-tight flex items-center gap-3">
            {t.library}
            <span className="w-2 h-2 rounded-full bg-swiss-red"></span>
          </h2>
          <button onClick={onClose} className="w-12 h-12 flex items-center justify-center text-swiss-text hover:bg-swiss-surface rounded-full transition-colors">
            <X size={24} strokeWidth={1.5} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex px-8 border-b border-swiss-border pt-4">
          <button 
            onClick={() => setActiveTab('watchlist')}
            className={`pb-4 mr-8 text-sm font-bold uppercase tracking-widest transition-all border-b-2 ${activeTab === 'watchlist' ? 'border-swiss-text text-swiss-text' : 'border-transparent text-swiss-muted hover:text-swiss-text'}`}
          >
             {t.watchlist} <span className="text-[10px] align-top ml-1 text-swiss-muted">{watchlist.length}</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`pb-4 text-sm font-bold uppercase tracking-widest transition-all border-b-2 ${activeTab === 'history' ? 'border-swiss-text text-swiss-text' : 'border-transparent text-swiss-muted hover:text-swiss-text'}`}
          >
             {t.history} <span className="text-[10px] align-top ml-1 text-swiss-muted">{history.length}</span>
          </button>
        </div>

        {/* Content List */}
        <div className="overflow-y-auto h-[calc(100%-180px)] p-8 space-y-2">
          
          {activeTab === 'watchlist' && watchlist.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-swiss-muted">
              <Bookmark size={48} strokeWidth={1} />
              <p className="mt-4 font-medium">{t.emptyWatchlist}</p>
            </div>
          )}

          {activeTab === 'history' && history.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-swiss-muted">
              <History size={48} strokeWidth={1} />
              <p className="mt-4 font-medium">{t.emptyHistory}</p>
            </div>
          )}

          {(activeTab === 'watchlist' ? watchlist : history).map((movie, idx) => (
            <div key={`${movie.title}-${idx}`} className="group relative bg-swiss-base border border-swiss-border hover:border-swiss-text p-4 flex gap-5 transition-all">
              {movie.images?.poster ? (
                <img src={movie.images.poster} alt={movie.title} className="w-12 h-16 object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
              ) : (
                <div className="w-12 h-16 bg-zinc-800 flex items-center justify-center text-zinc-500">
                  <Film size={16} />
                </div>
              )}
              
              <div className="flex-1 min-w-0 py-1 flex flex-col justify-center">
                <h4 className="text-swiss-text font-bold text-lg leading-tight truncate tracking-tight">{movie.title}</h4>
                <div className="flex items-center gap-2 mt-1">
                     <span className="text-xs font-mono text-swiss-muted">{movie.year}</span>
                     <span className="w-1 h-1 bg-zinc-700 rounded-full"></span>
                     <span className="text-xs font-medium text-swiss-muted uppercase tracking-wider">{movie.director}</span>
                </div>
              </div>

              <button 
                onClick={(e) => {
                    e.stopPropagation();
                    activeTab === 'watchlist' ? onRemoveFromWatchlist(movie.title) : onRemoveFromHistory(movie.title);
                }}
                className="self-center p-3 text-swiss-muted hover:text-swiss-red transition-colors opacity-0 group-hover:opacity-100"
                title={t.remove}
              >
                <Trash2 size={18} strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default LibrarySidebar;