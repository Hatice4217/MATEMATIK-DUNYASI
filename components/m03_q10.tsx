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

interface M03Q10Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  numerator: number;
  denominator: number;
  answer: string;
}

const M03Q10 = ({ onGoHome, moduleNumber, questionNumber }: M03Q10Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const denominators = [2, 4, 5, 10, 20, 40, 50];
    const denominator = denominators[Math.floor(Math.random() * denominators.length)];
    
    let numerator;
    do {
      numerator = Math.floor(Math.random() * 135) + 1;
    } while (numerator % denominator === 0);

    const decimalValue = numerator / denominator;
    
    const answer = decimalValue.toString().replace('.', ',');

    setProblem({ numerator, denominator, answer });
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
    // Allow numbers and a single comma or period
    if (/^\d*([,.]\d*)?$/.test(value)) {
      setUserInput(value);
    }
  };

  const handleCheckAnswer = () => {
    if (userInput.trim() === '') {
      setFeedback({ message: 'Lütfen bir cevap girin.', type: 'error' });
      return;
    }
    if (!problem) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;
    
    const normalizedAnswer = userInput.trim().replace('.', ',');
    const isSuccess = normalizedAnswer === problem.answer;

    updateStats('module40', isSuccess);
    const newBadges = processAnswer('module40', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: `İpucu: Bölme işlemini tekrar kontrol et. Ondalık ayracı olarak virgül kullandığından emin ol.`, type: 'hint' });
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
      <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-6 transform transition-all">
        <button onClick={onGoHome} className="text-teal-600 hover:text-teal-800 font-semibold flex items-center transition mb-4 group">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Geri Dön</span>
        </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
          <p className="text-slate-500 mt-2">Bu sayının ondalık kesirli gösterimini yazınız.</p>
        </header>

        <section className="bg-slate-50 p-6 rounded-lg mb-4 flex justify-center items-center">
            <div className="inline-flex flex-col items-center font-mono text-6xl text-teal-700">
                <span className="mb-1">{problem.numerator}</span>
                <div className="w-24 h-1 bg-teal-700 rounded"></div>
                <span className="mt-1">{problem.denominator}</span>
            </div>
        </section>

        <section className="space-y-4">
          <label htmlFor="answer" className="sr-only">Ondalık gösterim</label>
          <input
            type="text"
            id="answer"
            name="answer"
            value={userInput}
            onChange={handleInputChange}
            disabled={isCorrect}
            className="w-full text-center text-2xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500 transition"
            placeholder="Örn: 0,75"
          />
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

export default M03Q10;