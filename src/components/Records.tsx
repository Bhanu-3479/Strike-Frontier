import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { History, ArrowLeft, Clock, Target, DollarSign, RefreshCw, Shield } from 'lucide-react';
import { GameRecord, UserProfile } from '../types';

interface RecordsProps {
  user: UserProfile;
  onBack: () => void;
}

export const Records: React.FC<RecordsProps> = ({ user, onBack }) => {
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/records/${user.userId}`)
      .then(res => res.json())
      .then(data => {
        setRecords(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user.userId]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-white font-sans">
      <header className="p-6 flex items-center gap-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all">
          <ArrowLeft size={24} />
        </button>
        <h2 className="font-bold text-lg uppercase italic flex items-center gap-2">
          <History size={20} className="text-blue-500" />
          Highest Personal Ranking
        </h2>
      </header>

      <main className="p-6 max-w-2xl mx-auto w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <RefreshCw className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="text-slate-500 font-mono text-xs uppercase tracking-widest">Loading Best Record...</p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {records.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20 text-slate-500"
                >
                  <Shield size={48} className="mx-auto mb-4 opacity-10" />
                  <p className="font-mono text-sm uppercase tracking-widest">No mission data available</p>
                </motion.div>
              ) : (
                records.map((record, index) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ 
                      type: "spring",
                      stiffness: 300,
                      damping: 30,
                      delay: index * 0.05 
                    }}
                    key={record.id}
                    className="flex items-center gap-4 p-4 rounded-2xl border border-blue-500/30 bg-blue-500/5 hover:border-blue-500/50 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-blue-600 flex flex-col items-center justify-center border border-blue-500/30 shadow-[0_0_15px_rgba(37,99,235,0.3)]">
                      <span className="text-[10px] font-bold text-blue-100 leading-none">LVL</span>
                      <span className="text-lg font-black italic text-white leading-none">{record.level}</span>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                         <h3 className="font-bold text-sm uppercase italic tracking-tight text-blue-400">Personal Best</h3>
                         <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-blue-500 text-white shadow-[0_0_10px_rgba(37,99,235,0.5)]">RECORD</span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                        <Clock size={10} />
                        Achieved on {new Date(record.timestamp).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="flex items-center gap-1 justify-end text-white font-black italic">
                          <Target size={12} className="text-red-500" />
                          <span>{record.score.toLocaleString()}</span>
                        </div>
                        <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Score</p>
                      </div>
                      
                      <div className="text-right">
                        <div className="flex items-center gap-1 justify-end text-emerald-400 font-black italic">
                          <DollarSign size={12} />
                          <span>{record.moneyEarned.toLocaleString()}</span>
                        </div>
                        <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Earnings</p>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
};
