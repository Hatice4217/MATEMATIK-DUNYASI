
import React, { useState, useEffect, useCallback, useRef } from 'react';

interface Game2Props {
  onGoHome: () => void;
}

// Constants
const GRID_WIDTH = 8;
const GRID_HEIGHT = 12;
const PUZZLE_IMAGE_URL = '/resim/mond.jpg';

const PIECE_PROTO = [
  { w: 4, h: 6, count: 1 }, { w: 4, h: 4, count: 1 }, { w: 2, h: 6, count: 1 },
  { w: 1, h: 2, count: 5 }, { w: 4, h: 2, count: 1 }, { w: 2, h: 2, count: 2 },
  { w: 3, h: 2, count: 1 }, { w: 2, h: 1, count: 3 }, { w: 3, h: 1, count: 1 }, { w: 1, h: 1, count: 3 }
];

// Type Definitions
interface PieceDefinition { w: number; h: number; count: number; }
interface Piece extends Omit<PieceDefinition, 'count'> { id: number; }
interface Slot {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

// --- Puzzle Piece Canvas Component ---
interface PuzzlePieceProps {
  position: Slot;
  crop: Slot;
  image: HTMLImageElement | null;
  containerWidth: number;
  containerHeight: number;
  gridWidth: number;
  gridHeight: number;
  onClick: () => void;
  className: string;
  isWon: boolean;
}

const PuzzlePiece: React.FC<PuzzlePieceProps> = ({ position, crop, image, containerWidth, containerHeight, gridWidth, gridHeight, onClick, className, isWon }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const cellWidth = containerWidth / gridWidth;
  const cellHeight = containerHeight / gridHeight;

  useEffect(() => {
    if (canvasRef.current && image && crop) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const sWidth = crop.w * (image.naturalWidth / gridWidth);
        const sHeight = crop.h * (image.naturalHeight / gridHeight);
        const sx = crop.x * (image.naturalWidth / gridWidth);
        const sy = crop.y * (image.naturalHeight / gridHeight);

        canvas.width = sWidth;
        canvas.height = sHeight;

        ctx.drawImage(image, sx, sy, sWidth, sHeight, 0, 0, sWidth, sHeight);
      }
    }
  }, [crop, image, gridWidth, gridHeight]);

  return (
    <canvas
      ref={canvasRef}
      onClick={onClick}
      className={`absolute box-border border-2 transition-all duration-1000 ease-in-out cursor-pointer ${className}`}
      style={{
        width: `${position.w * cellWidth}px`,
        height: `${position.h * cellHeight}px`,
        top: `${position.y * cellHeight}px`,
        left: `${position.x * cellWidth}px`,
        borderColor: isWon ? 'transparent' : '#e2e8f0', // slate-200
      }}
      aria-label={`Parça ${crop.id}`}
    />
  );
};


// Helper functions
const expand = (proto: PieceDefinition[]): Piece[] => {
  let arr: Piece[] = [], id = 1;
  proto.forEach(p => {
    for (let i = 0; i < p.count; i++) arr.push({ w: p.w, h: p.h, id: id++ });
  });
  return arr;
};

