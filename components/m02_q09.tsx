import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
    message: string;
    type: FeedbackType;
}

interface M02Q09Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

interface Problem {
    numbers: number[];
    removedNumber: number;
    initialMean: number;
    newMean: number;
    changeType: 'increase' | 'decrease' | 'unchanged';
    changeAmount: number;
}

const M02Q09 = ({ onGoHome, moduleNumber, questionNumber }: M02Q09Props) => {
    const [problem, setProblem] = useState<Problem | null>(null);
    const [userInputs, setUserInputs] = useState({ type: '', amount: '' });
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [startTime, setStartTime] = useState<number>(0);
    const [attempts, setAttempts] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

    const generateNewProblem = useCallback(() => {
        // 1. Generate 4 numbers with integer mean
        let nums4: number[] = [];
        let sum4 = 0;
        // We want mean to be integer, so sum must be divisible by 4
        // Let's pick a target mean first, say M1
        const targetMean1 = Math.floor(Math.random() * 40) + 20; // 20-60
        // Generate 3 random numbers around this mean
        for (let i = 0; i < 3; i++) {
            nums4.push(Math.floor(Math.random() * 20) + (targetMean1 - 10));
        }
        sum4 = nums4.reduce((a, b) => a + b, 0);
        // Calculate 4th number
        const num4 = (targetMean1 * 4) - sum4;
        nums4.push(num4);
        sum4 += num4;

        // 2. Generate 5th number such that new mean is also integer (or just nice)
        // Actually, problem says "If last number is removed".
        // So we start with 5 numbers.
        // Let's ensure the 5th number makes the total sum divisible by 5.
        // Current sum is sum4 (divisible by 4).
        // We need (sum4 + n5) % 5 == 0.
        // n5 % 5 == (5 - (sum4 % 5)) % 5.
        // Also we want n5 to be somewhat close to the others.

        let n5 = 0;
        let found = false;
        let attempts = 0;
        while (!found && attempts < 100) {
            n5 = Math.floor(Math.random() * 40) + 10;
            if ((sum4 + n5) % 5 === 0) {
                found = true;
            }
            attempts++;
        }

        // If we couldn't find one easily (unlikely), just force it
        if (!found) {
            const rem = sum4 % 5;
            const needed = rem === 0 ? 0 : 5 - rem;
            n5 = needed + 20; // arbitrary base
        }

        const allNums = [...nums4, n5];
        const sum5 = sum4 + n5;
        const mean5 = sum5 / 5;
        const mean4 = sum4 / 4; // This is guaranteed integer by step 1

        const diff = mean4 - mean5;
        let changeType: 'increase' | 'decrease' | 'unchanged' = 'unchanged';
        if (diff > 0) changeType = 'increase';
        else if (diff < 0) changeType = 'decrease';

        const changeAmount = Math.abs(diff);

        setProblem({
            numbers: allNums,
            removedNumber: n5,
            initialMean: mean5,
            newMean: mean4,
            changeType,
            changeAmount
        });

        setUserInputs({ type: '', amount: '' });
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
        if (name === 'amount') {
            if (/^\d*\.?\d*$/.test(value)) {
                setUserInputs(prev => ({ ...prev, [name]: value }));
            }
        } else {
            setUserInputs(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleCheckAnswer = () => {
        if (userInputs.type === '' || userInputs.amount === '') {
            setFeedback({ message: 'Lütfen tüm alanları doldurun.', type: 'error' });
            return;
        }
        if (!problem) return;

        setAttempts(prev => prev + 1);
        const currentAttempts = attempts + 1;

        const userAmount = parseFloat(userInputs.amount);
        const isTypeCorrect = userInputs.type === problem.changeType;
        const isAmountCorrect = Math.abs(userAmount - problem.changeAmount) < 0.01;

        const isSuccess = isTypeCorrect && isAmountCorrect;

        updateStats('module24', isSuccess);
        const newBadges = processAnswer('module24', isSuccess, currentAttempts, startTime, Date.now());
        if (newBadges.length > 0) {
            setEarnedBadges(newBadges);
        }

        if (isSuccess) {
            setFeedback({ message: 'Tebrikler! Doğru analiz.', type: 'success' });
            setIsCorrect(true);
            setTimeout(() => {
                generateNewProblem();
            }, 2000);
        } else {
            setFeedback({ message: 'İpucu: İlk ortalamayı ve son sayı çıkarıldıktan sonraki ortalamayı hesaplayıp farkına bak.', type: 'hint' });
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
                    <p className="text-slate-500 mt-2">
                        Aşağıdaki sayı listesinin <span className="font-bold text-red-600">en sonundaki</span> sayı ({problem.removedNumber}) çıkartılırsa aritmetik ortalama nasıl değişir?
                    </p>
                </header>

                <section className="mb-8 flex justify-center">
                    <div className="flex gap-3 sm:gap-4 flex-wrap justify-center bg-slate-100 p-6 rounded-xl">
                        {problem.numbers.map((num, idx) => {
                            const isLast = idx === problem.numbers.length - 1;
                            return (
                                <div key={idx} className={`text-2xl font-mono font-bold ${isLast ? 'text-red-500 line-through opacity-70' : 'text-slate-700'}`}>
                                    {num}{idx < problem.numbers.length - 1 ? ',' : ''}
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="space-y-4 bg-slate-50 p-6 rounded-xl">
                    <div className="flex flex-col gap-4 items-center justify-center">
                        <select
                            name="type"
                            value={userInputs.type}
                            onChange={handleInputChange}
                            disabled={isCorrect}
                            className="w-full sm:w-1/3 p-3 border-2 border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 text-lg"
                        >
                            <option value="">Seçiniz...</option>
                            <option value="increase">Artar</option>
                            <option value="decrease">Azalır</option>
                            <option value="unchanged">Değişmez</option>
                        </select>

                        <div className="flex items-center gap-2 w-full sm:w-1/3">
                            <input
                                type="text"
                                name="amount"
                                value={userInputs.amount}
                                onChange={handleInputChange}
                                disabled={isCorrect || userInputs.type === 'unchanged'}
                                className="w-full text-center text-xl p-3 border-2 border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500"
                                placeholder="Miktar"
                            />
                        </div>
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

export default M02Q09;
