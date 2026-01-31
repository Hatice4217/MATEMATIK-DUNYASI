import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q02Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  students: number;
  nuts: number;
  answer: string;
}

const M03Q02 = ({ onGoHome, moduleNumber, questionNumber }: M03Q02Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let students = 0;
    let nuts = 0;
    let validProblem = false;

    while (!validProblem) {
      const nutsMultiplier = Math.floor(Math.random() * (14 - 4 + 1)) + 4; // 4 to 14
      nuts = nutsMultiplier * 50; // 200 to 700
      students = Math.floor(Math.random() * (15 - 5 + 1)) + 5; // 5 to 15

      if (nuts % students !== 0) {
        validProblem = true;
      }
    }

    const answer = `${nuts}/${students}`;

    setProblem({ students, nuts, answer });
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
    // Allow numbers and a single slash
    if (/^\d*(\/?\d*)?$/.test(value)) {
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
    
    const simplifiedAnswer = userInput.replace(/\s/g, '');
    const isSuccess = simplifiedAnswer === problem.answer;

    updateStats('module32', isSuccess);
    const newBadges = processAnswer('module32', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: "İpucu: Cevabını 'pay/payda' formatında kesir olarak yazdığından emin ol.", type: 'hint' });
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
            <b className="text-teal-700">{problem.students}</b> öğrenci <b className="text-teal-700">{problem.nuts}</b> gram kuruyemiş alıp kendi aralarında eşit bir şekilde bölüşmüştür. Buna göre öğrenci başına kaç gram kuruyemiş düştüğünü pay/payda olarak ifade ediniz.
          </p>
        </section>

        <section className="space-y-4">
          <label htmlFor="answer" className="sr-only">
            Öğrenci başına düşen kuruyemiş miktarı
          </label>
          <input
            type="text"
            id="answer"
            name="answer"
            value={userInput}
            onChange={handleInputChange}
            disabled={isCorrect}
            className="w-full text-center text-xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500 transition"
            placeholder="pay/payda"
          />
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

export default M03Q02;