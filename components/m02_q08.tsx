import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M02Q08Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  counts: number[];
  x: number;
  answer: number;
}

const HEIGHTS = [165, 170, 175, 180];

const M02Q08 = ({ onGoHome, moduleNumber, questionNumber }: M02Q08Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let solutionFound = false;
    let counts: number[] = [];
    let x = 0;
    let answer = 0;

    while (!solutionFound) {
      counts = Array.from({ length: 4 }, () => Math.floor(Math.random() * 9) + 1); // 1-9
      x = Math.floor(Math.random() * 9) + 1; // 1-9

      const originalTotalHeight = counts.reduce((sum, count, index) => sum + count * HEIGHTS[index], 0);
      const newPersonHeight = HEIGHTS[3] + x; // 180 + X

      const totalHeight = originalTotalHeight + newPersonHeight;
      const totalPeople = counts.reduce((sum, count) => sum + count, 0) + 1;

      if (totalHeight % totalPeople === 0) {
        answer = totalHeight / totalPeople;
        solutionFound = true;
      }
    }

    setProblem({ counts, x, answer });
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
    
    updateStats('module23', isSuccess);
    const newBadges = processAnswer('module23', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: `İpucu: Toplam boyu toplam kişi sayısına bölerek ortalamayı bulmalısın.`, type: 'hint' });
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
        
        <section className="mb-4 flex justify-center">
            <div className="bg-slate-50 p-4 rounded-lg shadow-inner">
                <table className="border-collapse">
                    <thead className="bg-slate-200">
                        <tr>
                            <th className="p-3 font-semibold text-slate-800 border-b-2 border-slate-300">Boy (cm)</th>
                            <th className="p-3 font-semibold text-slate-800 border-b-2 border-slate-300">Kişi Sayısı</th>
                        </tr>
                    </thead>
                    <tbody>
                        {HEIGHTS.map((height, index) => (
                            <tr key={height} className="border-b border-slate-200 last:border-0">
                                <td className="p-2 text-center font-mono text-slate-700">{height}</td>
                                <td className="p-2 text-center font-mono text-slate-700">{problem.counts[index]}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
        
        <section className="space-y-4 bg-slate-50 p-4 rounded-lg">
            <p className="text-slate-700 text-center leading-relaxed">
                Bir toplantıya katılan farklı boylardaki kişilerin sayıları verilmiştir. Bu toplantıya bir kişi daha katılınca boy veri grubu açıklığı <b className="text-indigo-600">{problem.x}</b> arttığına göre yeni gelen kişi ile beraber boy ortalamasını bulunuz.
            </p>
            <div>
                <label htmlFor="answer" className="sr-only">
                    Yeni Boy Ortalaması
                </label>
                <input
                  type="text"
                  id="answer"
                  name="answer"
                  value={userInput}
                  onChange={handleInputChange}
                  disabled={isCorrect}
                  className="w-full text-center text-xl p-3 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 transition"
                  placeholder="Boy ortalamasını girin"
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
          <div className={`mt-4 p-3 border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0'}`}>
            {feedback?.message || '...'}
          </div>
        </footer>
      </div>
    </>
  );
};

export default M02Q08;