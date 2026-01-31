
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { updateStats } from './statsManager';
import { processAnswer, Badge } from './rewardManager';
import BadgeNotification from './BadgeNotification';

type FeedbackType = 'success' | 'hint' | 'error' | null;

interface Feedback {
  message: string;
  type: FeedbackType;
}

interface M03Q13Props {
  onGoHome: () => void;
  moduleNumber: number;
  questionNumber: number;
}

interface Item {
  id: number;
  text: string;
  valueInMeters: number;
}

const UNITS = [
  { name: 'kilometre', multiplier: 1000 },
  { name: 'metre', multiplier: 1 },
  { name: 'desimetre', multiplier: 0.1 },
  { name: 'santimetre', multiplier: 0.01 },
  { name: 'milimetre', multiplier: 0.001 },
];
const NUM_PAIRS = 6;

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const M03Q13 = ({ onGoHome, moduleNumber, questionNumber }: M03Q13Props) => {
    const [leftItems, setLeftItems] = useState<Item[]>([]);
    const [rightItems, setRightItems] = useState<Item[]>([]);
    const [pairings, setPairings] = useState<Map<number, number>>(new Map());
    const [selectedItem, setSelectedItem] = useState<{ side: 'left' | 'right', id: number } | null>(null);
    const [gameState, setGameState] = useState<'playing' | 'checking'>('playing');

    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
    const [startTime, setStartTime] = useState<number>(0);
    const [attempts, setAttempts] = useState<number>(0);

    const itemRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
    const svgContainerRef = useRef<HTMLDivElement | null>(null);
    const [positions, setPositions] = useState<Record<string, { x: number, y: number }>>({});

    const generateNewProblem = useCallback(() => {
        const generatedItems: { left: Item, right: Item }[] = [];

        const formatNumberForDisplay = (num: number): string => {
            // Using toPrecision(14) helps to correct floating-point inaccuracies
            // parseFloat then removes any unnecessary trailing zeros from the precision padding
            const cleanedNum = parseFloat(num.toPrecision(14));
            return cleanedNum.toString().replace('.', ',');
        };
    
        for (let i = 0; i < NUM_PAIRS; i++) {
            // Stage 1: Generate Left Column with one decimal place max
            const leftValue = parseFloat((Math.random() * (500 - 0.1) + 0.1).toFixed(1));
            const leftUnitIndex = Math.floor(Math.random() * UNITS.length);
            const leftUnit = UNITS[leftUnitIndex];
            const leftText = `${leftValue.toString().replace('.', ',')} ${leftUnit.name}`;
            
            const valueInMeters = leftValue * leftUnit.multiplier;

            // Stage 2: Generate Right Column Unit (must be different)
            let rightUnitIndex;
            do {
                rightUnitIndex = Math.floor(Math.random() * UNITS.length);
            } while (rightUnitIndex === leftUnitIndex);
            const rightUnit = UNITS[rightUnitIndex];

            // Stage 3: Calculate Right Column Value, formatting to avoid float issues
            const rightValue = valueInMeters / rightUnit.multiplier;
            const rightText = `${formatNumberForDisplay(rightValue)} ${rightUnit.name}`;
            
            const id = i;
            generatedItems.push({
                left: { id, text: leftText, valueInMeters },
                right: { id, text: rightText, valueInMeters },
            });
        }

        const leftColumnItems = generatedItems.map(p => p.left);
        const rightColumnItems = generatedItems.map(p => p.right);

        // Stage 4: Shuffle the right column
        setLeftItems(leftColumnItems);
        setRightItems(shuffleArray(rightColumnItems));

        setPairings(new Map());
        setSelectedItem(null);
        setGameState('playing');
        setFeedback(null);
        setAttempts(0);
        setStartTime(Date.now());
        setEarnedBadges([]);
    }, []);

    useEffect(() => {
        generateNewProblem();
    }, [generateNewProblem]);

    useEffect(() => {
        const calculatePositions = () => {
            if (!svgContainerRef.current) return;
            const containerRect = svgContainerRef.current.getBoundingClientRect();
            const newPositions: Record<string, { x: number, y: number }> = {};
            itemRefs.current.forEach((el, key) => {
                if (el) {
                    const rect = el.getBoundingClientRect();
                    const isLeft = key.startsWith('left');
                    newPositions[key] = {
                        x: isLeft ? rect.width : containerRect.width - rect.width,
                        y: rect.top - containerRect.top + rect.height / 2
                    };
                }
            });
            setPositions(newPositions);
        };
        
        const timeoutId = setTimeout(calculatePositions, 100);
        window.addEventListener('resize', calculatePositions);
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculatePositions);
        };
    }, [leftItems, rightItems, pairings]);
    
    const handleItemClick = (side: 'left' | 'right', id: number) => {
        if (gameState !== 'playing') return;
        
        const newPairings = new Map(pairings);

        // Helper to break any existing pairing for the clicked item
        const breakExistingPairing = (currentSide: 'left' | 'right', currentId: number) => {
            if (currentSide === 'left') {
                newPairings.delete(currentId);
            } else { // currentSide === 'right'
                for (const [key, val] of newPairings.entries()) {
                    if (val === currentId) {
                        newPairings.delete(key);
                    }
                }
            }
        };

        breakExistingPairing(side, id);
    
        if (!selectedItem) {
            // Nothing is selected, so select this item
            setSelectedItem({ side, id });
        } else {
            if (selectedItem.side === side) {
                // Clicked on the same side
                if (selectedItem.id === id) {
                    // Clicked the same item again, deselect it
                    setSelectedItem(null);
                } else {
                    // Clicked a different item on the same side, switch selection
                    setSelectedItem({ side, id });
                }
            } else {
                // Clicked on the opposite side, form a pair
                const leftId = side === 'left' ? id : selectedItem.id;
                const rightId = side === 'right' ? id : selectedItem.id;

                // Break any pairings for the other item as well
                breakExistingPairing(selectedItem.side, selectedItem.id);

                newPairings.set(leftId, rightId);
                setSelectedItem(null); // Clear selection after pairing
            }
        }
        setPairings(newPairings);
    };
    
    const handleCheckAnswer = () => {
        if (pairings.size < NUM_PAIRS) {
             setFeedback({ message: 'Lütfen tüm kutuları eşleştirin.', type: 'error' });
             return;
        }

        const currentAttempts = attempts + 1;
        setAttempts(currentAttempts);
        setGameState('checking');

        let correctCount = 0;
        pairings.forEach((rightId, leftId) => {
            const leftItem = leftItems.find(item => item.id === leftId);
            const rightItem = rightItems.find(item => item.id === rightId);
            if(leftItem && rightItem && Math.abs(leftItem.valueInMeters - rightItem.valueInMeters) < 0.00001) {
                correctCount++;
            }
        });

        const isSuccess = correctCount === NUM_PAIRS;

        updateStats('module43', isSuccess);
        const newBadges = processAnswer('module43', isSuccess, currentAttempts, startTime, Date.now());
        if (newBadges.length > 0) setEarnedBadges(newBadges);

        if(isSuccess) {
            setFeedback({ message: 'Tebrikler! Tüm eşleştirmeler doğru.', type: 'success' });
            setTimeout(generateNewProblem, 2500);
        } else {
            setFeedback({ message: 'Bazı eşleştirmeler yanlış. Renkleri kontrol et.', type: 'hint' });
             setTimeout(() => {
                if(document.visibilityState === 'visible') { // only reset if user is still on the page
                  generateNewProblem();
                }
            }, 5000);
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
    
    const getItemClass = (side: 'left' | 'right', id: number) => {
        const baseClass = 'w-full text-center p-3 rounded-lg shadow-md font-semibold transition-all duration-200 border-2 border-transparent text-slate-800 text-sm sm:text-base';
        const colors = side === 'left' ? 'bg-orange-300 hover:bg-orange-400' : 'bg-yellow-300 hover:bg-yellow-400';
        
        if (gameState === 'checking') {
            const isPaired = side === 'left' ? pairings.has(id) : Array.from(pairings.values()).includes(id);
            if (isPaired) {
                const leftId = side === 'left' ? id : Array.from(pairings.entries()).find(([, val]) => val === id)![0];
                const rightId = pairings.get(leftId)!;
                const leftItem = leftItems.find(i => i.id === leftId)!;
                const rightItem = rightItems.find(i => i.id === rightId)!;
                const isPairCorrect = Math.abs(leftItem.valueInMeters - rightItem.valueInMeters) < 0.00001;
                return `${baseClass} ${isPairCorrect ? 'bg-green-400' : 'bg-red-400'} text-white`;
            }
            return `${baseClass} bg-slate-200 cursor-not-allowed`;
        }

        if(selectedItem && selectedItem.side === side && selectedItem.id === id) {
            return `${baseClass} ${colors} border-teal-500 scale-105 ring-2 ring-teal-500`;
        }

        return `${baseClass} ${colors} cursor-pointer`;
    };

    const getLineClass = (leftId: number) => {
        if (gameState !== 'checking') return 'stroke-slate-700';
        const rightId = pairings.get(leftId);
        if (rightId === undefined) return 'stroke-transparent';
        const leftItem = leftItems.find(i => i.id === leftId);
        const rightItem = rightItems.find(i => i.id === rightId);
        if (!leftItem || !rightItem) return 'stroke-transparent';
        const isPairCorrect = Math.abs(leftItem.valueInMeters - rightItem.valueInMeters) < 0.00001;
        return isPairCorrect ? 'stroke-green-500' : 'stroke-red-500';
    };


    return (
        <>
            {earnedBadges.length > 0 && (
                <BadgeNotification badge={earnedBadges[0]} onClose={() => setEarnedBadges(prev => prev.slice(1))} />
            )}
            <div className="w-full max-w-[764px] mx-auto bg-white rounded-2xl shadow-2xl p-6 transform transition-all">
                <button onClick={onGoHome} className="text-teal-600 hover:text-teal-800 font-semibold flex items-center transition mb-4 group">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                    <span>Geri Dön</span>
                </button>
                <header className="text-center mb-4">
                    <h1 className="text-2xl font-bold text-slate-800">Ünite {moduleNumber} Soru {questionNumber}</h1>
                    <p className="text-slate-500 mt-2">Eşdeğer uzunluk ölçülerini eşleştiriniz.</p>
                </header>

                <div ref={svgContainerRef} className="relative my-4">
                    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 5 }}>
                        {Array.from(pairings.entries()).map(([leftId, rightId]) => {
                            const leftPos = positions[`left-${leftId}`];
                            const rightPos = positions[`right-${rightId}`];
                            if (!leftPos || !rightPos) return null;
                            return (
                                <line
                                    key={`${leftId}-${rightId}`}
                                    x1={leftPos.x} y1={leftPos.y}
                                    x2={rightPos.x} y2={rightPos.y}
                                    className={`transition-all duration-300 ${getLineClass(leftId)}`}
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                />
                            );
                        })}
                    </svg>
                    <div className="grid grid-cols-2 gap-8 sm:gap-16 md:gap-24 relative" style={{ zIndex: 10 }}>
                        <div className="space-y-3 flex flex-col">
                            {leftItems.map(item => (
                                <button key={`left-${item.id}`} ref={el => { if (el) itemRefs.current.set(`left-${item.id}`, el); else itemRefs.current.delete(`left-${item.id}`); }} onClick={() => handleItemClick('left', item.id)} className={getItemClass('left', item.id)} disabled={gameState === 'checking'}>
                                    {item.text}
                                </button>
                            ))}
                        </div>
                        <div className="space-y-3 flex flex-col">
                            {rightItems.map(item => (
                                <button key={`right-${item.id}`} ref={el => { if (el) itemRefs.current.set(`right-${item.id}`, el); else itemRefs.current.delete(`right-${item.id}`); }} onClick={() => handleItemClick('right', item.id)} className={getItemClass('right', item.id)} disabled={gameState === 'checking'}>
                                    {item.text}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <footer className="mt-6">
                    <button onClick={handleCheckAnswer} disabled={gameState === 'checking'} className="w-full max-w-[764px] mx-auto block bg-teal-600 text-white font-bold text-lg py-3 px-4 rounded-lg shadow-md hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-300 transition-transform transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed">
                        {gameState === 'checking' ? 'Değerlendiriliyor...' : 'Kontrol Et'}
                    </button>
                    <div className={`mt-4 p-3 max-w-[764px] mx-auto border-l-4 rounded-md text-center transition-opacity duration-300 ${feedback ? getFeedbackClasses(feedback.type) : 'opacity-0'}`}>
                        {feedback?.message || '...'}
                    </div>
                </footer>
            </div>
        </>
    );
};

export default M03Q13;
