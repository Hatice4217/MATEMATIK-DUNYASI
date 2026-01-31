
import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q14Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  n1: number;
  d1: number;
  n2: number;
  d2: number;
  answer: string;
}

const DENOMINATORS = [2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 25];

const gcd = (a: number, b: number): number => {
  return b === 0 ? a : gcd(b, a % b);
};

const M03Q14 = ({ onGoHome, moduleNumber, questionNumber }: M03Q14Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInputs, setUserInputs] = useState({ numerator: '', denominator: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let n1, d1, n2, d2;
    let isValid = false;

    while (!isValid) {
      d1 = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
      n1 = Math.floor(Math.random() * Math.min(d1 - 1, 20)) + 1;

      d2 = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
      n2 = Math.floor(Math.random() * Math.min(d2 - 1, 20)) + 1;

      // Check sum constraint
      if (n1 / d1 + n2 / d2 < 1) {
        isValid = true;
      }
    }
    
    // Calculate the remaining fraction
    const commonDenominator = d1 * d2;
    const sumNumerator = n1 * d2 + n2 * d1;
    const remainingNumerator = commonDenominator - sumNumerator;
    
    // Simplify the result
    const commonDivisor = gcd(remainingNumerator, commonDenominator);
    const simplifiedNumerator = remainingNumerator / commonDivisor;
    const simplifiedDenominator = commonDenominator / commonDivisor;
    
    const answer = `${simplifiedNumerator}/${simplifiedDenominator}`;

    setProblem({ n1, d1, n2, d2, answer });
    setUserInputs({ numerator: '', denominator: '' });
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);

  const handleInputChange = (field: 'numerator' | 'denominator', value: string) => {
    if (/^\d*$/.test(value)) {
        setUserInputs(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleCheckAnswer = () => {
    if (userInputs.numerator.trim() === '' || userInputs.denominator.trim() === '') {
      setFeedback({ message: 'Lütfen pay ve payda kısımlarını doldurun.', type: 'error' });
      return;
    }
    if (!problem) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;
    
    const userAnswer = `${userInputs.numerator.trim()}/${userInputs.denominator.trim()}`;
    const isSuccess = userAnswer === problem.answer;

    updateStats('module44', isSuccess);
    const newBadges = processAnswer('module44', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Cevabın doğru.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
        generateNewProblem();
      }, 2000);
    } else {
      setFeedback({ message: "İpucu: Cevabı en sade halde ve 'pay/payda' formatında yazdığından emin ol.", type: 'hint' });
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
      <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-6 transform transition-all">
        <button
          onClick={onGoHome}
          className="text-teal-600 hover:text-teal-800 font-semibold flex items-center transition mb-4 group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Geri Dön</span>
        </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
        </header>

        <section className="bg-slate-50 p-6 rounded-lg mb-4">
          <p className="text-slate-700 text-lg text-center leading-relaxed">
            Bir tarlanın <b className="text-teal-700">{problem.n1}/{problem.d1}</b>'ine buğday, <b className="text-teal-700">{problem.n2}/{problem.d2}</b>'una nohut, geri kalan kısmına ise ayçiçeği ekilmiştir.
          </p>
          <p className="text-slate-800 font-semibold text-lg text-center mt-4">
            Ayçiçeği ekili alan tüm tarlanın kaçta kaçıdır?
          </p>
        </section>

        <section className="space-y-4">
          <label htmlFor="numerator" className="block text-md font-medium text-slate-700 text-center">
             Cevabı en sade (en küçük pay ve payda ile) kesir olarak yazınız.
          </label>
          <div className="flex flex-col items-center gap-1">
            <input
              type="text"
              id="numerator"
              name="numerator"
              value={userInputs.numerator}
              onChange={(e) => handleInputChange('numerator', e.target.value)}
              disabled={isCorrect}
              className="w-32 text-center text-xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500 transition"
              placeholder="Pay"
              aria-label="Pay"
            />
            <div className="w-32 h-1 bg-slate-400"></div>
            <input
              type="text"
              id="denominator"
              name="denominator"
              value={userInputs.denominator}
              onChange={(e) => handleInputChange('denominator', e.target.value)}
              disabled={isCorrect}
              className="w-32 text-center text-xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500 transition"
              placeholder="Payda"
              aria-label="Payda"
            />
          </div>
        </section>

        <footer className="mt-4">
          <button
            onClick={handleCheckAnswer}
            disabled={isCorrect}
            className="w-full bg-teal-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isCorrect ? 'Harika!' : 'Kontrol Et'}
          </button>
          <div className={`mt-4 p-3 border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0'}`}>
            {feedback?.message || '...'}
          </div>
        </footer>
      </div>
    </>
  );
};

export default M03Q14;
