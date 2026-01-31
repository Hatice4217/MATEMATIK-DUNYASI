import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q03Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  x: number;
  y: number;
  carrotCells: number;
  cucumberCells: number;
  answerA: string;
  answerB: string;
  answerC: string;
}

const M03Q03 = ({ onGoHome, moduleNumber, questionNumber }: M03Q03Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInputs, setUserInputs] = useState({ a: '', b: '', c: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let x = 0, y = 0, carrotCells = 0, cucumberCells = 0;

    while(true) {
      x = Math.floor(Math.random() * 4) + 1; // 1 to 4
      y = Math.floor(Math.random() * 24) + 1; // 1 to 24
      carrotCells = x * 20;
      cucumberCells = y * 4;
      if (carrotCells + cucumberCells < 100) {
        break;
      }
    }
    
    const answerA = `${cucumberCells}/100`;
    const answerB = `${carrotCells / 10}/10`;
    const totalDecimal = (carrotCells + cucumberCells) / 100;
    const answerC = totalDecimal.toFixed(2).replace('.', ',');


    setProblem({ x, y, carrotCells, cucumberCells, answerA, answerB, answerC });
    setUserInputs({ a: '', b: '', c: '' });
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
    setUserInputs(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckAnswer = () => {
    if (Object.values(userInputs).some(v => v.trim() === '')) {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    if (!problem) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userAnswerCNumber = parseFloat(userInputs.c.replace(',', '.'));
    const correctAnswerCNumber = parseFloat(problem.answerC.replace(',', '.'));

    const isSuccess = 
        userInputs.a.replace(/\s/g, '') === problem.answerA &&
        userInputs.b.replace(/\s/g, '') === problem.answerB &&
        userAnswerCNumber === correctAnswerCNumber;
    
    updateStats('module33', isSuccess);
    const newBadges = processAnswer('module33', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Tüm cevapların doğru.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
        generateNewProblem();
      }, 2500);
    } else {
      setFeedback({ message: 'İpucu: Cevaplarını tekrar kontrol et. Kesirleri ve ondalık gösterimi doğru yazdığından emin ol.', type: 'hint' });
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

        <section className="flex flex-col items-center gap-4 mb-4">
            <p className="text-slate-700 text-center">
                Bir pazarcı tezgahını eşit 100 parçaya bölmüştür. Bir kısmına havuç, diğer kısmına salatalık satmaktadır. Tezgahının <b>{problem.x}/5</b>'lik kısmında havuç, <b>{problem.y}/25</b>'lik kısmında ise salatalık satmaktadır.
            </p>
            <div className="flex flex-col items-center gap-4">
              <div className="bg-slate-100 p-2 rounded-lg relative">
                <div
                    className="grid grid-cols-10 border border-slate-400"
                    style={{
                    width: `12rem`,
                    height: `12rem`,
                    }}
                >
                    {Array.from({ length: 100 }).map((_, cellIndex) => {
                        let bgColor = 'bg-white';
                        if (cellIndex < problem.carrotCells) {
                            bgColor = 'bg-orange-500';
                        } else if (cellIndex < problem.carrotCells + problem.cucumberCells) {
                            bgColor = 'bg-green-500';
                        }
                        return <div key={cellIndex} className={`border border-slate-300 ${bgColor}`} />;
                    })}
                </div>
              </div>
              <div className="flex gap-4 self-center bg-slate-100 p-3 rounded-lg shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-orange-500 border border-slate-400 rounded-sm"></div>
                    <span className="text-slate-700 font-medium">Havuç</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-green-500 border border-slate-400 rounded-sm"></div>
                    <span className="text-slate-700 font-medium">Salatalık</span>
                </div>
              </div>
            </div>
        </section>

        <section className="space-y-4 bg-slate-50 p-4 rounded-lg">
          <div>
            <label htmlFor="answer-a" className="block text-md font-medium text-slate-800 mb-1">
              a) Salatalık kısmının kesir gösterimini paydası 100 olacak şekilde yazınız.
            </label>
            <input
              type="text" id="answer-a" name="a" value={userInputs.a} onChange={handleInputChange} disabled={isCorrect}
              className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500"
              placeholder="Örn: 4/100"
            />
          </div>
          <div>
            <label htmlFor="answer-b" className="block text-md font-medium text-slate-800 mb-1">
              b) Havuç kısmının kesir gösterimini paydası 10 olacak şekilde yazınız.
            </label>
            <input
              type="text" id="answer-b" name="b" value={userInputs.b} onChange={handleInputChange} disabled={isCorrect}
              className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500"
              placeholder="Örn: 4/10"
            />
          </div>
          <div>
            <label htmlFor="answer-c" className="block text-md font-medium text-slate-800 mb-1">
              c) Havuç ve Salatalık ekili alanın tamamının temsil ettiği ondalık gösterimi yazınız.
            </label>
            <input
              type="text" id="answer-c" name="c" value={userInputs.c} onChange={handleInputChange} disabled={isCorrect}
              className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500"
              placeholder="Örn: 0,44"
            />
          </div>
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

export default M03Q03;