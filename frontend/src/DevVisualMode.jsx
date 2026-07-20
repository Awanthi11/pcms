import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Shield, User, Stethoscope, ChevronRight, X, Terminal } from 'lucide-react';

const DevVisualMode = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleSwitch = (role, path, name) => {
    localStorage.setItem('userRole', role);
    localStorage.setItem('userName', name);
    navigate(path);
    setIsOpen(false);
  };

  const roles = [
    {
      id: 'admin',
      name: 'Admin Dashboard',
      role: 'admin',
      path: '/admin-dashboard',
      userName: 'Admin (Dev)',
      icon: <Shield className="w-5 h-5 text-amber-500" />,
      color: 'bg-amber-500/10 border-amber-500/20 text-amber-700',
      hover: 'hover:bg-amber-500/20'
    },
    {
      id: 'vet',
      name: 'Vet Dashboard',
      role: 'vet',
      path: '/vet-dashboard',
      userName: 'name',
      icon: <Stethoscope className="w-5 h-5 text-[#0D9488]" />,
      color: 'bg-[#0D9488]/10 border-[#F0FDFA]0/20 text-[#0D9488]',
      hover: 'hover:bg-[#0D9488]/20'
    },
    {
      id: 'petowner',
      name: 'Owner Dashboard',
      role: 'petowner',
      path: '/dashboard',
      userName: 'Pet Owner (Dev)',
      icon: <User className="w-5 h-5 text-blue-500" />,
      color: 'bg-blue-500/10 border-blue-500/20 text-blue-700',
      hover: 'hover:bg-blue-500/20'
    }
  ];

  return (
    <div className="fixed right-6 bottom-24 z-[10000] font-sans print:hidden">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="w-12 h-12 rounded-full bg-slate-900/90 hover:bg-slate-800 text-emerald-400 border border-slate-700/50 flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 group relative"
        >
          <Terminal className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          <span className="absolute right-14 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded border border-slate-700/50 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
            Open Dev Mode
          </span>
          <div className="absolute inset-0 rounded-full border border-emerald-500/30 animate-ping pointer-events-none"></div>
        </button>
      ) : (
        <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/50 rounded-2xl p-4 w-64 shadow-2xl animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-[#0D9488] rounded-lg">
                <Terminal className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <h3 className="text-[10px] font-black text-white uppercase tracking-tighter">Dev Visual Mode</h3>
                <p className="text-[8px] text-emerald-400 font-bold uppercase tracking-widest animate-pulse">Stealth Mode Active</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-1 hover:bg-white/5 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 mb-3">
            {roles.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSwitch(item.role, item.path, item.userName)}
                className="w-full flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all group text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-white/10 rounded-lg group-hover:scale-110 transition-transform">
                    {React.cloneElement(item.icon, { className: 'w-3.5 h-3.5' })}
                  </div>
                  <span className="text-[11px] font-bold text-slate-300 group-hover:text-white">{item.name}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>

          <div className="text-[8px] text-slate-500 font-semibold text-center bg-slate-950/50 p-2 rounded-lg border border-slate-800/80 leading-normal">
            Bypassing Auth • Mocks Session <br />
            <span className="text-emerald-500/70 italic">Invisible in Screenshots</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DevVisualMode;
