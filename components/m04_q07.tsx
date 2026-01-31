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

interface M04Q07Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

const gcd = (a: number, b: number): number => {
    return b === 0 ? a : gcd(b, a % b);
};

const lcm = (a: number, b: number): number => {
    return (a * b) / gcd(a, b);
};

const lcm3 = (a: number, b: number, c: number): number => {
    return lcm(a, lcm(b, c));
};

const M04Q07 = ({ onGoHome, moduleNumber, questionNumber }: M04Q07Props) => {
    const [values, setValues] = useState<{ a: number, b: number, c: number }>({ a: 2, b: 3, c: 4 });
    const [correctAnswer, setCorrectAnswer] = useState<number>(0);
    const [userInput, setUserInput] = useState<string>('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [attempts, setAttempts] = useState<number>(0);
    const [startTime, setStartTime] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
    const [levelUpInfo, setLevelUpInfo] = useState<{ level: number; name: string } | null>(null);

    const generateNewProblem = useCallback(() => {
        // Generate distinct integers a, b, c between 2 and 10
        const range = Array.from({ length: 9 }, (_, i) => i + 2); // [2, 3, ..., 10]
        const shuffled = range.sort(() => Math.random() - 0.5);
        const a = shuffled[0];
        const b = shuffled[1];
        const c = shuffled[2];

        setValues({ a, b, c });

        // Correct answer logic: lcm(a, b, c) / a
        const l = lcm3(a, b, c);
        const ans = l / a;
        setCorrectAnswer(ans);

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

        const levelUpResult = updateStats('module52', isSuccess);
        if (levelUpResult?.leveledUp) {
            setLevelUpInfo({ level: levelUpResult.newLevel, name: levelUpResult.moduleName });
        }
        const newBadges = processAnswer('module52', isSuccess, currentAttempts, startTime, Date.now());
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
                    <p className="text-slate-500 mt-2 text-lg">Bir voleybol maçında üç oyuncunun smaçlarını puana dönüştürme sıklıkları tabloda verilmiştir. Buna göre Defne'nin smaç adedi en az kaçtır?</p>
                </header>

                <section className="mb-8 flex justify-center items-center">
                    <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm w-full max-w-md">
                        <table className="w-full text-lg text-left text-slate-500">
                            <thead className="text-sm text-slate-700 uppercase bg-slate-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Oyuncu</th>
                                    <th scope="col" className="px-6 py-3">Göreli Sıklık</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="bg-white border-b hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">Defne</td>
                                    <td className="px-6 py-4">1/{values.a}</td>
                                </tr>
                                <tr className="bg-white border-b hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">Duru</td>
                                    <td className="px-6 py-4">1/{values.b}</td>
                                </tr>
                                <tr className="bg-white hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">Ayşe</td>
                                    <td className="px-6 py-4">1/{values.c}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="space-y-6 px-4 pt-4 pb-4 flex justify-center">
                    <div className="w-full max-w-xs">
                        <label htmlFor="answer" className="block text-xl font-medium text-slate-800 mb-2 text-center">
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

export default M04Q07;
