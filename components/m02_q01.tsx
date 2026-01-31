import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M02Q01Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface ProblemData {
  session: string;
  viewers: number;
}

interface Problem {
  data: ProblemData[];
  answerA: number; // total
  answerB: string; // min session
  answerC: string; // max session
  answerD: number; // 14:00 vs 12:00 difference
}

const M02Q01 = ({ onGoHome, moduleNumber, questionNumber }: M02Q01Props) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInputs, setUserInputs] = useState({ a: '', b: '', c: '', d: '' });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

  const generateNewProblem = useCallback(() => {
    const sessionTimes = ["10:00", "12:00", "14:00", "16:00", "18:00", "20:00"];
    
    const possibleCounts = [25, 30, 35, 40, 45, 50, 55, 60, 65];

    for (let i = possibleCounts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [possibleCounts[i], possibleCounts[j]] = [possibleCounts[j], possibleCounts[i]];
    }

    const viewerCounts = possibleCounts.slice(0, 6);

    const data: ProblemData[] = sessionTimes.map((session, index) => ({
      session,
      viewers: viewerCounts[index]
    }));

    const totalViewers = viewerCounts.reduce((sum, count) => sum + count, 0);
    const minViewers = Math.min(...viewerCounts);
    const maxViewers = Math.max(...viewerCounts);
    
    const minSession = data.find(d => d.viewers === minViewers)?.session || '';
    const maxSession = data.find(d => d.viewers === maxViewers)?.session || '';
    
    const viewersAt12 = data.find(d => d.session === "12:00")!.viewers;
    const viewersAt14 = data.find(d => d.session === "14:00")!.viewers;
    const difference = viewersAt14 - viewersAt12;

    setProblem({
      data,
      answerA: totalViewers,
      answerB: minSession,
      answerC: maxSession,
      answerD: Math.abs(difference)
    });

    setUserInputs({ a: '', b: '', c: '', d: '' });
    setFeedback(null);
    setIsCorrect(false);
    setAttempts(0);
    setStartTime(Date.now());
    setEarnedBadges([]);
  }, []);

  useEffect(() => {
    generateNewProblem();
  }, [generateNewProblem]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === 'a' || name === 'd') {
      if (/^\d*$/.test(value)) {
        setUserInputs(prev => ({ ...prev, [name]: value }));
      }
    } else {
      setUserInputs(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCheckAnswer = () => {
    if (userInputs.a === '' || userInputs.b === '' || userInputs.c === '' || userInputs.d === '') {
      setFeedback({ message: 'Lütfen tüm soruları cevaplayın.', type: 'error' });
      return;
    }
    if (!problem) return;
    
    setAttempts(prev => prev + 1);
    const currentAttempts = attempts + 1;

    const userAnswerA = parseInt(userInputs.a, 10);
    const userAnswerD = parseInt(userInputs.d, 10);

    const isSuccess = userAnswerA === problem.answerA && userInputs.b === problem.answerB && userInputs.c === problem.answerC && userAnswerD === problem.answerD;
    
    updateStats('module16', isSuccess);
    const newBadges = processAnswer('module16', isSuccess, currentAttempts, startTime, Date.now());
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
      setFeedback({ message: 'İpucu: Cevaplarını kontrol et. Grafiği dikkatlice incelediğinden emin ol.', type: 'hint' });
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
  
  const BarChart = ({ data }: { data: ProblemData[] }) => {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    return (
        <div className="bg-slate-50 p-4 rounded-lg h-64">
            <div className="h-full w-full grid grid-cols-6 items-stretch border-b border-slate-300 relative">
                <div className="absolute inset-0 z-0">
                    {Array.from({length: 7}, (_, i) => (i + 1) * 10).map(label => (
                        <div key={`line-${label}`}
                            className="absolute w-full border-t border-dashed border-slate-200"
                            style={{ bottom: `${(label / 70) * 100}%` }}
                        ></div>
                    ))}
                </div>

                <div className="col-span-6 grid grid-cols-6 gap-2 items-end">
                  {data.map((item, index) => {
                      const barHeightPercent = (item.viewers / 70) * 100;
                      const isHovered = hoveredIndex === index;
                      const isTallBar = barHeightPercent > 18;

                      return (
                          <div key={index}
                              className="flex flex-col items-center justify-end h-full w-full relative"
                              onMouseEnter={() => setHoveredIndex(index)}
                              onMouseLeave={() => setHoveredIndex(null)}
                          >
                               <div
                                  className={`absolute w-full text-center text-xs sm:text-sm font-bold pointer-events-none transition-colors duration-200 ${
                                      isTallBar 
                                          ? 'text-white/90' 
                                          : (isHovered ? 'text-indigo-800' : 'text-slate-700')
                                  }`}
                                  style={{
                                      bottom: isTallBar 
                                          ? `calc(${barHeightPercent}% - 1.5rem)`
                                          : `calc(${barHeightPercent}% + 0.25rem)`
                                  }}
                              >
                                  {item.viewers}
                              </div>

                              <div
                                  className={`w-full transition-all duration-200 rounded-t-md ${isHovered ? 'bg-indigo-700' : 'bg-indigo-500'}`}
                                  style={{ height: `${barHeightPercent}%` }}
                              ></div>
                          </div>
                      );
                  })}
                </div>

                <div className="absolute -bottom-5 left-0 right-0 grid grid-cols-6">
                   {data.map(item => (
                       <span key={item.session} className="text-sm font-bold text-slate-700 text-center">{item.session}</span>
                   ))}
                </div>
            </div>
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
            className="text-indigo-600 hover:text-indigo-800 font-semibold flex items-center transition mb-4 group"
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
             <span>Geri Dön</span>
          </button>
        <header className="text-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
          <p className="text-slate-500 mt-1">Grafiği inceleyerek soruları cevapla.</p>
        </header>
        
        <section className="mb-6">
            <h2 className="text-xl font-semibold text-center text-slate-800 mb-2">Sinema Seyirci Sayıları</h2>
            <BarChart data={problem.data} />
        </section>
        
        <section className="space-y-4 bg-slate-50 p-4 rounded-lg">
            <div className="space-y-4 pt-4">
                <div>
                    <label htmlFor="answerA" className="block text-md font-medium text-slate-800 mb-1">
                        a) Gün boyu toplam izleyici sayısı kaç olmuştur?
                    </label>
                    <input
                      type="text"
                      id="answerA"
                      name="a"
                      value={userInputs.a}
                      onChange={handleInputChange}
                      disabled={isCorrect}
                      className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900"
                    />
                </div>
                 <div>
                    <label htmlFor="answerB" className="block text-md font-medium text-slate-800 mb-1">
                       b) En az hangi saatte izleyici gelmiştir?
                    </label>
                    <select
                      id="answerB"
                      name="b"
                      value={userInputs.b}
                      onChange={handleInputChange}
                      disabled={isCorrect}
                      className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900"
                    >
                        <option value="">Seans seçin...</option>
                        {problem.data.map(d => <option key={d.session} value={d.session}>{d.session}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="answerC" className="block text-md font-medium text-slate-800 mb-1">
                       c) En fazla hangi saatte izleyici gelmiştir?
                    </label>
                     <select
                      id="answerC"
                      name="c"
                      value={userInputs.c}
                      onChange={handleInputChange}
                      disabled={isCorrect}
                      className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900"
                    >
                        <option value="">Seans seçin...</option>
                        {problem.data.map(d => <option key={d.session} value={d.session}>{d.session}</option>)}
                    </select>
                </div>
                <div>
                  <label htmlFor="answerD" className="block text-md font-medium text-slate-800 mb-1">
                    d) Saat 14.00'teki izleyici sayısı, saat 12.00'ye göre kaç kişi artmış veya azalmıştır?
                  </label>
                  <input
                    type="text"
                    id="answerD"
                    name="d"
                    value={userInputs.d}
                    onChange={handleInputChange}
                    disabled={isCorrect}
                    className="w-full text-center text-lg p-2 border-2 border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900"
                    placeholder="Örn: 20"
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
          <div className={`mt-2 p-3 border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0'}`}>
            {feedback?.message || '...'}
          </div>
        </footer>
      </div>
    </>
  );
};

export default M02Q01;
