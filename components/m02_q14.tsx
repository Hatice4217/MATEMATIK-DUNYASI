import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
    message: string;
    type: FeedbackType;
}

interface M02Q14Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

interface Problem {
    text: string;
    answer: number;
}

const M02Q14 = ({ onGoHome, moduleNumber, questionNumber }: M02Q14Props) => {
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
                template: (names: string[], values: number[], item: string) => `${names[0]}'in ${values[0]} ${item}, ${names[1]}'in ${values[1]} ${item} ve ${names[2]}'in ${values[2]} ${item} vardır. Bu üç arkadaşın ortalama kaç ${item} vardır?`,
                items: ['kalemi', 'kitabı', 'bilyesi', 'cevizi'],
                count: 3
            },
            {
                template: (names: string[], values: number[], item: string) => `${names[0]} ${values[0]} kg, ${names[1]} ${values[1]} kg, ${names[2]} ${values[2]} kg ve ${names[3]} ${values[3]} kg ağırlığındadır. Bu dört kişinin ağırlıklarının ortalaması kaç kg'dır?`,
                items: [''], // item not used in template directly but needed for structure
                count: 4
            }
        ];

        const namesList = ['Ali', 'Ayşe', 'Mehmet', 'Zeynep', 'Can', 'Elif', 'Burak', 'Selin'];
        // Shuffle names
        const shuffledNames = [...namesList].sort(() => Math.random() - 0.5);

        const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];
        const count = scenario.count;
        const item = scenario.items[Math.floor(Math.random() * scenario.items.length)];

        // Generate numbers such that sum is divisible by count
        let values: number[] = [];
        let sum = 0;
        for (let i = 0; i < count - 1; i++) {
            const val = Math.floor(Math.random() * 20) + 10; // 10-30
            values.push(val);
            sum += val;
        }

        const remainder = sum % count;
        const needed = remainder === 0 ? 0 : count - remainder;
        let lastVal = needed;
        while (lastVal < 10 || Math.random() < 0.5 && lastVal < 30) {
            lastVal += count;
        }
        values.push(lastVal);
        sum += lastVal;

        const answer = sum / count;
        const text = scenario.template(shuffledNames.slice(0, count), values, item);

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

        updateStats('module29', isSuccess);
        const newBadges = processAnswer('module29', isSuccess, currentAttempts, startTime, Date.now());
        if (newBadges.length > 0) {
            setEarnedBadges(newBadges);
        }

        if (isSuccess) {
            setFeedback({ message: 'Tebrikler! Doğru hesapladın.', type: 'success' });
            setIsCorrect(true);
            setTimeout(() => {
                generateNewProblem();
            }, 2000);
        } else {
            setFeedback({ message: 'İpucu: Tüm değerleri toplayıp kişi sayısına bölmelisin.', type: 'hint' });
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

                <section className="mb-8 bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                    <p className="text-xl text-slate-800 text-center leading-relaxed font-medium">
                        {problem.text}
                    </p>
                </section>

                <section className="space-y-4 bg-slate-50 p-6 rounded-xl">
                    <div>
                        <label htmlFor="answer" className="block text-center text-lg font-medium text-slate-700 mb-3">
                            Cevap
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

export default M02Q14;
