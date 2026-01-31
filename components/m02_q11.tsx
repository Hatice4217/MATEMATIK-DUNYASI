import React, { useState, useEffect, useCallback } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
    message: string;
    type: FeedbackType;
}

interface M02Q11Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

interface Problem {
    scoresA: number[];
    scoresB: number[];
    meanA: number;
    meanB: number;
    answer: number;
}

const M02Q11 = ({ onGoHome, moduleNumber, questionNumber }: M02Q11Props) => {
    const [problem, setProblem] = useState<Problem | null>(null);
    const [userInput, setUserInput] = useState('');
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [startTime, setStartTime] = useState<number>(0);
    const [attempts, setAttempts] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);

    const generateNewProblem = useCallback(() => {
        // Generate 4 scores for Class A and Class B
        // Try to make the means integers or simple halves

        const generateScores = () => {
            let scores = [];
            let sum = 0;
            for (let i = 0; i < 3; i++) {
                const s = Math.floor(Math.random() * 40) + 50; // 50-90
                scores.push(s);
                sum += s;
            }
            // 4th score to make sum divisible by 4 (or 2 for .5)
            // Let's aim for integer mean
            const remainder = sum % 4;
            const needed = remainder === 0 ? 0 : 4 - remainder;
            let s4 = Math.floor(Math.random() * 10) * 4 + needed + 50;
            // Adjust to be in range
            while (s4 < 50 || s4 > 95) {
                s4 = Math.floor(Math.random() * 10) * 4 + needed + 50;
            }
            scores.push(s4);
            return scores;
        };

        const scoresA = generateScores();
        const scoresB = generateScores();

        const meanA = scoresA.reduce((a, b) => a + b, 0) / 4;
        const meanB = scoresB.reduce((a, b) => a + b, 0) / 4;

        const answer = Math.abs(meanA - meanB);

        setProblem({ scoresA, scoresB, meanA, meanB, answer });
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
        if (/^\d*\.?\d*$/.test(value)) {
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

        const userAnswer = parseFloat(userInput);
        const isSuccess = Math.abs(userAnswer - problem.answer) < 0.01;

        updateStats('module26', isSuccess);
        const newBadges = processAnswer('module26', isSuccess, currentAttempts, startTime, Date.now());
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
            setFeedback({ message: 'İpucu: Her iki sınıfın ortalamasını ayrı ayrı bulup farkını almalısın.', type: 'hint' });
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

    // Simple Line Chart Implementation
    const width = 500;
    const height = 220;
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const maxScore = 100;
    const minScore = 40;

    const getY = (score: number) => {
        return height - padding - ((score - minScore) / (maxScore - minScore)) * chartHeight;
    };

    const getX = (index: number) => {
        return padding + (index / 3) * chartWidth;
    };

    const pointsA = problem.scoresA.map((s, i) => `${getX(i)},${getY(s)}`).join(' ');
    const pointsB = problem.scoresB.map((s, i) => `${getX(i)},${getY(s)}`).join(' ');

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
                        Aşağıdaki grafikte A ve B sınıflarının 4 deneme sınavındaki net ortalamaları verilmiştir.
                        <br />
                        Buna göre iki sınıfın genel ortalamaları arasındaki farkın <b>pozitif değeri</b> kaçtır?
                    </p>
                </header>

                <section className="mb-8 flex justify-center overflow-x-auto">
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm w-full">
                        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
                            {/* Grid lines */}
                            {[40, 50, 60, 70, 80, 90, 100].map((val) => (
                                <g key={val}>
                                    <line
                                        x1={padding}
                                        y1={getY(val)}
                                        x2={width - padding}
                                        y2={getY(val)}
                                        stroke="#e2e8f0"
                                        strokeWidth="1"
                                    />
                                    <text x={padding - 10} y={getY(val) + 4} textAnchor="end" className="text-xs text-slate-400">{val}</text>
                                </g>
                            ))}

                            {/* X Axis Labels */}
                            {['1. Deneme', '2. Deneme', '3. Deneme', '4. Deneme'].map((label, i) => (
                                <text key={i} x={getX(i)} y={height - 10} textAnchor="middle" className="text-xs font-semibold text-slate-600">{label}</text>
                            ))}

                            {/* Lines */}
                            <polyline points={pointsA} fill="none" stroke="#4f46e5" strokeWidth="3" />
                            <polyline points={pointsB} fill="none" stroke="#ec4899" strokeWidth="3" />

                            {/* Points A */}
                            {problem.scoresA.map((s, i) => (
                                <g key={`a-${i}`}>
                                    <circle cx={getX(i)} cy={getY(s)} r="5" fill="#4f46e5" className="hover:r-6 transition-all" />
                                    <text x={getX(i)} y={getY(s) - 10} textAnchor="middle" className="text-xs font-bold text-indigo-600">{s}</text>
                                </g>
                            ))}

                            {/* Points B */}
                            {problem.scoresB.map((s, i) => (
                                <g key={`b-${i}`}>
                                    <circle cx={getX(i)} cy={getY(s)} r="5" fill="#ec4899" className="hover:r-6 transition-all" />
                                    <text x={getX(i)} y={getY(s) + 15} textAnchor="middle" className="text-xs font-bold text-pink-600">{s}</text>
                                </g>
                            ))}

                            {/* Legend */}
                            <g transform={`translate(${width / 2 - 60}, 10)`}>
                                <circle cx="0" cy="0" r="4" fill="#4f46e5" />
                                <text x="10" y="4" className="text-xs font-bold text-slate-600">A Sınıfı</text>
                                <circle cx="70" cy="0" r="4" fill="#ec4899" />
                                <text x="80" y="4" className="text-xs font-bold text-slate-600">B Sınıfı</text>
                            </g>
                        </svg>
                    </div>
                </section>

                <section className="space-y-2 bg-slate-50 p-3 rounded-xl max-w-[764px] mx-auto">
                    <div>
                        <label htmlFor="answer" className="block text-center text-lg font-medium text-slate-700 mb-1">
                            Ortalamalar Farkı
                        </label>
                        <input
                            type="text"
                            id="answer"
                            name="answer"
                            value={userInput}
                            onChange={handleInputChange}
                            disabled={isCorrect}
                            className="w-full text-center text-2xl p-2 border-2 border-slate-300 rounded-lg shadow-sm focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 transition outline-none"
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

export default M02Q11;
