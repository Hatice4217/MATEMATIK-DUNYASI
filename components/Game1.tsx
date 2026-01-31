// FIX: Import 'useCallback' from 'react' to resolve 'Cannot find name' errors.
import React, { useState, useEffect, useRef, useCallback } from 'react';

// --- SYMBOLS ---
// An array of path data for the 16 symbols. Some symbols have multiple paths.
const SYMBOL_PATHS: string[][] = [
  ["M10 8h12v2H10zM10 15h12v2H10zM10 22h12v2H10z"],
  ["M21 11h-5V6h-2v5H9l6 6 6-6zM9 22h14v-2H9v2z"],
  ["M16 2L2 16l14 14l14-14L16 2zm0 4.83L25.17 16 16 25.17 6.83 16 16 6.83z"],
  ["M4 4 H28 V16 C28 24, 16 30, 16 30 C16 30, 4 24, 4 16 V4 Z"],
  ["M6 10l5 5l-5 5zM13 10l5 5l-5 5zM20 10l5 5l-5 5z"],
  ["M12 8l-4 4l4 4zm8 0l4 4l-4 4zM16 4l-4 4h8l-4-4zm0 24l-4-4h8l-4 4zM8 16l4 4l-4 4zm8 0l4 4l-4 4z"],
  ["M16 2C8.28 2 2 8.28 2 16s6.28 14 14 14s14-6.28 14-14S23.72 2 16 2zm0 26c-6.62 0-12-5.38-12-12S9.38 4 16 4s12 5.38 12 12s-5.38 12-12 12zm-6-14h12v4H10v-4z"],
  ["M11 7c-3.86 0-7 3.14-7 7s3.14 7 7 7h1v-2h-1c-2.76 0-5-2.24-5-5s2.24-5 5-5h10V7h-10zm9 18c3.86 0 7-3.14 7-7s-3.14-7-7-7h-1v2h1c2.76 0 5 2.24 5 5s-2.24 5-5 5H10v2h10z"],
  ["M16 13c-1.65 0-3 1.35-3 3s1.35 3 3 3s3-1.35 3-3s-1.35-3-3-3zm-9 3c0-4.96 4.04-9 9-9s9 4.04 9 9s-4.04 9-9 9s-9-4.04-9-9zm2 0c0 3.86 3.14 7 7 7s7-3.14 7-7s-3.14-7-7-7s-7 3.14-7 7z"],
  ["M16 4L6 14l3 3l7-7l7 7l3-3L16 4zM6 20l10 10l10-10l-3-3l-7 7l-7-7l-3 3z"],
  ["M16 5l-5 5l5 5l5-5l-5-5zm0 17l-5 5h10l-5-5z"],
  ["M16 11c-2.76 0-5 2.24-5 5s2.24 5 5 5s5-2.24 5-5s-2.24-5-5-5zm0 8c-1.65 0-3-1.35-3-3s1.35-3 3-3s3 1.35 3 3s-1.35 3-3 3z", "M16 4c-3.72 0-7.01 1.9-8.98 4.79l1.73 1c1.55-2.26 4.1-3.79 7.25-3.79s5.7 1.53 7.25 3.79l1.73-1C23.01 5.9 19.72 4 16 4zm0 24c3.72 0-7.01-1.9-8.98-4.79l-1.73-1c-1.55 2.26-4.1 3.79-7.25-3.79s-5.7-1.53-7.25-3.79l-1.73 1C8.99 26.1 12.28 28 16 28z"],
  ["M16 2l-2.83 8.5H4l7.24 5.27L8.41 29 16 23.24 23.59 29l-2.83-8.23L28 10.5h-9.17L16 2z"],
  ["M22 2v2H10V2h12zM2 10v12h2V10H2zm28 0v12h2V10h-2zM10 28v2h12v-2H10zM6 8V6h2v2H6zm0 18v-2h2v2H6zm18 0v-2h2v2h-2zM24 8V6h2v2h-2zM16 11l-3 3l3 3l3-3l-3-3zm0 5l-3 3h6l-3-3z"],
  ["M16 8c-4.41 0-8 3.59-8 8s3.59 8 8 8s8-3.59 8-8s-3.59-8-8-8zm0 14c-3.31 0-6-2.69-6-6s2.69-6 6-6s6 2.69 6 6s-2.69 6-6 6z", "M16 2C8.28 2 2 8.28 2 16s6.28 14 14 14s14-6.28 14-14S23.72 2 16 2zm0 26c-6.62 0-12-5.38-12-12S9.38 4 16 4s12 5.38 12 12s-5.38 12-12 12z"],
  ["M19 3 L13 15 L18 15 L12 29 L20 17 L14 17 Z"],
];

