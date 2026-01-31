import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M02Q02Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  plot: Map<number, number[]>;
  answerDiff: number;
  answerAvg: number;
}

const M02Q02 = ({ onGoHome, moduleNumber, questionNumber }: M02Q02Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInputs, setUserInputs] = useState({ diff: '', avg: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    // 1. Generate 6 random numbers (0-99)
    const numbers = Array.from({ length: 6 }, () => Math.floor(Math.random() * 100));
    const sum6 = numbers.reduce((a, b) => a + b, 0);

    // 2. Find the needed remainder for the 7th number to make the total sum divisible by 7
    const neededRemainder = (7 - (sum6 % 7)) % 7;

    // 3. Find all possible 7th numbers (0-99) with that remainder
    const possibleLastNumbers = [];
    for (let i = 0; i < 100; i++) {
        if (i % 7 === neededRemainder) {
            possibleLastNumbers.push(i);
        }
    }

    // 4. Pick one randomly and add it to the list
    const lastNumber = possibleLastNumbers[Math.floor(Math.random() * possibleLastNumbers.length)];
    numbers.push(lastNumber);
    
    // Sanity check
    if (numbers.length !== 7) {
        // This case is unlikely but good to have for robustness
        console.error("Number generation failed, not 7 numbers. Retrying.");
        generateNewProblem();
        return;
    }

    const totalSum = sum6 + lastNumber;

    // This check should always pass due to the logic above
    if (totalSum % 7 !== 0) {
        console.error("Logic error: Sum is not divisible by 7. Retrying.");
        generateNewProblem();
        return;
    }

    numbers.sort((a, b) => a - b);

    const answerDiff = numbers[6] - numbers[0];
    const answerAvg = totalSum / 7;

    const plot = new Map<number, number[]>();
    for (const num of numbers) {
      const stem = Math.floor(num / 10);
      const leaf = num % 10;
      if (!plot.has(stem)) {
        plot.set(stem, []);
      }
      plot.get(stem)!.push(leaf);
    }

    setProblem({ plot, answerDiff, answerAvg });
    setUserInputs({ diff: '', avg: '' });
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
    if (userInputs.diff === '' || userInputs.avg === '') {
      setFeedback({ message: 'Lütfen tüm soruları cevaplayın.', type: 'error' });
      return;
    }
    if (!problem) return;
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userAnswerDiff = parseInt(userInputs.diff, 10);
    const userAnswerAvg = parseInt(userInputs.avg, 10);
    const isSuccess = userAnswerDiff === problem.answerDiff && userAnswerAvg === problem.answerAvg;
    
    updateStats('module17', isSuccess);
    const newBadges = processAnswer('module17', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: `İpucu: En büyük/küçük değer farkını veya ortalamayı tekrar kontrol et.`, type: 'hint' });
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
  
  const sortedStems = Array.from(problem.plot.keys()).sort((a, b) => a - b);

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
            <p className="text-slate-700 leading-relaxed mb-4 text-center">
                Maksimum iki basamaklı değerlerin Kök yaprak şeklinde gösterimi yapılmıştır. Çizgi solundaki değerler onlar basamağını, çizgi sağındaki değerler birler basamağını göstermektedir.
            </p>
            <div className="font-mono text-lg text-slate-800 flex justify-center my-2">
                <div className="flex flex-col text-right pr-4 border-r-2 border-slate-400">
                    {sortedStems.map(stem => (
                        <div key={`stem-${stem}`} className="h-6 flex items-center justify-end font-bold">
                            {stem}
                        </div>
                    ))}
                </div>
                <div className="flex flex-col pl-4">
                    {sortedStems.map(stem => (
                        <div key={`leaves-${stem}`} className="h-6 flex items-center tracking-widest">
                            {problem.plot.get(stem)!.join(' ')}
                        </div>
                    ))}
                </div>
            </div>
        </section>
        
        <section className="space-y-4">
            <div>
                <label htmlFor="diff" className="block text-md font-medium text-slate-700 text-center">
                    a) Buna göre en büyük ve en küçük değer farkı kaçtır?
                </label>
                <input
                    type="text"
                    id="diff"
                    name="diff"
                    value={userInputs.diff}
                    onChange={handleInputChange}
                    disabled={isCorrect}
                    className="mt-1 w-full text-center text-xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 transition"
                />
            </div>
            <div>
                <label htmlFor="avg" className="block text-md font-medium text-slate-700 text-center">
                    b) Mevcut değerlerin ortalaması nedir?
                </label>
                <input
                    type="text"
                    id="avg"
                    name="avg"
                    value={userInputs.avg}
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

export default M02Q02;
