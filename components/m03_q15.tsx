import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
    message: string;
    type: FeedbackType;
}

interface M03Q15Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

interface Problem {
    price: number;
    hamzaDownPaymentRate: number; // a
    pinarDownPaymentRate: number; // b
    hamzaInstallments: number; // c
    pinarInstallments: number; // d
    answer: number;
}

const gcd = (a: number, b: number): number => {
    return b === 0 ? a : gcd(b, a % b);
};

const lcm = (a: number, b: number): number => {
    return (a * b) / gcd(a, b);
};

const M03Q15 = ({ onGoHome, moduleNumber, questionNumber }: M03Q15Props) => {
    const [problem, setProblem] = useState<Problem | null>(null);
    const [userInput, setUserInput] = useState('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [startTime, setStartTime] = useState<number>(0);
    const [attempts, setAttempts] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

    const generateNewProblem = useCallback(() => {
        // Generate a and b: multiples of 5, between 10 and 90
        const hamzaDownPaymentRate = (Math.floor(Math.random() * 17) + 2) * 5; // 10 to 90
        let pinarDownPaymentRate = (Math.floor(Math.random() * 17) + 2) * 5; // 10 to 90

        // Ensure they are different for variety, though not strictly required by prompt
        while (pinarDownPaymentRate === hamzaDownPaymentRate) {
            pinarDownPaymentRate = (Math.floor(Math.random() * 17) + 2) * 5;
        }

        // Generate c and d: between 2 and 6
        const hamzaInstallments = Math.floor(Math.random() * 5) + 2; // 2 to 6
        let pinarInstallments = Math.floor(Math.random() * 5) + 2; // 2 to 6

        // Ensure different installments for variety
        while (pinarInstallments === hamzaInstallments) {
            pinarInstallments = Math.floor(Math.random() * 5) + 2;
        }

        // Calculate X (Price)
        // We need X such that:
        // (X * (100 - a) / 100) / c is integer
        // (X * (100 - b) / 100) / d is integer
        // This simplifies to X being a multiple of 100 * LCM(c, d) works easily.
        // Let's use a multiplier to get a realistic phone price (e.g., 10000 - 50000)

        const base = lcm(hamzaInstallments, pinarInstallments) * 100;
        const minMultiplier = Math.ceil(10000 / base);
        const maxMultiplier = Math.floor(50000 / base);
        const multiplier = Math.floor(Math.random() * (maxMultiplier - minMultiplier + 1)) + minMultiplier;

        const price = base * multiplier;

        // Calculate Answer
        const hamzaRemaining = price * (100 - hamzaDownPaymentRate) / 100;
        const hamzaInstallmentAmount = hamzaRemaining / hamzaInstallments;

        const pinarRemaining = price * (100 - pinarDownPaymentRate) / 100;
        const pinarInstallmentAmount = pinarRemaining / pinarInstallments;

        const answer = Math.abs(hamzaInstallmentAmount - pinarInstallmentAmount);

        setProblem({
            price,
            hamzaDownPaymentRate,
            pinarDownPaymentRate,
            hamzaInstallments,
            pinarInstallments,
            answer
        });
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
            setFeedback({ message: 'Lütfen cevabınızı girin.', type: 'error' });
            return;
        }
        if (!problem) return;

        setAttempts(prev => prev + 1);
        const currentAttempts = attempts + 1;

        const userAnswer = parseInt(userInput, 10);
        const isSuccess = userAnswer === problem.answer;

        updateStats('module3_q15', isSuccess); // Using a unique ID for this question
        const newBadges = processAnswer('module3_q15', isSuccess, currentAttempts, startTime, Date.now());
        if (newBadges.length > 0) {
            setEarnedBadges(newBadges);
        }

        if (isSuccess) {
            setFeedback({ message: 'Tebrikler! Doğru cevap.', type: 'success' });
            setIsCorrect(true);
            setTimeout(() => {
                generateNewProblem();
            }, 2500);
        } else {
            setFeedback({ message: 'İpucu: Her birinin kalan borcunu ve taksit sayısını kullanarak aylık ödemelerini hesapla.', type: 'hint' });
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
                    className="text-teal-600 hover:text-teal-800 font-semibold flex items-center transition mb-4 group"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                    <span>Geri Dön</span>
                </button>
                <header className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
                </header>

                <section className="bg-slate-50 p-6 rounded-lg mb-6 shadow-inner">
                    <p className="text-slate-700 text-lg leading-relaxed mb-4">
                        Hamza ve Pınar aynı telefonu <span className="font-bold text-teal-700">{problem.price} TL</span>'ye alıyor.
                    </p>
                    <ul className="list-disc list-inside text-slate-700 text-lg mb-4 space-y-2">
                        <li>Hamza borcunun <span className="font-bold text-teal-700">%{problem.hamzaDownPaymentRate}</span>'unu peşin ödeyip kalanını <span className="font-bold text-teal-700">{problem.hamzaInstallments}</span> eşit taksitle,</li>
                        <li>Pınar ise borcunun <span className="font-bold text-teal-700">%{problem.pinarDownPaymentRate}</span>'ini peşin ödeyip kalanını <span className="font-bold text-teal-700">{problem.pinarInstallments}</span> eşit taksitle ödemek istiyor.</li>
                    </ul>
                    <p className="text-slate-800 font-semibold text-lg mt-4">
                        Buna göre iki arkadaşın ödeyeceği taksit tutarının pozitif farkı kaç liradır?
                    </p>
                </section>

                <section className="flex flex-col items-center space-y-4">
                    <input
                        type="text"
                        value={userInput}
                        onChange={handleInputChange}
                        disabled={isCorrect}
                        placeholder="Cevabınız"
                        className="w-48 text-center text-2xl p-3 border-2 border-slate-300 rounded-lg shadow-sm focus:ring-4 focus:ring-teal-200 focus:border-teal-500 transition-all"
                    />
                </section>

                <footer className="mt-8">
                    <button
                        onClick={handleCheckAnswer}
                        disabled={isCorrect}
                        className="w-full bg-teal-600 text-white font-bold text-lg py-4 px-6 rounded-xl shadow-lg hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 transition-transform transform hover:scale-[1.02] disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none active:scale-[0.98]"
                    >
                        {isCorrect ? 'Harika!' : 'Kontrol Et'}
                    </button>
                    <div className={`mt-4 p-4 border-l-4 rounded-r-lg text-center transition-all duration-500 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0 translate-y-2'}`}>
                        {feedback?.message || '...'}
                    </div>
                </footer>
            </div>
        </>
    );
};

export default M03Q15;
