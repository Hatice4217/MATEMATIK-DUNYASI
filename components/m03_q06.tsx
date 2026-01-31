import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q06Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  x: number;
  y: number;
  z: number; // The target distance in cm (1-9), which corresponds to the slider value (1-9)
}

const M03Q06 = ({ onGoHome, moduleNumber, questionNumber }: M03Q06Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [sliderValue, setSliderValue] = useState(0); // Represents cm distance from start, 0 to 10
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    // Generate a number with two decimal places between 1.20 and 9.79
    const xRaw = (Math.floor(Math.random() * (979 - 120 + 1)) + 120) / 100;
    const x = parseFloat(xRaw.toFixed(2));
    const y = parseFloat((x + 0.01).toFixed(2));
    const z = Math.floor(Math.random() * 9) + 1; // 1 to 9 cm

    setProblem({ x, y, z });
    setSliderValue(0);
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isCorrect) {
      setSliderValue(parseInt(e.target.value, 10));
    }
  };

  const handleCheckAnswer = () => {
    if (!problem) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const isSuccess = sliderValue === problem.z;

    updateStats('module36', isSuccess);
    const newBadges = processAnswer('module36', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Doğru noktayı buldun.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
        generateNewProblem();
      }, 2000);
    } else {
      setFeedback({ message: 'İpucu: Soru metninde belirtilen mesafeyi dikkatlice kontrol et.', type: 'hint' });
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

  const currentValueDisplay = useMemo(() => {
    if (!problem) return '0,000';
    const val = problem.x + sliderValue * 0.001;
    return val.toLocaleString('tr-TR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  }, [problem, sliderValue]);

  if (!problem) {
    return <div className="text-center text-xl text-slate-600">Soru yükleniyor...</div>;
  }
  
  // Custom slider styling
  const sliderStyle = `
    input[type=range].custom-slider {
      -webkit-appearance: none;
      width: 100%;
      background: transparent;
    }
    input[type=range].custom-slider:focus {
      outline: none;
    }
    input[type=range].custom-slider::-webkit-slider-runnable-track {
      width: 100%;
      height: 8px;
      cursor: pointer;
      background: #d1d5db; /* gray-300 */
      border-radius: 5px;
      border: 1px solid #9ca3af; /* gray-400 */
    }
    input[type=range].custom-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      border: 2px solid #4f46e5; /* indigo-600 */
      height: 24px;
      width: 24px;
      border-radius: 50%;
      background: #ffffff;
      cursor: pointer;
      margin-top: -9px; /* (thumb height - track height) / 2 */
      box-shadow: 0 1px 3px rgba(0,0,0,0.2);
    }
    /* Firefox */
    input[type=range].custom-slider::-moz-range-track {
      width: 100%;
      height: 8px;
      cursor: pointer;
      background: #d1d5db;
      border-radius: 5px;
      border: 1px solid #9ca3af;
    }
    input[type=range].custom-slider::-moz-range-thumb {
      border: 2px solid #4f46e5;
      height: 24px;
      width: 24px;
      border-radius: 50%;
      background: #ffffff;
      cursor: pointer;
      box-shadow: 0 1px 3px rgba(0,0,0,0.2);
    }
  `;

  return (
    <>
      <style>{sliderStyle}</style>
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
        </header>

        <section className="bg-slate-50 p-6 rounded-lg mb-6">
          <p className="text-slate-700 text-lg text-center leading-relaxed">
            Sayı doğrusunda <b>{problem.x.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</b> ile <b>{problem.y.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</b> ondalık gösterimlerine karşılık gelen noktaların arası 10 cm'dir. Buna göre <b>{problem.x.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</b> ondalık gösteriminin <b>{problem.z}</b> cm sağındaki noktayı işaretleyerek karşılık gelen ondalık gösterimi belirleyiniz.
          </p>
        </section>

        <section className="px-4">
          <div className="relative h-24">
            <div 
              className="absolute bg-indigo-600 text-white font-bold text-lg py-2 px-3 rounded-md shadow-lg transform -translate-x-1/2 -top-4 transition-all duration-100"
              style={{ left: `${sliderValue * 10}%` }}
            >
              {currentValueDisplay}
              <div className="absolute left-1/2 -translate-x-1/2 bottom-[-8px] w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-indigo-600"></div>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="1"
              value={sliderValue}
              onChange={handleSliderChange}
              disabled={isCorrect}
              className="custom-slider w-full mt-12"
              aria-label="Sayı doğrusu kaydırıcısı"
            />
            <div className="flex justify-between text-lg font-bold text-slate-700 mt-2">
              <span>{problem.x.toLocaleString('tr-TR', { minimumFractionDigits: 3 })}</span>
              <span>{problem.y.toLocaleString('tr-TR', { minimumFractionDigits: 3 })}</span>
            </div>
          </div>
        </section>

        <footer className="mt-8">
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

export default M03Q06;