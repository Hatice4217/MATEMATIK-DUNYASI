import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M02Q03Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  boxes: number[];
  answer: number;
}

const objectColors = [
  'radial-gradient(circle, #ffb3ba, #ff8f9c)', // Pink
  'radial-gradient(circle, #baffc9, #9dffb0)', // Mint
  'radial-gradient(circle, #bae1ff, #9ac7ff)', // Blue
  'radial-gradient(circle, #ffffba, #f7f79c)', // Yellow
  'radial-gradient(circle, #f9c28a, #f7ab69)', // Orange
];

const M02Q03 = ({ onGoHome, moduleNumber, questionNumber }: M02Q03Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let boxes: number[] = [];
    let totalObjects = 0;
    
    // Efficiently generate numbers where the sum is divisible by 5
    // 1. Generate 4 random numbers
    boxes = Array.from({ length: 4 }, () => Math.floor(Math.random() * 9) + 1);
    const sum4 = boxes.reduce((a, b) => a + b, 0);

    // 2. Determine the required 5th number
    const remainder = sum4 % 5;
    const targetRemainder = (5 - remainder) % 5;
    
    let possibleLastNumbers = [];
    for(let i=1; i<=9; i++) {
        if (i % 5 === targetRemainder) {
            possibleLastNumbers.push(i);
        }
    }
    const lastNumber = possibleLastNumbers[Math.floor(Math.random() * possibleLastNumbers.length)];
    boxes.push(lastNumber);
    
    totalObjects = sum4 + lastNumber;
    
    // Shuffle the boxes for randomness
    for (let i = boxes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [boxes[i], boxes[j]] = [boxes[j], boxes[i]];
    }

    const answer = totalObjects / 5;

    setProblem({ boxes, answer });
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
      setFeedback({ message: 'Lütfen bir cevap girin.', type: 'error' });
      return;
    }
    if (!problem) return;
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userAnswer = parseInt(userInput, 10);
    const isSuccess = userAnswer === problem.answer;
    
    updateStats('module18', isSuccess);
    const newBadges = processAnswer('module18', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: `İpucu: Toplam nesne sayısını bulup 5'e bölmelisin. Toplam ${problem.boxes.reduce((a, b) => a + b, 0)} nesne var.`, type: 'hint' });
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
        
        <section className="flex flex-wrap justify-center gap-4 mb-4">
          {problem.boxes.map((count, boxIndex) => (
            <div key={boxIndex} className="bg-[#f0e6d6] border-4 border-[#d4bca1] p-3 rounded-lg w-32 h-32 flex items-center justify-center">
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: count }).map((_, objIndex) => (
                  <div 
                    key={objIndex}
                    className="w-6 h-6 rounded-full shadow-inner"
                    style={{ background: objectColors[(boxIndex + objIndex) % objectColors.length] }}
                  />
                ))}
              </div>
            </div>
          ))}
        </section>
        
        <section className="space-y-4">
            <label htmlFor="answer" className="block text-md font-medium text-slate-700 text-center">
                Objeler kutulara eşit şekilde paylaştırılırsa her birinde kaç obje olur?
            </label>
            <input
              type="text"
              id="answer"
              name="answer"
              value={userInput}
              onChange={handleInputChange}
              disabled={isCorrect}
              className="w-full text-center text-xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 transition"
            />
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

export default M02Q03;
