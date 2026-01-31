import React from 'react';

interface LevelIconProps {
  level: number;
}

const LevelIcon = ({ level }: LevelIconProps) => {
  if (level <= 0) {
    return <span className="text-slate-400">-</span>;
  }

  return (
    <div className="relative inline-flex items-center justify-center w-8 h-8">
      {/* Main Icon Body */}
      <div className="w-full h-full rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 p-0.5 shadow-lg">
        <div className="w-full h-full rounded-full bg-gray-800 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900 via-gray-900 to-black flex items-center justify-center relative overflow-hidden">
          {/* Stars for cosmic effect */}
          <div className="absolute top-1/4 left-1/4 w-0.5 h-0.5 bg-white rounded-full opacity-70 animate-pulse delay-100"></div>
          <div className="absolute top-1/2 left-1/3 w-px h-px bg-white rounded-full opacity-60 animate-pulse delay-300"></div>
          <div className="absolute top-1/3 left-3/4 w-0.5 h-0.5 bg-white rounded-full opacity-80 animate-pulse"></div>
          <div className="absolute top-2/3 left-3/4 w-px h-px bg-white rounded-full opacity-50 animate-pulse delay-500"></div>
          
          {/* Arrow Icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_3px_rgba(165,180,252,0.7)]">
            <defs>
              <linearGradient id="levelArrowGrad" x1="12" y1="5" x2="12" y2="19" gradientUnits="userSpaceOnUse">
                <stop stopColor="#a5b4fc" />
                <stop offset="1" stopColor="#6366f1" />
              </linearGradient>
            </defs>
            <path d="M12 9L17 14L12 19L7 14L12 9Z" fill="url(#levelArrowGrad)" opacity="0.6"/>
            <path d="M12 5L17 10L12 15L7 10L12 5Z" fill="url(#levelArrowGrad)"/>
          </svg>
        </div>
      </div>
      
      {/* Level Number Badge */}
      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-blue-800 border-2 border-amber-400 flex items-center justify-center shadow-md">
        <span className="text-white text-[9px] font-bold">{level}</span>
      </div>
    </div>
  );
};

export default LevelIcon;