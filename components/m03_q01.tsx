import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q01Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface GridProblem {
  rows: number;
  cols: number;
  colored: number;
  answer: string;
}

const M03Q01 = ({ onGoHome, moduleNumber, questionNumber }: M03Q01Props) => {
  const [problems, setProblems] = useState<GridProblem[]>([]);
  const [userAnswers, setUserAnswers] = useState<string[]>(Array(4).fill(''));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const newProblems: GridProblem[] = [];
    for (let i = 0; i < 4; i++) {
      const rows = Math.floor(Math.random() * 4) + 2; // 2 to 5
      const cols = Math.floor(Math.random() * 4) + 2; // 2 to 5
      const total = rows * cols;
      const colored = Math.floor(Math.random() * total) + 1; // 1 to total
      newProblems.push({
        rows,
        cols,
        colored,
        answer: `${colored}/${total}`,
      });
    }

    setProblems(newProblems);
    setUserAnswers(Array(4).fill(''));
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
    const newAnswers = [...userAnswers];
    newAnswers[index] = value;
    setUserAnswers(newAnswers);
  };

  const handleCheckAnswer = () => {
    if (userAnswers.some(a => a.trim() === '')) {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    if (problems.length === 0) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const isSuccess = userAnswers.every((answer, index) => {
        const simplifiedAnswer = answer.replace(/\s/g, '');
        return simplifiedAnswer === problems[index].answer;
    });

    updateStats('module31', isSuccess);
    const newBadges = processAnswer('module31', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Tüm cevapların doğru.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
        generateNewProblem();
      }, 2000);
    } else {
      setFeedback({ message: 'İpucu: Cevaplarını tekrar kontrol et. Boyalı hücre sayısını toplam hücre sayısına bölmelisin.', type: 'hint' });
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

  if (problems.length === 0) {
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
          <p className="text-slate-500 mt-2">Tablolara karşılık gelen kesirleri "a/b" şeklinde yazınız.</p>
        </header>

        <section className="grid grid-cols-1 gap-4 mb-4">
          {problems.map((p, index) => (
            <div key={index} className="flex flex-col items-center">
              <div className="bg-blue-100 p-2 rounded-lg">
                <div
                  className="grid border border-pink-400"
                  style={{
                    gridTemplateColumns: `repeat(${p.cols}, minmax(0, 1fr))`,
                    width: `${p.cols * 1.25}rem`,
                    height: `${p.rows * 1.25}rem`,
                  }}
                >
                  {Array.from({ length: p.rows * p.cols }).map((_, cellIndex) => (
                    <div
                      key={cellIndex}
                      className={`border border-pink-400 ${cellIndex < p.colored ? 'bg-pink-300' : ''}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4">
          {['a', 'b', 'c', 'd'].map((label, index) => (
            <div key={label}>
              <label htmlFor={`answer-${label}`} className="block text-center text-lg font-semibold text-slate-700 mb-2">
                {label})
              </label>
              <input
                type="text"
                id={`answer-${label}`}
                value={userAnswers[index]}
                onChange={(e) => handleInputChange(index, e.target.value)}
                disabled={isCorrect}
                className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500"
                placeholder="Örn: 11/20"
              />
            </div>
          ))}
        </section>

        <footer className="mt-4">
          <button
            onClick={handleCheckAnswer}
            disabled={isCorrect}
            className="w-full max-w-[764px] mx-auto block bg-teal-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
            {isCorrect ? 'Harika!' : 'Kontrol Et'}
          </button>
          <div className={`mt-4 p-3 max-w-[764px] mx-auto border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0'}`}>
            {feedback?.message || '...'}
          </div>
        </footer>
      </div>
    </>
  );
};

export default M03Q01;