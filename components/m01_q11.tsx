import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q11Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  primes: number[];
  solutions: number[];
}

const Square = () => <div className="w-8 h-8 bg-yellow-400 rounded-md" />;
const Triangle = () => <div className="w-8 h-8 bg-red-400" style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }} />;
const Circle = () => <div className="w-8 h-8 bg-sky-400 rounded-full" />;
const Hexagon = () => <div className="w-8 h-8 bg-purple-400" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }} />;

const symbols = [Square, Triangle, Circle, Hexagon];


const M01Q11 = ({ onGoHome, moduleNumber, questionNumber }: M01Q11Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userAnswers, setUserAnswers] = useState<string[]>(Array(4).fill(''));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const allowedPrimes = [2, 3, 5, 7];
    const randomPrimes = Array.from({ length: 4 }, () => allowedPrimes[Math.floor(Math.random() * allowedPrimes.length)]);
    randomPrimes.sort((a, b) => a - b); // Sort ascending (top to bottom)

    const solutions: number[] = [];
    let currentProduct = 1;
    // Calculate from bottom to top
    for (let i = 3; i >= 0; i--) {
        currentProduct *= randomPrimes[i];
        solutions.unshift(currentProduct); // Add to the beginning of the array
    }

    setProblem({ primes: randomPrimes, solutions });
    setUserAnswers(Array(4).fill(''));
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);

  const handleInputChange = (index: number, value: string) => {
    if (/^\d*$/.test(value)) {
      const newAnswers = [...userAnswers];
      newAnswers[index] = value;
      setUserAnswers(newAnswers);
    }
  };

  const handleCheckAnswer = () => {
    if (!problem || userAnswers.some(a => a === '')) {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userAnswersAsNumbers = userAnswers.map(Number);
    const isSuccess = userAnswersAsNumbers.every((answer, index) => answer === problem.solutions[index]);
    
    updateStats('module11', isSuccess);
    const newBadges = processAnswer('module11', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Ağacı doğru tamamladın.', type: 'success' });
      setIsCorrect(true);
      setTimeout(generateNewProblem, 2500);
    } else {
      setFeedback({ message: "İpucu: Hesaplamalarını tekrar kontrol et. Alttan başlayarak yandaki asal sayıyla çarparak ilerlemelisin.", type: 'hint' });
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

  return (
    <>
      {earnedBadges.length > 0 && (
        <BadgeNotification 
          badge={earnedBadges[0]} 
          onClose={() => setEarnedBadges(prev => prev.slice(1))}
        />
      )}
      <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-6 sm:p-8 transform transition-all">
        <button 
          onClick={onGoHome} 
          className="text-purple-600 hover:text-purple-800 font-semibold flex items-center transition mb-4 group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Geri Dön</span>
        </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
          <p className="text-slate-500 mt-1">Sembollerin temsil ettiği sayıları bulmak için asal çarpanları kullan.</p>
        </header>
        
        <main className="flex flex-col items-center">
            <div className="flex justify-center items-start">
                {/* Left Column */}
                <div className="flex flex-col items-end">
                    {symbols.map((SymbolComponent, index) => (
                        <div key={index} className="flex items-center gap-4 h-14">
                            <div className="w-8 flex justify-center"><SymbolComponent /></div>
                            <input
                                type="text"
                                value={userAnswers[index]}
                                onChange={(e) => handleInputChange(index, e.target.value)}
                                disabled={isCorrect}
                                className="w-24 h-12 text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500"
                                aria-label={`Değer ${index + 1}`}
                             />
                        </div>
                    ))}
                    <div className="font-bold text-2xl text-slate-700 mt-2">1</div>
                </div>

                {/* Center Line */}
                <div className="h-[260px] w-px bg-slate-400 mx-6"></div>
                
                 {/* Right Column */}
                 <div className="flex flex-col items-start font-bold text-2xl text-slate-700">
                    {problem.primes.map((prime, index) => (
                        <div key={index} className="flex items-center h-14">
                          {prime}
                        </div>
                    ))}
                </div>
            </div>
        </main>


        <footer className="mt-6">
          <button
            onClick={handleCheckAnswer}
            disabled={isCorrect}
            className="w-full max-w-[764px] mx-auto block bg-purple-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
            {isCorrect ? 'Harika!' : 'Kontrol Et'}
          </button>
          <div className={`mt-2 p-3 max-w-[764px] mx-auto border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0'}`}>
            {feedback?.message || '...'}
          </div>
        </footer>
      </div>
    </>
  );
};

export default M01Q11;