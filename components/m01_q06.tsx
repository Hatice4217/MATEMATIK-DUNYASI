import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q06Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Results {
  correct: number[];
  incorrect: number[];
  missed: number[];
}

const M01Q06 = ({ onGoHome, moduleNumber, questionNumber }: M01Q06Props) => {
  const [targetNumber, setTargetNumber] = useState<number | null>(null);
  const [selectedNumbers, setSelectedNumbers] = useState<Set<number>>(new Set());
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [gameState, setGameState] = useState<'playing' | 'checking'>('playing');
  const [results, setResults] = useState<Results | null>(null);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const newTarget = Math.floor(Math.random() * (20 - 4 + 1)) + 4;
    setTargetNumber(newTarget);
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
    if (!targetNumber) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const correctMultiples = [];
    for (let i = targetNumber; i <= 100; i += targetNumber) {
      correctMultiples.push(i);
    }

    const correctSelections: number[] = [];
    const incorrectSelections: number[] = [];

    selectedNumbers.forEach(num => {
      if (correctMultiples.includes(num)) {
        correctSelections.push(num);
      } else {
        incorrectSelections.push(num);
      }
    });

    const missedMultiples = correctMultiples.filter(num => !selectedNumbers.has(num));

    setResults({
      correct: correctSelections,
      incorrect: incorrectSelections,
      missed: missedMultiples,
    });
    setGameState('checking');

    const isSuccess = incorrectSelections.length === 0 && missedMultiples.length === 0;
    updateStats('module6', isSuccess);
    const newBadges = processAnswer('module6', isSuccess, currentAttempts, startTime, Date.now());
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
    const baseClass = 'border rounded-md flex items-center justify-center font-semibold transition-colors duration-300 text-sm h-9';
    const disabledClass = 'cursor-not-allowed';

    if (gameState === 'checking' && results) {
      if (results.correct.includes(number)) return `${baseClass} bg-green-500 text-white ${disabledClass}`;
      if (results.incorrect.includes(number)) return `${baseClass} bg-red-500 text-white ${disabledClass}`;
      if (results.missed.includes(number)) return `${baseClass} bg-yellow-400 text-black animate-pulse ${disabledClass}`;
      return `${baseClass} bg-slate-100 text-slate-500 ${disabledClass}`;
    }

    if (selectedNumbers.has(number)) {
      return `${baseClass} bg-purple-600 text-white shadow-md`;
    }
    return `${baseClass} bg-white text-slate-700 hover:bg-purple-100`;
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
      <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-4 pb-2 transform transition-all">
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
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
          <p className="text-slate-500 mt-1">Tablodan aşağıda verilen sayının 100'e kadar olan katlarını seç.</p>
        </header>

        <section className="bg-slate-100 p-2 rounded-lg text-center mb-2">
          <p className="text-slate-600 text-sm">Hedef Sayı</p>
          <p className="text-3xl font-mono font-bold text-purple-700 tracking-wider">
            {targetNumber}
          </p>
        </section>

        <section className="grid grid-cols-10 gap-0.5">
          {Array.from({ length: 100 }, (_, i) => i + 1).map(number => (
            <button
              key={number}
              onClick={() => handleNumberClick(number)}
              disabled={gameState === 'checking'}
              className={getCellClass(number)}
              aria-pressed={selectedNumbers.has(number)}
              aria-label={`Sayı ${number}`}
            >
              {number}
            </button>
          ))}
        </section>

        <footer className="mt-2">
          <button
            onClick={handleCheckAnswer}
            disabled={gameState === 'checking'}
            className="w-full bg-purple-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none"
          >
            {gameState === 'checking' ? 'Değerlendiriliyor...' : 'Kontrol Et'}
          </button>
          <div className={`mt-2 p-3 border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0'}`}>
            {feedback?.message || '...'}
          </div>
        </footer>
      </div>
    </>
  );
};

export default M01Q06;
