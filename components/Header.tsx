
import React, { useState } from 'react';
import { Language } from '../types';

interface HeaderProps {
  language: Language;
  toggleLanguage: () => void;
  currentView: string;
  setView: (view: any) => void;
  strings: any;
}

const Header: React.FC<HeaderProps> = ({ language, toggleLanguage, currentView, setView, strings }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: strings.dashboard, icon: '🏠' },
    { id: 'practice', label: strings.practice, icon: '🎯' },
    { id: 'mock', label: strings.mockExam, icon: '🏆' },
    { id: 'bookmarks', label: strings.bookmarks, icon: '🔖' },
  ];

  return (
    <header className="sticky top-0 z-[100] w-full px-4 md:px-6 py-4 md:py-6">
      <div className="container mx-auto max-w-7xl">
        <div className="bg-white/90 backdrop-blur-2xl border border-white/60 shadow-xl rounded-[1.5rem] md:rounded-[2.5rem] px-4 md:px-8 h-16 md:h-20 flex items-center justify-between transition-all duration-500">
          
          <div className="flex items-center gap-2 md:gap-4 cursor-pointer group" onClick={() => setView('dashboard')}>
            <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-900 rounded-xl md:rounded-2xl flex items-center justify-center text-white font-black text-xl md:text-2xl shadow-xl group-hover:bg-indigo-600 transition-all duration-700 group-hover:rotate-[360deg]">
              V
            </div>
            <div className="flex flex-col -space-y-1">
              <h1 className="text-sm md:text-xl font-black tracking-tighter text-slate-900 uppercase italic">
                {strings.appName}
              </h1>
              <span className="text-[7px] md:text-[9px] font-black text-indigo-500 uppercase tracking-[0.2em] md:tracking-[0.4em] leading-none opacity-80">Command</span>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center p-1.5 bg-slate-100/50 rounded-3xl border border-slate-200/50">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`relative px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-[0.15em] transition-all duration-500 ${
                  currentView === item.id 
                    ? 'bg-slate-900 text-white shadow-2xl scale-105' 
                    : 'text-slate-400 hover:text-slate-900 hover:bg-white'
                }`}
              >
                <span className="flex items-center gap-2">
                    <span className="text-base">{item.icon}</span>
                    {item.label}
                </span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 md:px-6 py-2 md:py-3 bg-indigo-50 border-2 border-indigo-100 rounded-xl md:rounded-2xl hover:bg-indigo-100 transition-all text-[9px] md:text-[11px] font-black text-indigo-700 uppercase tracking-widest active:scale-95"
            >
              <span className="text-sm md:text-lg">🌐</span>
              <span className="hidden sm:inline opacity-40">|</span>
              <span className="hidden sm:inline">{language === 'en' ? 'ENGLISH' : 'हिन्दी'}</span>
              <span className="sm:hidden">{language === 'en' ? 'EN' : 'HI'}</span>
            </button>
            
            {/* Mobile Nav Trigger */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white text-xl"
            >
              {isMobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="lg:hidden mt-4 animate-in slide-in-from-top-4 duration-300">
            <div className="bg-white/95 backdrop-blur-2xl border border-slate-100 rounded-[2rem] p-4 shadow-2xl grid grid-cols-2 gap-3">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setView(item.id); setIsMobileMenuOpen(false); }}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
                    currentView === item.id ? 'bg-slate-950 border-slate-950 text-white' : 'bg-slate-50 border-transparent text-slate-400'
                  }`}
                >
                  <span className="text-2xl mb-2">{item.icon}</span>
                  <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
