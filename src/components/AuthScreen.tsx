import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LogIn, UserPlus, Shield } from 'lucide-react';

interface AuthScreenProps {
  onLogin: (username: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      setIsLoading(true);
      try {
        await onLogin(username.trim());
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-slate-900 rounded-2xl p-8 border border-slate-800 shadow-2xl"
      >
        <div className="flex justify-center mb-8">
          <div className="p-4 bg-red-600 rounded-full shadow-[0_0_20px_rgba(220,38,38,0.5)]">
            <Shield size={48} className="text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center mb-2 tracking-tighter uppercase italic">
          Strike Frontier
        </h1>
        <p className="text-slate-400 text-center mb-8 text-sm">
          Join the elite forces on the front lines.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-red-600 transition-all font-mono"
              placeholder="ENTER CALLSIGN..."
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all transform active:scale-95 uppercase tracking-widest shadow-lg shadow-red-900/20"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              isLogin ? <LogIn size={20} /> : <UserPlus size={20} />
            )}
            {isLoading ? 'Processing...' : (isLogin ? 'Initialize' : 'Register')}
          </button>
        </form>


        <div className="mt-8 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-slate-500 text-sm hover:text-white transition-colors"
          >
            {isLogin ? "Need a new identity? Establish credentials" : "Already registered? Login to mainframe"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
