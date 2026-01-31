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

interface M04Q05Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

const Card = ({ number }: { number: number }) => (
    <div className="w-16 h-24 bg-white border-2 border-slate-300 rounded-lg shadow-md flex items-center justify-center text-2xl font-bold text-slate-700 transform transition-transform hover:scale-110 hover:-translate-y-2">
        {number}
    </div>
);

const M04Q05 = ({ onGoHome, moduleNumber, questionNumber }: M04Q05Props) => {
    const [cards, setCards] = useState<number[]>([]);
    const [correctCount, setCorrectCount] = useState<number>(0);
    const [sliderValue, setSliderValue] = useState<number>(0);
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [attempts, setAttempts] = useState<number>(0);
    const [startTime, setStartTime] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
    const [levelUpInfo, setLevelUpInfo] = useState<{ level: number; name: string } | null>(null);

    const generateNewProblem = useCallback(() => {
        let attempts = 0;
        let validCards: number[] = [];
        let validCount = 0;

        // Try to find a problem with probability 0, 0.5, or 1 (counts 0, 5, 10)
        // to match the 0/10, 5/10, 10/10 slider steps (simplified).
        // Actually, with 0-10 slider, we can support any count from 0 to 10.
        // So we just need to find ANY valid set of 5 cards.
        while (attempts < 100) {
            const newCards: number[] = [];
            while (newCards.length < 5) {
                const num = Math.floor(Math.random() * 8) + 6;
                if (!newCards.includes(num)) {
                    newCards.push(num);
                }
            }
            newCards.sort((a, b) => a - b);

            let count = 0;
            // C(5, 3) = 10 combinations
            for (let i = 0; i < newCards.length; i++) {
                for (let j = i + 1; j < newCards.length; j++) {
                    for (let k = j + 1; k < newCards.length; k++) {
                        if (newCards[i] + newCards[j] + newCards[k] <= 30) {
                            count++;
                        }
                    }
                }
            }

            // We accept any count since our slider has 0-10 steps (resolution 1/10)
            validCards = newCards;
            validCount = count;
            break;
        }

        // Fallback if loop fails (shouldn't happen)
        if (validCards.length === 0) {
            validCards = [1, 2, 3, 4, 5]; // All sums <= 30 -> count 10
            validCount = 10;
        }

        setCards(validCards);
        setCorrectCount(validCount);

        setSliderValue(0);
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

    const sliderRef = React.useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handlePointerDown = (e: React.PointerEvent) => {
        if (isCorrect) return;
        setIsDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        updateSliderValue(e.clientX);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!isDragging || isCorrect) return;
        updateSliderValue(e.clientX);
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        if (isDragging) {
            setIsDragging(false);
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
    };

    const updateSliderValue = (clientX: number) => {
        if (sliderRef.current) {
            const rect = sliderRef.current.getBoundingClientRect();
            const percentage = (clientX - rect.left) / rect.width;
            const clampedPercentage = Math.max(0, Math.min(1, percentage));
            const newValue = Math.round(clampedPercentage * 10);
            setSliderValue(newValue);
        }
    };

    const handleCheckAnswer = () => {
        setAttempts(prev => prev + 1);
        const currentAttempts = attempts + 1;

        // Slider is 0-10, correctCount is 0-10. Direct comparison.
        const isSuccess = sliderValue === correctCount;

        const levelUpResult = updateStats('module50', isSuccess);
        if (levelUpResult?.leveledUp) {
            setLevelUpInfo({ level: levelUpResult.newLevel, name: levelUpResult.moduleName });
        }
        const newBadges = processAnswer('module50', isSuccess, currentAttempts, startTime, Date.now());
        if (newBadges.length > 0) {
            setEarnedBadges(newBadges);
        }

        if (isSuccess) {
            setFeedback({ message: 'Tebrikler! Doğru olasılığı buldun.', type: 'success' });
            setIsCorrect(true);
            setTimeout(() => {
                generateNewProblem();
            }, 2000);
        } else {
            setFeedback({ message: "Yanlış cevap. Kartların toplamlarını tekrar kontrol et.", type: 'error' });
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

    // Slider visual calculations
    // Range is 0 to 10
    const sliderThumbPosition = (sliderValue / 10) * 100;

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
                    <p className="text-slate-500 mt-2">Rastgele çekilen 3 kartın toplamının 30 veya daha küçük olma ihtimali nedir?</p>
                </header>

                <section className="mb-8 flex justify-center items-center gap-4 flex-wrap bg-slate-50 p-6 rounded-xl shadow-inner min-h-[160px]">
                    {cards.map((num, index) => (
                        <Card key={index} number={num} />
                    ))}
                </section>

                <section className="space-y-6 px-4 pt-8 pb-4">
                    {/* Expanded Hit Area Container */}
                    <div
                        className="relative h-24 cursor-pointer touch-none select-none"
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerLeave={handlePointerUp}
                        style={{ margin: '0 -20px', padding: '0 20px' }} // Expanded hit area
                    >
                        {/* Inner Track Reference */}
                        <div ref={sliderRef} className="relative w-full h-full">
                            {/* Floating Label */}
                            <div
                                className="absolute bg-green-600 text-white font-bold text-lg py-2 px-3 rounded-md shadow-lg transform -translate-x-1/2 top-0 transition-all duration-100 ease-linear pointer-events-none"
                                style={{ left: `${sliderThumbPosition}%` }}
                            >
                                {sliderValue}/10
                                <div className="absolute left-1/2 -translate-x-1/2 bottom-[-8px] w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-green-600"></div>
                            </div>

                            {/* Visual Track and Ticks */}
                            <div className="relative h-2 bg-slate-500 rounded-full top-16 pointer-events-none">
                                {Array.from({ length: 11 }).map((_, index) => (
                                    <div
                                        key={index}
                                        className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-slate-500"
                                        style={{ left: `${(index / 10) * 100}%` }}
                                    ></div>
                                ))}
                            </div>

                            {/* Visual Thumb */}
                            <div
                                className="absolute top-16 -translate-y-1/2 -translate-x-1/2 w-5 h-5 bg-white border-2 border-green-600 transform rotate-45 transition-all duration-100 ease-linear pointer-events-none"
                                style={{ left: `${sliderThumbPosition}%` }}
                            ></div>

                            <div className="absolute top-20 w-full flex justify-between text-lg font-bold text-slate-700 pointer-events-none">
                                {Array.from({ length: 11 }).map((_, index) => (
                                    <span key={index} className="w-8 text-center text-sm">{index}/10</span>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <footer className="mt-12">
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

export default M04Q05;
