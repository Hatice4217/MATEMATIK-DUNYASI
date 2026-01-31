import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q09Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  originalNumber: number;
  roundedCellCount: number;
}

interface Results {
  correctlySelected: Set<number>;
  incorrectlySelected: Set<number>;
  missed: Set<number>;
}

const DecimalGrid = ({
  coloredCount = 0,
  selectedCells = new Set<number>(),
  onCellClick = () => {},
  isInteractive = false,
  results = null,
  colorClass = 'bg-gray-500',
  hoverColorClass = 'hover:bg-gray-100',
}: {
  coloredCount?: number;
  selectedCells?: Set<number>;
  onCellClick?: (index: number) => void;
  isInteractive?: boolean;
  results?: Results | null;
  colorClass?: string;
  hoverColorClass?: string;
}) => {
  const getCellClass = (index: number) => {
    const baseClass = 'w-3 h-3 sm:w-4 sm:h-4 border border-slate-300 transition-colors duration-200';
    
    if (results) {
        if (results.correctlySelected.has(index)) return `${baseClass} bg-green-500`;
        if (results.incorrectlySelected.has(index)) return `${baseClass} bg-red-500`;
        if (results.missed.has(index)) return `${baseClass} bg-yellow-400 animate-pulse`;
        return `${baseClass} bg-white`;
    }

    if (isInteractive) {
        return `${baseClass} cursor-pointer ${selectedCells.has(index) ? colorClass : `bg-white ${hoverColorClass}`}`;
    }

    return `${baseClass} ${index < coloredCount ? colorClass : 'bg-white'}`;
  };

  return (
    <div className="grid grid-cols-10 border-2 border-slate-400 bg-white">
      {Array.from({ length: 100 }).map((_, i) => (
        <button
          key={i}
          className={getCellClass(i)}
          onClick={() => isInteractive && onCellClick(i)}
          disabled={!isInteractive}
          aria-label={`Hücre ${i + 1}`}
          aria-pressed={selectedCells.has(i)}
        />
      ))}
    </div>
  );
};

