import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q04Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface DigitInfo {
  digit: number;
  value: string;
}

interface Problem {
  numberStr: string;
  solutions: DigitInfo[];
}

const placeData = [
  { name: 'Onlar Basamağı', multiplier: 10 },
  { name: 'Birler Basamağı', multiplier: 1 },
  { name: 'Onda Birler Basamağı', multiplier: 0.1 },
  { name: 'Yüzde Birler Basamağı', multiplier: 0.01 },
  { name: 'Binde Birler Basamağı', multiplier: 0.001 },
];

const M03Q04 = ({ onGoHome, moduleNumber, questionNumber }: M03Q04Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userAnswers, setUserAnswers] = useState(Array(5).fill({ digit: '', value: '' }));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const digits = [
      Math.floor(Math.random() * 9) + 1, // Tens (1-9)
      Math.floor(Math.random() * 10),     // Ones (0-9)
      Math.floor(Math.random() * 10),     // Tenths
      Math.floor(Math.random() * 10),     // Hundredths
      Math.floor(Math.random() * 10),     // Thousandths
    ];

    const numberValue = digits[0] * 10 + digits[1] + digits[2] * 0.1 + digits[3] * 0.01 + digits[4] * 0.001;
    const numberStr = numberValue.toLocaleString('tr-TR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

    const solutions: DigitInfo[] = digits.map((digit, index) => {
        const numericValue = digit * placeData[index].multiplier;
        let stringValue;

        if (placeData[index].multiplier < 1) {
            // Count decimal places from the multiplier string to avoid floating point issues
            const decimalPlaces = placeData[index].multiplier.toString().split('.')[1]?.length || 0;
            stringValue = numericValue.toFixed(decimalPlaces);
        } else {
            stringValue = numericValue.toString();
        }
        
        return {
            digit: digit,
            value: stringValue.replace('.', ',')
        };
    });

    setProblem({ numberStr, solutions });
    setUserAnswers(Array(5).fill({ digit: '', value: '' }));
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);

  const handleInputChange = (index: number, field: 'digit' | 'value', inputValue: string) => {
    const newAnswers = [...userAnswers];
    newAnswers[index] = { ...newAnswers[index], [field]: inputValue };
    setUserAnswers(newAnswers);
  };

  const handleCheckAnswer = () => {
    if (userAnswers.some(a => a.digit.trim() === '' || a.value.trim() === '')) {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    if (!problem) return;

    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const isSuccess = userAnswers.every((answer, index) => {
        const userDigit = answer.digit.trim();
        const userValue = answer.value.trim();
        const correctDigit = problem.solutions[index].digit.toString();
        const correctValue = problem.solutions[index].value;
        return userDigit === correctDigit && userValue === correctValue;
      });

    updateStats('module34', isSuccess);
    const newBadges = processAnswer('module34', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Tabloyu doğru tamamladın.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
        generateNewProblem();
      }, 2000);
    } else {
      setFeedback({ message: 'İpucu: Girdiğin rakamları veya basamak değerlerini kontrol et. Ondalık sayılarda virgül kullandığından emin ol.', type: 'hint' });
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
          <p className="text-slate-500 mt-2">Verilen ondalık sayının basamak tablosundaki boşlukları doldur.</p>
        </header>

        <section className="bg-slate-100 p-4 rounded-lg text-center mb-4">
          <p className="text-slate-600">Verilen Sayı</p>
          <p className="text-5xl font-mono font-bold text-teal-700 tracking-wider">
            {problem.numberStr}
          </p>
        </section>

        <section>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-teal-100">
                <th className="border p-3 text-left font-semibold text-teal-800">Basamak Adı</th>
                <th className="border p-3 text-center font-semibold text-teal-800">Rakam</th>
                <th className="border p-3 text-center font-semibold text-teal-800">Basamak Değeri</th>
              </tr>
            </thead>
            <tbody>
              {placeData.map((place, index) => (
                <tr key={place.name} className="bg-white">
                  <td className="border p-2 font-medium text-slate-700">{place.name}</td>
                  <td className="border p-1">
                    <input
                      type="text"
                      value={userAnswers[index].digit}
                      onChange={(e) => handleInputChange(index, 'digit', e.target.value)}
                      disabled={isCorrect}
                      className="w-full text-center text-lg p-2 border-2 bg-slate-700 text-white border-slate-600 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                      maxLength={1}
                      aria-label={`${place.name} Rakamı`}
                    />
                  </td>
                  <td className="border p-1">
                    <input
                      type="text"
                      value={userAnswers[index].value}
                      onChange={(e) => handleInputChange(index, 'value', e.target.value)}
                      disabled={isCorrect}
                      className="w-full text-center text-lg p-2 border-2 bg-slate-700 text-white border-slate-600 rounded-md shadow-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                      aria-label={`${place.name} Basamak Değeri`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <footer className="mt-4">
          <button
            onClick={handleCheckAnswer}
            disabled={isCorrect}
            className="w-full bg-teal-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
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

export default M03Q04;