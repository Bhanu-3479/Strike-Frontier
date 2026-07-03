import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Target, Coins, ArrowLeft, Trophy, User } from 'lucide-react';
import { UserProfile, GameState } from '../types';
import { GAME_CONFIG, WEAPONS } from '../constants';
import { audio } from '../lib/audio';

interface GameScreenProps {
  user: UserProfile;
  onFinishLevel: (score: number, money: number, level: number) => void;
  onClaimReward: (score: number, money: number, level: number) => void;
  onBack: () => void;
  updateMissionProgress: (type: 'kills' | 'score' | 'levels', amount: number) => void;
}

interface TargetEntity {
  id: number;
  x: number;
  y: number;
  health: number;
  speed: number;
  moveType: 'sine' | 'bounce' | 'random';
  targetX?: number;
}

interface FloatingDamage {
  id: number;
  x: number;
  y: number;
  damage: number;
  timestamp: number;
}

interface BulletEntity {
  id: number;
  x: number;
  y: number;
  angle: number;
}

interface EnemyBulletEntity {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

export const GameScreen: React.FC<GameScreenProps> = ({ user, onFinishLevel, onClaimReward, onBack, updateMissionProgress }) => {
  const [gameState, setGameState] = useState<GameState>({
    level: user.levelsUnlocked,
    score: 0,
    health: 100,
    moneyEarned: 0,
    unclaimedRewards: 0,
    isGameOver: false,
    isLevelComplete: false
  });

  const [targets, setTargets] = useState<TargetEntity[]>([]);
  const [bullets, setBullets] = useState<BulletEntity[]>([]);
  const [enemyBullets, setEnemyBullets] = useState<EnemyBulletEntity[]>([]);
  const [floatingDamages, setFloatingDamages] = useState<FloatingDamage[]>([]);
  const [playerPos, setPlayerPos] = useState({ x: 50, y: 80 }); // Percentage
  const [velocity, setVelocity] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [isShooting, setIsShooting] = useState(false);
  const isShootingRef = useRef(false);
  const [targetsDefeated, setTargetsDefeated] = useState(0);
  const [totalTargets, setTotalTargets] = useState(0);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const playerPosRef = useRef({ x: 50, y: 80 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const currentWeapon = React.useMemo(() => 
    WEAPONS.find(w => w.id === user.currentWeaponId) || WEAPONS[0],
    [user.currentWeaponId]
  );
  const lastShotTime = useRef(0);

  // Check if mobile or tablet (handheld mode)
  useEffect(() => {
    const checkMobile = () => {
      // Primary input is coarse (touch)
      const isTouchPrimary = window.matchMedia('(pointer: coarse)').matches;
      // Most laptops/desktops are > 1024, but some tablets (iPad Pro) can be up to 1366
      const isHandheldSize = window.innerWidth < 1024; 
      
      setIsMobile(isTouchPrimary && isHandheldSize);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Keyboard controls for laptop/desktop
  useEffect(() => {
    if (isMobile) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.code === 'Space') {
        setIsShooting(true);
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        velocityRef.current = { ...velocityRef.current, x: -1 };
        setVelocity(v => ({ ...v, x: -1 }));
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        velocityRef.current = { ...velocityRef.current, x: 1 };
        setVelocity(v => ({ ...v, x: 1 }));
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.code === 'Space') {
        setIsShooting(false);
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        velocityRef.current = { ...velocityRef.current, x: 0 };
        setVelocity(v => ({ ...v, x: 0 }));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isMobile]);

  // Sync states to refs for game loop access without dependency triggers
  useEffect(() => {
    playerPosRef.current = playerPos;
  }, [playerPos]);

  useEffect(() => {
    isShootingRef.current = isShooting;
  }, [isShooting]);

  // Initialize targets
  useEffect(() => {
    const targetCount = 3 + gameState.level * 2;
    setTotalTargets(targetCount);
    setTargetsDefeated(0);
    const moveTypes: ('sine' | 'bounce' | 'random')[] = ['sine', 'bounce', 'random'];
    const newTargets: TargetEntity[] = Array.from({ length: targetCount }).map((_, i) => ({
      id: Math.random(),
      x: 10 + Math.random() * 80,
      y: 10 + Math.random() * 40,
      health: 20 + gameState.level * 10,
      speed: 1 + Math.random() * (gameState.level * 0.5),
      moveType: moveTypes[i % moveTypes.length],
      targetX: 10 + Math.random() * 80
    }));
    setTargets(newTargets);
  }, [gameState.level]);

  // Game Loop
  useEffect(() => {
    if (gameState.isGameOver || gameState.isLevelComplete) return;

    const interval = setInterval(() => {
      let killsThisTick = 0;
      let playerHitThisTick = false;

      // Move player based on velocity (for joystick)
      if (velocityRef.current.x !== 0 || velocityRef.current.y !== 0) {
        setPlayerPos(prev => ({
          x: Math.max(5, Math.min(95, prev.x + velocityRef.current.x * 1.5)),
          y: Math.max(60, Math.min(95, prev.y + velocityRef.current.y * 1.5))
        }));
      }

      // Move player bullets
      setBullets(prev => prev.filter(b => b.y > -5).map(b => ({ ...b, y: b.y - GAME_CONFIG.BULLET_SPEED * 0.5 })));

      // Move enemy bullets
      setEnemyBullets(prev => prev.filter(b => b.y < 105).map(b => ({ 
        ...b, 
        x: b.x + (b.targetX - b.x) * 0.02,
        y: b.y + 1 
      })));

      // Clear old damage text
      setFloatingDamages(prev => prev.filter(d => Date.now() - d.timestamp < 1000));

      // Move targets and check for manual fire
      setTargets(prev => {
        if (isShootingRef.current) {
          const now = Date.now();
          if (now - lastShotTime.current > currentWeapon.fireRate) {
            setBullets(b => [...b, { id: Math.random(), x: playerPosRef.current.x, y: playerPosRef.current.y - 5, angle: 0 }]);
            lastShotTime.current = now;
            audio.playShoot();
          }
        }

        return prev.map(t => {
          let nextX = t.x;
          let nextY = t.y;

          if (t.moveType === 'sine') {
            nextX = t.x + (Math.sin(Date.now() / 800 + t.id) * t.speed * 0.15);
          } else if (t.moveType === 'bounce') {
            nextX = t.x + (Math.sin(Date.now() / 400 + t.id) * t.speed * 0.25);
            nextY = t.y + (Math.cos(Date.now() / 400 + t.id) * t.speed * 0.08);
          } else if (t.moveType === 'random') {
            if (t.targetX !== undefined && Math.abs(t.x - t.targetX) < 2) {
              t.targetX = 10 + Math.random() * 80;
            }
            if (t.targetX !== undefined) {
               nextX = t.x + (t.targetX > t.x ? 0.4 : -0.4) * t.speed;
            }
          }

          return {
            ...t,
            x: Math.max(5, Math.min(95, nextX)),
            y: Math.max(5, Math.min(55, nextY))
          };
        });
      });

      // Target shooting back logic
      if (Math.random() < 0.05) {
        setTargets(latestTargets => {
          if (latestTargets.length > 0) {
            const shooter = latestTargets[Math.floor(Math.random() * latestTargets.length)];
            setEnemyBullets(prev => [...prev, {
              id: Math.random(),
              x: shooter.x,
              y: shooter.y,
              targetX: playerPosRef.current.x,
              targetY: playerPosRef.current.y
            }]);
          }
          return latestTargets;
        });
      }

      // Collision Detection: Bullet hits target
      setBullets(prevBullets => {
        const nextBullets = [...prevBullets];
        const bulletsToRemove: number[] = [];

        setTargets(prevTargets => {
          const nextTargets = prevTargets.map(t => {
            let targetHealth = t.health;
            nextBullets.forEach((b, bulletIdx) => {
              if (bulletsToRemove.includes(bulletIdx)) return;
              const dx = Math.abs(b.x - t.x);
              const dy = Math.abs(b.y - t.y);
              if (dx < 5 && dy < 5 && targetHealth > 0) {
                bulletsToRemove.push(bulletIdx);
                const damage = currentWeapon.damage + Math.floor(Math.random() * 5);
                targetHealth -= damage;
                
                audio.playHit();

                setFloatingDamages(fd => [...fd, {
                  id: Math.random(),
                  x: t.x,
                  y: t.y - 5,
                  damage,
                  timestamp: Date.now()
                }]);

                if (targetHealth <= 0) {
                  killsThisTick++;
                  setGameState(s => ({ 
                    ...s, 
                    score: s.score + GAME_CONFIG.SCORE_PER_ENEMY,
                    moneyEarned: s.moneyEarned + GAME_CONFIG.MONEY_PER_ENEMY,
                    unclaimedRewards: s.unclaimedRewards + GAME_CONFIG.MONEY_PER_ENEMY
                  }));
                  setTargetsDefeated(d => d + 1);
                }
              }
            });
            return { ...t, health: targetHealth };
          }).filter(t => t.health > 0);
          
          return nextTargets;
        });

        return nextBullets.filter((_, idx) => !bulletsToRemove.includes(idx));
      });

      // Collision Detection: Enemy bullet hits player
      setEnemyBullets(prev => {
        const next = prev.filter(b => {
          const dx = Math.abs(b.x - playerPosRef.current.x);
          const dy = Math.abs(b.y - playerPosRef.current.y);
          if (dx < 5 && dy < 5) {
            playerHitThisTick = true;
            return false;
          }
          return true;
        });
        return next;
      });

      if (playerHitThisTick) {
        setGameState(s => {
          const newHealth = s.health - 10;
          if (newHealth <= 0) return { ...s, health: 0, isGameOver: true };
          return { ...s, health: newHealth };
        });
      }

      if (killsThisTick > 0) {
        // Use setTimeout to ensure we don't trigger state updates during another component's render
        setTimeout(() => {
          updateMissionProgress('kills', killsThisTick);
        }, 0);
      }

    }, 50);

    return () => clearInterval(interval);
  }, [gameState.isGameOver, gameState.isLevelComplete, currentWeapon.damage, currentWeapon.fireRate]);

  // Win condition check
  useEffect(() => {
    if (targets.length === 0 && !gameState.isGameOver && targetsDefeated > 0 && !gameState.isLevelComplete) {
      setGameState(s => ({ ...s, isLevelComplete: true }));
      // Defer state update in parent to avoid React warning and allow for UI feedback
      setTimeout(() => {
        onFinishLevel(gameState.score, gameState.moneyEarned, gameState.level);
      }, 1500);
    }
  }, [targets, gameState.isGameOver, targetsDefeated, gameState.isLevelComplete, gameState.score, onFinishLevel]);

  const handleShoot = () => {
    const now = Date.now();
    if (now - lastShotTime.current > currentWeapon.fireRate) {
      setBullets(prev => [...prev, { id: Math.random(), x: playerPosRef.current.x, y: playerPosRef.current.y - 5, angle: 0 }]);
      lastShotTime.current = now;
      audio.playShoot();
    }
  };

  const movePlayer = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    let clientX;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
    } else {
      clientX = e.clientX;
    }
    
    const x = ((clientX - rect.left) / rect.width) * 100;
    setPlayerPos(p => ({ ...p, x: Math.max(5, Math.min(95, x)) }));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    // Only handle movement if touching the bottom half of the screen
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const touchY = ((e.touches[0].clientY - rect.top) / rect.height) * 100;
    
    if (touchY > 60) {
      movePlayer(e);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-white overflow-hidden relative font-sans">
      {/* Game HUD */}
      <div className="absolute top-0 left-0 right-0 p-4 md:p-6 flex justify-between items-start z-20 pointer-events-none">
        <div className="bg-slate-900/80 border border-slate-700 p-2 md:p-3 rounded-xl backdrop-blur-md max-w-[40%] md:max-w-none">
          <div className="flex items-center gap-2 mb-1">
            <Heart size={isMobile ? 12 : 16} className="text-red-500 fill-red-500 shrink-0" />
            <div className="w-20 md:w-32 h-1.5 md:h-2 bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                animate={{ width: `${gameState.health}%` }}
                className="h-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" 
              />
            </div>
          </div>
          <div className="mt-2 md:mt-3">
             <div className="flex justify-between items-center text-[8px] md:text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 gap-4">
               <span className="truncate">Mission</span>
               <span className="text-blue-400 shrink-0">{totalTargets > 0 ? Math.round((targetsDefeated / totalTargets) * 100) : 0}%</span>
             </div>
             <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
               <motion.div 
                 animate={{ width: `${totalTargets > 0 ? (targetsDefeated / totalTargets) * 100 : 0}%` }}
                 className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
               />
             </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="bg-slate-900/80 border border-slate-700 p-2 md:p-3 rounded-xl backdrop-blur-md text-right">
            <div className="text-sm md:text-xl font-black italic tracking-tighter flex items-center justify-end gap-2 text-glow-blue">
               <Trophy size={isMobile ? 14 : 18} className="text-yellow-500" />
               {gameState.score.toLocaleString()}
            </div>
            <div className="text-[10px] md:text-xs font-mono text-slate-400 flex items-center justify-end gap-1">
              <Coins size={isMobile ? 10 : 12} className="text-yellow-500" />
              +{gameState.moneyEarned}
            </div>
          </div>
          <div className="bg-red-600 px-2 md:px-3 py-0.5 md:py-1 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest italic shadow-[0_0_15px_rgba(220,38,38,0.3)]">
            OP_LVL_{gameState.level}
          </div>
        </div>
      </div>

      {/* Game Area */}
      <div 
        ref={containerRef}
        className="flex-1 relative cursor-crosshair touch-none overflow-hidden select-none" 
        onMouseMove={!isMobile ? movePlayer : undefined}
        onTouchMove={!isMobile ? movePlayer : undefined}
        onTouchStart={!isMobile ? handleTouchStart : undefined}
        onClick={handleShoot}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#0f172a_0%,#020617_100%)]" />
        
        {/* Animated Grid Background */}
        <div className="absolute inset-0 opacity-10 bg-grid-slate" />

        {/* Mobile Control Hint */}
        {isMobile && targetsDefeated === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute bottom-1/3 left-1/2 -translate-x-1/2 text-center pointer-events-none"
          >
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 animate-pulse">Use Joystick to Move • Red Button to Fire</p>
          </motion.div>
        )}

        {/* Targets */}
        {targets.map(t => (
          <motion.div
            key={t.id}
            initial={{ scale: 0 }}
            animate={{ 
              scale: 1, 
              left: `${t.x}%`, 
              top: `${t.y}%`,
              transition: { type: 'spring', stiffness: 100 }
            }}
            className="absolute w-10 h-10 -ml-5 -mt-5"
          >
            <div className="relative flex flex-col items-center">
              <motion.div 
                animate={{ y: [0, -2, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: t.id % 2 }}
                className="relative p-1.5 bg-slate-900 border-2 border-orange-500 rounded-lg shadow-[0_0_15px_rgba(249,115,22,0.2)]"
              >
                <User size={20} className="text-orange-500" />
              </motion.div>
              <div className="mt-1 w-8 h-1 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                <div 
                  className="h-full bg-orange-500 transition-all duration-300" 
                  style={{ width: `${(t.health / (20 + gameState.level * 10)) * 100}%` }} 
                />
              </div>
            </div>
          </motion.div>
        ))}

        {/* Bullets */}
        {bullets.map(b => (
          <div 
            key={b.id}
            className="absolute w-1 h-3 bg-blue-400 rounded-full shadow-[0_0_10px_#60a5fa]"
            style={{ left: `${b.x}%`, top: `${b.y}%`, transform: 'translateX(-50%)' }}
          />
        ))}

        {/* Enemy Bullets */}
        {enemyBullets.map(b => (
          <div 
            key={b.id}
            className="absolute w-2 h-2 bg-orange-500 rounded-full shadow-[0_0_10px_#f97316]"
            style={{ left: `${b.x}%`, top: `${b.y}%`, transform: 'translateX(-50%)' }}
          />
        ))}

        {/* Floating Damage Text */}
        <AnimatePresence>
          {floatingDamages.map(d => (
            <motion.div
              key={d.id}
              initial={{ opacity: 1, y: `${d.y}%`, scale: 0.5 }}
              animate={{ opacity: 0, y: `${d.y - 10}%`, scale: 1.5 }}
              exit={{ opacity: 0 }}
              className="absolute text-red-500 font-black text-sm pointer-events-none z-30"
              style={{ left: `${d.x}%` }}
            >
              -{d.damage}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Player Avatar */}
        <motion.div 
          animate={{ left: `${playerPos.x}%`, top: `${playerPos.y}%` }}
          transition={{ type: 'spring', damping: 25, stiffness: 400 }}
          className="absolute w-12 h-12 md:w-16 md:h-16 -ml-6 -mt-6 md:-ml-8 md:-mt-8 z-10"
        >
          <div className="relative group">
            <div className="absolute inset-0 bg-blue-600 blur-2xl opacity-20" />
            <div className="relative p-2 md:p-3 bg-slate-900 border-2 border-blue-500 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-900/40">
              <User size={isMobile ? 24 : 32} className="text-white" />
              {user.equippedSkins.gear && (
                <div className="absolute -top-1 -right-1 w-3 h-3 md:w-4 md:h-4 bg-blue-600 rounded-full border border-white/20 flex items-center justify-center">
                  <div className="w-1 md:w-1.5 h-1 md:h-1.5 bg-white rounded-full animate-pulse" />
                </div>
              )}
            </div>
            {/* Weapon Label */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-slate-900/90 backdrop-blur-sm border border-slate-700 px-2 py-0.5 md:py-1 rounded-full text-[7px] md:text-[9px] font-black tracking-tighter whitespace-nowrap text-blue-400 uppercase shadow-lg">
              {currentWeapon.name}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Mobile Controls */}
      {isMobile && !gameState.isGameOver && !gameState.isLevelComplete && (
        <div className="absolute bottom-8 left-0 right-0 px-8 flex justify-between items-end z-30 pointer-events-none">
          {/* Joystick */}
          <div className="pointer-events-auto">
            <Joystick 
              onMove={(v) => {
                velocityRef.current = v;
                setVelocity(v);
              }} 
            />
          </div>

          {/* Shoot Button */}
          <div className="pointer-events-auto">
            <button
              onTouchStart={() => setIsShooting(true)}
              onTouchEnd={() => setIsShooting(false)}
              onMouseDown={() => setIsShooting(true)}
              onMouseUp={() => setIsShooting(false)}
              className="w-24 h-24 bg-red-600/20 border-4 border-red-500/50 rounded-full backdrop-blur-md flex items-center justify-center active:scale-90 active:bg-red-600/40 transition-all shadow-[0_0_30px_rgba(239,68,68,0.3)]"
            >
              <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-inner">
                <Target size={40} className="text-white" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Overlays */}
      <AnimatePresence>
        {(gameState.isGameOver || gameState.isLevelComplete) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/90 backdrop-blur-lg z-50 flex items-center justify-center p-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-md w-full bg-slate-900 border border-slate-800 p-8 rounded-3xl"
            >
              <h2 className={`text-4xl font-black uppercase italic tracking-tighter mb-2 ${gameState.isGameOver ? 'text-red-500' : 'text-green-500'}`}>
                {gameState.isGameOver ? 'Mission Failed' : 'Mission Success'}
              </h2>
              <p className="text-slate-400 mb-8 font-mono uppercase tracking-widest text-xs">
                {gameState.isGameOver ? 'Operator down. Tactical reset required.' : 'Targets neutralized. Well done.'}
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Score</p>
                  <p className="text-2xl font-bold">{gameState.score}</p>
                </div>
                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Earnings</p>
                  <p className="text-2xl font-bold text-yellow-500 flex items-center justify-center gap-1">
                    <Coins size={18} />
                    {gameState.unclaimedRewards}
                  </p>
                </div>
              </div>

              <button
                onClick={() => gameState.isGameOver ? onBack() : onClaimReward(gameState.score, gameState.unclaimedRewards, gameState.level)}
                className={`w-full ${gameState.isGameOver ? 'bg-slate-800 text-white' : 'bg-yellow-500 text-slate-950'} font-black uppercase py-4 rounded-xl tracking-widest hover:brightness-110 transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(234,179,8,0.3)]`}
              >
                {gameState.isGameOver ? <ArrowLeft size={20} /> : <Coins size={20} />}
                {gameState.isGameOver ? 'Return to HQ' : 'Claim Operations Reward'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface JoystickProps {
  onMove: (v: { x: number; y: number }) => void;
}

const Joystick: React.FC<JoystickProps> = ({ onMove }) => {
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    isDragging.current = true;
    handleMove(e);
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging.current || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const dx = clientX - (rect.left + centerX);
    const dy = clientY - (rect.top + centerY);

    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxRadius = rect.width / 2;
    const radius = Math.min(distance, maxRadius);

    const angle = Math.atan2(dy, dx);
    const nx = Math.cos(angle) * radius;
    const ny = Math.sin(angle) * radius;

    setKnobPos({ x: nx, y: ny });
    onMove({ x: nx / maxRadius, y: ny / maxRadius });
  };

  const handleEnd = () => {
    isDragging.current = false;
    setKnobPos({ x: 0, y: 0 });
    onMove({ x: 0, y: 0 });
  };

  useEffect(() => {
    const onGlobalEnd = () => handleEnd();
    window.addEventListener('mouseup', onGlobalEnd);
    window.addEventListener('touchend', onGlobalEnd);
    return () => {
      window.removeEventListener('mouseup', onGlobalEnd);
      window.removeEventListener('touchend', onGlobalEnd);
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      onMouseDown={handleStart}
      onMouseMove={handleMove}
      onTouchStart={handleStart}
      onTouchMove={handleMove}
      className="w-32 h-32 bg-slate-900/40 border-4 border-slate-700/50 rounded-full backdrop-blur-md relative flex items-center justify-center shadow-2xl"
    >
      <div className="absolute inset-0 rounded-full border border-white/5 pointer-events-none" />
      <motion.div 
        animate={{ x: knobPos.x, y: knobPos.y }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        className="w-14 h-14 bg-slate-200 rounded-full shadow-[0_0_20px_rgba(255,255,255,0.2)] flex items-center justify-center relative cursor-grab active:cursor-grabbing"
      >
        <div className="w-8 h-8 rounded-full border-2 border-slate-400/30" />
      </motion.div>
    </div>
  );
};