const SymbolIcon = ({ symbolId, className }: { symbolId: number | null, className?: string }) => {
  if (typeof symbolId !== 'number' || symbolId < 0 || symbolId >= SYMBOL_PATHS.length) {
    return null;
  }
  const paths = SYMBOL_PATHS[symbolId];
  return (
    <div className={className}>
      <svg viewBox="0 0 32 32" fill="currentColor">
        {paths.map((pathData, index) => (
          <path key={index} d={pathData} />
        ))}
      </svg>
    </div>
  );
};


// --- GAME COMPONENT ---
interface Game1Props {
  onGoHome: () => void;
}

const shuffle = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const createShuffledGrid = () => {
  const symbolIds = Array.from({ length: 16 }, (_, i) => i);
  const gridItems = [...symbolIds, ...Array(9).fill(null)];
  return shuffle(gridItems);
};

const createShuffledBoxSymbols = () => {
  const symbolIds = Array.from({ length: 16 }, (_, i) => i);
  const emptyBoxes = Array(4).fill('empty');
  const noBoxes = Array(5).fill(null);
  const items = [...symbolIds, ...emptyBoxes, ...noBoxes];
  return shuffle(items);
};


const Game1 = ({ onGoHome }: Game1Props) => {
  const [gridSymbols, setGridSymbols] = useState(createShuffledGrid);
  const [boxSymbols, setBoxSymbols] = useState(createShuffledBoxSymbols);
  const [isWon, setIsWon] = useState(false);

  // State for custom drag logic
  const [dragState, setDragState] = useState<{
    index: number;
    startX: number;
    startY: number;
    axis: 'horizontal' | 'vertical' | null;
    dragX: number;
    dragY: number;
    maxPositive: number;
    maxNegative: number;
  } | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);

  const resetGame = () => {
    setGridSymbols(createShuffledGrid());
    setBoxSymbols(createShuffledBoxSymbols());
    setDragState(null);
  };

  const handlePlayAgain = () => {
    resetGame();
    setIsWon(false);
  };

  useEffect(() => {
    if (isWon) return; // No need to check if already won
    let matches = 0;
    let symbolCount = 0;
    for (let i = 0; i < gridSymbols.length; i++) {
      if (typeof gridSymbols[i] === 'number') {
        symbolCount++;
        if (gridSymbols[i] === boxSymbols[i]) {
          matches++;
        }
      }
    }
    if (symbolCount > 0 && matches === symbolCount) { // Ensure there are symbols to match
      setIsWon(true);
    }
  }, [boxSymbols, gridSymbols, isWon]);


  const handleDragStart = (clientX: number, clientY: number, index: number) => {
    if (isWon) return;
    setDragState({
      index,
      startX: clientX,
      startY: clientY,
      axis: null,
      dragX: 0,
      dragY: 0,
      maxPositive: 0,
      maxNegative: 0,
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    handleDragStart(e.clientX, e.clientY, index);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>, index: number) => {
    // e.preventDefault(); // Often better not to preventDefault on start to allow scrolling if needed, but for D&D usually we want to capture.
    // For a game like this, preventing default on the draggable item is usually good to prevent scrolling while dragging.
    // However, React's synthetic event might need e.persist() if we were async, but we are not.
    const touch = e.touches[0];
    handleDragStart(touch.clientX, touch.clientY, index);
  };

  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (!dragState) return;

    let { index, startX, startY, axis, maxPositive, maxNegative } = dragState;

    const deltaX = clientX - startX;
    const deltaY = clientY - startY;

    let currentAxis = axis;
    if (!currentAxis && (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10)) {
      currentAxis = Math.abs(deltaX) > Math.abs(deltaY) ? 'horizontal' : 'vertical';

      if (gridRef.current) {
        const totalGridWidth = gridRef.current.offsetWidth;
        const cellSizeWithGap = totalGridWidth / 5;
        let positiveEmptyCells = 0;
        let negativeEmptyCells = 0;

        if (currentAxis === 'horizontal') {
          // Check right
          for (let i = index + 1; Math.floor(i / 5) === Math.floor(index / 5) && i < 25; i++) {
            if (boxSymbols[i] === null) positiveEmptyCells++;
            else break;
          }
          // Check left
          for (let i = index - 1; Math.floor(i / 5) === Math.floor(index / 5) && i >= 0; i--) {
            if (boxSymbols[i] === null) negativeEmptyCells++;
            else break;
          }
        } else { // Vertical
          // Check down
          for (let i = index + 5; i < 25; i += 5) {
            if (boxSymbols[i] === null) positiveEmptyCells++;
            else break;
          }
          // Check up
          for (let i = index - 5; i >= 0; i -= 5) {
            if (boxSymbols[i] === null) negativeEmptyCells++;
            else break;
          }
        }
        maxPositive = positiveEmptyCells * cellSizeWithGap;
        maxNegative = -negativeEmptyCells * cellSizeWithGap;
      }
    }

    let finalDragX = 0;
    let finalDragY = 0;

    if (currentAxis === 'horizontal') {
      finalDragX = Math.max(maxNegative, Math.min(deltaX, maxPositive));
    } else if (currentAxis === 'vertical') {
      finalDragY = Math.max(maxNegative, Math.min(deltaY, maxPositive));
    }

    setDragState(prev => {
      if (!prev) return null;
      return {
        ...prev,
        axis: currentAxis,
        dragX: finalDragX,
        dragY: finalDragY,
        maxPositive,
        maxNegative,
      }
    });
  }, [dragState, boxSymbols]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!dragState) return;
    e.preventDefault();
    handleDragMove(e.clientX, e.clientY);
  }, [dragState, handleDragMove]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!dragState) return;
    e.preventDefault(); // Prevent scrolling while dragging
    const touch = e.touches[0];
    handleDragMove(touch.clientX, touch.clientY);
  }, [dragState, handleDragMove]);

  const handleDragEnd = useCallback(() => {
    if (!dragState) return;

    if (!gridRef.current) {
      setDragState(null);
      return;
    };

    const { index, dragX, dragY, axis } = dragState;

    const totalGridWidth = gridRef.current.offsetWidth;
    const cellSizeWithGap = totalGridWidth / 5;
    const moveThreshold = cellSizeWithGap / 3;

    let finalIndex = index;

    if (axis === 'horizontal' && Math.abs(dragX) > moveThreshold) {
      const cellsMoved = Math.round(dragX / cellSizeWithGap);
      finalIndex = index + cellsMoved;
    } else if (axis === 'vertical' && Math.abs(dragY) > moveThreshold) {
      const cellsMoved = Math.round(dragY / cellSizeWithGap);
      finalIndex = index + (cellsMoved * 5);
    }

    if (finalIndex !== index) {
      const newBoxSymbols = [...boxSymbols];
      [newBoxSymbols[index], newBoxSymbols[finalIndex]] = [newBoxSymbols[finalIndex], newBoxSymbols[index]];
      setBoxSymbols(newBoxSymbols);
    }

    setDragState(null);
  }, [dragState, boxSymbols]);

  const handleMouseUp = useCallback(() => {
    handleDragEnd();
  }, [handleDragEnd]);

  const handleTouchEnd = useCallback(() => {
    handleDragEnd();
  }, [handleDragEnd]);

  useEffect(() => {
    if (dragState) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleTouchEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [dragState, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  return (
    <>
      <style>{`
        @keyframes symbol-glow {
          0%, 100% {
            filter: drop-shadow(0 0 4px rgba(255, 235, 150, 0.8));
          }
          50% {
            filter: drop-shadow(0 0 10px rgba(255, 235, 150, 1));
          }
        }
        .symbol-glow {
          animation: symbol-glow 1.5s infinite ease-in-out;
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
        @keyframes jump-in {
          0% { transform: scale(0.5); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-jump-in {
          animation: jump-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        @keyframes tada {
          from { transform: scale(1); }
          10%, 20% { transform: scale(0.9) rotate(-3deg); }
          30%, 50%, 70%, 90% { transform: scale(1.1) rotate(3deg); }
          40%, 60%, 80% { transform: scale(1.1) rotate(-3deg); }
          100% { transform: scale(1) rotate(0); }
        }
        .animate-tada {
          animation: tada 1s ease-in-out;
        }
      `}</style>
      <div className="w-full max-w-4xl mx-auto bg-[#3a2d27] p-4 sm:p-6 rounded-2xl shadow-2xl relative" style={{ backgroundImage: `url('data:image/svg+xml;utf8,<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-48-50c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7z" fill="%239c877c" fill-opacity="0.05" fill-rule="evenodd"/></svg>')` }}>
        {isWon && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-white rounded-2xl p-8 text-center shadow-2xl transform animate-jump-in">
              <div className="text-6xl mb-4 animate-tada">🎉</div>
              <h2 className="text-3xl font-bold text-slate-800">Tebrikler!</h2>
              <p className="text-slate-600 mt-2">Tüm sembolleri doğru yerleştirdin.</p>
              <button
                onClick={handlePlayAgain}
                className="mt-6 bg-orange-500 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-300 transition-transform transform hover:scale-105"
              >
                Yeniden Oyna
              </button>
            </div>
          </div>
        )}
        <div className="w-full max-w-4xl flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={onGoHome}
              className="text-orange-200 hover:text-white font-semibold flex items-center transition group p-2 rounded-md hover:bg-white/10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              Oyun Seçimine Dön
            </button>
          </div>
          <h1 className="text-2xl font-bold text-orange-100">Oyun 1</h1>
          <button onClick={resetGame} className="bg-orange-500 text-white font-bold py-2 px-4 rounded-lg shadow-md hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-300">
            Yeni Zemin
          </button>
        </div>

        <div className="p-2 sm:p-3 bg-yellow-600/80 rounded-lg shadow-inner border-4 border-yellow-700">
          <div ref={gridRef} className="grid grid-cols-5 gap-1.5 sm:gap-2 bg-[#2a211c] p-1.5 sm:p-2 rounded-md">
            {gridSymbols.map((bgSymbolId, i) => {
              const boxContent = boxSymbols[i];
              const isDraggingThis = dragState && dragState.index === i;
              const isMatch = typeof boxContent === 'number' && boxContent === bgSymbolId;

              const boxDragStyle = isDraggingThis ? {
                transform: `translate(${dragState.dragX}px, ${dragState.dragY}px)`,
                transition: 'none', // Remove transition while dragging for instant feedback
              } : {
                transition: 'transform 0.2s ease-out', // Smoothly snap back if drop is invalid
              };

              const cellDragStyle = isDraggingThis ? {
                zIndex: 100,
              } : {};

              return (
                <div
                  key={i}
                  style={cellDragStyle}
                  className={`aspect-square bg-[#4a3a32] rounded-md flex items-center justify-center relative ${!isDraggingThis ? 'overflow-hidden' : ''}`}
                >
                  <SymbolIcon symbolId={bgSymbolId} className="w-3/5 h-3/5 text-black/40" />

                  {boxContent !== null && (
                    <div
                      onMouseDown={(e) => handleMouseDown(e, i)}
                      onTouchStart={(e) => handleTouchStart(e, i)}
                      style={boxDragStyle}
                      className={`absolute inset-0 bg-gradient-to-br from-[#a56d3b] to-[#784d22] border-2 border-[#5c3a19] rounded-md shadow-[inset_0_2px_4px_rgba(0,0,0,0.4),0_2px_3px_rgba(0,0,0,0.3)] flex items-center justify-center
                        ${isDraggingThis ? 'cursor-grabbing opacity-80 z-50' : 'cursor-grab z-10'}
                      `}
                    >
                      {typeof boxContent === 'number' && (
                        <SymbolIcon symbolId={boxContent} className={`w-4/5 h-4/5 transition-all duration-300 ${isMatch && !isDraggingThis ? 'text-yellow-200 symbol-glow' : 'text-[#4a3a32] drop-shadow-lg'}`} />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <p className="text-center text-orange-200 text-sm mt-3 px-4">Kutuları yatay veya dikey olarak komşu boş hücrelere sürükleyebilirsiniz.</p>
      </div>
    </>
  );
};

export default Game1;