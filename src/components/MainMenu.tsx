import React from 'react';
import { motion } from 'motion/react';
import { Play, ShoppingBag, Palette, Trophy, LogOut, User, Coins, History } from 'lucide-react';
import { UserProfile } from '../types';
import { DailyMissions } from './DailyMissions';

interface MainMenuProps {
  user: UserProfile;
  onNavigate: (screen: 'game' | 'market' | 'customize' | 'leaderboard' | 'records') => void;
  onLogout: () => void;
  onClaimMissionReward: (missionId: string) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ user, onNavigate, onLogout, onClaimMissionReward }) => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-white font-sans">
      {/* Header */}
      <header className="p-6 flex items-center justify-between border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center border-2 border-white/20">
            <User size={24} />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight uppercase italic">{user.username}</h2>
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <span className="flex items-center gap-1">
                <Coins size={14} className="text-yellow-500" />
                {user.money.toLocaleString()}
              </span>
              <span className="w-1 h-1 rounded-full bg-slate-700" />
              <span>Lvl {user.levelsUnlocked}</span>
            </div>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-all flex items-center gap-2"
        >
          <LogOut size={20} />
          <span className="text-xs font-bold uppercase tracking-widest hidden sm:inline">Logout</span>
        </button>
      </header>

      {/* Hero Section */}
      <main className="flex-1 p-4 md:p-6 flex flex-col items-center justify-center max-w-6xl mx-auto w-full">
        <div className="flex flex-col items-center justify-center text-center mb-12 relative w-full">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 md:w-24 md:h-24 bg-red-600 rounded-3xl mb-6 flex items-center justify-center shadow-[0_0_50px_rgba(220,38,38,0.3)] border-4 border-white/10"
          >
            <User size={40} className="text-white" />
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter mb-2 font-display text-glow-red">
            Project <span className="text-red-600">Apex</span>
          </h1>
          <p className="text-slate-500 font-mono text-[10px] md:text-xs uppercase tracking-[0.3em] font-medium">Tactical Response Unit • Sector 7</p>
        </div>

        {/* Deploy Action */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative group cursor-pointer mb-12 w-full max-w-xl"
          onClick={() => onNavigate('game')}
        >
          <div className="absolute inset-0 bg-red-600 rounded-2xl blur-3xl opacity-10 group-hover:opacity-30 transition-opacity" />
          <div className="relative bg-slate-900/80 backdrop-blur-sm border border-slate-800 p-6 md:p-10 rounded-2xl text-center flex flex-col items-center gap-4 hover:border-red-600/50 transition-all shadow-2xl active:scale-[0.98]">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-red-600 rounded-full flex items-center justify-center animate-pulse shadow-[0_0_30px_rgba(220,38,38,0.4)]">
              <Play size={40} className="fill-white md:size-[48px]" />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-black italic uppercase tracking-tighter mb-1 font-display">Deploy</h2>
              <p className="text-slate-500 font-mono text-[10px] md:text-sm uppercase tracking-widest">Operation: Sector {user.levelsUnlocked}</p>
            </div>
          </div>
        </motion.div>

        {/* Missions Section */}
        <div className="w-full mb-12">
          <DailyMissions missions={user.missions} onClaimReward={onClaimMissionReward} />
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
          <MenuCard 
            icon={<ShoppingBag size={24} />} 
            title="Armory" 
            desc="Equipment" 
            onClick={() => onNavigate('market')}
            color="hover:border-blue-500/50"
            bg="bg-blue-500/10"
          />
          <MenuCard 
            icon={<Palette size={24} />} 
            title="Barracks" 
            desc="Loadout" 
            onClick={() => onNavigate('customize')}
            color="hover:border-purple-500/50"
            bg="bg-purple-500/10"
          />
          <MenuCard 
            icon={<Trophy size={24} />} 
            title="Rankings" 
            desc="Global" 
            onClick={() => onNavigate('leaderboard')}
            color="hover:border-yellow-500/50"
            bg="bg-yellow-500/10"
          />
          <MenuCard 
            icon={<History size={24} />} 
            title="Records" 
            desc="Best" 
            onClick={() => onNavigate('records')}
            color="hover:border-emerald-500/50"
            bg="bg-emerald-500/10"
          />
        </div>
      </main>
    </div>
  );
};

const MenuCard = ({ icon, title, desc, onClick, color, bg }: { 
  icon: React.ReactNode; 
  title: string; 
  desc: string; 
  onClick: () => void;
  color: string;
  bg: string;
}) => (
  <motion.button
    whileHover={{ y: -5 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`bg-slate-900/50 border border-slate-800 p-6 rounded-xl flex items-center gap-4 text-left transition-all group ${color}`}
  >
    <div className={`p-3 rounded-lg group-hover:scale-110 transition-transform ${bg}`}>
      {icon}
    </div>
    <div>
      <h3 className="font-bold text-lg leading-tight uppercase italic">{title}</h3>
      <p className="text-slate-500 text-xs font-mono">{desc}</p>
    </div>
  </motion.button>
);
