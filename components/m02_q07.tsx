import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M02Q07Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface CareerData {
    name: string;
    count: number;
}

interface Problem {
  careers: string[];
  girlData: CareerData[];
  boyData: CareerData[];
  answerMost: string;
  answerLeast: string;
}

const CAREERS = ["Doktor", "Mühendis", "Öğretmen", "Sanatçı", "Sporcu", "Avukat"];

const M02Q07 = ({ onGoHome, moduleNumber, questionNumber }: M02Q07Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInputs, setUserInputs] = useState({ most: '', least: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    let girlData: CareerData[] = [];
    let boyData: CareerData[] = [];
    let totals: { [key: string]: number } = {};
    let answerMost = '';
    let answerLeast = '';

    while (true) {
        // Reset data for each attempt inside the loop
        girlData = [];
        boyData = [];
        totals = {};

        CAREERS.forEach(career => {
            const girlCount = Math.floor(Math.random() * 30) + 1; // 1 to 30
            const boyCount = Math.floor(Math.random() * 30) + 1; // 1 to 30
            girlData.push({ name: career, count: girlCount });
            boyData.push({ name: career, count: boyCount });
            totals[career] = girlCount + boyCount;
        });

        const totalValues = Object.values(totals);
        const maxCount = Math.max(...totalValues);
        const minCount = Math.min(...totalValues);

        const isMaxUnique = totalValues.filter(v => v === maxCount).length === 1;
        const isMinUnique = totalValues.filter(v => v === minCount).length === 1;

        if (isMaxUnique && isMinUnique) {
            // Find the unique max and min career names
            for (const career in totals) {
                if (totals[career] === maxCount) {
                    answerMost = career;
                }
                if (totals[career] === minCount) {
                    answerLeast = career;
                }
            }
            break; // Exit the loop since we found a valid set
        }
    }
    
    setProblem({ careers: CAREERS, girlData, boyData, answerMost, answerLeast });
    setUserInputs({ most: '', least: '' });
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);

  const handleInputChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setUserInputs(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckAnswer = () => {
    if (userInputs.most === '' || userInputs.least === '') {
      setFeedback({ message: 'Lütfen tüm soruları cevaplayın.', type: 'error' });
      return;
    }
    if (!problem) return;
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const isSuccess = userInputs.most === problem.answerMost && userInputs.least === problem.answerLeast;
    
    updateStats('module22', isSuccess);
    const newBadges = processAnswer('module22', isSuccess, currentAttempts, startTime, Date.now());
    if (newBadges.length > 0) {
      setEarnedBadges(newBadges);
    }

    if (isSuccess) {
      setFeedback({ message: 'Tebrikler! Cevapların doğru.', type: 'success' });
      setIsCorrect(true);
      setTimeout(() => {
        generateNewProblem();
      }, 2000);
    } else {
      setFeedback({ message: 'İpucu: En çok ve en az istenen meslekleri bulmak için toplam öğrenci sayılarını kontrol et.', type: 'hint' });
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
  
  const CareerTable = ({ title, data }: { title: string, data: CareerData[] }) => (
    <div className="bg-slate-50 p-2 rounded-lg shadow-inner w-full">
        <h3 className="font-bold text-center text-slate-800 mb-2">{title}</h3>
        <table className="w-full border-collapse">
            <thead className="bg-yellow-200">
                <tr>
                    <th className="p-2 font-semibold text-yellow-800 text-left border-b-2 border-yellow-300">Meslekler</th>
                    <th className="p-2 font-semibold text-yellow-800 text-center border-b-2 border-yellow-300">Öğrenci Sayısı</th>
                </tr>
            </thead>
            <tbody>
                {data.map(({ name, count }) => (
                    <tr key={name} className="border-b border-yellow-200 last:border-0">
                        <td className="p-2 font-medium text-slate-700">{name}</td>
                        <td className="p-2 text-slate-600 text-center font-mono">{count}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
  );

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
        
        <section className="grid grid-cols-1 gap-4 mb-4">
            <CareerTable title="Kızların En Çok Sevdiği Meslekler" data={problem.girlData} />
            <CareerTable title="Erkeklerin En Çok Sevdiği Meslekler" data={problem.boyData} />
        </section>
        
        <section className="space-y-4 mt-4 bg-slate-50 p-4 rounded-lg">
          <p className="text-slate-700 text-center">Öğrencilerin gelecekte yapmak istedikleri meslekler tabloda verilmiştir. Buna göre:</p>
          <div className="grid grid-cols-1 gap-x-6 gap-y-4">
            <div>
                <label htmlFor="most" className="block text-md font-medium text-slate-700">
                    a) En çok istenen meslek hangisidir?
                </label>
                <select
                    id="most" name="most" value={userInputs.most} onChange={handleInputChange} disabled={isCorrect}
                    className="mt-1 w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500"
                >
                    <option value="">Seçiniz...</option>
                    {problem.careers.map(c => <option key={`most-${c}`} value={c}>{c}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="least" className="block text-md font-medium text-slate-700">
                    b) En az istenen meslek hangisidir?
                </label>
                 <select
                    id="least" name="least" value={userInputs.least} onChange={handleInputChange} disabled={isCorrect}
                    className="mt-1 w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500"
                >
                    <option value="">Seçiniz...</option>
                    {problem.careers.map(c => <option key={`least-${c}`} value={c}>{c}</option>)}
                </select>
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

export default M02Q07;