
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q11Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Problem {
  numerator: number;
  denominator: number;
  correctAnswerString: string;
  correctOverlineIndices: Set<number>;
}

const calculateRepeatingDecimal = (numerator: number, denominator: number) => {
  const integerPart = Math.floor(numerator / denominator);
  let remainder = numerator % denominator;

  if (remainder === 0) {
    return null; // Not a repeating decimal
  }

  let decimals = '';
  const remaindersMap = new Map<number, number>();

  while (remainder !== 0 && !remaindersMap.has(remainder)) {
    remaindersMap.set(remainder, decimals.length);
    remainder *= 10;
    const digit = Math.floor(remainder / denominator);
    decimals += digit;
    remainder %= denominator;
  }

  if (remainder === 0) {
    return null; // Terminating decimal
  }

  const startIndex = remaindersMap.get(remainder)!;
  const nonRepeatingPart = decimals.substring(0, startIndex);
  const repeatingPart = decimals.substring(startIndex);
  
  const answerString = `${integerPart},${nonRepeatingPart}${repeatingPart}`;
  const overlineStartIndex = `${integerPart},${nonRepeatingPart}`.length;
  const correctIndices = new Set<number>();
  for(let i = 0; i < repeatingPart.length; i++) {
    correctIndices.add(overlineStartIndex + i);
  }

  return { answerString, correctIndices };
};


const M03Q11 = ({ onGoHome, moduleNumber, questionNumber }: M03Q11Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInput, setUserInput] = useState('');
  const [overlinedIndices, setOverlinedIndices] = useState<Set<number>>(new Set());
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const denominators = [3,6,9,11,12,15,18,22,24,27,30,33,36,44,45,48,55,60,66,72,75,88,90];
    let newProblem: { answerString: string; correctIndices: Set<number> } | null = null;
    let numerator = 0;
    let denominator = 0;

    while (newProblem === null) {
      denominator = denominators[Math.floor(Math.random() * denominators.length)];
      numerator = Math.floor(Math.random() * (99 - 4 + 1)) + 4;
      newProblem = calculateRepeatingDecimal(numerator, denominator);
    }

    setProblem({
      numerator,
      denominator,
      correctAnswerString: newProblem.answerString,
      correctOverlineIndices: newProblem.correctIndices,
    });

    setUserInput('');
    setOverlinedIndices(new Set());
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
    // Allow numbers and a single comma
    if (/^\d*,?\d*$/.test(value)) {
      setUserInput(value);
      setOverlinedIndices(new Set()); // Reset overlines on text change
    }
  };
  
  const handleDigitClick = (index: number) => {
      if(isCorrect) return;
      const newIndices = new Set(overlinedIndices);
      if(newIndices.has(index)) {
          newIndices.delete(index);
      } else {
          newIndices.add(index);
      }
      setOverlinedIndices(newIndices);
  };

  const handleCheckAnswer = () => {
    if (userInput.trim() === '') {
      setFeedback({ message: 'Lütfen bir cevap girin.', type: 'error' });
      return;
    }
    if (!problem) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;
    
    const isStringCorrect = userInput.trim() === problem.correctAnswerString;
    const areIndicesCorrect = 
        overlinedIndices.size === problem.correctOverlineIndices.size &&
        [...overlinedIndices].every(index => problem.correctOverlineIndices.has(index));

    const isSuccess = isStringCorrect && areIndicesCorrect;

    updateStats('module41', isSuccess);
    const newBadges = processAnswer('module41', isSuccess, currentAttempts, startTime, Date.now());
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
      let hint = "İpucu: ";
      if (!isStringCorrect) hint += "Yazdığın sayıda hata var. ";
      if (!areIndicesCorrect) hint += "Tekrar eden rakamları doğru işaretlediğinden emin ol.";
      setFeedback({ message: hint, type: 'hint' });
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
    
    const displayedDigits = useMemo(() => userInput.split(''), [userInput]);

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
        <button onClick={onGoHome} className="text-teal-600 hover:text-teal-800 font-semibold flex items-center transition mb-4 group">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          <span>Geri Dön</span>
        </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
          <p className="text-slate-500 mt-2">Bu kesrin devirli ondalık gösterimini devir çizgisi kullanarak yazınız.</p>
        </header>

        <section className="bg-slate-50 p-6 rounded-lg mb-4 flex justify-center items-center">
            <div className="inline-flex flex-col items-center font-mono text-6xl text-teal-700">
                <span className="mb-1">{problem.numerator}</span>
                <div className="w-24 h-1 bg-teal-700 rounded"></div>
                <span className="mt-1">{problem.denominator}</span>
            </div>
        </section>

        <section className="space-y-3">
          <label htmlFor="answer" className="sr-only">Devirli Ondalık Gösterim</label>
          <input
            type="text"
            id="answer"
            name="answer"
            value={userInput}
            onChange={handleInputChange}
            disabled={isCorrect}
            className="w-full text-center text-2xl p-3 bg-slate-800 text-white border-2 border-slate-600 rounded-lg shadow-inner focus:outline-none focus:ring-4 focus:ring-blue-400 transition"
            placeholder="Örn: 0,745"
          />

          <div className="bg-slate-100 p-4 rounded-lg space-y-3">
            <div className="flex items-baseline justify-center font-mono text-3xl text-slate-800 tracking-wider min-h-[3rem]">
              {userInput.length > 0 ? (
                userInput.split('').map((char, index) => (
                  <span key={index} className="relative inline-block px-0.5 pt-2">
                    {overlinedIndices.has(index) && (
                      <div className="absolute top-0 left-0 right-0 h-1 bg-slate-800 rounded-full"></div>
                    )}
                    {char}
                  </span>
                ))
              ) : (
                 <p className="text-slate-400 text-base">Gerçek zamanlı önizleme</p>
              )}
            </div>
            <div className="flex justify-center items-center gap-2 min-h-[3rem] flex-wrap">
              {displayedDigits.length > 0 ? (
                displayedDigits.map((digit, index) => (
                  <button
                    key={index}
                    onClick={() => handleDigitClick(index)}
                    disabled={isCorrect || digit === ','}
                    className={`relative flex items-center justify-center w-8 h-10 text-xl font-mono rounded-md transition-all duration-150 transform focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 ${
                      digit !== ',' 
                        ? 'bg-white border border-slate-300 shadow-sm text-slate-800 hover:bg-teal-50 hover:scale-105 disabled:bg-white disabled:opacity-70 disabled:hover:scale-100' 
                        : 'border-none bg-transparent'
                    } ${isCorrect ? 'cursor-not-allowed' : ''}`}
                    aria-label={`Rakam ${digit}, devir işareti ${overlinedIndices.has(index) ? 'ekli' : 'ekli değil'}`}
                  >
                    <span className="z-10">{digit}</span>
                  </button>
                ))
              ) : (
                <p className="text-slate-400 text-base">Devirli kısmı işaretlemek için yukarıya sayıyı yazın</p>
              )}
            </div>
          </div>
        </section>


        <footer className="mt-4">
          <button onClick={handleCheckAnswer} disabled={isCorrect} className="w-full bg-teal-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none">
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

export default M03Q11;
