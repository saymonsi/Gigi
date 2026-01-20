
import React from 'react';

interface Icon3DProps {
  type: 'CAR' | 'BARRIER' | 'COIN' | 'PLAYER';
  color?: string;
  className?: string;
  isPaused?: boolean;
}

export const Icon3D: React.FC<Icon3DProps> = ({ type, color = '#3b82f6', className = '', isPaused = false }) => {
  if (type === 'PLAYER') {
    const animationClass = isPaused ? '' : 'animate-run-bounce';
    const limbAnimation = isPaused ? '' : 'infinite linear';

    return (
      <div className={`relative w-12 h-24 ${className} ${animationClass}`} style={{ transformStyle: 'preserve-3d' }}>
        {/* Head */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-8 bg-[#ffdbac] rounded-lg shadow-md" style={{ transform: 'translateZ(10px)' }}>
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-full h-1/2 bg-yellow-500 rounded-t-lg -translate-y-2"></div> {/* Hair */}
            <div className="absolute top-4 left-2 w-1 h-1 bg-black rounded-full"></div> {/* Eye */}
            <div className="absolute top-4 right-2 w-1 h-1 bg-black rounded-full"></div> {/* Eye */}
        </div>

        {/* Torso */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 w-10 h-10 bg-blue-500 rounded-sm" style={{ transform: 'translateZ(5px)' }}>
             {/* Logo on shirt */}
             <div className="absolute top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white opacity-50"></div>
        </div>

        {/* Left Arm */}
        <div className={`absolute top-9 left-0 w-3 h-8 bg-blue-400 origin-top rounded-full ${isPaused ? '' : 'animate-run-left-arm'}`} style={{ transformStyle: 'preserve-3d' }}>
             <div className="absolute bottom-0 w-full h-2 bg-[#ffdbac] rounded-full"></div>
        </div>

        {/* Right Arm */}
        <div className={`absolute top-9 right-0 w-3 h-8 bg-blue-400 origin-top rounded-full ${isPaused ? '' : 'animate-run-right-arm'}`} style={{ transformStyle: 'preserve-3d' }}>
             <div className="absolute bottom-0 w-full h-2 bg-[#ffdbac] rounded-full"></div>
        </div>

        {/* Left Leg */}
        <div className={`absolute top-[42px] left-2 w-4 h-10 bg-zinc-800 origin-top rounded-sm ${isPaused ? '' : 'animate-run-left-leg'}`} style={{ transformStyle: 'preserve-3d' }}>
             <div className="absolute bottom-0 w-full h-3 bg-red-500 rounded-sm"></div> {/* Shoe */}
        </div>

        {/* Right Leg */}
        <div className={`absolute top-[42px] right-2 w-4 h-10 bg-zinc-800 origin-top rounded-sm ${isPaused ? '' : 'animate-run-right-leg'}`} style={{ transformStyle: 'preserve-3d' }}>
             <div className="absolute bottom-0 w-full h-3 bg-red-500 rounded-sm"></div> {/* Shoe */}
        </div>

        {/* Back depth for torso */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 w-10 h-10 bg-blue-700 rounded-sm" style={{ transform: 'translateZ(-2px)' }}></div>
      </div>
    );
  }

  if (type === 'CAR') {
    return (
      <div className={`relative w-16 h-20 ${className}`} style={{ transformStyle: 'preserve-3d' }}>
        <div className="absolute inset-0 rounded-lg shadow-xl" style={{ backgroundColor: color, transform: 'translateZ(8px)' }}>
            <div className="w-full h-1/3 bg-zinc-800/40 rounded-t-lg"></div>
        </div>
        <div className="absolute h-full w-3 -left-1 bg-black/20" style={{ transform: 'rotateY(-90deg)' }}></div>
      </div>
    );
  }

  if (type === 'BARRIER') {
    return (
      <div className={`relative w-20 h-10 ${className}`} style={{ transformStyle: 'preserve-3d' }}>
        <div className="absolute inset-0 bg-yellow-500 border-4 border-black flex items-center justify-center font-bold text-black" style={{ transform: 'translateZ(20px)' }}>
          STOP
        </div>
        <div className="absolute w-full h-10 bg-yellow-700" style={{ transform: 'rotateX(-90deg) translateZ(5px)' }}></div>
      </div>
    );
  }

  if (type === 'COIN') {
    return (
      <div className={`relative w-10 h-10 animate-bounce ${className}`} style={{ transformStyle: 'preserve-3d' }}>
        <div className="absolute inset-0 rounded-full bg-yellow-400 border-2 border-yellow-600 shadow-lg flex items-center justify-center text-yellow-800 font-bold" style={{ transform: 'rotateY(0deg) translateZ(5px)' }}>
          $
        </div>
        <div className="absolute inset-0 rounded-full bg-yellow-500" style={{ transform: 'rotateY(180deg) translateZ(5px)' }}></div>
      </div>
    );
  }

  return null;
};
