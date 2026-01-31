import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M01Q03Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface UserInput {
  factor1: string;
  factor2: string;
  perimeter: string;
}

const M01Q03 = ({ onGoHome, moduleNumber, questionNumber }: M01Q03Props) => {
  const [targetNumber, setTargetNumber] = useState(0);
  const [factorPairs, setFactorPairs] = useState<[number, number][]>([]);
  const [userInputs, setUserInputs] = useState<UserInput[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const newTarget = Math.floor(Math.random() * 91) + 10; // 10-100
    setTargetNumber(newTarget);

    const pairs: [number, number][] = [];
    // Find all ordered factor pairs
    for (let i = 1; i <= newTarget; i++) {
      if (newTarget % i === 0) {
        pairs.push([i, newTarget / i]);
      }
    }
    setFactorPairs(pairs);
    setUserInputs(Array(pairs.length).fill({ factor1: '', factor2: '', perimeter: '' }));
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);

  const handleInputChange = (index: number, name: keyof UserInput, value: string) => {
    if (/^\d*$/.test(value)) {
      const newInputs = [...userInputs];
      newInputs[index] = { ...newInputs[index], [name]: value };
      setUserInputs(newInputs);
    }
  };

  const handleCheckAnswer = () => {
    if (userInputs.some(input => input.factor1 === '' || input.factor2 === '' || input.perimeter === '')) {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    let isSuccess = true;
    const userPairs = [];

    for (const input of userInputs) {
      const f1 = parseInt(input.factor1, 10);
      const f2 = parseInt(input.factor2, 10);
      const p = parseInt(input.perimeter, 10);
      
      if (isNaN(f1) || isNaN(f2) || isNaN(p)) {
          setFeedback({ message: 'İpucu: Lütfen tüm kutulara geçerli sayılar girin.', type: 'hint' });
          isSuccess = false;
          break;
      }
      
      if (f1 * f2 !== targetNumber) {
        setFeedback({ message: 'İpucu: Girdiğin kenar uzunluklarından bazılarının çarpımı hedef alana eşit değil.', type: 'hint' });
        isSuccess = false;
        break;
      }

      if (2 * (f1 + f2) !== p) {
        setFeedback({ message: `İpucu: Girdiğin çevre uzunluklarından bazıları hatalı. Formül: 2 * (Kenar 1 + Kenar 2)`, type: 'hint' });
        isSuccess = false;
        break;
      }
      userPairs.push([f1, f2]);
    }
    
    if (isSuccess) {
      const stringifyPair = (pair: number[]) => pair.join(','); 
      
      const correctPairsSet = new Set(factorPairs.map(p => stringifyPair(p)));
      const userPairsSet = new Set(userPairs.map(p => stringifyPair(p)));
      
      if (correctPairsSet.size !== userPairsSet.size) {
          setFeedback({ message: `İpucu: Çarpan çiftlerinin sayısı doğru değil. ${factorPairs.length} tane olmalı ama sen ${userPairsSet.size} tane girdin. Yinelenen veya eksik girişlerin olabilir.`, type: 'hint' });
          isSuccess = false;
      } else {
        const allMatch = Array.from(correctPairsSet).every(p => userPairsSet.has(p));
        if (!allMatch) {
            setFeedback({ message: 'İpucu: Girdiğin çarpan çiftlerinden bazıları hedef sayının çarpanı değil. Lütfen kontrol et.', type: 'hint' });
            isSuccess = false;
        }
      }
    }
    
    updateStats('module3', isSuccess);
    const newBadges = processAnswer('module3', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Tüm çarpanları ve çevreleri doğru buldun.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
          generateNewProblem();
      }, 2500);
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

  if (targetNumber === 0) {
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
          <p className="text-slate-500 mt-1">Alanı verilen dikdörtgenin tüm olası kenar ve çevre uzunluklarını bul.</p>
        </header>

        <section className="bg-slate-100 p-4 rounded-lg text-center mb-4">
          <p className="text-slate-600">Hedef Sayı (Alan)</p>
          <p className="text-5xl font-mono font-bold text-purple-700 tracking-wider">
            {targetNumber}
          </p>
        </section>

        <section>
          <div className="grid grid-cols-3 gap-3 px-2 pb-2 border-b border-slate-200 mb-3">
              <h3 className="font-semibold text-slate-600 text-center">Kenar 1</h3>
              <h3 className="font-semibold text-slate-600 text-center">Kenar 2</h3>
              <h3 className="font-semibold text-slate-600 text-center">Çevre Uzunluğu</h3>
          </div>
          <div className="max-h-60 overflow-y-auto pr-2 space-y-2">
            {userInputs.map((input, index) => (
                <div key={index} className="grid grid-cols-3 gap-2 items-center">
                  <input
                    type="text"
                    name="factor1"
                    value={input.factor1}
                    onChange={(e) => handleInputChange(index, 'factor1', e.target.value)}
                    disabled={isCorrect}
                    className="w-full text-center text-base py-1 px-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500"
                    aria-label={`Kenar 1, Satır ${index + 1}`}
                  />
                  <input
                    type="text"
                    name="factor2"
                    value={input.factor2}
                    onChange={(e) => handleInputChange(index, 'factor2', e.target.value)}
                    disabled={isCorrect}
                    className="w-full text-center text-base py-1 px-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500"
                    aria-label={`Kenar 2, Satır ${index + 1}`}
                  />
                   <input
                      type="text"
                      name="perimeter"
                      value={input.perimeter}
                      onChange={(e) => handleInputChange(index, 'perimeter', e.target.value)}
                      disabled={isCorrect}
                      className="w-full text-center text-base py-1 px-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-purple-500"
                      aria-label={`Çevre, Satır ${index + 1}`}
                    />
                </div>
              ))}
          </div>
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

export default M01Q03;
