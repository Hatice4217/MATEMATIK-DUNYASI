import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q05Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

// Helper function to check for prime numbers
const isPrime = (num: number): boolean => {
  if (num <= 1) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
};

// Generate a list of non-prime numbers between 4 and 100 once.
const nonPrimeNumbers = Array.from({ length: 100 - 4 + 1 }, (_, i) => i + 4)
                             .filter(n => !isPrime(n));


const M01Q05 = ({ onGoHome, moduleNumber, questionNumber }: M01Q05Props) => {
  const [targetNumber, setTargetNumber] = useState<number | null>(null);
  const [answers, setAnswers] = useState<{ min: number; max: number } | null>(null);
  const [userInputs, setUserInputs] = useState({ min: '', max: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    // Pick a random non-prime number from our pre-filtered list
    const randomIndex = Math.floor(Math.random() * nonPrimeNumbers.length);
    const newTarget = nonPrimeNumbers[randomIndex];

    let smallestFactor: number | undefined;
    for (let i = 2; i <= newTarget / 2; i++) {
      if (newTarget % i === 0) {
        smallestFactor = i;
        break;
      }
    }

    if (smallestFactor === undefined) {
      console.error("Could not find a factor for a non-prime number:", newTarget);
      generateNewProblem(); // Try again
      return;
    }

    const largestFactor = newTarget / smallestFactor;

    setTargetNumber(newTarget);
    setAnswers({ min: smallestFactor, max: largestFactor });
    setUserInputs({ min: '', max: '' });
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
    if (userInputs.min === '' || userInputs.max === '') {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    if (!answers) return;
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userMin = parseInt(userInputs.min, 10);
    const userMax = parseInt(userInputs.max, 10);

    const isSuccess = userMin === answers.min && userMax === answers.max;
    updateStats('module5', isSuccess);
    const newBadges = processAnswer('module5', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Cevapların doğru.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
        generateNewProblem();
      }, 2000);
    } else {
      setFeedback({ message: 'İpucu: Sayıyı bölebilen en küçük ve en büyük sayıları tekrar düşün.', type: 'hint' });
    }
  };

  const getFeedbackClasses = (type: FeedbackType): string => {
    switch (type) {
      case 'success':
        return 'bg-green-100 border-green-500 text-green-700';
      case 'hint':
        return 'bg-yellow-100 border-yellow-500 text-yellow-700';
      case 'error':
        return 'bg-red-100 border-red-500 text-red-700';
      default:
        return 'opacity-0';
    }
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
      <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-6 sm:p-8 transform transition-all sm:hover:scale-[1.02]">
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
          <p className="text-slate-500 mt-1">Verilen sayının 1'den farklı en küçük ve kendisinden farklı en büyük çarpanını bul.</p>
        </header>

        <section className="bg-slate-100 p-4 rounded-lg text-center mb-4">
           <p className="text-slate-600">Hedef Sayı</p>
          <p className="text-5xl font-mono font-bold text-purple-700 tracking-wider">
            {targetNumber}
          </p>
        </section>

        <section className="space-y-4">
          <div>
            <label htmlFor="min" className="block text-sm font-medium text-slate-600 mb-1">1 Hariç En Küçük Çarpan</label>
            <input
              type="text"
              id="min"
              name="min"
              value={userInputs.min}
              onChange={handleInputChange}
              disabled={isCorrect}
              className="w-full text-center text-lg p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
            />
          </div>
          <div>
            <label htmlFor="max" className="block text-sm font-medium text-slate-600 mb-1">Kendisi Hariç En Büyük Çarpan</label>
            <input
              type="text"
              id="max"
              name="max"
              value={userInputs.max}
              onChange={handleInputChange}
              disabled={isCorrect}
              className="w-full text-center text-lg p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
            />
          </div>
        </section>

        <footer className="mt-4">
          <button
            onClick={handleCheckAnswer}
            disabled={isCorrect}
            className="w-full bg-purple-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none"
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

export default M01Q05;
