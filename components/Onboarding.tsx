
import React, { useState, useEffect, useRef } from 'react';

interface OnboardingProps {
  onSubmit: (name: string) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Force focus after animation delay
    const timer = setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (name.trim()) onSubmit(name.trim());
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-950/98 backdrop-blur-3xl animate-in fade-in duration-700 pointer-events-auto">
      <div className="bg-white rounded-[3rem] md:rounded-[5rem] p-8 md:p-20 max-w-2xl w-full shadow-[0_0_150px_rgba(79,70,229,0.2)] border-[8px] md:border-[16px] border-slate-50 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-3 bg-indigo-600 animate-pulse"></div>
        
        <div className="text-center mb-10 md:mb-16 relative z-10">
            <div className="w-20 h-20 md:w-28 md:h-28 bg-slate-950 rounded-[2rem] md:rounded-[3rem] flex items-center justify-center text-5xl md:text-7xl mx-auto mb-8 shadow-2xl animate-bounce border-t-4 border-indigo-500">🎖️</div>
            <h2 className="text-4xl md:text-7xl font-black text-slate-950 italic tracking-tighter uppercase mb-4 leading-none">Access Control</h2>
            <p className="text-slate-400 font-black text-[10px] md:text-xs uppercase tracking-[0.5em] opacity-80">Syncing Operator Bio-ID</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 md:space-y-12 relative z-20">
            <div className="relative">
                <input 
                    ref={inputRef}
                    type="text" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)}
                    placeholder="ENTER OPERATOR ID"
                    autoComplete="off"
                    className="w-full bg-slate-50 border-4 border-slate-200 rounded-[2rem] md:rounded-[3rem] px-8 py-8 md:py-10 text-2xl md:text-5xl font-black placeholder:text-slate-200 outline-none focus:border-indigo-600 focus:bg-white transition-all text-center uppercase tracking-widest shadow-inner text-slate-950 relative z-30 cursor-text"
                />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 md:w-48 h-1 bg-indigo-600/10 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600 animate-[pan_2s_infinite]" style={{ width: '30%' }}></div>
                </div>
            </div>
            
            <button 
                type="submit" 
                disabled={!name.trim()}
                className="w-full bg-slate-950 text-white py-10 md:py-14 rounded-[2.5rem] md:rounded-[4rem] font-black text-2xl md:text-4xl uppercase tracking-[0.3em] hover:bg-indigo-600 transition-all shadow-3xl disabled:opacity-10 active:scale-95 italic border-b-[8px] md:border-b-[12px] border-slate-800"
            >
                Authorize Link
            </button>
        </form>
        
        <div className="mt-12 flex items-center justify-center gap-4 text-[9px] md:text-[11px] font-black text-slate-300 uppercase tracking-widest relative z-10">
            <div className="w-8 md:w-16 h-px bg-slate-100"></div>
            <span>Vardi Path Operational Node v10.0</span>
            <div className="w-8 md:w-16 h-px bg-slate-100"></div>
        </div>
      </div>
      
      <style>{`
        @keyframes pan {
            0% { transform: translateX(-150%); }
            100% { transform: translateX(350%); }
        }
      `}</style>
    </div>
  );
};

export default Onboarding;
