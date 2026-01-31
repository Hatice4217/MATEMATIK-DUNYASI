import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M02Q05Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  numbers: number[];
  modes: number[];
}

const M02Q05 = ({ onGoHome, moduleNumber, questionNumber }: M02Q05Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let numbers: number[] = [];
    let modes: number[] = [];
    
    // Ensure the generated data has at least one mode
    while (modes.length === 0) {
        numbers = [];
        for (let i = 0; i < 11; i++) {
            // Generate a random integer from 0 to 12 (inclusive)
            numbers.push(Math.floor(Math.random() * 13));
        }

        const counts: { [key: number]: number } = {};
        let maxCount = 0;
        numbers.forEach(num => {
            counts[num] = (counts[num] || 0) + 1;
            if (counts[num] > maxCount) {
                maxCount = counts[num];
            }
        });

        modes = [];
        if (maxCount > 1) { // A mode must appear more than once
            for (const num in counts) {
                if (Object.prototype.hasOwnProperty.call(counts, num)) {
                    if (counts[num] === maxCount) {
                        modes.push(parseInt(num, 10));
                    }
                }
            }
        }
        // The loop continues if modes.length is 0, ensuring we always have a problem with at least one mode.
    }
    
    modes.sort((a, b) => a - b);

    setProblem({ numbers, modes });
    setUserAnswers(Array(modes.length).fill(''));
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
    if (!problem) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;
    
    const userModes = userAnswers.map(Number).sort((a, b) => a - b);
    const isSuccess = JSON.stringify(userModes) === JSON.stringify(problem.modes);
    
    updateStats('module20', isSuccess);
    const newBadges = processAnswer('module20', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: 'İpucu: Tepe değeri (mod), bir veri grubunda en sık tekrar eden sayıdır. Birden fazla olabilir.', type: 'hint' });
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
          <p className="text-slate-700 font-semibold mb-4 text-center">Veri Grubu:</p>
          <div className="flex flex-wrap justify-center gap-4 font-mono text-2xl text-slate-800">
            {problem.numbers.map((num, index) => (
              <span key={index} className="bg-yellow-300 px-3 py-1 rounded-md shadow-sm">{num}</span>
            ))}
          </div>
        </section>
        
        <section className="space-y-4">
          <div>
              <label htmlFor="mode" className="block text-md font-medium text-slate-700 text-center">
                  Buna göre bu veri grubunun <b>tepe değeri (mod)</b> nedir/nelerdir?
              </label>
              <div className="mt-2 flex justify-center gap-4">
                {userAnswers.map((answer, index) => (
                    <input
                        key={index}
                        type="text"
                        value={answer}
                        onChange={(e) => handleInputChange(index, e.target.value)}
                        disabled={isCorrect}
                        className="w-24 text-center text-xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 transition"
                    />
                ))}
              </div>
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

export default M02Q05;
