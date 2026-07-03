/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { MainMenu } from './components/MainMenu';
import { GameScreen } from './components/GameScreen';
import { Marketplace } from './components/Marketplace';
import { Customize } from './components/Customize';
import { Leaderboard } from './components/Leaderboard';
import { Records } from './components/Records';
import { useGameStore } from './hooks/useGameStore';
import { audio } from './lib/audio';

export default function App() {
  const { 
    user, 
    login, 
    logout, 
    updateMoney, 
    updateScore, 
    purchaseItem, 
    equipItem,
    setGameState,
    unlockNextLevel,
    completeLevel,
    claimReward,
    claimMissionReward,
    updateMissionProgress
  } = useGameStore();

  const [currentScreen, setCurrentScreen] = useState<'auth' | 'menu' | 'game' | 'market' | 'customize' | 'leaderboard' | 'records'>(user ? 'menu' : 'auth');

  // Handle screen state
  const screenToShow = user ? currentScreen : 'auth';

  const handleLogin = async (username: string) => {
    await login(username);
    setCurrentScreen('menu');
  };

  const handleFinishLevel = (score: number, money: number, level: number) => {
    completeLevel(score, money);
  };

  const handleClaimReward = (score: number, money: number, level: number) => {
    claimReward();
    audio.playReward();
    
    // Submit score to global leaderboard and save game record
    if (user) {
      // Global leaderboard
      fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.userId, username: user.username, score })
      });

      // User game record
      fetch('/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user.userId, 
          username: user.username, 
          level, 
          score, 
          moneyEarned: money 
        })
      });
    }

    setCurrentScreen('menu');
  };

  const handleClaimMissionReward = (missionId: string) => {
    claimMissionReward(missionId);
    audio.playReward();
  };

  const handlePurchase = (itemId: string, price: number) => {
    const success = purchaseItem(itemId, price);
    if (success) {
      audio.playReward();
    }
  };

  const handleEquip = (itemId: string, type: 'weapon' | 'avatar' | 'gear') => {
    equipItem(itemId, type);
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {screenToShow === 'auth' && <AuthScreen onLogin={handleLogin} />}
      {screenToShow === 'menu' && (
        <MainMenu 
          user={user!} 
          onNavigate={setCurrentScreen} 
          onLogout={() => { logout(); setCurrentScreen('auth'); }} 
          onClaimMissionReward={handleClaimMissionReward}
        />
      )}
      {screenToShow === 'game' && (
        <GameScreen 
          user={user!} 
          onFinishLevel={handleFinishLevel} 
          onClaimReward={handleClaimReward}
          onBack={() => setCurrentScreen('menu')} 
          updateMissionProgress={updateMissionProgress}
        />
      )}
      {screenToShow === 'market' && (
        <Marketplace 
          user={user!} 
          onPurchase={handlePurchase} 
          onBack={() => setCurrentScreen('menu')} 
        />
      )}
      {screenToShow === 'customize' && (
        <Customize 
          user={user!} 
          onEquip={handleEquip} 
          onBack={() => setCurrentScreen('menu')} 
        />
      )}
      {screenToShow === 'leaderboard' && (
        <Leaderboard onBack={() => setCurrentScreen('menu')} />
      )}
      {screenToShow === 'records' && (
        <Records user={user!} onBack={() => setCurrentScreen('menu')} />
      )}
    </div>
  );
}
