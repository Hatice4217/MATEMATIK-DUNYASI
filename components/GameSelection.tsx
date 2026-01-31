
import React, { useState, useEffect } from 'react';
import { getStats } from './statsManager';
import { Game2Thumbnail, Game3Thumbnail, Game4Thumbnail } from './GameThumbnails';

interface GameSelectionProps {
  onNavigate: (page: string) => void;
  onGoHome: () => void;
}

const UnlockConditionModal = ({ onClose }: { onClose: () => void }) => (
  <div
    className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50"
    onClick={onClose}
  >
    <div
      className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-sm mx-4 transform transition-all animate-jump-in"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="text-5xl mb-4">🔐</div>
      <h2 className="text-2xl font-bold text-slate-800">Oyun Kilitli</h2>
      <p className="text-slate-500 mt-2">Bu oyunu açmak için Modül 1'deki 15 sorunun tamamını en az bir kez doğru cevaplamalısın.</p>
      <button
        onClick={onClose}
        className="mt-6 w-full bg-orange-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-300"
      >
        Anladım
      </button>
    </div>
    <style>{`
        @keyframes jump-in {
          0% { opacity: 0; transform: scale(0.5); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-jump-in { animation: jump-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
      `}</style>
  </div>
);

const GamePreview = () => (
  <div className="w-full h-full p-1.5 bg-yellow-600/80 rounded-md shadow-inner border-2 border-yellow-700">
    <div className="grid grid-cols-5 gap-0.5 bg-[#2a211c] p-1 rounded-sm h-full">
      {Array.from({ length: 25 }).map((_, i) => {
        const isBox = [0, 1, 4, 5, 7, 8, 11, 12, 14, 15, 17, 18, 20, 21, 23, 24].includes(i);
        const boxColor = i % 2 === 0 ? 'from-[#a56d3b]' : 'from-[#784d22]';
        const bgColor = i % 3 === 0 ? '#4a3a32' : '#5c3a19';
        return (
          <div key={i} style={{ backgroundColor: bgColor }} className="rounded-sm flex items-center justify-center">
            {isBox && <div className={`w-3/4 h-3/4 bg-gradient-to-br ${boxColor} to-[#5c3a19] rounded-sm shadow-inner`}></div>}
          </div>
        );
      })}
    </div>
  </div>
);



const PlaceholderPreview = () => (
  <div className="w-full h-full flex flex-col items-center justify-center bg-slate-200 border-2 border-slate-300 rounded-md p-4">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
    <p className="text-slate-600 font-semibold mt-2 text-sm">Yakında</p>
  </div>
);


const GameSelection = ({ onNavigate, onGoHome }: GameSelectionProps) => {
  const [showAlert, setShowAlert] = useState(false);
  const [isGame1Locked, setIsGame1Locked] = useState(true);

  useEffect(() => {
    const stats = getStats();
    const module1Stats = stats.filter(s => {
      const id = parseInt(s.id.replace('module', ''));
      return id >= 1 && id <= 15;
    });
    const isModule1Complete = module1Stats.every(s => s.correct > 0);
    // TEMPORARY: Disable lock for testing
    // setIsGame1Locked(!isModule1Complete);
    setIsGame1Locked(false);
  }, []);

  const games = Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    page: `game${i + 1}`,
  }));

  const handleGameClick = (page: string) => {
    if (page === 'game1') {
      if (isGame1Locked) {
        setShowAlert(true);
      } else {
        onNavigate('game1');
      }
    } else {
      // For other games, navigate to the page
      onNavigate(page);
    }
  };


  return (
    <>
      {showAlert && <UnlockConditionModal onClose={() => setShowAlert(false)} />}
      <div className="w-full max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl p-8 transform transition-all">
        <button
          onClick={onGoHome}
          className="text-orange-600 hover:text-orange-800 font-semibold flex items-center transition mb-4 group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Ana Ekrana Dön</span>
        </button>
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800">Oyunlar</h1>
          <h2 className="text-2xl font-semibold text-slate-600 mt-2">Bir oyun seçerek başla.</h2>
        </header>
        <main className="grid grid-cols-2 sm:grid-cols-3 gap-6">
          {games.map((game) => (
            <div key={game.id} className="flex flex-col items-center">
              <button
                onClick={() => handleGameClick(game.page)}
                className="w-full aspect-square p-2 bg-white rounded-xl shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-orange-300 relative"
                aria-label={`Oyun ${game.id}`}
              >
                {game.id === 1 ? <GamePreview /> :
                  game.id === 2 ? <Game2Thumbnail /> :
                    game.id === 3 ? <Game3Thumbnail /> :
                      game.id === 4 ? <Game4Thumbnail /> :
                        <PlaceholderPreview />}
                {game.id === 1 && isGame1Locked && (
                  <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white/80" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </button>
              <h3 className="mt-3 font-bold text-slate-700 text-xl">Oyun {game.id}</h3>
            </div>
          ))}
        </main>
      </div>
    </>
  );
};

export default GameSelection;
