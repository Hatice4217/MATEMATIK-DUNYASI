import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q04Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

const M01Q04 = ({ onGoHome, moduleNumber, questionNumber }: M01Q04Props) => {
  const [stepDistance, setStepDistance] = useState<number | null>(null);
  const [userAnswers, setUserAnswers] = useState<string[]>(Array(5).fill(''));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [incorrectIndices, setIncorrectIndices] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const newStepDistance = (Math.floor(Math.random() * 6) + 5) * 10; // 50..100
    setStepDistance(newStepDistance);
    setUserAnswers(Array(5).fill(''));
    setFeedback(null);
    setIsCorrect(false);
    setIncorrectIndices([]);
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
    if (userAnswers.some(answer => answer === '')) {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    if (stepDistance === null) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const steps = Array.from({ length: 7 }, (_, i) => i + 1);
    const correctAnswers = steps.slice(2).map(step => stepDistance * step);
    const userAnswersAsNumbers = userAnswers.map(a => parseInt(a, 10));

    const wrongs = userAnswersAsNumbers
      .map((val, i) => (val !== correctAnswers[i] ? i : -1))
      .filter(i => i !== -1) as number[];
    
    setIncorrectIndices(wrongs);

    const isSuccess = wrongs.length === 0;
    updateStats('module4', isSuccess);
    const newBadges = processAnswer('module4', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Tabloyu doğru tamamladın.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
        generateNewProblem();
      }, 1500);
    } else {
      setFeedback({
        message: `Bazı kutular yanlış. İpucu: Her adımda yürüyüş mesafesi ${stepDistance} cm artıyor. (Örn: ${stepDistance}, ${stepDistance * 2}, ${stepDistance * 3}...)`,
        type: 'hint',
      });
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

  if (stepDistance === null) {
    return <div className="text-center text-xl text-slate-600">Soru yükleniyor...</div>;
  }

  const steps = Array.from({ length: 7 }, (_, i) => i + 1);

  return (
    <>
      {earnedBadges.length > 0 && (
        <BadgeNotification 
          badge={earnedBadges[0]} 
          onClose={() => setEarnedBadges(prev => prev.slice(1))}
        />
      )}
      <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-6 sm:p-8 pb-3 sm:pb-4 transform transition-all">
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
          <p className="text-slate-500 mt-1">Tablodaki boşlukları doldurarak örüntüyü tamamla.</p>
        </header>

        <section className="bg-slate-50 p-4 rounded-lg">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-purple-100">
                <th className="border p-2 text-center font-semibold text-purple-800">Adım Sayısı</th>
                <th className="border p-2 text-center font-semibold text-purple-800">Yürüdüğü Toplam Mesafe (cm)</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((step, index) => {
                  const isInputRow = index >= 2;
                  const userAnswerIndex = index - 2;
                  const isWrong = incorrectIndices.includes(userAnswerIndex) && feedback?.type === 'hint';

                  return (
                    <tr key={step} className="bg-white even:bg-slate-50">
                      <td className="border p-1 text-center font-mono text-base text-slate-800 font-semibold">{step}</td>
                      <td className="border p-1 text-center">
                        {isInputRow ? (
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="\d*"
                            value={userAnswers[userAnswerIndex]}
                            onChange={(e) => handleInputChange(userAnswerIndex, e.target.value)}
                            disabled={isCorrect}
                            className={
                              `w-full text-center text-base px-2 border-2 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500 bg-white text-black ` +
                              (isWrong ? 'border-red-500 ring-1 ring-red-200 bg-red-100 text-black' : 'border-slate-300')
                            }
                            maxLength={6}
                            aria-label={`Mesafe, Adım ${step}`}
                            placeholder=""
                          />
                        ) : (
                          <span className="font-mono text-base text-slate-800 font-semibold">
                            {String(stepDistance * (index + 1))}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </section>

        <footer className="mt-4">
          <button
            onClick={handleCheckAnswer}
            disabled={isCorrect}
            className="w-full bg-purple-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed"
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

export default M01Q04;
