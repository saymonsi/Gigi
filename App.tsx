
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Lane, Obstacle, GameStatus, GameState } from './types';
import { INITIAL_SPEED, MAX_SPEED, SPEED_INCREMENT, SPAWN_INTERVAL, OBSTACLE_TYPES, CAR_COLORS } from './constants';
import { Icon3D } from './components/Icon3D';
import { getGameCommentary } from './services/geminiService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    status: 'START',
    score: 0,
    coins: 0,
    speed: INITIAL_SPEED,
    playerLane: 0,
    obstacles: [],
  });

  const [isColliding, setIsColliding] = useState(false);
  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>();
  const spawnTimerRef = useRef<number>(0);

  const startGame = () => {
    setGameState({
      status: 'PLAYING',
      score: 0,
      coins: 0,
      speed: INITIAL_SPEED,
      playerLane: 0,
      obstacles: [],
      aiComment: undefined,
    });
    setIsColliding(false);
    lastTimeRef.current = performance.now();
  };

  const gameOver = useCallback(async () => {
    setIsColliding(true);
    setGameState(prev => ({ ...prev, status: 'GAMEOVER' }));
    
    // Get AI commentary
    const comment = await getGameCommentary(gameState.score, gameState.coins);
    setGameState(prev => ({ ...prev, aiComment: comment }));
  }, [gameState.score, gameState.coins]);

  const movePlayer = useCallback((direction: 'LEFT' | 'RIGHT') => {
    if (gameState.status !== 'PLAYING') return;

    setGameState(prev => {
      let nextLane = prev.playerLane;
      if (direction === 'LEFT' && prev.playerLane > -1) nextLane--;
      if (direction === 'RIGHT' && prev.playerLane < 1) nextLane++;
      return { ...prev, playerLane: nextLane as Lane };
    });
  }, [gameState.status]);

  // Handle Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') movePlayer('LEFT');
      if (e.key === 'ArrowRight') movePlayer('RIGHT');
      if (e.key === 'Enter' && (gameState.status === 'START' || gameState.status === 'GAMEOVER')) startGame();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer, gameState.status]);

  // Game Loop
  const update = useCallback((time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time;
    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;

    if (gameState.status === 'PLAYING') {
      setGameState(prev => {
        // Update score and speed
        const newScore = prev.score + Math.floor(prev.speed * 10);
        const newSpeed = Math.min(prev.speed + SPEED_INCREMENT, MAX_SPEED);

        // Move obstacles
        let collided = false;
        let collectedCoin = false;
        
        const updatedObstacles = prev.obstacles
          .map(obs => ({ ...obs, z: obs.z - prev.speed * 1.5 }))
          .filter(obs => {
            // Collision detection
            // Player is effectively at z=0 to z=12
            if (obs.z > 0 && obs.z < 12 && obs.lane === prev.playerLane) {
              if (obs.type === 'COIN') {
                collectedCoin = true;
                return false; // Remove coin
              } else {
                collided = true;
              }
            }
            return obs.z > -20; // Keep until far behind
          });

        // Spawn logic
        spawnTimerRef.current += deltaTime;
        if (spawnTimerRef.current > (SPAWN_INTERVAL / prev.speed)) {
          spawnTimerRef.current = 0;
          const lane: Lane = (Math.floor(Math.random() * 3) - 1) as Lane;
          const type = OBSTACLE_TYPES[Math.floor(Math.random() * OBSTACLE_TYPES.length)];
          const newObstacle: Obstacle = {
            id: Date.now(),
            lane,
            z: 100,
            type,
            color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)],
          };
          updatedObstacles.push(newObstacle);
        }

        if (collided) {
          gameOver();
          return prev;
        }

        return {
          ...prev,
          score: newScore,
          speed: newSpeed,
          coins: collectedCoin ? prev.coins + 1 : prev.coins,
          obstacles: updatedObstacles,
        };
      });
    }

    requestRef.current = requestAnimationFrame(update);
  }, [gameState.status, gameOver]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [update]);

  return (
    <div className={`relative w-full h-screen overflow-hidden bg-zinc-900 select-none ${isColliding ? 'animate-shake' : ''}`}>
      {/* HUD */}
      <div className="absolute top-8 left-8 z-50 flex flex-col gap-2">
        <div className="bg-black/50 backdrop-blur-md p-4 rounded-xl border border-white/10">
          <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Score</p>
          <p className="text-3xl font-bungee text-orange-500 leading-none">{gameState.score.toLocaleString()}</p>
        </div>
        <div className="bg-black/50 backdrop-blur-md p-4 rounded-xl border border-white/10 flex items-center gap-3">
          <Icon3D type="COIN" className="w-6 h-6 animate-none" />
          <div>
            <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Coins</p>
            <p className="text-2xl font-bungee text-yellow-400 leading-none">{gameState.coins}</p>
          </div>
        </div>
      </div>

      {/* Speedometer */}
      <div className="absolute top-8 right-8 z-50">
        <div className="bg-black/50 backdrop-blur-md p-4 rounded-xl border border-white/10 text-right">
            <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Speed</p>
            <p className="text-2xl font-bungee text-blue-400 leading-none">{(gameState.speed * 60).toFixed(0)} KM/H</p>
        </div>
      </div>

      {/* Collision Flash Overlay */}
      {isColliding && (
        <div className="absolute inset-0 z-[90] pointer-events-none animate-flash"></div>
      )}

      {/* Game Scene */}
      <div className="perspective-container relative w-full h-full flex items-center justify-center overflow-hidden">
        
        {/* Sky / Environment */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900 via-purple-900 to-zinc-900 opacity-50"></div>
        <div className="absolute top-[30%] w-full h-1 bg-white/20 blur-sm"></div> {/* Horizon */}

        {/* Road Surface */}
        <div className="road-surface relative w-[600px] h-[1000px] bg-zinc-800 border-x-8 border-yellow-500 shadow-2xl overflow-hidden">
          {/* Lane Markers */}
          <div className="absolute inset-0 flex justify-evenly pointer-events-none">
            <div className="h-full w-2 border-r-4 border-dashed border-white/30"></div>
            <div className="h-full w-2 border-r-4 border-dashed border-white/30"></div>
          </div>

          {/* Road Texture Lines (Simulating movement) */}
          <div 
            className="absolute inset-0 opacity-10"
            style={{ 
                backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 100px, #fff 100px, #fff 102px)',
                backgroundPosition: `0 ${gameState.status === 'PLAYING' ? (Date.now() * gameState.speed / 10) % 102 : 0}px` 
            }}
          ></div>

          {/* Obstacles */}
          {gameState.obstacles.map(obs => (
            <div
              key={obs.id}
              className="absolute transition-transform duration-75 ease-linear"
              style={{
                left: `${(obs.lane + 1) * 33.33 + 16.66}%`,
                bottom: `${obs.z}%`,
                transform: `translate(-50%, 0) scale(${0.2 + (obs.z / 100) * 0.8})`,
                zIndex: Math.floor(obs.z)
              }}
            >
              <Icon3D type={obs.type} color={obs.color} />
            </div>
          ))}

          {/* Player */}
          <div
            className={`absolute transition-all duration-200 ease-out ${isColliding ? 'rotate-12 translate-y-4' : ''}`}
            style={{
              left: `${(gameState.playerLane + 1) * 33.33 + 16.66}%`,
              bottom: '5%',
              transform: `translate(-50%, 0) ${isColliding ? 'rotate(15deg) scale(0.9)' : ''}`,
              zIndex: 100
            }}
          >
            <Icon3D type="PLAYER" isPaused={gameState.status !== 'PLAYING'} />
            
            {/* Wreck Sparks */}
            {isColliding && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-32 h-32 bg-orange-500/40 rounded-full blur-2xl spark-particle"></div>
                <div className="w-16 h-16 bg-yellow-400 rounded-full blur-xl spark-particle delay-75"></div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Start Overlay */}
      {gameState.status === 'START' && (
        <div className="absolute inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-center flex-col items-center justify-center p-6 text-center">
            <h1 className="text-6xl md:text-8xl font-bungee text-orange-500 mb-4 drop-shadow-[0_5px_15px_rgba(249,115,22,0.5)]">
                HIGHWAY SURFER
            </h1>
            <p className="text-xl text-zinc-300 mb-12 max-w-md">
                Уворачивайся от машин, собирай монеты и стань легендой шоссе!
            </p>
            <button 
                onClick={startGame}
                className="group relative px-12 py-6 bg-orange-500 hover:bg-orange-400 text-white rounded-full font-bungee text-2xl transition-all hover:scale-105 active:scale-95 shadow-[0_10px_0_rgb(194,65,12)] hover:shadow-[0_5px_0_rgb(194,65,12)] translate-y-[-5px] active:translate-y-0"
            >
                ИГРАТЬ (ENTER)
            </button>
            <div className="mt-12 flex gap-8 text-zinc-500 uppercase font-bold text-sm tracking-widest">
                <span>← Лево</span>
                <span>Право →</span>
            </div>
        </div>
      )}

      {/* Game Over Overlay */}
      {gameState.status === 'GAMEOVER' && (
        <div className="absolute inset-0 z-[100] bg-red-900/40 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
            <h2 className="text-6xl md:text-8xl font-bungee text-white mb-2 italic drop-shadow-2xl">АВАРИЯ!</h2>
            
            <div className="bg-black/60 p-8 rounded-3xl border-2 border-white/10 mb-8 max-w-lg w-full shadow-2xl">
                <div className="grid grid-cols-2 gap-8 mb-8">
                    <div>
                        <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-1">Финальный Счет</p>
                        <p className="text-4xl font-bungee text-orange-500">{gameState.score.toLocaleString()}</p>
                    </div>
                    <div>
                        <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-1">Монет</p>
                        <p className="text-4xl font-bungee text-yellow-400">{gameState.coins}</p>
                    </div>
                </div>
                
                {gameState.aiComment && (
                   <div className="bg-zinc-800/50 p-4 rounded-xl italic text-zinc-200 border-l-4 border-orange-500 shadow-inner">
                       "{gameState.aiComment}"
                   </div>
                )}
            </div>

            <button 
                onClick={startGame}
                className="group relative px-12 py-6 bg-white text-black hover:bg-zinc-200 rounded-full font-bungee text-2xl transition-all hover:scale-105 active:scale-95 shadow-[0_10px_0_rgb(161,161,170)] hover:shadow-[0_5px_0_rgb(161,161,170)] translate-y-[-5px] active:translate-y-0"
            >
                РЕСТАРТ
            </button>
        </div>
      )}

      {/* Touch Controls (Mobile) */}
      <div className="absolute bottom-10 left-0 w-full flex justify-between px-10 z-[60] lg:hidden">
         <button 
            onPointerDown={() => movePlayer('LEFT')}
            className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full border-2 border-white/20 flex items-center justify-center active:bg-white/30"
         >
            <span className="text-4xl">←</span>
         </button>
         <button 
            onPointerDown={() => movePlayer('RIGHT')}
            className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full border-2 border-white/20 flex items-center justify-center active:bg-white/30"
         >
            <span className="text-4xl">→</span>
         </button>
      </div>
    </div>
  );
};

export default App;
