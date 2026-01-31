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

interface M04Q04Props {
    onGoHome: () => void;
    moduleNumber: number;
    questionNumber: number;
}

const Cup = ({ color }: { color: string }) => (
    <svg width="60" height="80" viewBox="0 0 60 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform transition-transform hover:scale-110">
        <path d="M5 5 L15 75 H45 L55 5" stroke="black" strokeWidth="2" fill={color} strokeLinejoin="round" />
        <ellipse cx="30" cy="5" rx="25" ry="5" stroke="black" strokeWidth="2" fill={color} />
        <path d="M10 15 Q30 25 50 15" stroke="black" strokeWidth="1" strokeOpacity="0.2" fill="none" />
    </svg>
);

const M04Q04 = ({ onGoHome, moduleNumber, questionNumber }: M04Q04Props) => {
    const [blueCount, setBlueCount] = useState<number>(0);
    const [sliderValue, setSliderValue] = useState<number>(0);
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [attempts, setAttempts] = useState<number>(0);
    const [startTime, setStartTime] = useState<number>(0);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
    const [levelUpInfo, setLevelUpInfo] = useState<{ level: number; name: string } | null>(null);

    const generateNewProblem = useCallback(() => {
        const newBlueCount = Math.floor(Math.random() * 6); // 0 to 5
        setBlueCount(newBlueCount);
        setSliderValue(0); // Reset slider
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
            // 0-100 range with steps of 20 (0, 20, 40, 60, 80, 100)
            // This means 5 intervals.
            const stepIndex = Math.round(clampedPercentage * 5);
            const newValue = stepIndex * 20;
            setSliderValue(newValue);
        }
    };

    const handleCheckAnswer = () => {
        const correctPercentage = (blueCount / 5) * 100;

        setAttempts(prev => prev + 1);
        const currentAttempts = attempts + 1;
        const isSuccess = sliderValue === correctPercentage;

        const levelUpResult = updateStats('module49', isSuccess); // Using module49 for Q4
        if (levelUpResult?.leveledUp) {
            setLevelUpInfo({ level: levelUpResult.newLevel, name: levelUpResult.moduleName });
        }
        const newBadges = processAnswer('module49', isSuccess, currentAttempts, startTime, Date.now());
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
            setFeedback({ message: "Yanlış cevap. Bardakların sayısına dikkat et.", type: 'error' });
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

    const sliderThumbPosition = sliderValue; // 0 to 100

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
                    <p className="text-slate-500 mt-2">Aşağıdaki bardaklardan rastgele seçilen birinin <span style={{ textDecoration: 'underline', textDecorationColor: '#4bbbe3', textDecorationThickness: '3px' }}>mavi</span> olma olasılığı nedir?</p>
                </header>

                <section className="mb-8 flex justify-center items-center gap-4 flex-wrap bg-slate-50 p-6 rounded-xl shadow-inner min-h-[160px]">
                    {Array.from({ length: 5 }).map((_, index) => (
                        <Cup
                            key={index}
                            color={index < blueCount ? '#4bbbe3' : '#fb9d40'}
                        />
                    ))}
                </section>

                <section className="space-y-6 px-4 pt-8 pb-4">
                    {/* Expanded Hit Area Container */}
                    <div
                        className="relative h-12 cursor-pointer touch-none select-none"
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
                                className="absolute bg-green-600 text-white font-bold text-lg py-2 px-3 rounded-md shadow-lg transform -translate-x-1/2 -top-10 transition-all duration-100 ease-linear pointer-events-none"
                                style={{ left: `${sliderThumbPosition}%` }}
                            >
                                %{sliderValue}
                                <div className="absolute left-1/2 -translate-x-1/2 bottom-[-8px] w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-green-600"></div>
                            </div>

                            {/* Visual Track and Ticks */}
                            <div className="relative h-2 bg-slate-500 rounded-full top-1/2 -translate-y-1/2 pointer-events-none">
                                {[0, 20, 40, 60, 80, 100].map((val) => (
                                    <div
                                        key={val}
                                        className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-slate-500"
                                        style={{ left: `${val}%` }}
                                    ></div>
                                ))}
                            </div>

                            {/* Visual Thumb */}
                            <div
                                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 bg-white border-2 border-green-600 transform rotate-45 transition-all duration-100 ease-linear pointer-events-none"
                                style={{ left: `${sliderThumbPosition}%` }}
                            ></div>

                            <div className="flex justify-between text-lg font-bold text-slate-700 mt-4 pointer-events-none">
                                {[0, 20, 40, 60, 80, 100].map((val) => (
                                    <span key={val} className="w-8 text-center">%{val}</span>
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

export default M04Q04;
