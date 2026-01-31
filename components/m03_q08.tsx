import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q08Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

const roundingInstructions = [
  { name: 'Onlar basamağına yuvarlanırsa', power: -1 },
  { name: 'Birler basamağına yuvarlanırsa', power: 0 },
  { name: 'Onda Birler basamağına yuvarlanırsa', power: 1 },
  { name: 'Yüzde Birler basamağına yuvarlanırsa', power: 2 },
  { name: 'Binde Birler basamağına yuvarlanırsa', power: 3 },
];

type Selection = 'Artar' | 'Azalır' | 'Değişmez' | '';

const columnColors = [
  { selected: 'bg-yellow-400', hover: 'hover:bg-yellow-100' },
  { selected: 'bg-sky-400', hover: 'hover:bg-sky-100' },
  { selected: 'bg-pink-400', hover: 'hover:bg-pink-100' },
  { selected: 'bg-lime-400', hover: 'hover:bg-lime-100' },
  { selected: 'bg-violet-400', hover: 'hover:bg-violet-100' },
];

const M03Q08 = ({ onGoHome, moduleNumber, questionNumber }: M03Q08Props) => {
  const [numbers, setNumbers] = useState<number[]>([]);
  const [solutions, setSolutions] = useState<string[][]>([]);
  const [userAnswers, setUserAnswers] = useState<Selection[][]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const newNumbers: number[] = [];
    for (let i = 0; i < 5; i++) {
        const decimalPlaces = Math.floor(Math.random() * 4) + 1;
        const randomNum = Math.random() * 90;
        newNumbers.push(parseFloat(randomNum.toFixed(decimalPlaces)));
    }

    const newSolutions: string[][] = roundingInstructions.map(instruction => 
        newNumbers.map(num => {
            let roundedNum;
            if (instruction.power < 0) {
                const divisor = Math.pow(10, -instruction.power);
                roundedNum = Math.round(num / divisor) * divisor;
            } else {
                const multiplier = Math.pow(10, instruction.power);
                roundedNum = Math.round(num * multiplier) / multiplier;
            }
            
            const epsilon = 1e-9;
            if (roundedNum > num + epsilon) return 'Artar';
            if (roundedNum < num - epsilon) return 'Azalır';
            return 'Değişmez';
        })
    );

    setNumbers(newNumbers);
    setSolutions(newSolutions);
    setUserAnswers(Array(5).fill(0).map(() => Array(5).fill('')));
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);
  
  const handleSelection = (instrIndex: number, numIndex: number, selection: 'Artar' | 'Azalır' | 'Değişmez') => {
    if (isCorrect) return;

    if (feedback) {
        setFeedback(null);
    }
    
    const newAnswers = userAnswers.map(row => [...row]);
    newAnswers[instrIndex][numIndex] = selection;
    setUserAnswers(newAnswers);
  };

  const handleCheckAnswer = () => {
    const isAllFilled = userAnswers.every(row => row.every(cell => cell !== ''));
    if (!isAllFilled) {
      setFeedback({ message: 'Lütfen tablodaki tüm seçenekleri doldurun.', type: 'error' });
      setTimeout(() => setFeedback(null), 2500);
      return;
    }
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    let allCorrect = true;
    for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 5; j++) {
            if (userAnswers[i][j] !== solutions[i][j]) {
                allCorrect = false;
                break;
            }
        }
        if (!allCorrect) break;
    }

    updateStats('module38', allCorrect);
    const newBadges = processAnswer('module38', allCorrect, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }
    
    if (allCorrect) {
      setFeedback({ message: 'Tebrikler! Tüm cevapların doğru.', type: 'success' });
      setIsCorrect(true);
      setTimeout(generateNewProblem, 3500);
    } else {
      setFeedback({ message: 'Bazı cevapların yanlış. Renkleri inceleyerek doğruları görebilirsin.', type: 'hint' });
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

  const getCellClass = (instrIndex: number, numIndex: number, option: 'Artar' | 'Azalır' | 'Değişmez') => {
    const isSelected = userAnswers[instrIndex]?.[numIndex] === option;
    const colorTheme = columnColors[numIndex % columnColors.length];
    
    if (feedback && feedback.type !== 'error') {
      const isCorrectAnswer = solutions[instrIndex]?.[numIndex] === option;
      if (isSelected && isCorrectAnswer) return 'bg-green-500 text-white';
      if (isSelected && !isCorrectAnswer) return 'bg-red-500 text-white';
      if (!isSelected && isCorrectAnswer) return 'bg-green-300 animate-pulse';
      return 'bg-white';
    }
    
    if (isSelected) return colorTheme.selected;
    return `${colorTheme.hover} bg-white`;
  };

  if (numbers.length === 0) {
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
          <p className="text-slate-500 mt-2">Sayılar belirtilen basamağa yuvarlandığında değerinin nasıl değiştiğini seçiniz.</p>
        </header>

        <section className="overflow-x-auto">
          <table className="w-full border-collapse text-center table-auto">
            <thead>
              <tr className="bg-slate-100">
                <th className="border px-1 py-2" colSpan={2}></th>
                {numbers.map((num, index) => (
                  <th key={index} className="border px-1 py-2 font-mono text-slate-700 text-xs">
                    {num.toLocaleString('tr-TR', { maximumFractionDigits: 4 })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roundingInstructions.map((instruction, instrIndex) => (
                <React.Fragment key={instruction.name}>
                  <tr>
                    <td rowSpan={3} className="border px-1 py-2 font-semibold text-slate-700 align-middle text-xs">
                      {instruction.name}
                    </td>
                    <td className="border px-1 py-1 font-medium bg-slate-50 text-slate-800 text-[11px]">Artar</td>
                    {numbers.map((_, numIndex) => (
                      <td
                        key={numIndex}
                        onClick={() => handleSelection(instrIndex, numIndex, 'Artar')}
                        className={`border cursor-pointer transition-colors ${getCellClass(instrIndex, numIndex, 'Artar')}`}
                        aria-label={`Sayı ${numIndex + 1}, ${instruction.name} için Artar seçeneği`}
                      ></td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border px-1 py-1 font-medium bg-slate-50 text-slate-800 text-[11px]">Azalır</td>
                    {numbers.map((_, numIndex) => (
                      <td
                        key={numIndex}
                        onClick={() => handleSelection(instrIndex, numIndex, 'Azalır')}
                        className={`border cursor-pointer transition-colors ${getCellClass(instrIndex, numIndex, 'Azalır')}`}
                         aria-label={`Sayı ${numIndex + 1}, ${instruction.name} için Azalır seçeneği`}
                      ></td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border px-1 py-1 font-medium bg-slate-50 text-slate-800 text-[11px]">Değişmez</td>
                    {numbers.map((_, numIndex) => (
                      <td
                        key={numIndex}
                        onClick={() => handleSelection(instrIndex, numIndex, 'Değişmez')}
                        className={`border cursor-pointer transition-colors ${getCellClass(instrIndex, numIndex, 'Değişmez')}`}
                        aria-label={`Sayı ${numIndex + 1}, ${instruction.name} için Değişmez seçeneği`}
                      ></td>
                    ))}
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>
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

export default M03Q08;