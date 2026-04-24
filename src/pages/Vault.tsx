import React from 'react';
import { useAppState } from '../store/AppContext';
import { Palette, Lock, CheckCircle2, ShoppingBag } from 'lucide-react';

const THEMES = [
  { id: 'default', name: 'FastLearn Blue', class: 'bg-blue-600', textColor: 'text-blue-600' },
  { id: 'midnight', name: 'Midnight Neon', class: 'bg-slate-900', textColor: 'text-slate-900', cost: 500 },
  { id: 'e-ink', name: 'E-Ink Paper', class: 'bg-gray-200', textColor: 'text-gray-500', cost: 1000 },
];

const REWARDS = [
  { id: 'badge-1', name: 'Early Bird', icon: '🌅', cost: 100 },
  { id: 'badge-2', name: 'Focus Master', icon: '🧘', cost: 300 },
  { id: 'badge-3', name: 'AI Whisperer', icon: '🤖', cost: 600 },
];

const Vault = () => {
  const { state, updateUser } = useAppState();
  const { user } = state;

  const handlePurchase = (item: any, type: 'theme' | 'item') => {
    if (user.exp < item.cost) return;

    if (type === 'theme') {
      updateUser({ 
        exp: user.exp - item.cost, 
        inventory: [...user.inventory, item.id],
        theme: item.id
      });
    } else {
      updateUser({ 
        exp: user.exp - item.cost, 
        inventory: [...user.inventory, item.id] 
      });
    }
  };

  const selectTheme = (themeId: string) => {
    updateUser({ theme: themeId });
    // In a real app, we'd apply the theme class to body here or via useEffect in AppContext
  };

  return (
    <div className="p-4 space-y-8 pb-8">
      <header>
        <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
          <ShoppingBag className="text-blue-600" /> The Vault
        </h1>
        <p className="text-sm text-gray-500">Spend your hard-earned XP on style and status.</p>
        <div className="mt-4 bg-blue-50 border border-blue-100 p-3 rounded-xl flex justify-between items-center">
          <span className="text-sm font-bold text-blue-800">Available Balance:</span>
          <span className="text-xl font-black text-blue-600">{Math.floor(user.exp)} XP</span>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
          <Palette size={14} /> UI Themes
        </h2>
        <div className="grid grid-cols-1 gap-3">
          {THEMES.map(theme => {
            const isOwned = theme.id === 'default' || user.inventory.includes(theme.id);
            const isActive = user.theme === theme.id;
            const canAfford = user.exp >= (theme.cost || 0);

            return (
              <div key={theme.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl ${theme.class} shadow-inner`} />
                  <div>
                    <h3 className="font-bold text-gray-800">{theme.name}</h3>
                    <p className="text-xs text-gray-500">{theme.cost ? `${theme.cost} XP` : 'Free'}</p>
                  </div>
                </div>

                {isOwned ? (
                  <button 
                    onClick={() => selectTheme(theme.id)}
                    className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                  >
                    {isActive ? 'Active' : 'Select'}
                  </button>
                ) : (
                  <button 
                    onClick={() => handlePurchase(theme, 'theme')}
                    disabled={!canAfford}
                    className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest ${canAfford ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                  >
                    Unlock
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
          <Lock size={14} /> Badges & Inventory
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {REWARDS.map(item => {
            const isOwned = user.inventory.includes(item.id);
            const canAfford = user.exp >= item.cost;

            return (
              <div key={item.id} className={`p-4 rounded-2xl border flex flex-col items-center text-center transition-all ${isOwned ? 'bg-white border-green-100' : 'bg-gray-50 border-transparent grayscale'}`}>
                <span className="text-4xl mb-2">{item.icon}</span>
                <span className="text-sm font-bold text-gray-800">{item.name}</span>
                {isOwned ? (
                  <span className="text-[10px] text-green-600 font-black uppercase mt-2 flex items-center gap-1">
                    <CheckCircle2 size={10} /> Owned
                  </span>
                ) : (
                  <button 
                    onClick={() => handlePurchase(item, 'item')}
                    disabled={!canAfford}
                    className={`mt-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${canAfford ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'}`}
                  >
                    {item.cost} XP
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Vault;
