import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, ArrowLeft, Medal, Clock, Shield, RefreshCw } from 'lucide-react';
import { LeaderboardEntry } from '../types';
import { io, Socket } from 'socket.io-client';

interface LeaderboardProps {
  onBack: () => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ onBack }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial fetch
    fetch('/api/leaderboard')
      .then(res => res.json())
      .then(data => {
        setEntries(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    // Socket.IO for real-time updates
    const socket: Socket = io();

    socket.on('connect', () => {
      socket.emit('join-leaderboard');
    });

    socket.on('leaderboard-update', (updatedEntries: LeaderboardEntry[]) => {
      setEntries(updatedEntries);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-white font-sans">
      <header className="p-4 md:p-6 flex items-center gap-3 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all">
          <ArrowLeft size={24} />
        </button>
        <h2 className="font-black text-xl md:text-2xl uppercase italic flex items-center gap-2 font-display text-glow-blue">
          <Trophy size={24} className="text-yellow-500" />
          Rankings
        </h2>
      </header>

      <main className="p-4 md:p-6 max-w-2xl mx-auto w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <RefreshCw className="w-12 h-12 text-red-600 animate-spin" />
            <p className="text-slate-500 font-mono text-xs uppercase tracking-widest">Fetching Central Data...</p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {entries.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20 text-slate-500"
                >
                  <Shield size={48} className="mx-auto mb-4 opacity-10" />
                  <p className="font-mono text-sm uppercase tracking-widest">No records found</p>
                </motion.div>
              ) : (
                entries.map((entry, index) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ 
                      type: "spring",
                      stiffness: 300,
                      damping: 30,
                      delay: index * 0.05 
                    }}
                    key={`${entry.userId}-${entry.timestamp}`}
                    className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                      index === 0 
                        ? 'bg-yellow-500/10 border-yellow-500/50 shadow-lg shadow-yellow-900/10' 
                        : index === 1 
                          ? 'bg-slate-400/10 border-slate-400/30' 
                          : index === 2 
                            ? 'bg-orange-900/20 border-orange-700/30' 
                            : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black italic border-2 ${
                      index === 0 ? 'bg-yellow-500 border-yellow-200 text-yellow-950' : 
                      index === 1 ? 'bg-slate-300 border-slate-100 text-slate-950' :
                      index === 2 ? 'bg-orange-700 border-orange-400 text-orange-50' :
                      'bg-slate-800 border-slate-700 text-slate-500'
                    }`}>
                      {index < 3 ? <Medal size={20} /> : index + 1}
                    </div>

                    <div className="flex-1">
                      <h3 className="font-bold text-lg uppercase italic tracking-tight">{entry.username}</h3>
                      <p className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                        <Clock size={10} />
                        {new Date(entry.timestamp).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xl font-black italic tracking-tighter text-white">
                        {entry.score.toLocaleString()}
                      </p>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">PTS</p>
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

