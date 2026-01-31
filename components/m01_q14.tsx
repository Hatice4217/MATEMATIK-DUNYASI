import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q14Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  numbers: number[];
  answerA: number;
  answerB: number;
}

const isPrime = (num: number): boolean => {
  if (num <= 1) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
};

const getLargestPrimeFactor = (n: number): number => {
  let maxPrime = -1;
  let num = n;

  while (num % 2 === 0) {
    maxPrime = 2;
    num /= 2;
  }

  for (let i = 3; i <= Math.sqrt(num); i += 2) {
    while (num % i === 0) {
      maxPrime = i;
      num /= i;
    }
  }

  if (num > 2) {
    maxPrime = num;
  }

  return maxPrime;
};


const M01Q14 = ({ onGoHome, moduleNumber, questionNumber }: M01Q14Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInputs, setUserInputs] = useState({ a: '', b: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let numbers: number[] = [];
    let primeCount = 0;
    let nonPrimeCount = 0;

    // Generate numbers until conditions are met
    while (primeCount < 2 || nonPrimeCount < 1) {
      const numberSet = new Set<number>();
      while (numberSet.size < 12) {
        numberSet.add(Math.floor(Math.random() * 90) + 10); // 10-99
      }
      numbers = Array.from(numberSet);
      primeCount = numbers.filter(isPrime).length;
      nonPrimeCount = 12 - primeCount;
    }

    const scores = numbers.map(num => ({
      number: num,
      score: isPrime(num) ? 15 : getLargestPrimeFactor(num),
      isPrime: isPrime(num),
    }));

    // --- Calculate Answer A ---
    const sortedScores = [...scores].sort((a, b) => b.score - a.score);
    const answerA = sortedScores.slice(0, 3).reduce((sum, item) => sum + item.score, 0);

    // --- Calculate Answer B ---
    const nonPrimeScores = scores.filter(s => !s.isPrime).sort((a, b) => b.score - a.score);

    const answerB = nonPrimeScores[0].score + 15 + 15;

    setProblem({ numbers, answerA, answerB });
    setUserInputs({ a: '', b: '' });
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
    if (userInputs.a === '' || userInputs.b === '') {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    if (!problem) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userAnswerA = parseInt(userInputs.a, 10);
    const userAnswerB = parseInt(userInputs.b, 10);

    const isSuccess = userAnswerA === problem.answerA && userAnswerB === problem.answerB;

    updateStats('module14', isSuccess);
    const newBadges = processAnswer('module14', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! İki cevabın da doğru.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
        generateNewProblem();
      }, 2500);
    } else {
      setFeedback({ message: 'İpucu: Puanları en yüksek olan sayıları doğru seçtiğinden emin ol. Puanlama kuralını dikkatlice oku.', type: 'hint' });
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
          className="text-purple-600 hover:text-purple-800 font-semibold flex items-center transition mb-4 group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Geri Dön</span>
        </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
        </header>

        <section className="grid grid-cols-4 gap-2 mb-4">
          {problem.numbers.map((num, index) => (
            <div key={index} className="bg-yellow-400 text-slate-900 font-bold text-xl py-2 px-1 rounded-lg shadow-md flex items-center justify-center">
              {num}
            </div>
          ))}
        </section>

        <section className="space-y-4 bg-slate-50 p-4 rounded-lg">
          <p className="text-slate-700">
            Bir öğrenci üzerinde doğal sayılar yazan üç farklı kart seçmiştir. Seçilen karttaki değer asal sayı ise kişi 15, asal sayı değilse bu sayının en büyük asal çarpanı kadar puan almıştır.
          </p>
          <div className="space-y-4">
            <div>
              <label htmlFor="answerA" className="block text-md font-medium text-slate-800 mb-1">
                a) Bir öğrencinin üç kart seçimi sonunda alabileceği puan <b>en fazla</b> kaçtır?
              </label>
              <input
                type="text"
                id="answerA"
                name="a"
                value={userInputs.a}
                onChange={handleInputChange}
                disabled={isCorrect}
                className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label htmlFor="answerB" className="block text-md font-medium text-slate-800 mb-1">
                b) Öğrencinin sadece bir kart seçimi asal sayı olmayan bir değer olduğuna göre alabileceği puan <b>en fazla</b> kaçtır?
              </label>
              <input
                type="text"
                id="answerB"
                name="b"
                value={userInputs.b}
                onChange={handleInputChange}
                disabled={isCorrect}
                className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500"
              />
            </div>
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

export default M01Q14;
