import React, { useMemo } from 'react';
import { ModuleStats } from './statsManager';

interface StreakChartModalProps {
  stats: ModuleStats;
  onClose: () => void;
}

interface Streak {
    type: 'correct' | 'incorrect';
    count: number;
}

const StreakChartModal = ({ stats, onClose }: StreakChartModalProps) => {

  const streaks = useMemo<Streak[]>(() => {
    if (!stats.history || stats.history.length === 0) {
      return [];
    }

    const calculatedStreaks: Streak[] = [];
    let currentStreak: Streak | null = null;

    for (const result of stats.history) {
      if (currentStreak && result === currentStreak.type) {
        currentStreak.count++;
      } else {
        if (currentStreak) {
            calculatedStreaks.push(currentStreak);
        }
        currentStreak = { type: result, count: 1 };
      }
    }
    if (currentStreak) {
        calculatedStreaks.push(currentStreak);
    }

    return calculatedStreaks;
  }, [stats.history]);
  
  const maxStreakCount = useMemo(() => {
    return Math.max(...streaks.map(s => s.count), 1);
  }, [streaks]);


  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-3xl w-full transform transition-all animate-jump-in relative flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors z-10"
          aria-label="Kapat"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <header className="mb-6 text-center">
          <h2 className="text-3xl font-bold text-slate-800">{stats.name} - Başarı Serileri</h2>
          <p className="text-slate-500 mt-2">Doğru ve yanlış cevap serilerinin dökümü.</p>
        </header>

        <div className="bg-slate-50 rounded-lg p-4 h-64 flex items-end justify-start gap-2 overflow-x-auto">
            {streaks.length > 0 ? (
                streaks.map((streak, index) => {
                    const minHeightPercent = 5;
                    const heightPercent = (streak.count / maxStreakCount) * (100 - minHeightPercent) + minHeightPercent;

                    return (
                        <div 
                            key={index} 
                            className="flex-shrink-0 flex flex-col items-center justify-end group h-full"
                            title={`${streak.type === 'correct' ? 'Doğru' : 'Hata'} Serisi: ${streak.count}`}
                        >
                            <div className="mb-1 text-sm font-bold text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
                                {streak.count}
                            </div>
                            <div
                                className={`w-6 sm:w-8 rounded-t-md transition-all duration-500 ease-out ${streak.type === 'correct' ? 'bg-green-400' : 'bg-red-400'}`}
                                style={{ height: `${heightPercent}%` }}
                            ></div>
                        </div>
                    )
                })
            ) : (
                <div className="w-full h-full flex items-center justify-center">
                    <p className="text-slate-500">Bu soru tipi için henüz veri yok.</p>
                </div>
            )}
        </div>


        <div className="flex items-center justify-center gap-6 mt-6">
            <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-400 rounded-sm"></div>
                <span className="text-slate-600">Doğru Serisi</span>
            </div>
             <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-400 rounded-sm"></div>
                <span className="text-slate-600">Hata Serisi</span>
            </div>
        </div>

      </div>
      <style>{`
        @keyframes jump-in {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-jump-in {
          animation: jump-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
      `}</style>
    </div>
  );
};

export default StreakChartModal;