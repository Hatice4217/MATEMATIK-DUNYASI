import React, { useEffect } from 'react';

interface Game3Props {
    onGoHome: () => void;
}

const Game3: React.FC<Game3Props> = ({ onGoHome }) => {
    // Constants based on the diagram
    const R_LARGE = 135;
    const R_SMALL = 109;

    // Center X coordinate for all circles
    const CX = 400;
    const CY_START = 200;

    // Fisher-Yates Shuffle Algorithm
    const shuffleArray = (array: number[]) => {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    };

    // State for the 10 inner icon slots (0-4: Top, 5-9: Bottom)
    const [grid, setGrid] = React.useState<number[]>(Array.from({ length: 10 }, (_, i) => i));

    // State for the 10 outer icon slots (Static but shuffled)
    const [outerGrid, setOuterGrid] = React.useState<number[]>(() => shuffleArray(Array.from({ length: 10 }, (_, i) => i)));

    // Game Won State
    const [isGameWon, setIsGameWon] = React.useState<boolean>(false);

    // Instructions Modal State
    const [showInstructions, setShowInstructions] = React.useState<boolean>(false);

    // Animation State
    const [activeAnimation, setActiveAnimation] = React.useState<'none' | 'top' | 'bottom' | 'green'>('none');
    const [rotationAngle, setRotationAngle] = React.useState<number>(0);
    const [isAnimating, setIsAnimating] = React.useState<boolean>(false);

    // Check for Win Condition
    useEffect(() => {
        const won = grid.every((val, index) => val === outerGrid[index]);
        if (won && !isGameWon) {
            setIsGameWon(true);
        }
    }, [grid, outerGrid, isGameWon]);

    const handleRestart = () => {
        setOuterGrid(shuffleArray(Array.from({ length: 10 }, (_, i) => i)));
        setGrid(Array.from({ length: 10 }, (_, i) => i));
        setIsGameWon(false);
        setActiveAnimation('none');
        setRotationAngle(0);
        setIsAnimating(false);
    };

    const circles = [
        { cx: CX, cy: CY_START, r: R_LARGE, gradient: 'url(#grad-red)', action: 'top' }, // Top Red
        { cx: CX, cy: CY_START + 244, r: R_SMALL, gradient: 'url(#grad-green)', action: 'green' }, // Middle Green
        { cx: CX, cy: CY_START + 488, r: R_LARGE, gradient: 'url(#grad-red)', action: 'bottom' }, // Bottom Red
    ];

    // Enhanced Icons with more detail and consistent styling
    const ICONS = [
        // Star
        <g key="star">
            <path d="M18 2 L23 12 L34 14 L26 22 L28 33 L18 27 L8 33 L10 22 L2 14 L13 12 Z" fill="url(#icon-yellow)" stroke="#b45309" strokeWidth="1.5" strokeLinejoin="round" filter="url(#icon-shadow)" />
        </g>,
        // Heart
        <g key="heart" transform="translate(0, -1)">
            <path d="M18 8 C15 2 5 2 5 12 C5 20 18 30 18 30 C18 30 31 20 31 12 C31 2 21 2 18 8" fill="url(#icon-red)" stroke="#be123c" strokeWidth="1.5" strokeLinejoin="round" filter="url(#icon-shadow)" />
        </g>,
        // Triangle
        <g key="triangle">
            <path d="M18 4 L32 30 L4 30 Z" fill="url(#icon-blue)" stroke="#1d4ed8" strokeWidth="1.5" strokeLinejoin="round" filter="url(#icon-shadow)" />
        </g>,
        // Square
        <g key="square">
            <rect x="6" y="6" width="24" height="24" rx="4" fill="url(#icon-green)" stroke="#047857" strokeWidth="1.5" filter="url(#icon-shadow)" />
        </g>,
        // Circle
        <g key="circle">
            <circle cx="18" cy="18" r="12" fill="url(#icon-purple)" stroke="#6d28d9" strokeWidth="1.5" filter="url(#icon-shadow)" />
        </g>,
        // Diamond
        <g key="diamond">
            <path d="M18 4 L32 18 L18 32 L4 18 Z" fill="url(#icon-orange)" stroke="#c2410c" strokeWidth="1.5" strokeLinejoin="round" filter="url(#icon-shadow)" />
        </g>,
        // Pentagon
        <g key="pentagon">
            <path d="M18 4 L32 14 L27 30 L9 30 L4 14 Z" fill="url(#icon-pink)" stroke="#be185d" strokeWidth="1.5" strokeLinejoin="round" filter="url(#icon-shadow)" />
        </g>,
        // Hexagon
        <g key="hexagon">
            <path d="M18 4 L31 11 L31 25 L18 32 L5 25 L5 11 Z" fill="url(#icon-cyan)" stroke="#0e7490" strokeWidth="1.5" strokeLinejoin="round" filter="url(#icon-shadow)" />
        </g>,
        // Cloud
        <g key="cloud" transform="translate(-3, -3)">
            <path d="M25 30 L11 30 C6 30 6 22 10 20 C10 14 18 12 21 16 C24 12 32 14 32 22 C36 22 36 30 25 30" fill="url(#icon-slate)" stroke="#334155" strokeWidth="1.5" strokeLinejoin="round" filter="url(#icon-shadow)" />
        </g>,
        // Moon
        <g key="moon">
            <path d="M26 6 C22 6 18 10 18 16 C18 22 22 26 28 26 C26 30 20 32 14 26 C8 20 10 10 18 6" fill="url(#icon-violet)" stroke="#7e22ce" strokeWidth="1.5" strokeLinejoin="round" filter="url(#icon-shadow)" />
        </g>
    ];

    const updateGridState = (action: 'top' | 'bottom' | 'green') => {
        setGrid(prev => {
            const newGrid = [...prev];
            if (action === 'top') {
                for (let i = 0; i < 5; i++) {
                    newGrid[i] = prev[(i + 1) % 5];
                }
            } else if (action === 'bottom') {
                for (let i = 0; i < 5; i++) {
                    newGrid[5 + i] = prev[5 + ((i + 1) % 5)];
                }
            } else if (action === 'green') {
                const temp = newGrid[4];
                newGrid[4] = newGrid[6];
                newGrid[6] = temp;
            }
            return newGrid;
        });
    };

    const handleRotate = (action: 'top' | 'bottom' | 'green') => {
        if (isAnimating || isGameWon) return;

        setIsAnimating(true);
        setActiveAnimation(action);

        const angle = action === 'green' ? 180 : 72;

        requestAnimationFrame(() => {
            setRotationAngle(angle);
        });

        setTimeout(() => {
            updateGridState(action);
            setActiveAnimation('none');
            setRotationAngle(0);
            setIsAnimating(false);
        }, 800);
    };

    interface Box {
        x: number;
        y: number;
        iconIndex: number;
        id: number;
        isInner: boolean;
    }

    const calculateBoxes = (): Box[] => {
        const boxes: Box[] = [];
        const rInner = 135;
        const rOuter = 176;

        // Top Circle Boxes
        for (let i = 0; i <= 4; i++) {
            const angleDeg = i * 72 - 18;
            const angleRad = (angleDeg * Math.PI) / 180;

            boxes.push({
                x: CX + Math.cos(angleRad) * rInner,
                y: CY_START - Math.sin(angleRad) * rInner,
                iconIndex: grid[i],
                id: i,
                isInner: true
            });

            boxes.push({
                x: CX + Math.cos(angleRad) * rOuter,
                y: CY_START - Math.sin(angleRad) * rOuter,
                iconIndex: outerGrid[i],
                id: 100 + i,
                isInner: false
            });
        }

        // Bottom Circle Boxes
        for (let i = 0; i <= 4; i++) {
            const angleDeg = i * 72 + 18;
            const angleRad = (angleDeg * Math.PI) / 180;

            boxes.push({
                x: CX + Math.cos(angleRad) * rInner,
                y: (CY_START + 488) - Math.sin(angleRad) * rInner,
                iconIndex: grid[i + 5],
                id: i + 5,
                isInner: true
            });

            boxes.push({
                x: CX + Math.cos(angleRad) * rOuter,
                y: (CY_START + 488) - Math.sin(angleRad) * rOuter,
                iconIndex: outerGrid[i + 5],
                id: 100 + i + 5,
                isInner: false
            });
        }

        return boxes;
    };

    const boxes = calculateBoxes();

    const renderBoxGroup = (box: Box, counterRotate: number = 0) => (
        <g
            key={`box-${box.id}`}
            transform={`translate(${box.x - 20}, ${box.y - 20})`}
        >
            <g
                style={{
                    transform: `rotate(${-counterRotate}deg)`,
                    transformOrigin: '20px 20px',
                    transition: 'transform 0.8s ease-in-out'
                }}
            >
                {/* Enhanced Background Circle */}
                <circle cx="20" cy="20" r="20" fill="white" stroke="#e2e8f0" strokeWidth="2" filter="url(#drop-shadow)" />
                <g transform="translate(2, 2)">
                    {ICONS[box.iconIndex]}
                </g>
            </g>
        </g>
    );

    const renderBoxes = () => {
        const topInnerBoxes = boxes.filter(b => b.isInner && b.id >= 0 && b.id <= 4);
        const bottomInnerBoxes = boxes.filter(b => b.isInner && b.id >= 5 && b.id <= 9);
        const greenInteractionBoxes = boxes.filter(b => b.isInner && (b.id === 4 || b.id === 6));

        const otherBoxes = boxes.filter(b => {
            if (!b.isInner) return true;
            if (activeAnimation === 'top' && b.id >= 0 && b.id <= 4) return false;
            if (activeAnimation === 'bottom' && b.id >= 5 && b.id <= 9) return false;
            if (activeAnimation === 'green' && (b.id === 4 || b.id === 6)) return false;
            return true;
        });

        return (
            <>
                {otherBoxes.map(b => renderBoxGroup(b, 0))}

                {activeAnimation === 'top' && (
                    <g
                        style={{
                            transform: `rotate(${rotationAngle}deg)`,
                            transformOrigin: `${CX}px ${CY_START}px`,
                            transition: 'transform 0.8s ease-in-out'
                        }}
                    >
                        {topInnerBoxes.map(b => renderBoxGroup(b, rotationAngle))}
                    </g>
                )}

                {activeAnimation === 'bottom' && (
                    <g
                        style={{
                            transform: `rotate(${rotationAngle}deg)`,
                            transformOrigin: `${CX}px ${CY_START + 488}px`,
                            transition: 'transform 0.8s ease-in-out'
                        }}
                    >
                        {bottomInnerBoxes.map(b => renderBoxGroup(b, rotationAngle))}
                    </g>
                )}

                {activeAnimation === 'green' && (
                    <g
                        style={{
                            transform: `rotate(${rotationAngle}deg)`,
                            transformOrigin: `${CX}px ${CY_START + 244}px`,
                            transition: 'transform 0.8s ease-in-out'
                        }}
                    >
                        {greenInteractionBoxes.map(b => renderBoxGroup(b, rotationAngle))}
                    </g>
                )}
            </>
        );
    };

    return (
        <div className="w-full min-h-screen bg-slate-50 flex flex-col items-center p-4 relative font-sans">
            <div className="w-full max-w-4xl flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onGoHome}
                        className="text-slate-600 hover:text-slate-800 font-semibold flex items-center transition group p-2 rounded-md hover:bg-slate-200"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                        </svg>
                        Oyun Seçimine Dön
                    </button>
                    <button
                        onClick={() => setShowInstructions(true)}
                        className="text-blue-600 hover:text-blue-800 font-semibold flex items-center transition group p-2 rounded-md hover:bg-blue-50"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Nasıl Oynanır?
                    </button>
                </div>
                <h1 className="text-2xl font-bold text-slate-800">Oyun 3</h1>
                <div className="w-24"></div>
            </div>

            <div className="w-full overflow-hidden max-w-full relative flex justify-center">
                <svg viewBox="180 0 440 920" className="w-full h-auto max-h-[85vh] mx-auto bg-white rounded-lg shadow-lg">
                    <defs>
                        {/* Gradients for Main Circles */}
                        <linearGradient id="grad-red" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#f43f5e" />
                            <stop offset="100%" stopColor="#e11d48" />
                        </linearGradient>
                        <linearGradient id="grad-green" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#84cc16" />
                            <stop offset="100%" stopColor="#65a30d" />
                        </linearGradient>

                        {/* Gradients for Icons */}
                        <linearGradient id="icon-yellow" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#fcd34d" /><stop offset="100%" stopColor="#fbbf24" /></linearGradient>
                        <linearGradient id="icon-red" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#fda4af" /><stop offset="100%" stopColor="#f43f5e" /></linearGradient>
                        <linearGradient id="icon-blue" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#93c5fd" /><stop offset="100%" stopColor="#3b82f6" /></linearGradient>
                        <linearGradient id="icon-green" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#6ee7b7" /><stop offset="100%" stopColor="#10b981" /></linearGradient>
                        <linearGradient id="icon-purple" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#c4b5fd" /><stop offset="100%" stopColor="#8b5cf6" /></linearGradient>
                        <linearGradient id="icon-orange" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#fdba74" /><stop offset="100%" stopColor="#f97316" /></linearGradient>
                        <linearGradient id="icon-pink" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#f9a8d4" /><stop offset="100%" stopColor="#ec4899" /></linearGradient>
                        <linearGradient id="icon-cyan" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#67e8f9" /><stop offset="100%" stopColor="#06b6d4" /></linearGradient>
                        <linearGradient id="icon-slate" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#cbd5e1" /><stop offset="100%" stopColor="#64748b" /></linearGradient>
                        <linearGradient id="icon-violet" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#d8b4fe" /><stop offset="100%" stopColor="#a855f7" /></linearGradient>

                        {/* Shadows */}
                        <filter id="drop-shadow" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
                            <feOffset dx="1" dy="2" result="offsetblur" />
                            <feComponentTransfer>
                                <feFuncA type="linear" slope="0.2" />
                            </feComponentTransfer>
                            <feMerge>
                                <feMergeNode />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                        <filter id="icon-shadow" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur in="SourceAlpha" stdDeviation="1" />
                            <feOffset dx="0.5" dy="1" />
                            <feComponentTransfer>
                                <feFuncA type="linear" slope="0.3" />
                            </feComponentTransfer>
                            <feMerge>
                                <feMergeNode />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                        <filter id="circle-glow" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
                            <feOffset dx="0" dy="0" result="blur" />
                            <feFlood floodColor="rgba(0,0,0,0.1)" result="color" />
                            <feComposite in="color" in2="blur" operator="in" result="shadow" />
                            <feMerge>
                                <feMergeNode in="shadow" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {circles.map((circle, index) => (
                        <g key={`circle-group-${index}`}>
                            {/* Track Style Circle */}
                            <circle
                                cx={circle.cx}
                                cy={circle.cy}
                                r={circle.r}
                                fill="none"
                                stroke={circle.gradient}
                                strokeWidth="12"
                                opacity="0.8"
                                filter="url(#circle-glow)"
                            />
                            {/* Inner thin stroke for detail */}
                            <circle
                                cx={circle.cx}
                                cy={circle.cy}
                                r={circle.r - 6}
                                fill="none"
                                stroke="rgba(255,255,255,0.5)"
                                strokeWidth="1"
                            />
                            <circle
                                cx={circle.cx}
                                cy={circle.cy}
                                r={circle.r + 6}
                                fill="none"
                                stroke="rgba(255,255,255,0.5)"
                                strokeWidth="1"
                            />

                            {/* Rotation Icon */}
                            <image
                                href="/resim/rotate-icon.png"
                                x={circle.cx - 42}
                                y={circle.cy - 42}
                                width="84"
                                height="84"
                                opacity="0.9"
                                className={`cursor-pointer hover:opacity-100 transition-opacity hover:scale-110 transform origin-center ${isAnimating || isGameWon ? 'pointer-events-none opacity-50 grayscale' : ''}`}
                                onClick={() => handleRotate(circle.action as any)}
                                style={{
                                    transition: 'all 0.3s ease',
                                    transformBox: 'fill-box',
                                    transformOrigin: 'center'
                                }}
                            />
                        </g>
                    ))}

                    {renderBoxes()}

                </svg>

                {/* Win Modal */}
                {isGameWon && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 rounded-xl">
                        <div className="bg-white p-10 rounded-3xl shadow-2xl text-center transform scale-110 transition-transform border-4 border-green-100">
                            <div className="mb-6 inline-block p-4 bg-green-100 rounded-full">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h2 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-emerald-600 mb-4">Tebrikler!</h2>
                            <p className="text-slate-600 text-xl mb-8 font-medium">Tüm eşleşmeleri başarıyla tamamladınız.</p>
                            <button
                                onClick={handleRestart}
                                className="px-10 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white text-xl font-bold rounded-full shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1 active:translate-y-0"
                            >
                                Tekrar Oyna
                            </button>
                        </div>
                    </div>
                )}

                {/* Instructions Modal */}
                {showInstructions && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 rounded-xl p-4">
                        <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-lg w-full relative border border-slate-100">
                            <button
                                onClick={() => setShowInstructions(false)}
                                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition hover:rotate-90"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                            <h2 className="text-3xl font-bold text-slate-800 mb-6 flex items-center">
                                <div className="p-2 bg-blue-100 rounded-lg mr-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                Nasıl Oynanır?
                            </h2>
                            <div className="space-y-5 text-slate-600 text-lg">
                                <p>
                                    <strong className="text-slate-800 font-bold">Amaç:</strong> İç çemberdeki hareketli sembolleri, dış çemberdeki sabit sembollerle eşleştirmektir.
                                </p>
                                <div className="flex items-start p-3 bg-red-50 rounded-xl">
                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-red-400 to-red-600 mt-1 mr-3 flex-shrink-0 shadow-sm"></div>
                                    <p><strong className="text-slate-800">Kırmızı Çemberler:</strong> Üst ve alt çemberlerin merkezindeki butonlar, çemberi saat yönünde döndürür.</p>
                                </div>
                                <div className="flex items-start p-3 bg-green-50 rounded-xl">
                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-green-600 mt-1 mr-3 flex-shrink-0 shadow-sm"></div>
                                    <p><strong className="text-slate-800">Yeşil Çember:</strong> Ortadaki yeşil çemberin merkezindeki buton, kesişim noktasındaki sembolleri döndürerek yer değiştirir.</p>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-xl text-base text-blue-800 border border-blue-100 flex items-start">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                    <span><strong>İpucu:</strong> Semboller dönerken her zaman dik durmaya devam eder, bu da takibi kolaylaştırır.</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowInstructions(false)}
                                className="mt-8 w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition shadow-lg hover:shadow-xl"
                            >
                                Anlaşıldı
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Game3;
