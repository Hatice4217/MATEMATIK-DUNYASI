import React from 'react';

export const Game2Thumbnail = () => (
    <div className="w-full h-full bg-white border-4 border-black p-0.5">
        <div className="grid grid-cols-4 grid-rows-4 gap-1 h-full w-full bg-black">
            {/* Row 1 */}
            <div className="col-span-1 row-span-1 bg-white"></div>
            <div className="col-span-2 row-span-2 bg-red-600"></div>
            <div className="col-span-1 row-span-1 bg-white"></div>

            {/* Row 2 (partial, mixed with row 1 spans) */}
            <div className="col-span-1 row-span-2 bg-yellow-400"></div>
            <div className="col-span-1 row-span-1 bg-black"></div> {/* Separator/Black block */}

            {/* Row 3 */}
            <div className="col-span-1 row-span-1 bg-white"></div>
            <div className="col-span-1 row-span-2 bg-blue-600"></div>
            <div className="col-span-1 row-span-1 bg-white"></div>

            {/* Row 4 */}
            <div className="col-span-1 row-span-1 bg-black"></div>
            <div className="col-span-1 row-span-1 bg-white"></div>
            <div className="col-span-1 row-span-1 bg-yellow-400"></div>
        </div>
    </div>
);

export const Game3Thumbnail = () => (
    <div className="w-full h-full bg-slate-50 rounded-xl border-2 border-slate-200 flex items-center justify-center relative overflow-hidden">
        <svg viewBox="0 0 100 100" className="w-full h-full p-2">
            {/* Top Circle */}
            <circle cx="50" cy="35" r="25" fill="none" stroke="#F87171" strokeWidth="4" opacity="0.8" />
            {/* Bottom Left Circle */}
            <circle cx="35" cy="65" r="25" fill="none" stroke="#60A5FA" strokeWidth="4" opacity="0.8" />
            {/* Bottom Right Circle */}
            <circle cx="65" cy="65" r="25" fill="none" stroke="#34D399" strokeWidth="4" opacity="0.8" />

            {/* Shapes on intersections/paths */}
            <rect x="46" y="8" width="8" height="8" fill="#FBBF24" rx="1" transform="rotate(45 50 12)" />
            <circle cx="35" cy="65" r="4" fill="#60A5FA" />
            <path d="M65 61 L69 69 L61 69 Z" fill="#34D399" />

            {/* Arrows indicating rotation */}
            <path d="M50 35 m -10 0 a 10 10 0 1 0 20 0 a 10 10 0 1 0 -20 0" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 4" opacity="0.5" />
        </svg>
    </div>
);

export const Game4Thumbnail = () => (
    <div className="w-full h-full bg-slate-100 rounded-xl border-2 border-slate-200 flex items-center justify-center p-4">
        <div className="flex gap-3 items-end h-4/5 w-full justify-center">
            {/* Tube 1: Mixed */}
            <div className="w-8 h-full border-2 border-slate-400 rounded-b-full border-t-0 relative overflow-hidden bg-white/50">
                <div className="absolute bottom-0 w-full h-1/4 bg-red-500"></div>
                <div className="absolute bottom-1/4 w-full h-1/4 bg-blue-500"></div>
                <div className="absolute bottom-2/4 w-full h-1/4 bg-green-500"></div>
            </div>

            {/* Tube 2: Mixed */}
            <div className="w-8 h-full border-2 border-slate-400 rounded-b-full border-t-0 relative overflow-hidden bg-white/50">
                <div className="absolute bottom-0 w-full h-1/4 bg-yellow-400"></div>
                <div className="absolute bottom-1/4 w-full h-1/4 bg-red-500"></div>
                <div className="absolute bottom-2/4 w-full h-1/4 bg-blue-500"></div>
            </div>

            {/* Tube 3: Partial */}
            <div className="w-8 h-full border-2 border-slate-400 rounded-b-full border-t-0 relative overflow-hidden bg-white/50">
                <div className="absolute bottom-0 w-full h-1/4 bg-green-500"></div>
            </div>

            {/* Tube 4: Empty */}
            <div className="w-8 h-full border-2 border-slate-400 rounded-b-full border-t-0 relative bg-white/50"></div>
        </div>
    </div>
);
