import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q13Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  a: number;
  b: number;
  c: number;
  d: number;
  answer: number;
}

const M01Q13 = ({ onGoHome, moduleNumber, questionNumber }: M01Q13Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let solution: number | null = null;
    let a = 0, b = 0, c = 0, d = 0;

    while (solution === null) {
      a = Math.floor(Math.random() * 9) + 1; // 1-9
      b = Math.floor(Math.random() * 10); // 0-9
      c = Math.floor(Math.random() * 10); // 0-9
      d = (Math.floor(Math.random() * 9) + 1) * 1000; // 1000-9000, 1000'in katı

      const basePrice = a * 10000 + b * 1000 + c * 100;
      const possibleSolutions = [];

      for (let i = 0; i < 100; i++) {
        const currentPrice = basePrice + i;
        if (currentPrice % 20 === 0 && (currentPrice - d) % 9 === 0) {
          possibleSolutions.push(currentPrice);
        }
      }

      if (possibleSolutions.length === 1) {
        solution = possibleSolutions[0];
      }
    }

    setProblem({ a, b, c, d, answer: solution });
    setUserInput('');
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
    const { value } = e.target;
    if (/^\d*$/.test(value)) {
      setUserInput(value);
    }
  };

  const handleCheckAnswer = () => {
    if (userInput === '') {
      setFeedback({ message: 'Lütfen bir değer girin.', type: 'error' });
      return;
    }
    if (!problem) return;
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userAnswer = parseInt(userInput, 10);
    const isSuccess = userAnswer === problem.answer;
    
    updateStats('module13', isSuccess);
    const newBadges = processAnswer('module13', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: 'İpucu: Sayının 4 ve 5\'e (yani 20\'ye) bölünebildiğini ve peşinat düşüldükten sonra 9\'a bölünebildiğini unutma.', type: 'hint' });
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
          <p className="text-slate-500 mt-1">Bir ürünün fiyatı <b>{problem.a}{problem.b}{problem.c}xx TL</b>'dir. Ödeme seçenekleri aşağıda verilmiştir.</p>
        </header>
        
        <section className="grid grid-cols-1 gap-4 mb-4">
            <div className="bg-orange-200 p-4 rounded-lg text-center text-slate-800 flex flex-col justify-center shadow">
                <p>1. Ödeme Seçeneği</p>
                <p className="text-2xl font-bold">4 taksit</p>
            </div>
            <div className="bg-sky-400 p-4 rounded-lg text-center text-slate-800 flex flex-col justify-center shadow">
                <p>2. Ödeme Seçeneği</p>
                <p className="text-2xl font-bold">5 taksit</p>
            </div>
            <div className="bg-rose-500 p-4 rounded-lg text-center text-white flex flex-col justify-center shadow">
                <p>3. Ödeme Seçeneği</p>
                <p className="font-bold">{problem.d} TL peşin</p>
                <p className="text-2xl font-bold">9 taksit</p>
            </div>
        </section>
        
        <section className="space-y-4">
             <label htmlFor="price" className="block text-md font-medium text-slate-700 text-center">
                Tüm ödeme seçeneklerinde taksit tutarı TL cinsinden doğal sayıya karşılık geldiğine göre ürünün fiyatı kaç TL olabilir?
            </label>
            <input
              type="text"
              id="price"
              name="price"
              value={userInput}
              onChange={handleInputChange}
              disabled={isCorrect}
              className="w-full text-center text-xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
              placeholder="Fiyatı girin"
            />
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

export default M01Q13;
