import React from 'react';
import { motion } from 'motion/react';
import { Target, CheckCircle2, Coins, Calendar } from 'lucide-react';
import { Mission } from '../types';

interface DailyMissionsProps {
  missions: Mission[];
  onClaimReward: (missionId: string) => void;
}

export const DailyMissions: React.FC<DailyMissionsProps> = ({ missions, onClaimReward }) => {
  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Calendar className="text-blue-500" size={20} />
          <h2 className="text-lg font-black italic uppercase tracking-tighter">Daily Operations</h2>
        </div>
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
          Resets in 24h
        </span>
      </div>

      <div className="space-y-4">
        {missions.map((mission) => {
          const progressPercent = Math.min(100, (mission.progress / mission.target) * 100);
          
          return (
            <div 
              key={mission.id}
              className={`p-4 rounded-xl border transition-all ${
                mission.completed 
                  ? 'bg-green-500/5 border-green-500/30' 
                  : 'bg-slate-950/50 border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className={`text-sm font-bold leading-tight ${mission.completed ? 'text-green-400 line-through opacity-70' : 'text-slate-200'}`}>
                    {mission.description}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex items-center gap-1">
                      <Coins size={12} className="text-yellow-500" />
                      <span className="text-[10px] font-bold text-yellow-500/80">+{mission.reward} Credits</span>
                    </div>
                    {!mission.completed && (
                      <span className="text-[10px] font-mono text-slate-500">
                        {mission.progress} / {mission.target}
                      </span>
                    )}
                  </div>
                </div>
                {mission.completed && !mission.claimed ? (
                  <button 
                    onClick={() => onClaimReward(mission.id)}
                    className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(234,179,8,0.2)] active:scale-95"
                  >
                    Claim Reward
                  </button>
                ) : mission.claimed ? (
                  <div className="flex items-center gap-1.5 text-green-500">
                    <span className="text-[10px] font-black uppercase tracking-widest">Claimed</span>
                    <CheckCircle2 size={16} className="shrink-0" />
                  </div>
                ) : (
                  <Target size={20} className="text-slate-700 shrink-0" />
                )}
              </div>

              {!mission.completed && (
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-3">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
