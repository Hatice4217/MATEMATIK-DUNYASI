import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M02Q06Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface DailyPurchase {
  day: string;
  items: string[];
}

interface Problem {
  prices: Map<string, number>;
  defnePurchases: DailyPurchase[];
  duruPurchases: DailyPurchase[];
  defneAvg: number;
  duruAvg: number;
  defneSavings: number;
  duruSavings: number;
}

const PRODUCTS = [
  "Domates", "Soğan", "Patates", "Elma", "Havuç", "Lahana", 
  "Marul", "Armut", "Turp", "Karnabahar", "Ayva"
];
const DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

const M02Q06 = ({ onGoHome, moduleNumber, questionNumber }: M02Q06Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInputs, setUserInputs] = useState({ defneAvg: '', duruAvg: '', defneSavings: '', duruSavings: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    // 1. Generate prices
    const prices = new Map<string, number>();
    PRODUCTS.forEach(product => {
      const price = (Math.floor(Math.random() * (12 - 2 + 1)) + 2) * 5; // 10 to 60, multiples of 5
      prices.set(product, price);
    });

    // 2. Helper to generate a valid weekly purchase list
    const generateWeeklyPurchases = (): DailyPurchase[] => {
      let weeklyPurchases: DailyPurchase[];
      let totalSpending = -1;

      while(totalSpending % 7 !== 0) {
        weeklyPurchases = [];
        totalSpending = 0;
        
        for (const day of DAYS) {
          const dailyItems: string[] = [];
          let dailySpend = 0;

          // Decide if shopping today (e.g., 85% chance)
          if (Math.random() > 0.15) {
            const numItems = Math.random() > 0.5 ? 2 : 1; // 1 or 2 items
            
            const firstItemIndex = Math.floor(Math.random() * PRODUCTS.length);
            const firstItem = PRODUCTS[firstItemIndex];
            const firstItemPrice = prices.get(firstItem)!;
            
            dailyItems.push(firstItem);
            dailySpend += firstItemPrice;

            if (numItems === 2) {
              const affordableSecondItems = PRODUCTS.filter((p, i) => i !== firstItemIndex && firstItemPrice + prices.get(p)! <= 100);
              if (affordableSecondItems.length > 0) {
                const secondItem = affordableSecondItems[Math.floor(Math.random() * affordableSecondItems.length)];
                dailyItems.push(secondItem);
                dailySpend += prices.get(secondItem)!;
              }
            }
          }
          
          weeklyPurchases.push({ day, items: dailyItems });
          totalSpending += dailySpend;
        }
      }
      return weeklyPurchases;
    };

    const defnePurchases = generateWeeklyPurchases();
    const duruPurchases = generateWeeklyPurchases();

    const calculateTotal = (purchases: DailyPurchase[]) => purchases.reduce((sum, day) => {
      return sum + day.items.reduce((daySum, item) => daySum + prices.get(item)!, 0);
    }, 0);

    const defneTotal = calculateTotal(defnePurchases);
    const duruTotal = calculateTotal(duruPurchases);
    
    const newProblem: Problem = {
      prices,
      defnePurchases,
      duruPurchases,
      defneAvg: defneTotal / 7,
      duruAvg: duruTotal / 7,
      defneSavings: 700 - defneTotal,
      duruSavings: 700 - duruTotal,
    };

    setProblem(newProblem);
    setUserInputs({ defneAvg: '', duruAvg: '', defneSavings: '', duruSavings: '' });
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
    if (Object.values(userInputs).some(v => v === '')) {
      setFeedback({ message: 'Lütfen tüm kutuları doldurun.', type: 'error' });
      return;
    }
    if (!problem) return;
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userDefneAvg = parseInt(userInputs.defneAvg, 10);
    const userDuruAvg = parseInt(userInputs.duruAvg, 10);
    const userDefneSavings = parseInt(userInputs.defneSavings, 10);
    const userDuruSavings = parseInt(userInputs.duruSavings, 10);

    const isSuccess = 
      userDefneAvg === problem.defneAvg &&
      userDuruAvg === problem.duruAvg &&
      userDefneSavings === problem.defneSavings &&
      userDuruSavings === problem.duruSavings;
    
    updateStats('module21', isSuccess);
    const newBadges = processAnswer('module21', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: 'İpucu: Hesaplamalarını tekrar kontrol et. Ortalama ve birikim için doğru kişilerin harcamalarını kullandığından emin ol.', type: 'hint' });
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
    return (
      <div className="text-center text-xl text-slate-600">
        Soru yükleniyor...
      </div>
    );
  }
  
  const priceList = Array.from(problem.prices.entries());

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
            className="text-indigo-600 hover:text-indigo-800 font-semibold flex items-center transition mb-4 group"
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
             <span>Geri Dön</span>
          </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
        </header>
        
        <section className="space-y-4">
          <div className="overflow-x-auto bg-amber-50 p-2 rounded-lg shadow-inner">
            <table className="w-full min-w-[600px] border-collapse">
              <thead className="bg-amber-200">
                <tr>
                  <th className="p-3 font-semibold text-amber-800 text-left border-b-2 border-amber-300">Günler</th>
                  <th className="p-3 font-semibold text-amber-800 text-left border-b-2 border-amber-300">Defne'nin Harcamaları</th>
                  <th className="p-3 font-semibold text-amber-800 text-left border-b-2 border-amber-300">Duru'nun Harcamaları</th>
                </tr>
              </thead>
              <tbody>
                {DAYS.map((day, index) => (
                  <tr key={day} className="border-b border-amber-200 last:border-0">
                    <td className="p-2 font-medium text-slate-700">{day}</td>
                    <td className="p-2 text-slate-600">{problem.defnePurchases[index].items.join(', ') || '-'}</td>
                    <td className="p-2 text-slate-600">{problem.duruPurchases[index].items.join(', ') || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="bg-amber-50 p-4 rounded-lg shadow-inner">
              <h3 className="font-bold text-center text-amber-800 mb-2">Ürün Fiyatları (TL)</h3>
              <ul className="space-y-1">
                {priceList.slice(0, 6).map(([product, price]) => (
                  <li key={product} className="flex justify-between text-slate-700">
                    <span>{product}</span><span className="font-mono">{price}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-amber-50 p-4 rounded-lg shadow-inner">
              <h3 className="font-bold text-center text-amber-800 mb-2">Ürün Fiyatları (TL)</h3>
              <ul className="space-y-1">
                {priceList.slice(6).map(([product, price]) => (
                  <li key={product} className="flex justify-between text-slate-700">
                    <span>{product}</span><span className="font-mono">{price}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
        
        <section className="space-y-4 mt-4 bg-slate-50 p-4 rounded-lg">
          <p className="text-slate-700 text-center">Defne ve Duru günde 100 lira kazanmaktadır. Pazar harcamaları da yukarıdaki tablodaki gibidir. Buna göre:</p>
          <div className="grid grid-cols-1 gap-x-6 gap-y-4">
            <div>
                <label htmlFor="defneAvg" className="block text-md font-medium text-slate-700">
                    a) Defne'nin harcadığı günlük para miktarının aritmetik ortalaması?
                </label>
                <input
                    type="text" id="defneAvg" name="defneAvg" value={userInputs.defneAvg} onChange={handleInputChange} disabled={isCorrect}
                    className="mt-1 w-full text-center text-xl p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500"
                />
            </div>
             <div>
                <label htmlFor="duruAvg" className="block text-md font-medium text-slate-700">
                    b) Duru'nun harcadığı günlük para miktarının aritmetik ortalaması?
                </label>
                <input
                    type="text" id="duruAvg" name="duruAvg" value={userInputs.duruAvg} onChange={handleInputChange} disabled={isCorrect}
                    className="mt-1 w-full text-center text-xl p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500"
                />
            </div>
            <div>
                <label htmlFor="defneSavings" className="block text-md font-medium text-slate-700">
                    c) Defne'nin haftanın sonunda biriktirdiği para miktarı?
                </label>
                <input
                    type="text" id="defneSavings" name="defneSavings" value={userInputs.defneSavings} onChange={handleInputChange} disabled={isCorrect}
                    className="mt-1 w-full text-center text-xl p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500"
                />
            </div>
             <div>
                <label htmlFor="duruSavings" className="block text-md font-medium text-slate-700">
                    d) Duru'nun haftanın sonunda biriktirdiği para miktarı?
                </label>
                <input
                    type="text" id="duruSavings" name="duruSavings" value={userInputs.duruSavings} onChange={handleInputChange} disabled={isCorrect}
                    className="mt-1 w-full text-center text-xl p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500"
                />
            </div>
          </div>
        </section>

        <footer className="mt-4">
          <button
            onClick={handleCheckAnswer}
            disabled={isCorrect}
            className="w-full bg-indigo-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none"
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

export default M02Q06;