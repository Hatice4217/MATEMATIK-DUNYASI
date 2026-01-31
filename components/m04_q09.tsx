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

interface M04Q09Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

interface FoodItem {
    name: string;
    count: number;
}

const M04Q09 = ({ onGoHome, moduleNumber, questionNumber }: M04Q09Props) => {
    const [foods, setFoods] = useState<FoodItem[]>([]);
    const [correctAnswer, setCorrectAnswer] = useState<number>(0);
    const [userInput, setUserInput] = useState<string>('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [attempts, setAttempts] = useState<number>(0);
    const [startTime, setStartTime] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
    const [levelUpInfo, setLevelUpInfo] = useState<{ level: number; name: string } | null>(null);

    const generateNewProblem = useCallback(() => {
        const foodNames = ['Köfte', 'İskender', 'Börek', 'Lahmacun', 'Mantı'];

        const newFoods = foodNames.map(name => ({
            name,
            count: Math.floor(Math.random() * 7) + 1 // 1 to 7
        }));

        setFoods(newFoods);

        const total = newFoods.reduce((sum, item) => sum + item.count, 0);
        setCorrectAnswer(total);

        setUserInput('');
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
        const { value } = e.target;
        if (/^\d*$/.test(value)) {
            setUserInput(value);
        }
    };

    const handleCheckAnswer = () => {
        if (userInput === '') {
            setFeedback({ message: 'Lütfen bir cevap girin.', type: 'error' });
            return;
        }

        setAttempts(prev => prev + 1);
        const currentAttempts = attempts + 1;

        const userVal = parseInt(userInput, 10);
        const isSuccess = userVal === correctAnswer;

        const levelUpResult = updateStats('module54', isSuccess);
        if (levelUpResult?.leveledUp) {
            setLevelUpInfo({ level: levelUpResult.newLevel, name: levelUpResult.moduleName });
        }
        const newBadges = processAnswer('module54', isSuccess, currentAttempts, startTime, Date.now());
        if (newBadges.length > 0) {
            setEarnedBadges(newBadges);
        }

        if (isSuccess) {
            setFeedback({ message: 'Tebrikler! Doğru cevabı buldun.', type: 'success' });
            setIsCorrect(true);
            setTimeout(() => {
                generateNewProblem();
            }, 2000);
        } else {
            setFeedback({ message: "Yanlış cevap. Tekrar dene.", type: 'error' });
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
                <header className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
                    <p className="text-slate-500 mt-2 text-xl">Bir lokantada beş farklı yemek çıkmaktadır. Bir akşamda bu yemeklerin seçilme sıklığı tabloda verilmiştir. Buna göre o akşam kaç yemek pişirilmiştir?</p>
                </header>

                <section className="mb-8 flex justify-center">
                    <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm w-full max-w-md">
                        <table className="w-full text-xl text-left text-slate-500">
                            <thead className="text-lg text-slate-700 uppercase bg-slate-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Yemek</th>
                                    <th scope="col" className="px-6 py-3">Sıklık</th>
                                </tr>
                            </thead>
                            <tbody>
                                {foods.map((food, index) => (
                                    <tr key={index} className="bg-white border-b hover:bg-slate-50">
                                        <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{food.name}</td>
                                        <td className="px-6 py-4">{food.count}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="space-y-6 px-4 pt-4 pb-4 flex justify-center">
                    <div className="w-full max-w-xs">
                        <label htmlFor="answer" className="block text-2xl font-medium text-slate-800 mb-2 text-center">
                            Cevabınız:
                        </label>
                        <input
                            type="text"
                            id="answer"
                            value={userInput}
                            onChange={handleInputChange}
                            disabled={isCorrect}
                            className="w-full text-center text-2xl p-3 border-2 border-slate-300 rounded-xl shadow-sm focus:ring-4 focus:ring-green-200 focus:border-green-500 outline-none transition-all"
                            placeholder="?"
                        />
                    </div>
                </section>

                <footer className="mt-8">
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

export default M04Q09;
