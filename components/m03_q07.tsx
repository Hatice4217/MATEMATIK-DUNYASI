import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q07Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  originalNumberStr: string;
  instruction: string;
  answer: string;
}

const roundingPlaces = [
  { name: 'Onlar Basamağına', power: -1 },
  { name: 'Birler Basamağına', power: 0 },
  { name: 'Onda Birler Basamağına', power: 1 },
  { name: 'Yüzde Birler Basamağına', power: 2 },
  { name: 'Binde Birler Basamağına', power: 3 },
];

const M03Q07 = ({ onGoHome, moduleNumber, questionNumber }: M03Q07Props) => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [userAnswers, setUserAnswers] = useState<string[]>(Array(5).fill(''));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const newProblems = roundingPlaces.map(place => {
      const min = 0.0123;
      const max = 98.7685;
      const originalNumber = Math.random() * (max - min) + min;

      let roundedNumberStr;

      if (place.power < 0) {
        // Handle rounding to tens, hundreds, etc.
        const divisor = Math.pow(10, -place.power);
        const rounded = Math.round(originalNumber / divisor) * divisor;
        roundedNumberStr = rounded.toString();
      } else {
        // Handle rounding to decimal places using toFixed for better precision
        const rounded = parseFloat(originalNumber.toFixed(place.power));
        roundedNumberStr = rounded.toLocaleString('tr-TR', { minimumFractionDigits: place.power, maximumFractionDigits: place.power, useGrouping: false });
      }
      
      const originalNumberStr = originalNumber.toLocaleString('tr-TR', { maximumFractionDigits: 4, useGrouping: false });
      
      return {
        originalNumberStr,
        instruction: `${place.name} yuvarlanırsa`,
        answer: roundedNumberStr,
      };
    });

    setProblems(newProblems);
    setUserAnswers(Array(5).fill(''));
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
    // Allow numbers, comma, and period for user flexibility
    if (/^[0-9,.]*$/.test(value)) {
      const newAnswers = [...userAnswers];
      newAnswers[index] = value;
      setUserAnswers(newAnswers);
    }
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
      const normalizedAnswer = answer.trim().replace('.', ',');
      return normalizedAnswer === problems[index].answer;
    });

    updateStats('module37', isSuccess);
    const newBadges = processAnswer('module37', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: 'İpucu: Cevaplarını tekrar kontrol et. Virgül kullanımına ve yuvarlama kurallarına dikkat et.', type: 'hint' });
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
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Geri Dön</span>
        </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
          <p className="text-slate-500 mt-2">Verilen sayıları istenen basamağa göre yuvarlayınız.</p>
        </header>

        <section className="space-y-4">
          {problems.map((p, index) => (
            <div key={index} className="grid grid-cols-[1.5fr_2.5fr_1.5fr] items-center gap-4 p-3 bg-slate-50 rounded-lg">
              <p className="text-slate-700 text-lg text-right font-mono">{p.originalNumberStr}</p>
              <p className="text-slate-600 text-sm text-center font-semibold">{p.instruction}</p>
              <input
                type="text"
                value={userAnswers[index]}
                onChange={(e) => handleInputChange(index, e.target.value)}
                disabled={isCorrect}
                className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500"
                aria-label={`Soru ${index + 1} için cevap`}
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

export default M03Q07;