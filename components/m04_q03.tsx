
import React, { useState, useEffect, useCallback } from 'react';
import { updateStats, LevelUpInfo } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';
import LevelUpNotification from './LevelUpNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M04Q03Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  counts: number[];
  answerA: number; // total rolls
  answerB: string; // probability
}

const gcd = (a: number, b: number): number => {
    return b === 0 ? a : gcd(b, a % b);
};

const BarChart = ({ data }: { data: number[] }) => {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const maxCount = 10;
    const barColors = ['#4ade80', '#fb923c', '#60a5fa', '#facc15', '#a78bfa', '#f87171'];

    return (
        <div className="flex items-center gap-4 w-full">
            <img src="/resim/zar.png" alt="Zar" className="h-20 w-20 flex-shrink-0" />
            <div className="w-full h-48 bg-white p-4 rounded-lg flex flex-col">
                {/* Y-Axis and Bars Area */}
                <div className="flex-grow w-full flex">
                    {/* Y-Axis Labels */}
                    <div className="h-full flex flex-col justify-between text-right pr-2 text-xs text-slate-500 font-mono">
                        {Array.from({ length: 6 }, (_, i) => 10 - i * 2).map(val => (
                          <span key={`label-${val}`}>{val}</span>
                        ))}
                    </div>
                    {/* Grid Lines and Bars */}
                    <div className="w-full h-full relative">
                        {/* Grid Lines */}
                        <div className="absolute top-0 bottom-0 left-0 right-0">
                            {Array.from({ length: 5 }, (_, i) => (i + 1) * 2).map(val => (
                                <div key={`guide-${val}`} className="absolute w-full" style={{ bottom: `${(val / maxCount) * 100}%` }}>
                                    <div className="border-t border-dashed border-slate-300"></div>
                                </div>
                            ))}
                            <div className="absolute w-full border-t border-slate-400" style={{ bottom: '0%' }}></div>
                        </div>

                        {/* Bars Container */}
                        <div className="w-full h-full flex items-end gap-3 sm:gap-4">
                            {data.map((count, index) => (
                                <div 
                                    key={index} 
                                    className="flex-1 h-full flex items-end"
                                    onMouseEnter={() => setHoveredIndex(index)}
                                    onMouseLeave={() => setHoveredIndex(null)}
                                >
                                    <div
                                        className="w-full rounded-t-md transition-all duration-300 relative"
                                        style={{ 
                                            height: `${(count / maxCount) * 100}%`,
                                            backgroundColor: barColors[index % barColors.length]
                                        }}
                                    >
                                        {hoveredIndex === index && (
                                            <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs font-bold px-2 py-1 rounded-md shadow-lg z-20">
                                                {count}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* X-Axis Labels Area */}
                <div className="w-full flex gap-3 sm:gap-4 mt-1 pl-8"> {/* pl-8 to align with bars */}
                    {data.map((_, index) => (
                        <div key={index} className="flex-1 text-center text-sm font-bold text-slate-800">
                            {index + 1}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};


const M04Q03 = ({ onGoHome, moduleNumber, questionNumber }: M04Q03Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInputs, setUserInputs] = useState({ a: '', b: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
  const [levelUpInfo, setLevelUpInfo] = useState<{ level: number; name: string } | null>(null);

  const generateNewProblem = useCallback(() => {
    const counts = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10) + 1);
    const totalRolls = counts.reduce((sum, count) => sum + count, 0);
    const rolls2or3 = counts[1] + counts[2];

    const commonDivisor = gcd(rolls2or3, totalRolls);
    const simplifiedNumerator = rolls2or3 / commonDivisor;
    const simplifiedDenominator = totalRolls / commonDivisor;
    
    const answerA = totalRolls;
    const answerB = `${simplifiedNumerator}/${simplifiedDenominator}`;

    setProblem({ counts, answerA, answerB });
    setUserInputs({ a: '', b: '' });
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      if (name === 'a' && /^\d*$/.test(value)) {
        setUserInputs(prev => ({ ...prev, [name]: value }));
      } else if (name === 'b' && /^\d*\/?\d*$/.test(value)) {
        setUserInputs(prev => ({ ...prev, [name]: value }));
      }
  };

  const handleCheckAnswer = () => {
    if (userInputs.a.trim() === '' || userInputs.b.trim() === '') {
      setFeedback({ message: 'Lütfen tüm cevapları girin.', type: 'error' });
      return;
    }
    if (!problem) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;
    
    const userAnswerA = parseInt(userInputs.a, 10);
    const userAnswerB = userInputs.b.replace(/\s/g, '');
    const isSuccess = userAnswerA === problem.answerA && userAnswerB === problem.answerB;

    const levelUpResult = updateStats('module48', isSuccess);
    if (levelUpResult?.leveledUp) {
      setLevelUpInfo({ level: levelUpResult.newLevel, name: levelUpResult.moduleName });
    }
    const newBadges = processAnswer('module48', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: "İpucu: Cevapları en sade halde ve 'pay/payda' formatında yazdığından emin ol.", type: 'hint' });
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
          <p className="text-slate-500 mt-2">Bir zar atılıyor. Zarın gösterdiği değerler grafikte işlenmiştir.</p>
        </header>

        <section className="mb-4 flex justify-center bg-slate-50 p-4 rounded-lg shadow-inner">
             <BarChart data={problem.counts} />
        </section>

        <section className="space-y-4 bg-slate-50 p-4 rounded-lg">
          <div>
              <label htmlFor="answerA" className="block text-md font-medium text-slate-800 mb-1 text-center">
                  a) Toplamda kaç defa zar atılmıştır?
              </label>
              <input
                  type="text"
                  id="answerA"
                  name="a"
                  value={userInputs.a}
                  onChange={handleInputChange}
                  disabled={isCorrect}
                  className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-green-500"
                  aria-label="Toplam zar atış sayısı"
              />
          </div>
          <div>
              <label htmlFor="answerB" className="block text-md font-medium text-slate-800 mb-1 text-center">
                 b) Grafiğe göre 2 veya 3 gelme olasılığı nedir? (Cevabı en sade haliyle a/b şeklinde yazınız.)
              </label>
              <input
                type="text"
                id="answerB"
                name="b"
                value={userInputs.b}
                onChange={handleInputChange}
                disabled={isCorrect}
                className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-green-500"
                placeholder="pay/payda"
                aria-label="Olasılık cevabı"
              />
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

export default M04Q03;