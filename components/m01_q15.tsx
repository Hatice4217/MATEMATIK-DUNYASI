import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q15Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  a: number;
  b: number;
  c: number;
  d: number;
  answerA: number;
  answerB: number;
  answerC: number;
}

const gcd = (a: number, b: number): number => {
  while(b) {
    [a, b] = [b, a % b];
  }
  return a;
};

const lcm = (a: number, b: number): number => {
  return Math.abs(a * b) / gcd(a, b);
};

const M01Q15 = ({ onGoHome, moduleNumber, questionNumber }: M01Q15Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInputs, setUserInputs] = useState({ a: '', b: '', c: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let problemGenerated = false;
    let newProblem: Problem | null = null;
    const possibleValues = [10, 15, 20, 25, 30, 35, 40, 45, 50];
    const getRandomValue = () => possibleValues[Math.floor(Math.random() * possibleValues.length)];

    while (!problemGenerated) {
        let a = getRandomValue();
        let b = getRandomValue();

        if (a === b || a % b === 0 || b % a === 0) continue;

        const lcmAB = lcm(a, b);

        let e = getRandomValue();
        let f = getRandomValue();
        
        if (e >= lcmAB || f >= lcmAB || (e + f) >= lcmAB) continue;

        const c = a * b - e;
        const d = a * b + f;
        
        const possibleSolutions = [];
        // Find the first multiple of lcmAB that is >= c
        const startMultiple = Math.ceil(c / lcmAB) * lcmAB;
        
        // If this multiple is within the [c, d] range, it's a potential solution
        if (startMultiple >= c && startMultiple <= d) {
             possibleSolutions.push(startMultiple);
        }

        // We want exactly one solution in the range for the problem to be unambiguous
        if (possibleSolutions.length === 1 && (startMultiple + lcmAB) > d) {
            const roadLength = possibleSolutions[0];
            const totalTrees = (roadLength / a + 1) + (roadLength / b + 1);
            const alignedPosts = (roadLength / lcmAB) + 1;
            
            newProblem = {
                a,
                b,
                c,
                d,
                answerA: roadLength,
                answerB: totalTrees,
                answerC: alignedPosts
            };
            problemGenerated = true;
        }
    }

    setProblem(newProblem);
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
    if (/^\d*$/.test(value)) {
      setUserInputs(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCheckAnswer = () => {
    if (userInputs.a === '' || userInputs.b === '' || userInputs.c === '') {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    if (!problem) return;
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userAnswerA = parseInt(userInputs.a, 10);
    const userAnswerB = parseInt(userInputs.b, 10);
    const userAnswerC = parseInt(userInputs.c, 10);

    const isSuccess = userAnswerA === problem.answerA && userAnswerB === problem.answerB && userAnswerC === problem.answerC;
    
    updateStats('module15', isSuccess);
    const newBadges = processAnswer('module15', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: 'İpucu: Yolun uzunluğu, iki ağaç mesafesinin en küçük ortak katı olmalı ve C ile D arasında kalmalıdır.', type: 'hint' });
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

  const RoadVisual = ({ distanceA, distanceB }: { distanceA: number, distanceB: number }) => {
    const TreeIcon = () => (
      <div className="relative w-7 h-8 sm:w-8 sm:h-9 shrink-0">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 sm:w-2 h-3 bg-[#7a5533] rounded-t-sm"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-6 sm:w-8 sm:h-7 bg-green-600 rounded-full shadow-md"></div>
      </div>
    );

    const DistanceMarker = ({ label, value, width }: { label: string, value: number, width: number }) => (
      <div 
        className="absolute top-1/2 -translate-y-[60%] h-10 z-10" 
        style={{ 
          left: `calc(1rem + (2rem / 2) - 0.5rem)`, 
          width: `calc(${width}rem)`
        }}>
        <div className="relative w-full h-full">
            <div className="absolute top-1/2 -translate-y-1/2 w-full h-px border-t-2 border-dashed border-black"></div>
            <div className="absolute left-0 top-1/2 -translate-y-1/2 h-3 w-px bg-black"></div>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 h-3 w-px bg-black"></div>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-white/80 px-2 py-0.5 rounded text-sm sm:text-base font-bold text-slate-800 shadow">
              {`${label} = ${value}m`}
            </div>
        </div>
      </div>
    );

    const TreeRow = ({ distance, label }: { distance: number, label: string }) => {
        const numTreesToShow = 3;
        const treeWidthRem = 2; 
        const gapRem = 1 + ((distance - 10) / (50 - 10)) * 4;
        const markerWidthRem = gapRem + treeWidthRem;
        const Dot = () => <div className="w-1.5 h-1.5 bg-green-700 rounded-full"></div>;

        return (
             <div className="relative w-full bg-green-400 p-4 overflow-hidden">
              <div className="w-full flex items-center justify-between">
                <div className="flex items-center" style={{ gap: `${gapRem}rem` }}>
                  {Array.from({ length: numTreesToShow }).map((_, i) => <TreeIcon key={`${label}-tree-${i}`} />)}
                </div>
                <div className="flex items-center gap-1.5">
                    <Dot />
                    <Dot />
                </div>
              </div>
              <DistanceMarker label={label} value={distance} width={markerWidthRem} />
            </div>
        );
    };


    return (
      <div className="w-full my-4 flex flex-col items-center select-none border-2 border-gray-300 rounded-xl overflow-hidden shadow-lg">
        <TreeRow distance={distanceA} label="A" />
        <div className="h-8 sm:h-10 bg-gray-600 w-full border-y-2 border-gray-500"></div>
        <TreeRow distance={distanceB} label="B" />
      </div>
    );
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
            className="text-purple-600 hover:text-purple-800 font-semibold flex items-center transition mb-4 group"
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
             <span>Geri Dön</span>
          </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
        </header>
        
        <section className="mb-4">
           <RoadVisual distanceA={problem.a} distanceB={problem.b} />
        </section>
        
        <section className="space-y-4 bg-slate-50 p-4 rounded-lg">
            <p className="text-slate-700 leading-relaxed">
                Bir parktaki yürüyüş yolunun her iki kenarına, başında ve sonunda da olmak üzere ağaçlar {problem.a}'şar ve {problem.b}'şer metre eşit aralıklarla görseldeki gibi dikilmiştir. (Ağaçların kalınlıkları önemsizdir.)
            </p>
             <p className="text-slate-700 font-semibold">
                Yürüyüş yolunun uzunluğu {problem.c} ile {problem.d} metre arasında olduğuna göre aşağıdaki soruları cevaplayınız.
            </p>
            <div className="space-y-4 pt-4">
                <div>
                    <label htmlFor="answerA" className="block text-md font-medium text-slate-800 mb-1">
                        a) Yürüyüş yolunun uzunluğu kaç metredir?
                    </label>
                    <input
                      type="text"
                      id="answerA"
                      name="a"
                      value={userInputs.a}
                      onChange={handleInputChange}
                      disabled={isCorrect}
                      className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500"
                    />
                </div>
                 <div>
                    <label htmlFor="answerB" className="block text-md font-medium text-slate-800 mb-1">
                       b) Yürüyüş yolunun kenarlarına toplam kaç ağaç dikilmiştir?
                    </label>
                    <input
                      type="text"
                      id="answerB"
                      name="b"
                      value={userInputs.b}
                      onChange={handleInputChange}
                      disabled={isCorrect}
                      className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500"
                    />
                </div>
                 <div>
                    <label htmlFor="answerC" className="block text-md font-medium text-slate-800 mb-1">
                       c) Yürüyüş yolunun kenarlarına, karşılıklı olacak şekilde aynı hizaya kaç ağaç çifti denk gelmektedir?
                    </label>
                    <input
                      type="text"
                      id="answerC"
                      name="c"
                      value={userInputs.c}
                      onChange={handleInputChange}
                      disabled={isCorrect}
                      className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500"
                    />
                </div>
            </div>
        </section>

        <footer className="mt-4">
          <button
            onClick={handleCheckAnswer}
            disabled={isCorrect}
            className="w-full bg-purple-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none"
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

export default M01Q15;
