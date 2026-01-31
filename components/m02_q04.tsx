import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M02Q04Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  numbers: number[];
  range: number;
  mean: number;
  median: number;
}

const M02Q04 = ({ onGoHome, moduleNumber, questionNumber }: M02Q04Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInputs, setUserInputs] = useState({ range: '', mean: '', median: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let numbers: number[] = [];
    
    // Generate 9 unique numbers between 10 and 50 whose sum is divisible by 9
    while(true) {
        const numberSet = new Set<number>();
        // Generate 8 unique numbers
        while(numberSet.size < 8) {
            numberSet.add(Math.floor(Math.random() * (50 - 10 + 1)) + 10);
        }
        
        const first8Numbers = Array.from(numberSet);
        const sum8 = first8Numbers.reduce((a, b) => a + b, 0);

        // Find a 9th number that makes the total sum divisible by 9
        const neededRemainder = (9 - (sum8 % 9)) % 9;
        
        const possibleLastNumbers = [];
        for (let i = 10; i <= 50; i++) {
            if (i % 9 === neededRemainder && !numberSet.has(i)) {
                possibleLastNumbers.push(i);
            }
        }

        if (possibleLastNumbers.length > 0) {
            const lastNumber = possibleLastNumbers[Math.floor(Math.random() * possibleLastNumbers.length)];
            numbers = [...first8Numbers, lastNumber];
            break; // Exit the loop as we found a valid set
        }
        // If no valid 9th number is found, the loop continues and tries again
    }
    
    const sortedNumbers = [...numbers].sort((a, b) => a - b);
    const sum = numbers.reduce((a, b) => a + b, 0);
    
    const calculatedRange = sortedNumbers[8] - sortedNumbers[0];
    const calculatedMean = sum / 9;
    const calculatedMedian = sortedNumbers[4];

    setProblem({
      numbers: numbers, // Store unsorted for display
      range: calculatedRange,
      mean: calculatedMean,
      median: calculatedMedian
    });

    setUserInputs({ range: '', mean: '', median: '' });
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (/^\d*$/.test(value)) {
      setUserInputs(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCheckAnswer = () => {
    if (userInputs.range === '' || userInputs.mean === '' || userInputs.median === '') {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    if (!problem) return;
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userAnswerRange = parseInt(userInputs.range, 10);
    const userAnswerMean = parseInt(userInputs.mean, 10);
    const userAnswerMedian = parseInt(userInputs.median, 10);

    const isSuccess = userAnswerRange === problem.range && userAnswerMean === problem.mean && userAnswerMedian === problem.median;
    
    updateStats('module19', isSuccess);
    const newBadges = processAnswer('module19', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Tüm cevapların doğru.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
        generateNewProblem();
      }, 2500);
    } else {
      setFeedback({ message: 'İpucu: Hesaplamalarını tekrar kontrol et. Ortanca için sayıları sıralamayı unutma.', type: 'hint' });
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
    return (
      <div className="text-center text-xl text-slate-600">
        Soru yükleniyor...
      </div>
    );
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
            className="text-indigo-600 hover:text-indigo-800 font-semibold flex items-center transition mb-4 group"
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
             <span>Geri Dön</span>
          </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
        </header>
        
        <section className="bg-slate-50 p-4 rounded-lg mb-4">
          <p className="text-slate-700 font-semibold mb-4 text-center">Verilen Sayılar:</p>
          <div className="flex flex-wrap justify-center gap-4 font-mono text-2xl text-slate-800">
            {problem.numbers.map((num, index) => (
              <span key={index} className="bg-yellow-300 px-3 py-1 rounded-md shadow-sm">{num}</span>
            ))}
          </div>
        </section>
        
        <section className="space-y-4">
          <div>
              <label htmlFor="range" className="block text-md font-medium text-slate-700 text-center">
                  Bu değerlerin <b>açıklığını</b> hesaplayınız.
              </label>
              <input
                  type="text"
                  id="range"
                  name="range"
                  value={userInputs.range}
                  onChange={handleInputChange}
                  disabled={isCorrect}
                  className="mt-1 w-full text-center text-xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 transition"
              />
          </div>
          <div>
              <label htmlFor="mean" className="block text-md font-medium text-slate-700 text-center">
                  Bu değerlerin <b>aritmetik ortalamasını</b> hesaplayınız.
              </label>
              <input
                  type="text"
                  id="mean"
                  name="mean"
                  value={userInputs.mean}
                  onChange={handleInputChange}
                  disabled={isCorrect}
                  className="mt-1 w-full text-center text-xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 transition"
              />
          </div>
          <div>
              <label htmlFor="median" className="block text-md font-medium text-slate-700 text-center">
                  Bu değerlerin <b>ortancasını</b> hesaplayınız.
              </label>
              <input
                  type="text"
                  id="median"
                  name="median"
                  value={userInputs.median}
                  onChange={handleInputChange}
                  disabled={isCorrect}
                  className="mt-1 w-full text-center text-xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 transition"
              />
          </div>
        </section>

        <footer className="mt-4">
          <button
            onClick={handleCheckAnswer}
            disabled={isCorrect}
            className="w-full bg-indigo-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isCorrect ? 'Harika!' : 'Kontrol Et'}
          </button>
          <div className={`mt-2 p-3 border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0'}`}>
            {feedback?.message || '...'}
          </div>
        </footer>
      </div>
    </>
  );
};

export default M02Q04;
