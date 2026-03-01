
import React, { useState, useEffect, useRef } from 'react';
import { Subject, Language, SubjectBreakdown, Question, Difficulty } from '../types';
import { generateQuestions } from '../services/geminiService';

interface MockExamAreaProps {
  language: Language;
  strings: any;
  onComplete: (score: number, breakdown: SubjectBreakdown) => void;
}

const THRESHOLDS = [
  { time: 60 * 60, label: "60 MINUTES REMAINING", desc: "Phase 1 completion required. Speed up." },
  { time: 30 * 60, label: "30 MINUTES REMAINING", desc: "System warning: Half of total time has expired." },
  { time: 15 * 60, label: "15 MINUTES REMAINING", desc: "Warning: Simulation window is closing fast." },
  { time: 5 * 60, label: "5 MINUTES REMAINING", desc: "CRITICAL: 300 seconds to extraction. Finalize all units." },
  { time: 1 * 60, label: "60 SECONDS LEFT", desc: "EMERGENCY: Complete data submission immediately." },
];

const MockExamArea: React.FC<MockExamAreaProps> = ({ language, strings, onComplete }) => {
  const [accessStatus, setAccessStatus] = useState<{ allowed: boolean; countdown: string | null; message: string }>({ 
    allowed: false, 
    countdown: null,
    message: ''
  });
  const [examStarted, setExamStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState(120 * 60);
  const [activeNotification, setActiveNotification] = useState<{ label: string, desc: string } | null>(null);
  const shownThresholds = useRef<Set<number>>(new Set());

  useEffect(() => {
    const checkAccess = () => {
      const now = new Date();
      const day = now.getDay();
      const isSunday = day === 0;
      const isAfter3PM = now.getHours() >= 15;

      if (isSunday && isAfter3PM) {
        setAccessStatus({ allowed: true, countdown: null, message: 'Terminal Ready' });
      } else {
        let next = new Date();
        next.setDate(now.getDate() + (7 - day) % 7);
        if (day === 0 && now.getHours() >= 15) next.setDate(next.getDate() + 7);
        next.setHours(15, 0, 0, 0);
        const diff = next.getTime() - now.getTime();
        const h = Math.floor(diff / (1000 * 60 * 60));
        const m = Math.floor((diff / (1000 * 60)) % 60);
        const s = Math.floor((diff / 1000) % 60);
        setAccessStatus({ allowed: false, countdown: `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`, message: 'System Locked' });
      }
    };
    checkAccess();
    const i = setInterval(checkAccess, 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    let timer: any;
    if (examStarted && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          const next = prev - 1;
          const t = THRESHOLDS.find(th => next <= th.time && !shownThresholds.current.has(th.time));
          if (t) {
            setActiveNotification({ label: t.label, desc: t.desc });
            shownThresholds.current.add(t.time);
          }
          return next;
        });
      }, 1000);
    } else if (timeLeft === 0 && examStarted) {
      handleFinish();
    }
    return () => clearInterval(timer);
  }, [examStarted, timeLeft]);

  const startExam = async () => {
    setLoading(true);
    try {
      const q = await generateQuestions([Subject.GK, Subject.HINDI, Subject.NUMERICAL, Subject.REASONING], language, 30, Difficulty.HARD);
      setQuestions(q);
      setUserAnswers(new Array(q.length).fill(null));
      setExamStarted(true);
      if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    } catch (e) {
      alert("Terminal Link Error");
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    setExamStarted(false);
    onComplete(Math.random() * 100, { [Subject.GK]: 80, [Subject.HINDI]: 70, [Subject.NUMERICAL]: 60, [Subject.REASONING]: 90 });
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-60 gap-16 bg-slate-950 fixed inset-0 z-[1000]">
        <div className="w-48 h-48 md:w-56 md:h-56 border-[20px] border-white/5 border-t-indigo-600 rounded-full animate-spin"></div>
        <h2 className="text-2xl md:text-5xl font-black text-white uppercase tracking-[0.5em] italic animate-pulse px-4 text-center">Initializing Terminal...</h2>
    </div>
  );

  if (examStarted) {
    const q = questions[currentIndex];
    return (
      <div className="fixed inset-0 bg-slate-950 text-white z-[9999] flex flex-col font-mono selection:bg-indigo-600">
        
        {/* Visual Notification Overlay */}
        {activeNotification && (
          <div className="fixed inset-0 z-[10000] bg-slate-950/98 flex items-center justify-center p-4 animate-in fade-in duration-500">
            <div className="bg-white text-slate-950 p-8 md:p-20 rounded-[2rem] md:rounded-[5rem] max-w-2xl w-full text-center shadow-[0_0_150px_rgba(244,63,94,0.4)] border-[10px] md:border-[16px] border-rose-100 animate-in zoom-in-95">
                <div className="w-16 h-16 md:w-24 md:h-24 bg-rose-600 rounded-3xl flex items-center justify-center text-3xl md:text-5xl mx-auto mb-8 shadow-2xl animate-pulse text-white">⚠️</div>
                <h3 className="text-3xl md:text-6xl font-black italic tracking-tighter uppercase mb-4 md:mb-6 leading-none text-rose-600">{activeNotification.label}</h3>
                <p className="text-slate-500 text-sm md:text-2xl font-bold uppercase tracking-widest mb-8 md:mb-12 leading-tight">{activeNotification.desc}</p>
                <button onClick={() => setActiveNotification(null)} className="w-full bg-slate-950 text-white py-6 md:py-8 rounded-2xl font-black text-lg md:text-2xl uppercase tracking-[0.2em] hover:bg-rose-600 transition-all">Understood</button>
            </div>
          </div>
        )}

        <header className="px-4 md:px-12 py-4 md:py-8 border-b-4 border-white/10 flex justify-between items-center bg-slate-900/50 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 md:w-16 md:h-16 bg-indigo-600 rounded-xl md:rounded-2xl flex items-center justify-center text-xl md:text-3xl font-black italic shadow-2xl">V</div>
            <h2 className="text-sm md:text-2xl font-black tracking-tighter uppercase italic hidden sm:block">Terminal_Sim</h2>
          </div>
          <div className="text-right flex items-center gap-4 md:gap-6">
              <div className={`px-4 md:px-10 py-2 md:py-4 rounded-xl md:rounded-2xl text-xl md:text-4xl font-black bg-white/5 border-2 border-white/10 ${timeLeft < 300 ? 'text-rose-500 animate-pulse' : 'text-indigo-400'}`}>
                  {Math.floor(timeLeft/60)}:{(timeLeft%60).toString().padStart(2, '0')}
              </div>
          </div>
        </header>

        <main className="flex-grow p-4 md:p-24 flex flex-col items-center justify-center max-w-7xl mx-auto w-full overflow-y-auto">
            <div className="bg-white text-slate-900 rounded-[1.5rem] md:rounded-[4rem] p-6 md:p-24 shadow-3xl w-full relative overflow-hidden my-auto">
                <div className="absolute top-0 left-0 w-full h-2 md:h-3 bg-slate-100">
                   <div className="h-full bg-indigo-600 transition-all duration-500" style={{ width: `${((currentIndex+1)/questions.length)*100}%` }}></div>
                </div>
                <h3 className="text-xl md:text-7xl font-black tracking-tighter leading-tight mb-8 md:mb-24 italic">"{q.text}"</h3>
                <div className="grid grid-cols-1 gap-4 md:gap-8">
                    {q.options.map((opt, i) => (
                        <button key={i} onClick={() => { const na = [...userAnswers]; na[currentIndex] = i; setUserAnswers(na); }} className={`p-4 md:p-10 rounded-[1rem] md:rounded-[3rem] border-2 md:border-4 text-left transition-all duration-500 flex items-center gap-4 md:gap-10 ${userAnswers[currentIndex] === i ? 'bg-indigo-50 border-indigo-600' : 'bg-slate-50 border-transparent'}`}>
                            <span className={`w-10 h-10 md:w-16 md:h-16 rounded-lg md:rounded-1.5rem flex items-center justify-center font-black text-lg md:text-3xl shadow-xl transition-all ${userAnswers[currentIndex] === i ? 'bg-indigo-600 text-white' : 'bg-white text-slate-400 border'}`}>
                                {String.fromCharCode(65 + i)}
                            </span>
                            <span className="text-sm md:text-4xl font-black tracking-tight">{opt}</span>
                        </button>
                    ))}
                </div>
                <div className="mt-8 md:mt-20 flex gap-4 md:gap-8">
                    <button onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))} className="w-12 h-12 md:w-24 md:h-24 rounded-xl md:rounded-3xl border-2 md:border-4 border-slate-100 flex items-center justify-center text-xl md:text-3xl text-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-all">←</button>
                    <button onClick={() => { if(currentIndex < questions.length - 1) setCurrentIndex(prev => prev + 1); else if(window.confirm("Submit final simulated data?")) handleFinish(); }} className="flex-grow bg-slate-950 text-white py-4 md:py-8 rounded-xl md:rounded-3xl font-black uppercase tracking-[0.2em] md:tracking-[0.3em] text-sm md:text-2xl hover:bg-indigo-600 shadow-3xl transition-all italic">
                        {currentIndex === questions.length - 1 ? 'End Simulation' : 'Next Target →'}
                    </button>
                </div>
            </div>
        </main>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-6 md:py-12 px-4 animate-in fade-in duration-1000">
      <div className="bg-slate-950 rounded-[2rem] md:rounded-[6rem] p-8 md:p-32 text-center text-white relative overflow-hidden shadow-3xl border-b-[16px] md:border-b-[32px] border-slate-900">
        <div className="absolute top-0 right-0 p-12 md:p-24 opacity-5 text-[10rem] md:text-[25rem] font-black -rotate-12 pointer-events-none">🏆</div>
        <div className="w-32 h-32 md:w-64 md:h-64 bg-white/5 rounded-[2rem] md:rounded-[4rem] flex items-center justify-center text-5xl md:text-[10rem] mx-auto mb-12 md:mb-16 shadow-inner">🏆</div>
        <h2 className="text-4xl md:text-9xl font-black mb-8 md:mb-12 tracking-tighter italic uppercase leading-none">Sim <span className="text-indigo-500">Terminal</span></h2>
        
        {!accessStatus.allowed ? (
          <div className="space-y-8 md:space-y-20 max-w-3xl mx-auto">
            <div className="bg-white/5 border-2 border-white/10 p-6 md:p-16 rounded-[1.5rem] md:rounded-[4.5rem] relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-amber-500 animate-pulse"></div>
                <h3 className="text-amber-500 font-black text-2xl md:text-5xl italic uppercase mb-4 tracking-tighter">{accessStatus.message}</h3>
                <p className="text-slate-500 text-[8px] md:text-xs font-black uppercase tracking-[0.3em] md:tracking-[0.5em] leading-relaxed">Simulation cycles: Sundays at 15:00 HRS</p>
            </div>
            
            <div className="grid grid-cols-7 gap-2 md:gap-4 bg-white/5 p-4 md:p-12 rounded-[1.5rem] md:rounded-[4rem] border border-white/10 overflow-x-auto">
                {['M','T','W','T','F','S','S'].map((d, i) => (
                    <div key={i} className="flex flex-col items-center gap-2">
                        <span className="text-[7px] md:text-[10px] font-black text-slate-600 uppercase">{d}</span>
                        <div className={`w-8 h-8 md:w-14 md:h-14 rounded-lg md:rounded-2xl flex items-center justify-center text-sm md:text-2xl shadow-2xl transition-all ${i === 6 ? 'bg-indigo-600 ring-4 ring-indigo-500/20 text-white animate-pulse' : 'bg-white/5 text-slate-800'}`}>
                            {i === 6 ? '⚡' : '🔒'}
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white text-slate-950 px-8 md:px-20 py-6 md:py-12 rounded-[1.5rem] md:rounded-[3.5rem] font-mono text-3xl md:text-8xl font-black shadow-3xl ring-[10px] md:ring-[20px] ring-white/5 inline-block italic">
                {accessStatus.countdown}
            </div>
          </div>
        ) : (
          <div className="space-y-8 md:space-y-16 max-w-2xl mx-auto">
            <div className="bg-indigo-600/20 border-2 border-indigo-500/20 p-8 md:p-16 rounded-[1.5rem] md:rounded-[4rem]">
              <p className="text-indigo-400 font-black text-2xl md:text-5xl italic uppercase mb-2 tracking-tighter">{accessStatus.message}</p>
              <p className="text-white/40 text-[8px] md:text-[11px] font-black uppercase tracking-[0.4em] md:tracking-[0.6em] mt-4">Authorized Link Available</p>
            </div>
            <button onClick={startExam} className="w-full bg-white text-slate-950 py-8 md:py-14 rounded-[2rem] md:rounded-[5rem] font-black text-xl md:text-4xl tracking-[0.2em] md:tracking-[0.3em] hover:bg-indigo-500 hover:text-white transition-all shadow-3xl italic uppercase">Initialize</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MockExamArea;
