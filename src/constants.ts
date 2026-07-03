import { Weapon, Skin, Mission } from './types';

export const WEAPONS: Weapon[] = [
  {
    id: 'starter_pistol',
    name: 'Standard Pistol',
    damage: 10,
    fireRate: 500,
    price: 0,
    description: 'A reliable sidearm for every recruit.'
  },
  {
    id: 'smg',
    name: 'Rapid SMG',
    damage: 8,
    fireRate: 150,
    price: 500,
    description: 'Fast firing rate, but lower damage.'
  },
  {
    id: 'shotgun',
    name: 'Tactical Shotgun',
    damage: 40,
    fireRate: 800,
    price: 1200,
    description: 'Huge damage up close, slow reload.'
  },
  {
    id: 'plasma_rifle',
    name: 'Plasma Rifle',
    damage: 25,
    fireRate: 300,
    price: 3000,
    description: 'Futuristic weapon with high penetration.'
  }
];

export const SKINS: Skin[] = [
  {
    id: 'default_soldier',
    name: 'Recruit',
    type: 'avatar',
    price: 0
  },
  {
    id: 'urban_camo',
    name: 'Urban Specialist',
    type: 'avatar',
    price: 1000
  },
  {
    id: 'cyber_suit',
    name: 'Cybernetic Hunter',
    type: 'avatar',
    price: 5000
  },
  {
    id: 'helmet_basic',
    name: 'Basic Visor',
    type: 'gear',
    price: 300
  },
  {
    id: 'tactical_vest',
    name: 'Kevlar Vest',
    type: 'gear',
    price: 1500
  }
];

export const GAME_CONFIG = {
  PLAYER_SPEED: 5,
  BULLET_SPEED: 10,
  ENEMY_SPEED: 2,
  STARTING_MONEY: 100,
  SCORE_PER_ENEMY: 50,
  MONEY_PER_ENEMY: 10
};

export const MISSION_POOL: Omit<Mission, 'id' | 'progress' | 'completed' | 'claimed'>[] = [
  { description: 'Eliminate 10 hostiles', target: 10, reward: 200, type: 'kills' },
  { description: 'Eliminate 25 hostiles', target: 25, reward: 500, type: 'kills' },
  { description: 'Eliminate 50 hostiles', target: 50, reward: 1200, type: 'kills' },
  { description: 'Reach a score of 1000', target: 1000, reward: 150, type: 'score' },
  { description: 'Reach a score of 5000', target: 5000, reward: 600, type: 'score' },
  { description: 'Reach a score of 10000', target: 10000, reward: 1500, type: 'score' },
  { description: 'Complete 3 levels', target: 3, reward: 300, type: 'levels' },
  { description: 'Complete 5 levels', target: 5, reward: 600, type: 'levels' },
  { description: 'Complete 10 levels', target: 10, reward: 2000, type: 'levels' },
];
