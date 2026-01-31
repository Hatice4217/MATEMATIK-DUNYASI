import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q08Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Results {
  correct: number[];
  incorrect: number[];
  missed: number[];
}

// Helper function to find all multiples of a number up to a limit
const getMultiples = (num: number, limit: number): number[] => {
  const multiples = [];
  for (let i = num; i <= limit; i += num) {
    multiples.push(i);
  }
  return multiples;
};

// Fisher-Yates shuffle algorithm
const shuffleArray = (array: number[]): number[] => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};


const M01Q08 = ({ onGoHome, moduleNumber, questionNumber }: M01Q08Props) => {
  const [targetNumber, setTargetNumber] = useState<number | null>(null);
  const [candidateNumbers, setCandidateNumbers] = useState<number[]>([]);
  const [actualMultiples, setActualMultiples] = useState<number[]>([]);
  const [selectedNumbers, setSelectedNumbers] = useState<Set<number>>(new Set());
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [gameState, setGameState] = useState<'playing' | 'checking'>('playing');
  const [results, setResults] = useState<Results | null>(null);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const newTarget = Math.floor(Math.random() * (25 - 4 + 1)) + 4;
    const multiples = getMultiples(newTarget, 100);
    
    const candidates = new Set<number>(multiples);
    while (candidates.size < 15) {
      const randomNumber = Math.floor(Math.random() * 100) + 1;
      // Ensure the random number is not a multiple of the target
      if (randomNumber % newTarget !== 0) {
        candidates.add(randomNumber);
      }
    }
    
    setTargetNumber(newTarget);
    setActualMultiples(multiples);
    setCandidateNumbers(shuffleArray(Array.from(candidates)));
    setSelectedNumbers(new Set());
    setFeedback(null);
    setGameState('playing');
    setResults(null);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);

  const handleNumberClick = (number: number) => {
    if (gameState !== 'playing') return;

    const newSelectedNumbers = new Set(selectedNumbers);
    if (newSelectedNumbers.has(number)) {
      newSelectedNumbers.delete(number);
    } else {
      newSelectedNumbers.add(number);
    }
    setSelectedNumbers(newSelectedNumbers);
  };
  
  const handleCheckAnswer = () => {
    if (selectedNumbers.size === 0) {
      setFeedback({ message: 'Lütfen en az bir kat seçin.', type: 'error' });
      return;
    }

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const correctSelections: number[] = [];
    const incorrectSelections: number[] = [];
    const multiplesSet = new Set(actualMultiples);

    selectedNumbers.forEach(num => {
      if (multiplesSet.has(num)) {
        correctSelections.push(num);
      } else {
        incorrectSelections.push(num);
      }
    });

    const missedMultiples = actualMultiples.filter(num => !selectedNumbers.has(num));

    setResults({
      correct: correctSelections,
      incorrect: incorrectSelections,
      missed: missedMultiples,
    });
    setGameState('checking');

    const isSuccess = incorrectSelections.length === 0 && missedMultiples.length === 0;
    updateStats('module8', isSuccess);
    const newBadges = processAnswer('module8', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Tüm katları doğru buldun.', type: 'success' });
      setTimeout(generateNewProblem, 3000);
    } else {
      setFeedback({ message: 'Bazı seçimlerin yanlış veya eksik. Renkleri inceleyerek hatalarını görebilirsin.', type: 'hint' });
      setTimeout(generateNewProblem, 6000);
    }
  };

  const getFeedbackClasses = (type: FeedbackType): string => {
    switch (type) {
      case 'success': return 'bg-green-100 border-green-500 text-green-700';
      case 'hint': return 'bg-yellow-100 border-yellow-500 text-yellow-700';
      case 'error': return 'bg-red-100 border-red-500 text-red-700';
      default: return 'opacity-0';
    }
  };

  const getCellClass = (number: number): string => {
     const baseClass = 'w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 transform disabled:cursor-not-allowed';

     if (gameState === 'checking' && results) {
         if (results.correct.includes(number)) return `${baseClass} bg-green-500 text-white scale-110 shadow-lg`;
         if (results.incorrect.includes(number)) return `${baseClass} bg-red-500 text-white`;
         if (results.missed.includes(number)) return `${baseClass} bg-yellow-400 text-black animate-pulse`;
         return `${baseClass} bg-slate-200 text-slate-500`;
     }

     if (selectedNumbers.has(number)) {
         return `${baseClass} bg-purple-600 text-white scale-110 shadow-lg`;
     }
     
     return `${baseClass} bg-orange-300 text-slate-800 hover:bg-orange-400 hover:scale-105`;
  };

  if (!targetNumber) {
    return <div className="text-center text-xl text-slate-600">Soru yükleniyor...</div>;
  }

  return (
    <>
      {earnedBadges.length > 0 && (
        <BadgeNotification 
          badge={earnedBadges[0]} 
          onClose={() => setEarnedBadges(prev => prev.slice(1))}
        />
      )}
      <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-2 sm:p-4 pb-0 transform transition-all">
        <button 
          onClick={onGoHome} 
          className="text-purple-600 hover:text-purple-800 font-semibold flex items-center transition mb-2 group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Geri Dön</span>
        </button>
        <header className="text-center mb-2">
          <h1 className="text-xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
          <p className="text-slate-500 mt-1 text-sm">Verilen sayının 100'den küçük katlarını sağdaki listeden seç.</p>
        </header>
        
        <main className="flex flex-col items-center justify-center gap-2 md:gap-4">
          <section className="flex flex-col items-center gap-1">
              <h2 className="text-base font-semibold text-slate-600">Hedef Sayı</h2>
              <div className="w-20 h-20 bg-purple-200 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-2xl font-mono font-bold text-purple-800">{targetNumber}</span>
              </div>
          </section>

          <section className="grid grid-cols-3 gap-2">
              {candidateNumbers.map(number => (
                  <button
                      key={number}
                      onClick={() => handleNumberClick(number)}
                      disabled={gameState === 'checking'}
                      className={getCellClass(number)}
                      aria-pressed={selectedNumbers.has(number)}
                  >
                      {number}
                  </button>
              ))}
          </section>
        </main>

        <footer className="mt-4">
          <button
            onClick={handleCheckAnswer}
            disabled={gameState === 'checking'}
            className="w-full max-w-[764px] mx-auto block bg-purple-600 text-white font-bold text-lg py-2 px-4 rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none"
          >
            {gameState === 'checking' ? 'Değerlendiriliyor...' : 'Kontrol Et'}
          </button>
          <div className={`mt-1 p-2 max-w-[764px] mx-auto border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0'}`}>
            {feedback?.message || '...'}
          </div>
        </footer>
      </div>
    </>
  );
};

export default M01Q08;
