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

interface M04Q08Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

const isPrime = (num: number): boolean => {
    if (num <= 1) return false;
    for (let i = 2; i * i <= num; i++) {
        if (num % i === 0) return false;
    }
    return true;
};

const M04Q08 = ({ onGoHome, moduleNumber, questionNumber }: M04Q08Props) => {
    const [balls, setBalls] = useState<number[]>([]);
    const [correctAnswer, setCorrectAnswer] = useState<number>(0);
    const [userInput, setUserInput] = useState<string>('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [attempts, setAttempts] = useState<number>(0);
    const [startTime, setStartTime] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
    const [levelUpInfo, setLevelUpInfo] = useState<{ level: number; name: string } | null>(null);

    const generateNewProblem = useCallback(() => {
        // Generate numbers 1 to 12
        const range = Array.from({ length: 12 }, (_, i) => i + 1);

        // Fisher-Yates Shuffle
        for (let i = range.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [range[i], range[j]] = [range[j], range[i]];
        }

        setBalls(range);

        // Top 4 balls are indices 0, 1, 2, 3
        const topRow = range.slice(0, 4);
        const primeCount = topRow.filter(isPrime).length;
        setCorrectAnswer(primeCount);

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

        const levelUpResult = updateStats('module53', isSuccess);
        if (levelUpResult?.leveledUp) {
            setLevelUpInfo({ level: levelUpResult.newLevel, name: levelUpResult.moduleName });
        }
        const newBadges = processAnswer('module53', isSuccess, currentAttempts, startTime, Date.now());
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
                    <p className="text-slate-500 mt-2 text-lg">12 top içerisinde, en üstteki 4 top şeçildiğinde asal sayı gelme sıklığı kaçtır?</p>
                </header>

                <section className="mb-8 flex justify-center">
                    <div className="grid grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl shadow-inner">
                        {balls.map((num, index) => {
                            const isTopRow = index < 4;
                            return (
                                <div
                                    key={index}
                                    className={`
                                        w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-xl font-bold shadow-md transform transition-transform hover:scale-105
                                        ${isTopRow
                                            ? 'bg-gradient-to-br from-yellow-300 to-orange-400 text-white ring-4 ring-yellow-200 z-10 scale-110'
                                            : 'bg-white text-slate-700 border-2 border-slate-200'}
                                    `}
                                >
                                    {num}
                                </div>
                            );
                        })}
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

export default M04Q08;
