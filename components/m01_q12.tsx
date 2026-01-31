import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q12Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

const getDivisors = (num: number): number[] => {
  const divisors = new Set<number>();
  for (let i = 1; i * i <= num; i++) {
    if (num % i === 0) {
      divisors.add(i);
      divisors.add(num / i);
    }
  }
  return Array.from(divisors).sort((a, b) => a - b);
};


const M01Q12 = ({ onGoHome, moduleNumber, questionNumber }: M01Q12Props) => {
  const [numbers, setNumbers] = useState<{ num1: number, num2: number } | null>(null);
  const [commonDivisors, setCommonDivisors] = useState<number[]>([]);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let num1 = Math.floor(Math.random() * (100 - 12 + 1)) + 12;
    let num2 = Math.floor(Math.random() * (100 - 12 + 1)) + 12;
    while(num1 === num2) {
        num2 = Math.floor(Math.random() * (100 - 12 + 1)) + 12;
    }

    const divisors1 = getDivisors(num1);
    const divisors2 = getDivisors(num2);
    const common = divisors1.filter(d => divisors2.includes(d));

    setNumbers({ num1, num2 });
    setCommonDivisors(common);
    setUserAnswers(Array(common.length).fill(''));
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
    if (userAnswers.some(a => a === '')) {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userAnswersAsNumbers = userAnswers.map(Number).sort((a, b) => a - b);
    const correctAnswersSorted = [...commonDivisors].sort((a, b) => a - b);
    
    const isSuccess = JSON.stringify(userAnswersAsNumbers) === JSON.stringify(correctAnswersSorted);
    
    updateStats('module12', isSuccess);
    const newBadges = processAnswer('module12', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Tüm ortak bölenleri doğru buldun.', type: 'success' });
      setIsCorrect(true);
      setTimeout(generateNewProblem, 2500);
    } else {
      setFeedback({ message: "İpucu: Girdiğin sayılardan bazıları ortak bölen değil veya eksiklerin var.", type: 'hint' });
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

  if (!numbers) {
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
          <p className="text-slate-500 mt-1">Verilen iki sayının tüm ortak bölenlerini yaz.</p>
        </header>
        
        <section className="flex justify-center items-center gap-8 bg-slate-100 p-4 rounded-lg text-center mb-4">
            <div>
                <p className="text-slate-600">Sayı 1</p>
                <p className="text-5xl font-mono font-bold text-purple-700 tracking-wider">{numbers.num1}</p>
            </div>
            <div>
                <p className="text-slate-600">Sayı 2</p>
                <p className="text-5xl font-mono font-bold text-purple-700 tracking-wider">{numbers.num2}</p>
            </div>
        </section>

        <section>
            <h2 className="font-semibold text-slate-700 mb-2 text-center">
                Ortak Bölenler:
            </h2>
            <div className="flex items-center justify-center gap-3 flex-wrap max-w-[764px] mx-auto">
                {userAnswers.map((answer, index) => (
                    <input
                        key={index}
                        type="text"
                        value={answer}
                        onChange={(e) => handleInputChange(index, e.target.value)}
                        disabled={isCorrect}
                        className="w-16 h-12 text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500"
                        aria-label={`Ortak Bölen ${index + 1}`}
                    />
                ))}
            </div>
        </section>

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

export default M01Q12;
