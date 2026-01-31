import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
    message: string;
    type: FeedbackType;
}

interface M02Q13Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

interface DataPoint {
    label: string;
    value: number;
}

interface Problem {
    data: DataPoint[];
    question: string;
    answer: string; // Label of the correct answer
}

const M02Q13 = ({ onGoHome, moduleNumber, questionNumber }: M02Q13Props) => {
    const [problem, setProblem] = useState<Problem | null>(null);
    const [userInput, setUserInput] = useState('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [startTime, setStartTime] = useState<number>(0);
    const [attempts, setAttempts] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

    const generateNewProblem = useCallback(() => {
        const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
        const data: DataPoint[] = days.map(day => ({
            label: day,
            value: Math.floor(Math.random() * 15) + 15 // 15-30 degrees
        }));

        const values = data.map(d => d.value);
        const maxVal = Math.max(...values);
        const minVal = Math.min(...values);
        const sum = values.reduce((a, b) => a + b, 0);
        const mean = sum / values.length;

        const qType = Math.floor(Math.random() * 3);
        let question = '';
        let answer = '';

        // Ensure unique answers for simplicity if possible, or handle multiple correct answers?
        // For simplicity, let's pick questions that likely have single answers or just pick the first one found.

        if (qType === 0) {
            question = 'En sıcak gün hangisidir?';
            // If multiple max, pick any or require all? Let's just pick the first one that matches max
            answer = data.find(d => d.value === maxVal)?.label || '';
        } else if (qType === 1) {
            question = 'En soğuk gün hangisidir?';
            answer = data.find(d => d.value === minVal)?.label || '';
        } else {
            question = 'Hangi gün sıcaklık ortalamanın üzerindedir? (Birini seçin)';
            // Find any day above average
            const aboveAvg = data.filter(d => d.value > mean);
            if (aboveAvg.length > 0) {
                // We need to validate against ANY of them. 
                // But our current structure expects a single answer string.
                // Let's change logic: if user picks ANY correct one, it's correct.
                // For now, let's just store one correct answer, but in validation check if it's in the valid list.
                // Actually, let's simplify: "En sıcak gün" is safest.
                // Let's stick to max/min for now to avoid ambiguity in UI selection.
                question = 'En sıcak gün hangisidir?';
                answer = data.find(d => d.value === maxVal)?.label || '';
            } else {
                // If all equal (unlikely), fallback
                question = 'En sıcak gün hangisidir?';
                answer = data[0].label;
            }
        }

        // Let's try to make "Above Average" work.
        // We can store answer as a comma separated string of valid answers?
        // Or just change validation logic.
        // Let's stick to Max/Min for simplicity and robustness.

        // Actually, let's add "Hangi gün X derecedir?"
        if (Math.random() < 0.5) {
            const target = data[Math.floor(Math.random() * data.length)];
            // Check if unique
            const count = data.filter(d => d.value === target.value).length;
            if (count === 1) {
                question = `Hangi gün sıcaklık ${target.value} derecedir?`;
                answer = target.label;
            }
        }

        setProblem({ data, question, answer });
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

        updateStats('module28', isSuccess);
        const newBadges = processAnswer('module28', isSuccess, currentAttempts, startTime, Date.now());
        if (newBadges.length > 0) {
            setEarnedBadges(newBadges);
        }

        if (isSuccess) {
            setFeedback({ message: 'Tebrikler! Doğru cevap.', type: 'success' });
            setIsCorrect(true);
            setTimeout(() => {
                generateNewProblem();
            }, 2000);
        } else {
            setFeedback({ message: 'İpucu: Tablodaki değerleri dikkatlice incele.', type: 'hint' });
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
                    <p className="text-slate-500 mt-2 text-lg">{problem.question}</p>
                </header>

                <section className="mb-8 flex justify-center">
                    <div className="bg-slate-50 p-4 rounded-lg shadow-inner w-full max-w-[764px]">
                        <table className="w-full border-collapse">
                            <thead className="bg-slate-200">
                                <tr>
                                    <th className="p-3 font-semibold text-slate-800 border-b-2 border-slate-300 text-left">Gün</th>
                                    <th className="p-3 font-semibold text-slate-800 border-b-2 border-slate-300 text-right">Sıcaklık (°C)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {problem.data.map((item, index) => (
                                    <tr key={index} className="border-b border-slate-200 last:border-0 hover:bg-slate-100 transition">
                                        <td className="p-3 text-slate-700">{item.label}</td>
                                        <td className="p-3 text-right font-mono font-bold text-indigo-600">{item.value}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="space-y-4 bg-slate-50 p-6 rounded-xl">
                    <div className="grid grid-cols-2 gap-3">
                        {problem.data.map((item) => (
                            <button
                                key={item.label}
                                onClick={() => handleOptionSelect(item.label)}
                                className={`p-3 rounded-lg font-medium transition-all ${userInput === item.label ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-700 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'}`}
                            >
                                {item.label}
                            </button>
                        ))}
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

export default M02Q13;