const M03Q09 = ({ onGoHome, moduleNumber, questionNumber }: M03Q09Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [selectedCells, setSelectedCells] = useState<Set<number>>(new Set());
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [gameState, setGameState] = useState<'playing' | 'checking'>('playing');
  const [results, setResults] = useState<Results | null>(null);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const originalNumber = (Math.floor(Math.random() * 99) + 1) / 100;
    const roundedValue = Math.round(originalNumber * 10) / 10;
    const roundedCellCount = roundedValue * 100;

    setProblem({ originalNumber, roundedCellCount });
    setSelectedCells(new Set());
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

  const handleCellClick = (index: number) => {
    if (gameState !== 'playing') return;

    const currentMaxSelected = selectedCells.size > 0 ? Math.max(...selectedCells) : -1;

    if (index === currentMaxSelected) {
      // If the user clicks the last cell in the current selection, clear the selection.
      setSelectedCells(new Set());
    } else {
      // Otherwise, create a new selection up to the clicked cell.
      const newSelectedCells = new Set<number>();
      for (let i = 0; i <= index; i++) {
        newSelectedCells.add(i);
      }
      setSelectedCells(newSelectedCells);
    }
  };

  const handleCheckAnswer = () => {
    if (!problem) return;
    if (selectedCells.size === 0) {
      if (problem.roundedCellCount !== 0) {
        setFeedback({ message: 'Lütfen cevap vermek için hücreleri boyayın.', type: 'error' });
        return;
      }
    }

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;
    setGameState('checking');

    const newResults: Results = {
        correctlySelected: new Set(),
        incorrectlySelected: new Set(),
        missed: new Set(),
    };

    for(let i=0; i < 100; i++) {
        const shouldBeSelected = i < problem.roundedCellCount;
        const isSelected = selectedCells.has(i);

        if (shouldBeSelected && isSelected) newResults.correctlySelected.add(i);
        else if (shouldBeSelected && !isSelected) newResults.missed.add(i);
        else if (!shouldBeSelected && isSelected) newResults.incorrectlySelected.add(i);
    }

    setResults(newResults);

    const isSuccess = newResults.incorrectlySelected.size === 0 && newResults.missed.size === 0;

    updateStats('module39', isSuccess);
    const newBadges = processAnswer('module39', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Doğru boyadın.', type: 'success' });
      setTimeout(generateNewProblem, 2500);
    } else {
      setFeedback({ message: 'İpucu: Yuvarlama kuralını hatırla. Yüzde birler basamağı 5 veya büyükse, onda birler basamağını bir artır.', type: 'hint' });
      setTimeout(generateNewProblem, 5000);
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

  if (!problem) {
    return <div className="text-center text-xl text-slate-600">Soru yükleniyor...</div>;
  }
  
  const originalNumberStr = problem.originalNumber.toLocaleString('tr-TR', { minimumFractionDigits: 2 });

  return (
    <>
      {earnedBadges.length > 0 && (
        <BadgeNotification
          badge={earnedBadges[0]}
          onClose={() => setEarnedBadges(prev => prev.slice(1))}
        />
      )}
      <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-6 transform transition-all">
        <button
          onClick={onGoHome}
          className="text-teal-600 hover:text-teal-800 font-semibold flex items-center transition mb-4 group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Geri Dön</span>
        </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
          <p className="text-slate-500 mt-2">Tablo üzerinde {originalNumberStr} değeri gösterilmiştir. Bu değer onda birler basamağına yuvarlandığında ortaya çıkan yeni değeri yandaki boş tabloda boyayınız.</p>
        </header>

        <main className="space-y-4">
            {/* Example Row */}
            <div className="p-2 sm:p-4 bg-slate-100 rounded-lg">
                <p className="text-center font-semibold text-slate-600 px-2 shrink-0 text-xs sm:text-sm mb-2">
                    Onda Birler Basamağına<br/>Yuvarlama Sonrası
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
                    <div className="flex flex-col items-center">
                        <DecimalGrid coloredCount={76} colorClass="bg-teal-300" />
                        <p className="font-bold text-slate-700 mt-2">0,76</p>
                    </div>
                    <div className="text-center font-semibold text-slate-600">
                        <p className="text-2xl sm:text-3xl text-teal-600">→</p>
                    </div>
                    <div className="flex flex-col items-center">
                        <DecimalGrid coloredCount={80} colorClass="bg-teal-600" />
                        <p className="font-bold text-slate-700 mt-2">0,8</p>
                    </div>
                </div>
            </div>

            {/* Problem Row */}
             <div className="p-2 sm:p-4 bg-slate-100 rounded-lg">
                <p className="text-center font-semibold text-slate-600 px-2 shrink-0 text-xs sm:text-sm mb-2">
                    Onda Birler Basamağına<br/>Yuvarlama Sonrası
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
                    <div className="flex flex-col items-center">
                        <DecimalGrid 
                            coloredCount={problem.originalNumber * 100} 
                            colorClass="bg-teal-300"
                        />
                        <p className="font-bold text-slate-700 mt-2">{originalNumberStr}</p>
                    </div>
                    <div className="text-center font-semibold text-slate-600">
                        <p className="text-2xl sm:text-3xl text-teal-600">→</p>
                    </div>
                    <div className="flex flex-col items-center">
                        <DecimalGrid 
                            isInteractive={true}
                            selectedCells={selectedCells}
                            onCellClick={handleCellClick}
                            results={results}
                            colorClass="bg-teal-600"
                            hoverColorClass="hover:bg-teal-100"
                        />
                        <p className="font-bold text-slate-700 mt-2">Sizin Cevabınız</p>
                    </div>
                </div>
            </div>
        </main>

        <footer className="mt-4">
          <button
            onClick={handleCheckAnswer}
            disabled={gameState === 'checking'}
            className="w-full max-w-[764px] mx-auto block bg-teal-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
            {gameState === 'checking' ? 'Değerlendiriliyor...' : 'Kontrol Et'}
          </button>
          <div className={`mt-4 p-3 max-w-[764px] mx-auto border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0'}`}>
            {feedback?.message || '...'}
          </div>
        </footer>
      </div>
    </>
  );
};

export default M03Q09;