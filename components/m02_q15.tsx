import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
    message: string;
    type: FeedbackType;
}

interface M02Q15Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

interface Problem {
    text: string;
    answer: number;
}

const M02Q15 = ({ onGoHome, moduleNumber, questionNumber }: M02Q15Props) => {
    const [problem, setProblem] = useState<Problem | null>(null);
    const [userInput, setUserInput] = useState('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [startTime, setStartTime] = useState<number>(0);
    const [attempts, setAttempts] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

    const generateNewProblem = useCallback(() => {
        const scenarios = [
            {
                template: (city: string, values: number[]) => `${city} ilinde bir hafta boyunca ölçülen sıcaklıklar şöyledir: ${values.join(', ')} derece. Bu sıcaklık değerlerinin açıklığı (aralığı) kaçtır?`,
                count: 7,
                min: 10,
                max: 35
            },
            {
                template: (store: string, values: number[]) => `Bir ${store} mağazasında satılan 5 farklı ürünün fiyatları şöyledir: ${values.join(', ')} TL. Bu fiyatların açıklığı kaçtır?`,
                count: 5,
                min: 50,
                max: 200
            }
        ];

        const cities = ['Ankara', 'İstanbul', 'İzmir', 'Antalya', 'Bursa'];
        const stores = ['kırtasiye', 'oyuncak', 'giyim', 'elektronik'];

        const scenarioIdx = Math.floor(Math.random() * scenarios.length);
        const scenario = scenarios[scenarioIdx];

        const location = scenarioIdx === 0
            ? cities[Math.floor(Math.random() * cities.length)]
            : stores[Math.floor(Math.random() * stores.length)];

        let values: number[] = [];
        for (let i = 0; i < scenario.count; i++) {
            values.push(Math.floor(Math.random() * (scenario.max - scenario.min)) + scenario.min);
        }

        const maxVal = Math.max(...values);
        const minVal = Math.min(...values);
        const answer = maxVal - minVal;
        const text = scenario.template(location, values);

        setProblem({ text, answer });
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

        updateStats('module30', isSuccess);
        const newBadges = processAnswer('module30', isSuccess, currentAttempts, startTime, Date.now());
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
            setFeedback({ message: 'İpucu: En büyük değerden en küçük değeri çıkarmalısın.', type: 'hint' });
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
                </header>

                <section className="mb-8 bg-pink-50 p-6 rounded-xl border border-pink-100">
                    <p className="text-xl text-slate-800 text-center leading-relaxed font-medium">
                        {problem.text}
                    </p>
                </section>

                <section className="space-y-4 bg-slate-50 p-6 rounded-xl">
                    <div>
                        <label htmlFor="answer" className="block text-center text-lg font-medium text-slate-700 mb-3">
                            Açıklık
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

export default M02Q15;
