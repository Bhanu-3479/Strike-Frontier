/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Mission {
  id: string;
  description: string;
  target: number;
  progress: number;
  reward: number;
  completed: boolean;
  claimed: boolean;
  type: 'kills' | 'score' | 'levels';
}

export interface UserProfile {
  userId: string;
  username: string;
  money: number;
  totalScore: number;
  currentWeaponId: string;
  inventory: string[]; // List of weapon/skin IDs
  equippedSkins: {
    avatar: string;
    gear?: string;
  };
  levelsUnlocked: number;
  lastMissionReset?: string; // ISO date string
  createdAt: string;
  missions: Mission[];
}

export interface Weapon {
  id: string;
  name: string;
  damage: number;
  fireRate: number;
  price: number;
  description: string;
  image?: string;
}

export interface Skin {
  id: string;
  name: string;
  type: 'avatar' | 'gear';
  price: number;
  image?: string;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  score: number;
  timestamp: number;
}

export interface GameRecord {
  id: number;
  userId: string;
  username: string;
  level: number;
  score: number;
  moneyEarned: number;
  timestamp: string;
}

export interface GameState {
  level: number;
  score: number;
  health: number;
  moneyEarned: number;
  unclaimedRewards: number;
  isGameOver: boolean;
  isLevelComplete: boolean;
}
