import React, { useState, useEffect } from 'react';

interface Game4Props {
    onGoHome: () => void;
}

const COLORS = [
    'bg-red-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-400',
    'bg-purple-500',
];

const TUBE_CAPACITY = 6;
const INITIAL_FILL = 5;
const NUM_TUBES = 5;

const Game4: React.FC<Game4Props> = ({ onGoHome }) => {
    const [tubes, setTubes] = useState<number[][]>([]);
    const [selectedTube, setSelectedTube] = useState<number | null>(null);
    const [isGameWon, setIsGameWon] = useState(false);
    const [moves, setMoves] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);

    // Fisher-Yates Shuffle
    const shuffleArray = (array: number[]) => {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    };

    const initializeGame = () => {
        // 1. Prepare bottom row (one of each color)
        let bottomRow: number[] = [];
        for (let i = 0; i < NUM_TUBES; i++) {
            bottomRow.push(i);
        }
        bottomRow = shuffleArray(bottomRow);

        // 2. Prepare remaining items (4 of each color)
        let remainingItems: number[] = [];
        for (let i = 0; i < NUM_TUBES; i++) {
            for (let j = 0; j < INITIAL_FILL - 1; j++) { // -1 because 1 is already in bottomRow
                remainingItems.push(i);
            }
        }
        remainingItems = shuffleArray(remainingItems);

        // 3. Distribute into tubes
        const newTubes: number[][] = [];
        for (let i = 0; i < NUM_TUBES; i++) {
            const tubeItems = [bottomRow[i]]; // Bottom item

            // Add 4 items from remainingItems
            const startIdx = i * (INITIAL_FILL - 1);
            const endIdx = startIdx + (INITIAL_FILL - 1);
            const tubeRemaining = remainingItems.slice(startIdx, endIdx);

            newTubes.push([...tubeItems, ...tubeRemaining]);
        }

        setTubes(newTubes);
        setSelectedTube(null);
        setIsGameWon(false);
        setMoves(0);
        setIsAnimating(false);
    };

    useEffect(() => {
        initializeGame();
    }, []);

    const checkWin = (currentTubes: number[][]) => {
        // Win if all tubes are either empty or contain items of only one color and are "complete" (all 5 items)
        // Since we have 5 tubes and 5 colors, and 25 items total, 
        // a win state means every tube has exactly 5 items of the same color.

        for (const tube of currentTubes) {
            if (tube.length === 0) continue; // Should not happen with 5 tubes/5 colors but good for robustness
            if (tube.length !== INITIAL_FILL) return false; // Must have all 5 items
            const firstColor = tube[0];
            for (const color of tube) {
                if (color !== firstColor) return false;
            }
        }
        return true;
    };

    const handleTubeClick = (tubeIndex: number) => {
        if (isGameWon || isAnimating) return;

        if (selectedTube === null) {
            // Select a tube if it has items
            if (tubes[tubeIndex].length > 0) {
                setSelectedTube(tubeIndex);
            }
        } else {
            // If clicking the same tube, deselect
            if (selectedTube === tubeIndex) {
                setSelectedTube(null);
            } else {
                // Attempt to move
                attemptMove(selectedTube, tubeIndex);
            }
        }
    };

    const attemptMove = (fromIndex: number, toIndex: number) => {
        const sourceTube = tubes[fromIndex];
        const destTube = tubes[toIndex];

        if (sourceTube.length === 0) {
            setSelectedTube(null);
            return;
        }

        const itemToMove = sourceTube[sourceTube.length - 1];

        // Validation
        // 1. Dest tube has space
        if (destTube.length >= TUBE_CAPACITY) {
            setSelectedTube(null); // Invalid move, just deselect
            return;
        }

        // 2. Dest tube is empty OR top item matches color - REMOVED per user request
        // We now allow moving to any tube that has space.
        /*
        if (destTube.length > 0) {
            const destTopItem = destTube[destTube.length - 1];
            if (destTopItem !== itemToMove) {
                setSelectedTube(null); // Invalid move
                return;
            }
        }
        */

        // Perform Move
        const newTubes = tubes.map(t => [...t]);
        newTubes[fromIndex].pop();
        newTubes[toIndex].push(itemToMove);

        setTubes(newTubes);
        setMoves(prev => prev + 1);
        setSelectedTube(null);

        if (checkWin(newTubes)) {
            setIsGameWon(true);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col items-center pt-4 pb-10 font-sans">
            {/* Header */}
            <div className="w-full max-w-4xl flex justify-between items-center mb-4 px-4">
                <button
                    onClick={onGoHome}
                    className="flex items-center text-slate-600 hover:text-slate-800 transition font-semibold bg-white px-4 py-2 rounded-lg shadow-sm hover:shadow-md"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                    Oyun Seçimine Dön
                </button>
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-slate-800">Sıvı Sıralama</h1>
                    <p className="text-slate-500">Hamle: {moves}</p>
                </div>
                <button
                    onClick={initializeGame}
                    className="flex items-center text-blue-600 hover:text-blue-800 transition font-semibold bg-white px-4 py-2 rounded-lg shadow-sm hover:shadow-md"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Yeniden Başlat
                </button>
            </div>

            {/* Game Area */}
            <div className="flex-1 flex flex-col items-center justify-center w-full px-4 mt-8 gap-12">
                {/* Top Row: 2 Tubes */}
                <div className="flex gap-8 md:gap-12 items-end justify-center">
                    {tubes.slice(0, 2).map((tube, i) => {
                        const tubeIndex = i;
                        return (
                            <div
                                key={tubeIndex}
                                onClick={() => handleTubeClick(tubeIndex)}
                                className={`
                                    relative w-16 h-64 md:w-20 md:h-80 
                                    border-4 border-slate-300 border-t-0 rounded-b-3xl 
                                    bg-white/30 backdrop-blur-sm shadow-inner
                                    flex flex-col-reverse justify-start items-center
                                    cursor-pointer transition-all duration-200
                                    pb-2
                                    ${selectedTube === tubeIndex ? 'transform -translate-y-4 border-blue-400 shadow-lg' : 'hover:border-slate-400'}
                                `}
                                style={{
                                    boxShadow: 'inset 0 0 20px rgba(255,255,255,0.5), 0 10px 20px rgba(0,0,0,0.1)'
                                }}
                            >
                                {/* Tube Highlights/Reflections */}
                                <div className="absolute top-0 left-1 w-2 h-full bg-gradient-to-r from-white/40 to-transparent rounded-full pointer-events-none z-10"></div>
                                <div className="absolute top-0 right-1 w-1 h-full bg-gradient-to-l from-white/20 to-transparent rounded-full pointer-events-none z-10"></div>

                                {/* Slices */}
                                {tube.map((colorIndex, sliceIndex) => (
                                    <div
                                        key={sliceIndex}
                                        className={`
                                            w-full h-[16.66%] 
                                            ${COLORS[colorIndex]} 
                                            border-t border-black/5
                                            first:rounded-b-2xl
                                            transition-all duration-300
                                            ${selectedTube === tubeIndex && sliceIndex === tube.length - 1 ? 'animate-pulse' : ''}
                                        `}
                                        style={{
                                            width: 'calc(100% - 8px)', // Slight gap from walls
                                            marginBottom: sliceIndex === 0 ? '4px' : '0', // Bottom spacing
                                        }}
                                    ></div>
                                ))}
                            </div>
                        );
                    })}
                </div>

                {/* Bottom Row: 3 Tubes */}
                <div className="flex gap-8 md:gap-12 items-end justify-center">
                    {tubes.slice(2, 5).map((tube, i) => {
                        const tubeIndex = i + 2;
                        return (
                            <div
                                key={tubeIndex}
                                onClick={() => handleTubeClick(tubeIndex)}
                                className={`
                                    relative w-16 h-64 md:w-20 md:h-80 
                                    border-4 border-slate-300 border-t-0 rounded-b-3xl 
                                    bg-white/30 backdrop-blur-sm shadow-inner
                                    flex flex-col-reverse justify-start items-center
                                    cursor-pointer transition-all duration-200
                                    pb-2
                                    ${selectedTube === tubeIndex ? 'transform -translate-y-4 border-blue-400 shadow-lg' : 'hover:border-slate-400'}
                                `}
                                style={{
                                    boxShadow: 'inset 0 0 20px rgba(255,255,255,0.5), 0 10px 20px rgba(0,0,0,0.1)'
                                }}
                            >
                                {/* Tube Highlights/Reflections */}
                                <div className="absolute top-0 left-1 w-2 h-full bg-gradient-to-r from-white/40 to-transparent rounded-full pointer-events-none z-10"></div>
                                <div className="absolute top-0 right-1 w-1 h-full bg-gradient-to-l from-white/20 to-transparent rounded-full pointer-events-none z-10"></div>

                                {/* Slices */}
                                {tube.map((colorIndex, sliceIndex) => (
                                    <div
                                        key={sliceIndex}
                                        className={`
                                            w-full h-[16.66%] 
                                            ${COLORS[colorIndex]} 
                                            border-t border-black/5
                                            first:rounded-b-2xl
                                            transition-all duration-300
                                            ${selectedTube === tubeIndex && sliceIndex === tube.length - 1 ? 'animate-pulse' : ''}
                                        `}
                                        style={{
                                            width: 'calc(100% - 8px)', // Slight gap from walls
                                            marginBottom: sliceIndex === 0 ? '4px' : '0', // Bottom spacing
                                        }}
                                    ></div>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Win Modal */}
            {isGameWon && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-2xl shadow-2xl text-center max-w-md mx-4 animate-bounce-in">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-3xl font-bold text-slate-800 mb-2">Tebrikler!</h2>
                        <p className="text-slate-600 mb-8">Bulmacayı {moves} hamlede çözdünüz.</p>
                        <button
                            onClick={initializeGame}
                            className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                        >
                            Tekrar Oyna
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Game4;
