import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShoppingBag, 
  Coins, 
  ArrowLeft, 
  CheckCircle, 
  Lock,
  Target,
  Zap,
  Flame,
  Crosshair,
  User,
  Shield,
  Search
} from 'lucide-react';
import { UserProfile, Weapon, Skin } from '../types';
import { WEAPONS, SKINS } from '../constants';

interface MarketplaceProps {
  user: UserProfile;
  onPurchase: (itemId: string, price: number) => void;
  onBack: () => void;
}

export const Marketplace: React.FC<MarketplaceProps> = ({ user, onPurchase, onBack }) => {
  const [tab, setTab] = useState<'weapons' | 'skins'>('weapons');

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-white font-sans">
      <header className="p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all">
              <ArrowLeft size={24} />
            </button>
            <div>
              <h2 className="font-black text-xl md:text-2xl uppercase italic font-display text-glow-blue leading-none">Armory</h2>
              <div className="flex items-center gap-1.5 mt-1 text-yellow-500">
                 <Coins size={12} />
                 <span className="text-xs font-black tracking-tight">{user.money.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Mobile Tabs */}
          <div className="flex md:hidden bg-slate-950 rounded-lg p-1 border border-slate-800">
            <button 
              onClick={() => setTab('weapons')}
              className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'weapons' ? 'bg-red-600 text-white' : 'text-slate-500'}`}
            >
              Weapons
            </button>
            <button 
              onClick={() => setTab('skins')}
              className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'skins' ? 'bg-red-600 text-white' : 'text-slate-500'}`}
            >
              Skins
            </button>
          </div>
        </div>

        {/* Desktop Tabs */}
        <div className="hidden md:flex bg-slate-950 rounded-xl p-1.5 border border-slate-800">
          <button 
            onClick={() => setTab('weapons')}
            className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-[0.2em] transition-all ${tab === 'weapons' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.3)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Tactical Weapons
          </button>
          <button 
            onClick={() => setTab('skins')}
            className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-[0.2em] transition-all ${tab === 'skins' ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.3)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Specialist Skins
          </button>
        </div>
      </header>

      <main className="p-6 max-w-6xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tab === 'weapons' ? (
          WEAPONS.map(weapon => (
            <ItemCard 
              key={weapon.id}
              item={weapon}
              owned={user.inventory.includes(weapon.id)}
              canAfford={user.money >= weapon.price}
              onBuy={() => onPurchase(weapon.id, weapon.price)}
            />
          ))
        ) : (
          SKINS.map(skin => (
            <ItemCard 
              key={skin.id}
              item={skin}
              owned={user.inventory.includes(skin.id)}
              canAfford={user.money >= skin.price}
              onBuy={() => onPurchase(skin.id, skin.price)}
            />
          ))
        )}
      </main>
    </div>
  );
};

const ItemCard = ({ item, owned, canAfford, onBuy }: { 
  item: Weapon | Skin; 
  owned: boolean; 
  canAfford: boolean;
  onBuy: () => void;
}) => {
  const isWeapon = 'damage' in item;
  
  const getIcon = () => {
    if (!isWeapon) {
      if (item.type === 'avatar') return <User size={64} />;
      return <Shield size={64} />;
    }
    
    switch (item.id) {
      case 'starter_pistol': return <Target size={64} />;
      case 'smg': return <Crosshair size={64} />;
      case 'shotgun': return <Flame size={64} />;
      case 'plasma_rifle': return <Zap size={64} />;
      default: return <ShoppingBag size={64} />;
    }
  };

  const getRarityColor = () => {
    if (item.price === 0) return 'text-slate-400 bg-slate-800/30';
    if (item.price < 1000) return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
    if (item.price < 3000) return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
    return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
  };

  const rarityColor = getRarityColor();

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      className={`bg-slate-900 border ${owned ? 'border-green-500/30' : 'border-slate-800'} rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden group`}
    >
      {/* Background Glow */}
      <div className={`absolute -top-24 -right-24 w-48 h-48 rounded-full blur-[80px] opacity-10 transition-opacity group-hover:opacity-20 ${
        isWeapon ? 'bg-red-500' : 'bg-blue-500'
      }`} />

      {owned && (
        <div className="absolute top-0 right-0 bg-green-500/20 text-green-400 px-3 py-1 rounded-bl-xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 border-b border-l border-green-500/30 z-10">
          <CheckCircle size={10} /> Owned
        </div>
      )}

      <div className={`w-full h-40 rounded-xl flex items-center justify-center mb-2 border relative overflow-hidden transition-all group-hover:scale-[1.02] ${
        owned ? 'bg-green-500/5 border-green-500/20' : 'bg-slate-800/50 border-slate-700/50'
      }`}>
        {/* Visual Noise Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
        
        <div className={`relative z-10 transition-all duration-300 group-hover:scale-110 ${
          owned ? 'text-green-500 drop-shadow-[0_0_15px_rgba(34,197,94,0.4)]' : 'text-slate-500 drop-shadow-[0_0_15px_rgba(100,116,139,0.2)]'
        }`}>
          {getIcon()}
        </div>

        <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-slate-950/80 border border-slate-800 backdrop-blur-sm">
          <p className="text-[8px] font-black uppercase tracking-tighter text-slate-500">Asset #{(item.id.length * 7) % 999}</p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-bold text-lg uppercase italic leading-tight group-hover:text-white transition-colors">{item.name}</h3>
          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border uppercase tracking-widest ${rarityColor}`}>
            {item.price === 0 ? 'Basic' : item.price < 1000 ? 'Common' : item.price < 3000 ? 'Epic' : 'Legendary'}
          </span>
        </div>
        <p className="text-slate-500 text-xs leading-relaxed line-clamp-2 h-8">
          {isWeapon ? (item as Weapon).description : `Unique ${item.type} modification with enhanced tactical capabilities.`}
        </p>
      </div>

      {isWeapon && (
        <div className="grid grid-cols-2 gap-4 py-3 border-y border-slate-800/50">
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
              <Zap size={8} /> Damage
            </p>
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i < (item as Weapon).damage / 10 ? 'bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]' : 'bg-slate-800'}`} />
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
              <Search size={8} /> Fire Rate
            </p>
            <div className="flex gap-1">
               {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i < (1000 - (item as Weapon).fireRate) / 200 ? 'bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.5)]' : 'bg-slate-800'}`} />
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        disabled={owned || !canAfford}
        onClick={onBuy}
        className={`w-full py-3.5 rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all active:scale-95 ${
          owned 
            ? 'bg-slate-800/50 text-slate-500 border border-slate-800 cursor-default' 
            : canAfford 
              ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_20px_rgba(220,38,38,0.2)] hover:shadow-[0_0_25px_rgba(220,38,38,0.4)]' 
              : 'bg-slate-900 text-slate-700 border border-slate-800 cursor-not-allowed opacity-50'
        }`}
      >
        {owned ? (
          'Already Equipped'
        ) : (
          <>
            <Coins size={14} className={canAfford ? 'text-yellow-400' : 'text-slate-600'} />
            {item.price === 0 ? 'FREE' : item.price.toLocaleString()}
          </>
        )}
      </button>
    </motion.div>
  );
};
