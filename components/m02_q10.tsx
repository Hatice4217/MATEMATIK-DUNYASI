import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
    message: string;
    type: FeedbackType;
}

interface M02Q10Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

interface Problem {
    numbers: (number | null)[]; // One will be null
    mean: number;
    answer: number;
}

const M02Q10 = ({ onGoHome, moduleNumber, questionNumber }: M02Q10Props) => {
    const [problem, setProblem] = useState<Problem | null>(null);
    const [userInput, setUserInput] = useState('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [startTime, setStartTime] = useState<number>(0);
    const [attempts, setAttempts] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

    const generateNewProblem = useCallback(() => {
        // Generate 5 numbers
        let nums: number[] = [];
        let sum = 0;

        for (let i = 0; i < 4; i++) {
            const n = Math.floor(Math.random() * 50) + 5;
            nums.push(n);
            sum += n;
        }

        // 5th number logic to ensure integer mean
        const remainder = sum % 5;
        const needed = remainder === 0 ? 0 : 5 - remainder;
        let fifthNum = needed;
        while (fifthNum < 5 || Math.random() < 0.5 && fifthNum < 40) {
            fifthNum += 5;
        }
        nums.push(fifthNum);
        sum += fifthNum;
        const mean = sum / 5;

        // Hide one number (the last one for simplicity in logic, but shuffle display)
        const answer = fifthNum;

        // Shuffle the array for display so the missing one isn't always last
        let displayNums: (number | null)[] = [...nums];
        // We want to hide the one we just added (fifthNum) or any other? 
        // Actually it doesn't matter which one is hidden.
        // Let's just hide a random index.
        const hiddenIndex = Math.floor(Math.random() * 5);
        const actualAnswer = displayNums[hiddenIndex] as number;
        displayNums[hiddenIndex] = null;

        setProblem({ numbers: displayNums, mean, answer: actualAnswer });
        setUserInput('');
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
        if (/^\d*$/.test(value)) {
            setUserInput(value);
        }
    };

    const handleCheckAnswer = () => {
        if (userInput === '') {
            setFeedback({ message: 'Lütfen bir cevap girin.', type: 'error' });
            return;
        }
        if (!problem) return;

        setAttempts(prev => prev + 1);
        const currentAttempts = attempts + 1;

        const userAnswer = parseInt(userInput, 10);
        const isSuccess = userAnswer === problem.answer;

        updateStats('module25', isSuccess);
        const newBadges = processAnswer('module25', isSuccess, currentAttempts, startTime, Date.now());
        if (newBadges.length > 0) {
            setEarnedBadges(newBadges);
        }

        if (isSuccess) {
            setFeedback({ message: 'Tebrikler! Doğru buldun.', type: 'success' });
            setIsCorrect(true);
            setTimeout(() => {
                generateNewProblem();
            }, 2000);
        } else {
            setFeedback({ message: `İpucu: Ortalama ${problem.mean} olduğuna göre sayıların toplamı ${problem.mean * 5} olmalı.`, type: 'hint' });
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
                    className="text-indigo-600 hover:text-indigo-800 font-semibold flex items-center transition mb-4 group"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                    <span>Geri Dön</span>
                </button>
                <header className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
                    <p className="text-slate-500 mt-2">Aşağıdaki sayıların aritmetik ortalaması <span className="font-bold text-indigo-600">{problem.mean}</span> ise soru işareti yerine hangi sayı gelmelidir?</p>
                </header>

                <section className="mb-8 flex justify-center">
                    <div className="flex gap-3 sm:gap-4 flex-wrap justify-center">
                        {problem.numbers.map((num, idx) => (
                            <div key={idx} className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-xl sm:text-2xl font-bold shadow-md border-2 ${num === null ? 'bg-orange-100 text-orange-600 border-orange-200' : 'bg-indigo-100 text-indigo-700 border-indigo-200'}`}>
                                {num === null ? '?' : num}
                            </div>
                        ))}
                    </div>
                </section>

                <section className="space-y-4 bg-slate-50 p-6 rounded-xl">
                    <div>
                        <label htmlFor="answer" className="block text-center text-lg font-medium text-slate-700 mb-3">
                            Eksik Sayı
                        </label>
                        <input
                            type="text"
                            id="answer"
                            name="answer"
                            value={userInput}
                            onChange={handleInputChange}
                            disabled={isCorrect}
                            className="w-full text-center text-2xl p-3 border-2 border-slate-300 rounded-lg shadow-sm focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 transition outline-none"
                            placeholder="?"
                        />
                    </div>
                </section>

                <footer className="mt-6">
                    <button
                        onClick={handleCheckAnswer}
                        disabled={isCorrect}
                        className="w-full bg-indigo-600 text-white font-bold text-lg py-3 px-4 rounded-xl shadow-lg hover:bg-indigo-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 transition-all transform hover:-translate-y-1 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                    >
                        {isCorrect ? 'Harika!' : 'Kontrol Et'}
                    </button>
                    <div className={`mt-4 p-4 border-l-4 rounded-r-lg text-center transition-all duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0 translate-y-2'}`}>
                        {feedback?.message || '...'}
                    </div>
                </footer>
            </div>
        </>
    );
};

export default M02Q10;
