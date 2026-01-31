import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q09Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  prefix3: number;
  prefix9: number;
  solutions3: number[];
  solutions9: number[];
}

const Triangle = () => <span className="inline-block align-middle mx-1 text-pink-500" style={{ width: '1em', height: '1em' }}><svg viewBox="0 0 100 100" className="fill-current"><polygon points="50,10 90,90 10,90" /></svg></span>;
const Square = () => <span className="inline-block align-middle mx-1 text-blue-500" style={{ width: '1em', height: '1em' }}><svg viewBox="0 0 100 100" className="fill-current"><rect x="15" y="15" width="70" height="70" /></svg></span>;


const M01Q09 = ({ onGoHome, moduleNumber, questionNumber }: M01Q09Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userAnswers, setUserAnswers] = useState<{ triangle: string[], square: string[] }>({ triangle: [], square: [] });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    // Generate a 3-digit number divisible by a given divisor
    const generateDivisibleBy = (divisor: number): number => {
      const min = 100;
      const max = 999;
      const validMultiples = [];
      for(let i = min; i <= max; i++) {
          if (i % divisor === 0) {
              validMultiples.push(i);
          }
      }
      return validMultiples[Math.floor(Math.random() * validMultiples.length)];
    };
    
    // Calculate possible last digits
    const getPossibleDigits = (prefix: number, divisor: number): number[] => {
      const solutions = [];
      const firstDigit = Math.floor(prefix / 10);
      const secondDigit = prefix % 10;
      const sum = firstDigit + secondDigit;
      for (let i = 0; i <= 9; i++) {
        if ((sum + i) % divisor === 0) {
          solutions.push(i);
        }
      }
      return solutions;
    };
    
    const num3 = generateDivisibleBy(3);
    const num9 = generateDivisibleBy(9);

    const prefix3 = Math.floor(num3 / 10);
    const prefix9 = Math.floor(num9 / 10);

    const solutions3 = getPossibleDigits(prefix3, 3);
    const solutions9 = getPossibleDigits(prefix9, 9);
    
    setProblem({ prefix3, prefix9, solutions3, solutions9 });
    setUserAnswers({ triangle: Array(solutions3.length).fill(''), square: Array(solutions9.length).fill('') });
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);

  const handleInputChange = (type: 'triangle' | 'square', index: number, value: string) => {
    if (/^\d?$/.test(value)) { // Allow single digit or empty
      const newAnswers = { ...userAnswers };
      newAnswers[type][index] = value;
      setUserAnswers(newAnswers);
    }
  };

  const handleCheckAnswer = () => {
    if (!problem || userAnswers.triangle.some(a => a === '') || userAnswers.square.some(a => a === '')) {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userTriangleNums = userAnswers.triangle.map(Number).sort((a,b) => a - b);
    const userSquareNums = userAnswers.square.map(Number).sort((a,b) => a - b);

    const isTriangleCorrect = JSON.stringify(userTriangleNums) === JSON.stringify(problem.solutions3);
    const isSquareCorrect = JSON.stringify(userSquareNums) === JSON.stringify(problem.solutions9);
    
    const isSuccess = isTriangleCorrect && isSquareCorrect;
    updateStats('module9', isSuccess);
    const newBadges = processAnswer('module9', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Tüm değerleri doğru buldun.', type: 'success' });
      setIsCorrect(true);
      setTimeout(generateNewProblem, 2500);
    } else {
      let hint = '';
      if(!isTriangleCorrect) hint += "3'e bölünebilme kuralını hatırla: Rakamları toplamı 3'ün katı olmalı. ";
      if(!isSquareCorrect) hint += "9'a bölünebilme kuralını hatırla: Rakamları toplamı 9'un katı olmalı.";
      setFeedback({ message: `İpucu: ${hint}`, type: 'hint' });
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
      <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-6 sm:p-8 pb-2 sm:pb-4 transform transition-all">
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
          <p className="text-slate-500 mt-1">Bölünebilme kurallarını kullanarak sembollerin yerine gelebilecek rakamları bul.</p>
        </header>
        
        <section className="bg-slate-100 p-4 rounded-lg text-lg text-slate-700 space-y-4">
          <p><Triangle /> ve <Square /> birer rakamı temsil etmektedir.</p>
          <p>
              <b>{problem.prefix3}</b><Triangle /> üç basamaklı doğal sayısı 3 ile kalansız bölünebilmektedir.
          </p>
           <p>
              <b>{problem.prefix9}</b><Square /> üç basamaklı doğal sayısı 9 ile kalansız bölünebilmektedir.
          </p>
        </section>

        <section className="mt-4 grid grid-cols-1 gap-3">
          <div>
              <h2 className="font-semibold text-slate-700 mb-2">
                  <Triangle /> yerine gelebilecek rakamlar:
              </h2>
              <div className="flex items-center gap-2 flex-wrap">
                  {userAnswers.triangle.map((answer, index) => (
                      <input
                          key={index}
                          type="text"
                          maxLength={1}
                          value={answer}
                          onChange={(e) => handleInputChange('triangle', index, e.target.value)}
                          disabled={isCorrect}
                          className="w-12 h-12 text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-pink-500"
                          aria-label={`Üçgen için ${index + 1}. değer`}
                      />
                  ))}
              </div>
          </div>
          <div>
              <h2 className="font-semibold text-slate-700 mb-2">
                  <Square /> yerine gelebilecek rakamlar:
              </h2>
              <div className="flex items-center gap-2 flex-wrap">
                  {userAnswers.square.map((answer, index) => (
                       <input
                          key={index}
                          type="text"
                          maxLength={1}
                          value={answer}
                          onChange={(e) => handleInputChange('square', index, e.target.value)}
                          disabled={isCorrect}
                          className="w-12 h-12 text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                          aria-label={`Kare için ${index + 1}. değer`}
                      />
                  ))}
              </div>
          </div>
        </section>

        <footer className="mt-4">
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

export default M01Q09;
