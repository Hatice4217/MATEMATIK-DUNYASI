import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
    message: string;
    type: FeedbackType;
}

interface M02Q12Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

interface Problem {
    groupA: number[];
    groupB: number[];
    questionType: 'higher_mean' | 'lower_range';
    answer: 'A' | 'B' | 'Equal';
}

const M02Q12 = ({ onGoHome, moduleNumber, questionNumber }: M02Q12Props) => {
    const [problem, setProblem] = useState<Problem | null>(null);
    const [userInput, setUserInput] = useState('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [startTime, setStartTime] = useState<number>(0);
    const [attempts, setAttempts] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

    const generateNewProblem = useCallback(() => {
        const generateGroup = () => Array.from({ length: 5 }, () => Math.floor(Math.random() * 20) + 70); // 70-90 scores

        let groupA = generateGroup();
        let groupB = generateGroup();

        // Ensure they are not identical in stats to avoid ambiguity or make it interesting
        // But 'Equal' is a valid answer too.

        const mean = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
        const range = (arr: number[]) => Math.max(...arr) - Math.min(...arr);

        const meanA = mean(groupA);
        const meanB = mean(groupB);
        const rangeA = range(groupA);
        const rangeB = range(groupB);

        const questionType = Math.random() < 0.5 ? 'higher_mean' : 'lower_range';
        let answer: 'A' | 'B' | 'Equal' = 'Equal';

        if (questionType === 'higher_mean') {
            if (meanA > meanB) answer = 'A';
            else if (meanB > meanA) answer = 'B';
        } else {
            // Lower range means more consistent
            if (rangeA < rangeB) answer = 'A';
            else if (rangeB < rangeA) answer = 'B';
        }

        setProblem({ groupA, groupB, questionType, answer });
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

    const handleOptionSelect = (option: string) => {
        setUserInput(option);
    };

    const handleCheckAnswer = () => {
        if (userInput === '') {
            setFeedback({ message: 'Lütfen bir seçim yapın.', type: 'error' });
            return;
        }
        if (!problem) return;

        setAttempts(prev => prev + 1);
        const currentAttempts = attempts + 1;

        const isSuccess = userInput === problem.answer;

        updateStats('module27', isSuccess);
        const newBadges = processAnswer('module27', isSuccess, currentAttempts, startTime, Date.now());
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
            const hint = problem.questionType === 'higher_mean'
                ? 'Ortalamaları hesaplayıp karşılaştır.'
                : 'Açıklıkları (En büyük - En küçük) hesaplayıp karşılaştır. Daha küçük açıklık daha tutarlı demektir.';
            setFeedback({ message: `İpucu: ${hint}`, type: 'hint' });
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
                    <p className="text-slate-500 mt-2 text-lg">
                        {problem.questionType === 'higher_mean'
                            ? 'Hangi grubun not ortalaması daha yüksektir?'
                            : 'Hangi grubun notları daha tutarlıdır (açıklığı daha azdır)?'}
                    </p>
                </header>

                <section className="mb-8 grid grid-cols-1 gap-6">
                    <div className="bg-blue-50 p-4 rounded-xl border-2 border-blue-100">
                        <h3 className="text-xl font-bold text-blue-800 mb-3 text-center">A Grubu</h3>
                        <div className="flex flex-wrap gap-2 justify-center">
                            {problem.groupA.map((num, idx) => (
                                <span key={idx} className="bg-white px-3 py-1 rounded-lg shadow-sm text-blue-600 font-mono font-bold border border-blue-200">{num}</span>
                            ))}
                        </div>
                    </div>
                    <div className="bg-pink-50 p-4 rounded-xl border-2 border-pink-100">
                        <h3 className="text-xl font-bold text-pink-800 mb-3 text-center">B Grubu</h3>
                        <div className="flex flex-wrap gap-2 justify-center">
                            {problem.groupB.map((num, idx) => (
                                <span key={idx} className="bg-white px-3 py-1 rounded-lg shadow-sm text-pink-600 font-mono font-bold border border-pink-200">{num}</span>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="space-y-4 bg-slate-50 p-6 rounded-xl flex justify-center gap-4">
                    <button
                        onClick={() => handleOptionSelect('A')}
                        className={`px-6 py-3 rounded-xl font-bold text-lg transition-all transform hover:scale-105 ${userInput === 'A' ? 'bg-blue-600 text-white ring-4 ring-blue-300' : 'bg-white text-blue-600 border-2 border-blue-200 hover:border-blue-400'}`}
                    >
                        A Grubu
                    </button>
                    <button
                        onClick={() => handleOptionSelect('B')}
                        className={`px-6 py-3 rounded-xl font-bold text-lg transition-all transform hover:scale-105 ${userInput === 'B' ? 'bg-pink-600 text-white ring-4 ring-pink-300' : 'bg-white text-pink-600 border-2 border-pink-200 hover:border-pink-400'}`}
                    >
                        B Grubu
                    </button>
                    <button
                        onClick={() => handleOptionSelect('Equal')}
                        className={`px-6 py-3 rounded-xl font-bold text-lg transition-all transform hover:scale-105 ${userInput === 'Equal' ? 'bg-slate-600 text-white ring-4 ring-slate-300' : 'bg-white text-slate-600 border-2 border-slate-200 hover:border-slate-400'}`}
                    >
                        Eşit
                    </button>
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

export default M02Q12;