const shuffleArray = <T,>(a: T[]): T[] => {
  const newArray = [...a];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const makeGrid = () => Array.from({ length: GRID_HEIGHT }, () => Array(GRID_WIDTH).fill(0));

const canPlace = (grid: number[][], p: { w: number, h: number }, x: number, y: number): boolean => {
  if (x + p.w > GRID_WIDTH || y + p.h > GRID_HEIGHT) return false;
  for (let dy = 0; dy < p.h; dy++) {
    for (let dx = 0; dx < p.w; dx++) {
      if (grid[y + dy][x + dx] !== 0) return false;
    }
  }
  return true;
};

const place = (grid: number[][], p: { w: number, h: number }, x: number, y: number, id: number): void => {
  for (let dy = 0; dy < p.h; dy++) {
    for (let dx = 0; dx < p.w; dx++) grid[y + dy][x + dx] = id;
  }
};

const Game2 = ({ onGoHome }: Game2Props) => {
  const [layout, setLayout] = useState<Slot[]>([]);
  const [shuffledPieces, setShuffledPieces] = useState<Slot[]>([]);
  const [statusText, setStatusText] = useState('Hazırlanıyor...');
  const [isGenerating, setIsGenerating] = useState(true);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [selectedPieceIndex, setSelectedPieceIndex] = useState<number | null>(null);
  const [moveCount, setMoveCount] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const generationRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const img = new Image();
    img.src = PUZZLE_IMAGE_URL;
    img.onload = () => setImage(img);
  }, []);

  const generateLayout = useCallback(async (currentGeneration: number) => {
    if (generationRef.current !== currentGeneration) return;
    setStatusText('Aranıyor...');
    setIsGenerating(true);
    setLayout([]);
    setShuffledPieces([]);
    setIsWon(false);
    setShowModal(false);
    setMoveCount(0);
    setSelectedPieceIndex(null);

    const piecesToPlace = expand(PIECE_PROTO);

    let attempt = 0;
    while (true) {
      if (generationRef.current !== currentGeneration) return;
      attempt++;
      const grid = makeGrid();
      const shuffledPiecesForPlacement = shuffleArray(piecesToPlace);
      shuffledPiecesForPlacement.sort((a, b) => (b.w * b.h) - (a.w * a.h));
      let success = true;

      for (const p of shuffledPiecesForPlacement) {
        let placed = false;
        for (let t = 0; t < 400; t++) {
          const x = Math.floor(Math.random() * (GRID_WIDTH - p.w + 1));
          const y = Math.floor(Math.random() * (GRID_HEIGHT - p.h + 1));
          if (canPlace(grid, p, x, y)) {
            place(grid, p, x, y, p.id);
            placed = true;
            break;
          }
        }
        if (!placed) {
          success = false;
          break;
        }
      }

      if (success) {
        if (generationRef.current !== currentGeneration) return;

        const piecesMap = new Map<number, { minX: number, minY: number, maxX: number, maxY: number }>();
        for (let y = 0; y < GRID_HEIGHT; y++) {
          for (let x = 0; x < GRID_WIDTH; x++) {
            const id = grid[y][x];
            if (id === 0) continue;
            const rect = piecesMap.get(id);
            if (!rect) {
              piecesMap.set(id, { minX: x, minY: y, maxX: x + 1, maxY: y + 1 });
            } else {
              rect.maxX = Math.max(rect.maxX, x + 1);
              rect.maxY = Math.max(rect.maxY, y + 1);
            }
          }
        }

        const solvedLayout: Slot[] = [];
        piecesMap.forEach((rect, id) => {
          solvedLayout.push({
            id,
            x: rect.minX,
            y: rect.minY,
            w: rect.maxX - rect.minX,
            h: rect.maxY - rect.minY,
          });
        });
        solvedLayout.sort((a, b) => a.id - b.id);

        let initialShuffle = shuffleArray([...solvedLayout]);
        let isSolvedInitially = initialShuffle.every((p, i) => p.id === solvedLayout[i].id);
        while (isSolvedInitially) {
          initialShuffle = shuffleArray([...initialShuffle]);
          isSolvedInitially = initialShuffle.every((p, i) => p.id === solvedLayout[i].id);
        }

        setLayout(solvedLayout);
        setShuffledPieces(initialShuffle);
        setStatusText(`Tamamlandı (${attempt}. deneme)`);
        setIsGenerating(false);
        return;
      }

      if (attempt > 500) {
        if (generationRef.current === currentGeneration) {
          setStatusText('Çözüm bulunamadı, yeniden dene.');
          setIsGenerating(false);
        }
        return;
      }
      if (attempt % 10 === 0) {
        if (generationRef.current !== currentGeneration) return;
        await new Promise(r => setTimeout(r, 0));
      }
    }
  }, []);

  const handleNewLayout = () => {
    const generationId = ++generationRef.current;
    generateLayout(generationId);
  }

  useEffect(() => {
    handleNewLayout();
    return () => { generationRef.current++; };
  }, [generateLayout]);

  const handlePieceClick = (index: number) => {
    if (isWon || isGenerating) return;

    if (selectedPieceIndex === null) {
      setSelectedPieceIndex(index);
    } else {
      if (selectedPieceIndex === index) {
        setSelectedPieceIndex(null);
      } else {
        const newShuffledPieces = [...shuffledPieces];
        [newShuffledPieces[selectedPieceIndex], newShuffledPieces[index]] = [newShuffledPieces[index], newShuffledPieces[selectedPieceIndex]];

        setShuffledPieces(newShuffledPieces);
        setSelectedPieceIndex(null);
        const newMoveCount = moveCount + 1;
        setMoveCount(newMoveCount);

        const isGameWon = layout.every((piece, i) => newShuffledPieces[i].id === piece.id);
        if (isGameWon) {
          setIsWon(true);
          setStatusText(`Tamamlandı (${newMoveCount} hamle)`);
        }
      }
    }
  };

  useEffect(() => {
    if (isWon) {
      console.log('Game Won! Starting timeout...');
      const timer = setTimeout(() => {
        console.log('Timeout finished, showing modal');
        setShowModal(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isWon]);

  console.log('Render - isWon:', isWon, 'showModal:', showModal);


  const containerWidth = containerRef.current?.offsetWidth || 352;
  const containerHeight = (containerWidth / GRID_WIDTH) * GRID_HEIGHT;

  return (
    <div className="w-full max-w-lg mx-auto bg-white rounded-2xl shadow-2xl p-4 text-center transform transition-all relative">

      {showModal && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-30 rounded-2xl">
          <div className="bg-white p-8 rounded-lg shadow-lg text-center transform scale-100 transition-transform">
            <h2 className="text-2xl font-bold mb-2 text-slate-800">Tebrikler, Kazandın!</h2>
            <p className="text-slate-600">Bulmacayı {moveCount} hamlede tamamladın.</p>
            <button
              onClick={handleNewLayout}
              className="mt-6 bg-orange-500 text-white font-bold py-2 px-6 rounded-lg shadow-md hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-300"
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
            className="text-slate-600 hover:text-slate-800 font-semibold flex items-center transition group p-2 rounded-md hover:bg-slate-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Oyun Seçimine Dön
          </button>
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800">Oyun 2</h1>
          <p className="text-sm text-slate-500">Resmi Tamamla</p>
        </div>
        <div className="flex flex-col items-end flex-shrink-0">
          <button
            onClick={handleNewLayout}
            disabled={isGenerating}
            className="bg-orange-500 text-white font-bold py-2 px-4 rounded-lg shadow-md hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-300 disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
            Yeni Düzen
          </button>
          <div className="text-sm text-slate-500 mt-1">
            {isWon ? `Tamamlandı (${moveCount} hamle)` : isGenerating ? statusText : `Hamle: ${moveCount}`}
          </div>
        </div>
      </div>

      <main className="flex justify-center p-4 bg-slate-200 rounded-lg shadow-inner">
        <div ref={containerRef} className="w-full max-w-[352px]">
          {(isGenerating || !image || shuffledPieces.length === 0) ? (
            <div className="aspect-[8/12] w-full flex flex-col items-center justify-center text-slate-600 font-semibold">
              <svg className="animate-spin -ml-1 mr-3 h-8 w-8 text-slate-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="mt-2">{statusText}</p>
            </div>
          ) : (
            <div
              className="relative w-full aspect-[8/12] bg-white"
            >
              {layout.map((positionSlot, index) => {
                if (!shuffledPieces[index]) return null;

                const isSelected = selectedPieceIndex === index;
                const isInteractive = selectedPieceIndex !== null && !isSelected;

                const dynamicClassName = `transition-all duration-300 
                ${isSelected ? 'z-20 ring-4 ring-blue-500 shadow-lg' : 'z-10'}
              `;

                return (
                  <PuzzlePiece
                    key={positionSlot.id}
                    position={positionSlot}
                    crop={shuffledPieces[index]}
                    image={image}
                    containerWidth={containerWidth}
                    containerHeight={containerHeight}
                    gridWidth={GRID_WIDTH}
                    gridHeight={GRID_HEIGHT}
                    onClick={() => handlePieceClick(index)}
                    className={dynamicClassName}
                    isWon={isWon}
                  />
                );
              })}
            </div>
          )}
        </div>
      </main>
      <p className="text-center text-slate-500 text-sm mt-3 px-4">Parçaların resim içeriklerini değiştirmek için önce birine, sonra diğerine tıklayın.</p>
    </div>
  );
};

export default Game2;
