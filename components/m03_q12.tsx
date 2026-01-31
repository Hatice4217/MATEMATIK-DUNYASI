
import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

// Type definitions
type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q12Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  display: {
    integer: string;
    nonRepeating?: string;
    repeating: string;
  };
  answer: {
    numerator: number;
    denominator: number;
  };
}

const M03Q12 = ({ onGoHome, moduleNumber, questionNumber }: M03Q12Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInputs, setUserInputs] = useState({ numerator: '', denominator: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let A: number, B: number | undefined, C: number;

    const getRandom = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
    const useNonRepeatingPart = Math.random() > 0.5;

    A = getRandom(0, 900);
    C = getRandom(1, 900);
    if (useNonRepeatingPart) {
      B = getRandom(0, 900);
    }

    const isThreeDigits = (n: number) => n >= 100 && n <= 900;
    const toSingleDigit = (n: number) => Math.round(n / 100);

    if (B !== undefined) {
      const aIs3 = isThreeDigits(A);
      const bIs3 = isThreeDigits(B);
      const cIs3 = isThreeDigits(C);

      if ((aIs3 && bIs3) || (aIs3 && cIs3) || (bIs3 && cIs3)) {
        const partsToKeep = [];
        if (aIs3) partsToKeep.push('A');
        if (bIs3) partsToKeep.push('B');
        if (cIs3) partsToKeep.push('C');
        
        const keepPart = partsToKeep[Math.floor(Math.random() * partsToKeep.length)];

        if (keepPart !== 'A' && aIs3) A = toSingleDigit(A);
        if (keepPart !== 'B' && bIs3) B = toSingleDigit(B);
        if (keepPart !== 'C' && cIs3) {
          C = toSingleDigit(C);
          if (C === 0) C = 1;
        }
      }
    } else {
      const aIs3 = isThreeDigits(A);
      const cIs3 = isThreeDigits(C);

      if (aIs3 && cIs3) {
        if (Math.random() < 0.5) {
          C = toSingleDigit(C);
          if (C === 0) C = 1;
        } else {
          A = toSingleDigit(A);
        }
      }
    }

    let numerator, denominator;

    if (B !== undefined && B.toString().length > 0) {
      const fullNumberStr = `${A}${B}${C}`;
      const nonRepeatingStr = `${A}${B}`;
      
      numerator = BigInt(fullNumberStr) - BigInt(nonRepeatingStr);
      
      const repeatingDigits = C.toString().length;
      const nonRepeatingDigits = B.toString().length;
      denominator = BigInt('9'.repeat(repeatingDigits) + '0'.repeat(nonRepeatingDigits));
    } else {
      const fullNumberStr = `${A}${C}`;
      const nonRepeatingStr = `${A}`;

      numerator = BigInt(fullNumberStr) - BigInt(nonRepeatingStr);

      const repeatingDigits = C.toString().length;
      denominator = BigInt('9'.repeat(repeatingDigits));
    }

    setProblem({
      display: {
        integer: A.toString(),
        nonRepeating: B?.toString(),
        repeating: C.toString(),
      },
      answer: { numerator: Number(numerator), denominator: Number(denominator) },
    });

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (/^\d*$/.test(value)) {
      setUserInputs(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCheckAnswer = () => {
    if (userInputs.numerator === '' || userInputs.denominator === '') {
      setFeedback({ message: 'Lütfen pay ve payda kısımlarını doldurun.', type: 'error' });
      return;
    }
    if (!problem) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userAnswerNum = parseInt(userInputs.numerator, 10);
    const userAnswerDen = parseInt(userInputs.denominator, 10);
    
    const isSuccess = userAnswerNum === problem.answer.numerator && userAnswerDen === problem.answer.denominator;

    updateStats('module42', isSuccess);
    const newBadges = processAnswer('module42', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ 
          message: 'İpucu: Formülü hatırla: (Sayının Tamamı - Devretmeyen Kısım) / (Devreden kadar 9, devretmeyen kadar 0). Sadeleştirme yapma!', 
          type: 'hint' 
      });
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
  
  const { display } = problem;

  return (
    <>
      {earnedBadges.length > 0 && (
        <BadgeNotification
          badge={earnedBadges[0]}
          onClose={() => setEarnedBadges(prev => prev.slice(1))}
        />
      )}
      <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-6 transform transition-all">
        <button onClick={onGoHome} className="text-teal-600 hover:text-teal-800 font-semibold flex items-center transition mb-4 group">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Geri Dön</span>
        </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
          <p className="text-slate-500 mt-2">Verilen devirli ondalık gösterimin kesir karşılığını bulunuz.</p>
        </header>

        <section className="bg-slate-50 p-6 rounded-lg mb-4 flex justify-center items-center">
            <div className="flex items-baseline justify-center font-mono text-5xl text-teal-700 tracking-wider">
                <span>{display.integer}</span>
                <span className="text-4xl">,</span>
                {display.nonRepeating && <span>{display.nonRepeating}</span>}
                <span className="relative inline-block pt-1">
                    <span className="absolute top-0 left-0 w-full h-1 bg-slate-800 rounded-full"></span>
                    {display.repeating}
                </span>
            </div>
        </section>

        <section className="space-y-4">
            <div className="flex flex-col items-center gap-4">
                 <div>
                    <label htmlFor="numerator" className="block text-md font-medium text-slate-700 text-center mb-1">
                        Pay
                    </label>
                    <input
                      type="text" id="numerator" name="numerator" value={userInputs.numerator} onChange={handleInputChange} disabled={isCorrect}
                      className="w-48 text-center text-xl p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500"
                    />
                </div>
                 <div>
                    <label htmlFor="denominator" className="block text-md font-medium text-slate-700 text-center mb-1">
                        Payda
                    </label>
                    <input
                      type="text" id="denominator" name="denominator" value={userInputs.denominator} onChange={handleInputChange} disabled={isCorrect}
                      className="w-48 text-center text-xl p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500"
                    />
                </div>
            </div>
        </section>

        <footer className="mt-4">
          <button onClick={handleCheckAnswer} disabled={isCorrect} className="w-full bg-teal-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none">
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

export default M03Q12;
