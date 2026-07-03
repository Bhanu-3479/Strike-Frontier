import React from 'react';
import { motion } from 'motion/react';
import { 
  Palette, 
  ArrowLeft, 
  Check, 
  User, 
  Shield, 
  Target, 
  Zap, 
  Flame, 
  Crosshair, 
  ShoppingBag 
} from 'lucide-react';
import { UserProfile } from '../types';
import { WEAPONS, SKINS } from '../constants';

interface CustomizeProps {
  user: UserProfile;
  onEquip: (itemId: string, type: 'weapon' | 'avatar' | 'gear') => void;
  onBack: () => void;
}

const getWeaponIcon = (id: string, size: number = 16) => {
  switch (id) {
    case 'starter_pistol': return <Target size={size} />;
    case 'smg': return <Crosshair size={size} />;
    case 'shotgun': return <Flame size={size} />;
    case 'plasma_rifle': return <Zap size={size} />;
    default: return <ShoppingBag size={size} />;
  }
};

export const Customize: React.FC<CustomizeProps> = ({ user, onEquip, onBack }) => {
  const currentWeapon = WEAPONS.find(w => w.id === user.currentWeaponId);

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-white font-sans">
      <header className="p-4 md:p-6 flex items-center justify-between border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all">
            <ArrowLeft size={24} />
          </button>
          <h2 className="font-black text-xl md:text-2xl uppercase italic font-display text-glow-blue">Barracks</h2>
        </div>
      </header>

      <main className="p-4 md:p-6 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Preview Panel */}
        <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-10 flex flex-col items-center justify-center relative overflow-hidden min-h-[400px] md:min-h-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#1e293b_0%,#020617_100%)]" />
          
          {/* Visual Effects */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-red-600/10 rounded-full blur-[100px]" />

          <motion.div 
            key={user.equippedSkins.avatar}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-48 h-48 bg-red-600 shadow-[0_0_50px_rgba(220,38,38,0.3)] rounded-2xl flex items-center justify-center border-4 border-white/10 z-10"
          >
            <User size={96} className="text-white" />
            
            {user.equippedSkins.gear && (
              <div className="absolute top-0 right-0 p-3 bg-blue-600 rounded-bl-2xl border-l border-b border-white/20">
                <Shield size={24} />
              </div>
            )}
          </motion.div>

          <div className="mt-8 text-center relative z-10">
            <h3 className="text-2xl font-black italic uppercase tracking-tighter">
              {SKINS.find(s => s.id === user.equippedSkins.avatar)?.name}
            </h3>
            <p className="text-slate-500 font-mono text-xs uppercase tracking-widest mt-1">Combat Loadout Active</p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 w-full relative z-10">
            <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
              <div className="text-red-500 bg-red-500/10 p-2 rounded-lg">
                {getWeaponIcon(user.currentWeaponId, 20)}
              </div>
              <div>
                <p className="text-[8px] text-slate-500 uppercase tracking-widest">Primary Weapon</p>
                <p className="font-bold text-xs truncate">{currentWeapon?.name}</p>
              </div>
            </div>
            <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
               <div className="text-blue-500 bg-blue-500/10 p-2 rounded-lg">
                 <Shield size={20} />
               </div>
               <div>
                <p className="text-[8px] text-slate-500 uppercase tracking-widest">Tactical Gear</p>
                <p className="font-bold text-xs truncate">{SKINS.find(s => s.id === user.equippedSkins.gear)?.name || 'NONE'}</p>
               </div>
            </div>
          </div>
        </section>

        {/* Selection Tabs */}
        <section className="flex flex-col gap-6">
          <SelectionGroup 
            title="Weapons" 
            items={WEAPONS.filter(w => user.inventory.includes(w.id))} 
            currentId={user.currentWeaponId}
            onSelect={(id) => onEquip(id, 'weapon')}
            icon={<Target size={16} />}
            isWeapon={true}
          />
          <SelectionGroup 
            title="Character Skins" 
            items={SKINS.filter(s => s.type === 'avatar' && user.inventory.includes(s.id))} 
            currentId={user.equippedSkins.avatar}
            onSelect={(id) => onEquip(id, 'avatar')}
            icon={<User size={16} />}
          />
          <SelectionGroup 
            title="Tactical Gear" 
            items={SKINS.filter(s => s.type === 'gear' && user.inventory.includes(s.id))} 
            currentId={user.equippedSkins.gear || ''}
            onSelect={(id) => onEquip(id, 'gear')}
            icon={<Shield size={16} />}
          />
        </section>
      </main>
    </div>
  );
};

const SelectionGroup = ({ title, items, currentId, onSelect, icon, isWeapon }: { 
  title: string; 
  items: any[]; 
  currentId: string; 
  onSelect: (id: string) => void;
  icon: React.ReactNode;
  isWeapon?: boolean;
}) => (
  <div className="bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4">
    <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
      <div className="text-red-500">{icon}</div>
      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">{title}</h4>
    </div>
    <div className="grid grid-cols-2 gap-3">
      {items.length === 0 ? (
        <div className="col-span-2 text-center py-4 bg-slate-950/50 rounded-xl border border-dashed border-slate-800">
          <p className="text-[10px] text-slate-600 uppercase tracking-widest">No Items Unlocked</p>
        </div>
      ) : (
        items.map(item => (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={`px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              currentId === item.id 
                ? 'bg-red-600/10 border-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.1)]' 
                : 'bg-slate-950/50 border-slate-800 text-slate-500 hover:border-slate-700'
            }`}
          >
            <div className={`transition-colors ${currentId === item.id ? 'text-red-500' : 'text-slate-600'}`}>
              {isWeapon ? getWeaponIcon(item.id, 16) : (item.type === 'avatar' ? <User size={16} /> : <Shield size={16} />)}
            </div>
            <span className="truncate flex-1 text-left">{item.name}</span>
            {currentId === item.id && <Check size={14} className="text-red-500 shrink-0" />}
          </button>
        ))
      )}
    </div>
  </div>
);
