import { useState, useEffect, useCallback } from 'react';
import { UserProfile, GameState, Mission } from '../types';
import { GAME_CONFIG, MISSION_POOL } from '../constants';

const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'm1',
    description: 'Eliminate 10 hostile units',
    target: 10,
    progress: 0,
    reward: 150,
    completed: false,
    claimed: false,
    type: 'kills'
  },
  {
    id: 'm2',
    description: 'Reach total score of 5000',
    target: 5000,
    progress: 0,
    reward: 300,
    completed: false,
    claimed: false,
    type: 'score'
  },
  {
    id: 'm3',
    description: 'Reach Level 5',
    target: 5,
    progress: 1,
    reward: 500,
    completed: false,
    claimed: false,
    type: 'levels'
  }
];

export function useGameStore() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const activeUserId = localStorage.getItem('strike_frontier_active_user');
    if (!activeUserId) return null;
    
    const allUsersSaved = localStorage.getItem('strike_frontier_accounts');
    if (allUsersSaved) {
      try {
        const accounts = JSON.parse(allUsersSaved);
        const savedUser = accounts[activeUserId];
        if (savedUser) {
          if (!savedUser.missions) {
            savedUser.missions = INITIAL_MISSIONS.map(m => {
              const progress = m.type === 'levels' ? savedUser.levelsUnlocked : (m.type === 'score' ? savedUser.totalScore : 0);
              return { ...m, progress, completed: progress >= m.target };
            });
          }
          return savedUser;
        }
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const resetDailyMissions = useCallback(() => {
    setUser(prev => {
      if (!prev) return null;
      
      const today = new Date().toISOString().split('T')[0];
      if (prev.lastMissionReset === today) return prev;

      // Select 3 random missions from pool
      const shuffled = [...MISSION_POOL].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, 3).map((m, i) => {
        const progress = m.type === 'levels' ? prev.levelsUnlocked : (m.type === 'score' ? prev.totalScore : 0);
        return {
          ...m,
          id: `daily_${today}_${i}`,
          progress,
          completed: progress >= m.target,
          claimed: false
        };
      });

      return {
        ...prev,
        missions: selected,
        lastMissionReset: today
      };
    });
  }, []);

  useEffect(() => {
    if (user && !user.lastMissionReset) {
      resetDailyMissions();
    } else if (user && user.lastMissionReset) {
      const today = new Date().toISOString().split('T')[0];
      if (user.lastMissionReset !== today) {
        resetDailyMissions();
      }
    }
  }, [user, resetDailyMissions]);

  const [gameState, setGameState] = useState<GameState>({
    level: user?.levelsUnlocked || 1,
    score: 0,
    health: 100,
    moneyEarned: 0,
    unclaimedRewards: 0,
    isGameOver: false,
    isLevelComplete: false
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('strike_frontier_active_user', user.userId);
      let accounts = {};
      try {
        const allUsersSaved = localStorage.getItem('strike_frontier_accounts');
        accounts = allUsersSaved ? JSON.parse(allUsersSaved) : {};
      } catch (e) {
        accounts = {};
      }
      accounts[user.userId] = user;
      localStorage.setItem('strike_frontier_accounts', JSON.stringify(accounts));

      // Sync with backend
      fetch('/api/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
      }).catch(err => {
        // Only log serious errors, ignore common network issues during dev
        if (!err.message?.includes('Failed to fetch')) {
          console.error("Failed to sync user with backend:", err);
        }
      });
    }
  }, [user]);

  const login = useCallback(async (username: string) => {
    const userId = username.toLowerCase().trim();
    if (!userId) return;

    // Try fetching from backend first
    try {
      const response = await fetch(`/api/user/${userId}`);
      if (response.ok) {
        const backendUser = await response.json();
        // Ensure missions exist
        if (!backendUser.missions || !Array.isArray(backendUser.missions)) {
          backendUser.missions = INITIAL_MISSIONS;
        }
        setUser(backendUser);
        setGameState({ 
          level: backendUser.levelsUnlocked || 1,
          score: 0,
          health: 100,
          moneyEarned: 0,
          unclaimedRewards: 0,
          isGameOver: false,
          isLevelComplete: false
        });
        return;
      }
    } catch (e) {
      console.warn("Backend fetch failed or not configured, falling back to local storage:", e);
    }

    let accounts = {};
    try {
      const allUsersSaved = localStorage.getItem('strike_frontier_accounts');
      accounts = allUsersSaved ? JSON.parse(allUsersSaved) : {};
    } catch (e) {
      accounts = {};
    }
    
    if (accounts[userId]) {
      const existingUser = accounts[userId];
      if (!existingUser.missions) existingUser.missions = INITIAL_MISSIONS;
      setUser(existingUser);
      setGameState(prev => ({ 
        ...prev, 
        level: existingUser.levelsUnlocked,
        score: 0,
        health: 100,
        moneyEarned: 0,
        isGameOver: false,
        isLevelComplete: false
      }));
    } else {
      const newUser: UserProfile = {
        userId,
        username,
        money: GAME_CONFIG.STARTING_MONEY,
        totalScore: 0,
        currentWeaponId: 'starter_pistol',
        inventory: ['starter_pistol', 'default_soldier'],
        equippedSkins: {
          avatar: 'default_soldier'
        },
        levelsUnlocked: 1,
        createdAt: new Date().toISOString(),
        missions: INITIAL_MISSIONS
      };
      setUser(newUser);
      setGameState(prev => ({ ...prev, level: 1 }));
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('strike_frontier_active_user');
    setUser(null);
  }, []);

  const updateMoney = useCallback((amount: number) => {
    setUser(prev => prev ? { ...prev, money: prev.money + amount } : null);
  }, []);

  const updateScore = useCallback((score: number) => {
    setUser(prev => prev ? { ...prev, totalScore: prev.totalScore + score } : null);
  }, []);

  const purchaseItem = useCallback((itemId: string, price: number) => {
    let success = false;
    setUser(prev => {
      if (prev && prev.money >= price && !prev.inventory.includes(itemId)) {
        success = true;
        return {
          ...prev,
          money: prev.money - price,
          inventory: [...prev.inventory, itemId]
        };
      }
      return prev;
    });
    return success;
  }, []);

  const equipItem = useCallback((itemId: string, type: 'weapon' | 'avatar' | 'gear') => {
    setUser(prev => {
      if (!prev || !prev.inventory.includes(itemId)) return prev;
      if (type === 'weapon') {
        return { ...prev, currentWeaponId: itemId };
      } else if (type === 'avatar') {
        return { ...prev, equippedSkins: { ...prev.equippedSkins, avatar: itemId } };
      } else if (type === 'gear') {
        return { ...prev, equippedSkins: { ...prev.equippedSkins, gear: itemId } };
      }
      return prev;
    });
  }, []);

  const unlockNextLevel = useCallback(() => {
    setUser(prev => prev ? { ...prev, levelsUnlocked: prev.levelsUnlocked + 1 } : null);
  }, []);

  const completeLevel = useCallback((score: number, money: number) => {
    let missionRewardsTotal = 0;
    let updatedMissionsList: Mission[] = [];

    setUser(prev => {
      if (!prev) return null;
      const newLevelsUnlocked = prev.levelsUnlocked + 1;
      const newTotalScore = prev.totalScore + score;
      
      // Update missions
      const updatedMissions = prev.missions.map(m => {
        if (m.completed) return m;
        let newProgress = m.progress;
        if (m.type === 'score') newProgress = newTotalScore;
        if (m.type === 'levels') newProgress = newLevelsUnlocked;
        
        const completed = newProgress >= m.target;
        return { ...m, progress: newProgress, completed };
      });

      updatedMissionsList = updatedMissions;

      return {
        ...prev,
        totalScore: newTotalScore,
        levelsUnlocked: newLevelsUnlocked,
        missions: updatedMissions
      };
    });

    setGameState(prev => ({ 
      ...prev, 
      isLevelComplete: true,
      unclaimedRewards: money
    }));
  }, []);

  const claimReward = useCallback(() => {
    if (gameState.unclaimedRewards <= 0) return;

    setUser(prev => {
      if (!prev) return null;
      return {
        ...prev,
        money: prev.money + gameState.unclaimedRewards
      };
    });

    setGameState(prev => ({
      ...prev,
      unclaimedRewards: 0,
      level: prev.level + 1,
      isLevelComplete: false,
      score: 0,
      health: 100,
      moneyEarned: 0
    }));
  }, [gameState.unclaimedRewards]);

  const claimMissionReward = useCallback((missionId: string) => {
    setUser(prev => {
      if (!prev) return null;
      const mission = prev.missions.find(m => m.id === missionId);
      if (!mission || !mission.completed || mission.claimed) return prev;

      const updatedMissions = prev.missions.map(m => 
        m.id === missionId ? { ...m, claimed: true } : m
      );

      return {
        ...prev,
        money: prev.money + mission.reward,
        missions: updatedMissions
      };
    });
  }, []);

  const updateMissionProgress = useCallback((type: 'kills' | 'score' | 'levels', amount: number) => {
    setUser(prev => {
      if (!prev) return null;
      const updatedMissions = prev.missions.map(m => {
        if (m.completed || m.type !== type) return m;
        const newProgress = type === 'kills' ? m.progress + amount : amount; // Score and Levels are absolute
        const completed = newProgress >= m.target;
        return { ...m, progress: newProgress, completed };
      });

      return {
        ...prev,
        missions: updatedMissions
      };
    });
    return 0; // Mission rewards are now claimed manually
  }, []);

  return {
    user,
    gameState,
    setGameState,
    login,
    logout,
    updateMoney,
    updateScore,
    purchaseItem,
    equipItem,
    unlockNextLevel,
    completeLevel,
    claimReward,
    claimMissionReward,
    updateMissionProgress
  };
}
