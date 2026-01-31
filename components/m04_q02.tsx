import React, { useState, useEffect, useCallback } from 'react';
import { updateStats, LevelUpInfo } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';
import LevelUpNotification from './LevelUpNotification';

// Type definitions
type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M04Q02Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  greenMarbles: number;
  orangeMarbles: number;
  purpleMarbles: number;
  totalMarbles: number;
}

const M04Q02 = ({ onGoHome, moduleNumber, questionNumber }: M04Q02Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [sliderValue, setSliderValue] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
  const [levelUpInfo, setLevelUpInfo] = useState<{ level: number; name: string } | null>(null);

  const generateNewProblem = useCallback(() => {
    const greenMarbles = Math.floor(Math.random() * 5) + 1; // 1 to 5
    const orangeMarbles = Math.floor(Math.random() * 5) + 1; // 1 to 5
    const purpleMarbles = Math.floor(Math.random() * 5) + 1; // 1 to 5
    const totalMarbles = greenMarbles + orangeMarbles + purpleMarbles;

    setProblem({ greenMarbles, orangeMarbles, purpleMarbles, totalMarbles });
    setSliderValue(0);
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
    setLevelUpInfo(null);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);

  const sliderRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isCorrect || !problem) return;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSliderValue(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || isCorrect || !problem) return;
    updateSliderValue(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging) {
      setIsDragging(false);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const updateSliderValue = (clientX: number) => {
    if (sliderRef.current && problem) {
      const rect = sliderRef.current.getBoundingClientRect();
      const percentage = (clientX - rect.left) / rect.width;
      const clampedPercentage = Math.max(0, Math.min(1, percentage));
      const newValue = Math.round(clampedPercentage * problem.totalMarbles);
      setSliderValue(newValue);
    }
  };

  const handleCheckAnswer = () => {
    if (!problem) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const correctAnswer = problem.orangeMarbles + problem.purpleMarbles;
    const isSuccess = sliderValue === correctAnswer;

    const levelUpResult = updateStats('module47', isSuccess);
    if (levelUpResult?.leveledUp) {
      setLevelUpInfo({ level: levelUpResult.newLevel, name: levelUpResult.moduleName });
    }
    const newBadges = processAnswer('module47', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Doğru olasılığı buldun.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
        generateNewProblem();
      }, 2000);
    } else {
      setFeedback({ message: 'İpucu: Turuncu ve mor bilye sayılarının toplamının, tüm bilyelerin sayısına oranını bulmalısın.', type: 'hint' });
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

  const sliderThumbPosition = (sliderValue / problem.totalMarbles) * 100;

  return (
    <>
      {levelUpInfo && (
        <LevelUpNotification
          level={levelUpInfo.level}
          moduleName={levelUpInfo.name}
          onClose={() => setLevelUpInfo(null)}
        />
      )}
      {earnedBadges.length > 0 && (
        <BadgeNotification
          badge={earnedBadges[0]}
          onClose={() => setEarnedBadges(prev => prev.slice(1))}
        />
      )}
      <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-6 transform transition-all">
        <button onClick={onGoHome} className="text-green-600 hover:text-green-800 font-semibold flex items-center transition mb-4 group">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Geri Dön</span>
        </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
          <p className="text-slate-500 mt-2">Bir çuvala {problem.greenMarbles} tane yeşil, {problem.orangeMarbles} tane turuncu, {problem.purpleMarbles} tane mor bilye koyuluyor. Rastgele çekilen bir bilyenin turuncu veya mor olma olasılığı nedir?</p>
        </header>

        <section className="flex flex-col justify-center items-center bg-slate-50 p-4 rounded-lg my-6 gap-6">
          <div className="flex-shrink-0">
            <img src="/resim/cuval.png" alt="Çuval" className="h-24" />
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-1 flex-wrap" role="group" aria-label={`${problem.greenMarbles} yeşil bilye`}>
              {Array.from({ length: problem.greenMarbles }).map((_, i) => (
                <img key={`green-${i}`} src="/resim/greenmarble.png" alt="" className="h-8 w-8" />
              ))}
            </div>
            <div className="flex items-center gap-1 flex-wrap" role="group" aria-label={`${problem.orangeMarbles} turuncu bilye`}>
              {Array.from({ length: problem.orangeMarbles }).map((_, i) => (
                <img key={`orange-${i}`} src="/resim/orangemarble.png" alt="" className="h-8 w-8" />
              ))}
            </div>
            <div className="flex items-center gap-1 flex-wrap" role="group" aria-label={`${problem.purpleMarbles} mor bilye`}>
              {Array.from({ length: problem.purpleMarbles }).map((_, i) => (
                <img key={`purple-${i}`} src="/resim/purplemarble.png" alt="" className="h-8 w-8" />
              ))}
            </div>
          </div>
        </section>


        <section className="my-8 pt-8 px-4">
          {/* Expanded Hit Area Container */}
          <div
            className="relative h-24 cursor-pointer touch-none select-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{ margin: '0 -20px', padding: '0 20px' }} // Expanded hit area
          >
            {/* Inner Track Reference */}
            <div ref={sliderRef} className="relative w-full h-full">
              {/* Floating Label */}
              <div
                className="absolute bg-green-600 text-white font-bold text-lg py-2 px-3 rounded-md shadow-lg transform -translate-x-1/2 top-0 transition-all duration-100 ease-linear pointer-events-none"
                style={{ left: `${sliderThumbPosition}%` }}
              >
                {sliderValue}/{problem.totalMarbles}
                <div className="absolute left-1/2 -translate-x-1/2 bottom-[-8px] w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-green-600"></div>
              </div>

              {/* Visual Track and Ticks */}
              <div className="relative h-2 bg-slate-500 rounded-full top-16 pointer-events-none">
                {Array.from({ length: problem.totalMarbles + 1 }).map((_, index) => (
                  <div
                    key={index}
                    className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-slate-500"
                    style={{ left: `${(index / problem.totalMarbles) * 100}%` }}
                  ></div>
                ))}
              </div>

              {/* Visual Thumb */}
              <div
                className="absolute top-16 -translate-y-1/2 -translate-x-1/2 w-5 h-5 bg-white border-2 border-green-600 transform rotate-45 transition-all duration-100 ease-linear pointer-events-none"
                style={{ left: `${sliderThumbPosition}%` }}
              ></div>

              <div className="absolute top-20 w-full flex justify-between text-lg font-bold text-slate-700 pointer-events-none">
                <span>0</span>
                <span>1</span>
              </div>
            </div>
          </div>
        </section>


        <footer className="mt-4">
          <button onClick={handleCheckAnswer} disabled={isCorrect} className="w-full bg-green-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none">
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

export default M04Q02;