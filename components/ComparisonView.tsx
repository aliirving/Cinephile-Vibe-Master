import React from 'react';
import { ComparisonResult, Language } from '../types';
import { ArrowRightLeft } from 'lucide-react';

interface ComparisonViewProps {
  data: ComparisonResult;
  language: Language;
}

const ComparisonView: React.FC<ComparisonViewProps> = ({ data, language }) => {
  const t = {
    winner: language === 'tr' ? 'KAZANAN' : 'WINNER',
    verdict: language === 'tr' ? 'SONUÇ' : 'VERDICT',
  };

  return (
    <div className="w-full bg-swiss-base border border-swiss-border animate-in fade-in duration-700">
      
      {/* Technical Header */}
      <div className="px-6 py-3 border-b border-swiss-border flex justify-between font-mono text-[10px] uppercase text-swiss-muted tracking-wider">
         <span>001 — COMPARISON PROTOCOL</span>
         <span>STATUS: FINALIZED</span>
      </div>

      {/* Main Header - Movie Titles */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center border-b border-swiss-border">
        <div className="p-12 md:p-16 flex items-center justify-center md:justify-end">
          <h2 className="text-4xl md:text-6xl font-black text-swiss-text uppercase text-center md:text-right leading-[0.9] tracking-tighter">
            {data.movieA}
          </h2>
        </div>
        
        <div className="w-full md:w-auto flex items-center justify-center p-4">
             <div className="bg-swiss-surface p-4 rounded-full text-swiss-text border border-swiss-border">
                <ArrowRightLeft size={24} strokeWidth={1.5} />
             </div>
        </div>

        <div className="p-12 md:p-16 flex items-center justify-center md:justify-start">
          <h2 className="text-4xl md:text-6xl font-black text-swiss-text uppercase text-center md:text-left leading-[0.9] tracking-tighter">
            {data.movieB}
          </h2>
        </div>
      </div>

      <div className="p-6 md:p-16">
        {/* Metrics - Tug of War */}
        <div className="space-y-16 max-w-4xl mx-auto mb-20">
           {data.metrics.map((metric, idx) => {
             let fillPercentage = 0;
             let winnerSide = metric.winner;
             
             if (winnerSide === 'A') {
                 if (metric.value <= 5) fillPercentage = ((6 - metric.value) / 5) * 100;
                 else fillPercentage = (metric.value / 10) * 100;
             } else if (winnerSide === 'B') {
                 if (metric.value >= 6) fillPercentage = ((metric.value - 5) / 5) * 100;
                 else fillPercentage = (metric.value / 10) * 100;
             } else {
                 fillPercentage = 0;
             }
             fillPercentage = Math.min(Math.max(fillPercentage, 10), 100);

             return (
             <div key={idx} className="relative group">
                {/* Label */}
                <div className="flex justify-center mb-4">
                    <span className="text-xs font-bold uppercase tracking-widest bg-swiss-text text-black px-2 py-1">
                        {metric.category}
                    </span>
                </div>
                
                <div className="flex justify-between items-end mb-2 font-mono text-[10px] uppercase text-swiss-muted">
                    <span className={`${winnerSide === 'A' ? 'text-swiss-red font-bold' : ''}`}>{t.winner}</span>
                    <span className="text-center w-64 absolute left-1/2 -translate-x-1/2 -top-6 text-swiss-muted opacity-0 group-hover:opacity-100 transition-opacity">{metric.question}</span>
                    <span className={`${winnerSide === 'B' ? 'text-swiss-red font-bold' : ''}`}>{t.winner}</span>
                </div>

                {/* The Bar Container */}
                <div className="relative h-1 w-full flex bg-zinc-800">
                    <div className="absolute left-1/2 top-[-8px] bottom-[-8px] w-px bg-swiss-text z-20 -translate-x-1/2"></div>

                    {/* Left Side (A) */}
                    <div className="flex-1 relative flex justify-end">
                        <div 
                            className={`h-full transition-all duration-1000 ease-out ${winnerSide === 'A' ? 'bg-swiss-text' : 'bg-transparent'}`}
                            style={{ width: winnerSide === 'A' ? `${fillPercentage}%` : '0%' }}
                        />
                    </div>

                    {/* Right Side (B) */}
                    <div className="flex-1 relative flex justify-start">
                         <div 
                            className={`h-full transition-all duration-1000 ease-out ${winnerSide === 'B' ? 'bg-swiss-text' : 'bg-transparent'}`}
                            style={{ width: winnerSide === 'B' ? `${fillPercentage}%` : '0%' }}
                        />
                    </div>
                </div>
             </div>
           );
           })}
        </div>

        {/* Verdict Box */}
        <div className="bg-swiss-surface border-l-4 border-swiss-red p-8 md:p-12 max-w-3xl mx-auto">
          <div className="text-swiss-red text-xs font-bold uppercase tracking-widest mb-4">
             {t.verdict}
          </div>
          <p className="text-2xl md:text-3xl font-sans font-medium text-swiss-text leading-snug">
            {data.verdict}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ComparisonView;