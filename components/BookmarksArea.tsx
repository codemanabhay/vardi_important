
import React, { useState } from 'react';
import { UserProgress, Question, Subject } from '../types';

interface BookmarksAreaProps {
  progress: UserProgress;
  strings: any;
  onRemove: (q: Question) => void;
}

const BookmarksArea: React.FC<BookmarksAreaProps> = ({ progress, strings, onRemove }) => {
  const [purgeTarget, setPurgeTarget] = useState<Question | null>(null);
  const [purgingId, setPurgingId] = useState<string | null>(null);

  const handlePurge = () => {
    if (purgeTarget) {
      setPurgingId(purgeTarget.id);
      setTimeout(() => {
        onRemove(purgeTarget);
        setPurgeTarget(null);
        setPurgingId(null);
      }, 500);
    }
  };

  const groupedBookmarks = progress.bookmarks.reduce((acc, q) => {
    if (!acc[q.subject]) acc[q.subject] = [];
    acc[q.subject].push(q);
    return acc;
  }, {} as Record<Subject, Question[]>);

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-12 duration-1000 relative">
      
      {purgeTarget && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="bg-white rounded-[4rem] p-16 max-w-xl w-full shadow-[0_80px_160px_-40px_rgba(0,0,0,0.6)] border-[16px] border-slate-50 animate-in zoom-in-95 duration-500">
                <div className="w-32 h-32 bg-rose-50 rounded-full flex items-center justify-center text-6xl mx-auto mb-10 shadow-inner">⚠️</div>
                <h3 className="text-4xl font-black text-slate-950 uppercase italic tracking-tighter text-center mb-6 leading-none">Auth Required</h3>
                <p className="text-slate-500 text-center text-lg font-medium leading-relaxed mb-12">Confirm permanent purge of this technical intelligence record from the high-clearance archive.</p>
                <div className="flex gap-6">
                    <button onClick={() => setPurgeTarget(null)} className="flex-1 bg-slate-100 text-slate-600 py-6 rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-all">Abort</button>
                    <button onClick={handlePurge} className="flex-1 bg-rose-600 text-white py-6 rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-rose-200 hover:bg-rose-700 transition-all italic">Execute Purge</button>
                </div>
            </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row items-center justify-between mb-20 gap-10">
        <div>
            <span className="bg-indigo-600 text-white px-6 py-2 rounded-full text-[10px] font-black tracking-[0.5em] uppercase mb-6 inline-block shadow-xl">System: Restricted</span>
            <h2 className="text-7xl font-black text-slate-950 italic tracking-tighter uppercase leading-none">{strings.bookmarks}</h2>
            <p className="text-slate-400 text-xl font-medium mt-6">Classified field data organized by operational sector.</p>
        </div>
        <div className="bg-slate-950 text-white p-10 rounded-[3.5rem] shadow-[0_64px_128px_-32px_rgba(0,0,0,0.4)] flex items-center gap-12 border-b-[12px] border-slate-900">
          <div className="text-center">
            <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em] mb-2">Secure Files</p>
            <p className="text-6xl font-black italic text-white leading-none">{progress.bookmarks.length}</p>
          </div>
          <div className="w-px h-16 bg-white/10"></div>
          <div className="text-center">
            <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em] mb-2">Clearance</p>
            <p className="text-6xl font-black italic leading-none">LEVEL_A</p>
          </div>
        </div>
      </div>

      {progress.bookmarks.length === 0 ? (
        <div className="text-center py-48 bg-white border-[8px] border-dashed border-slate-50 rounded-[6rem] group hover:border-indigo-100 transition-colors duration-1000">
          <div className="w-40 h-40 bg-slate-50 rounded-full flex items-center justify-center text-8xl mx-auto mb-12 opacity-30 group-hover:opacity-100 group-hover:scale-110 transition-all duration-1000 group-hover:rotate-12">📁</div>
          <p className="text-slate-950 font-black uppercase tracking-[0.6em] text-2xl italic">Archive Offline</p>
          <p className="text-slate-400 text-lg mt-6 font-medium max-w-md mx-auto leading-relaxed">No high-value intelligence has been flagged. Neutralize targets in Daily Field Ops to save technical data here.</p>
        </div>
      ) : (
        <div className="space-y-32">
          {(Object.entries(groupedBookmarks) as [Subject, Question[]][]).map(([subject, subjectBookmarks]) => (
            <section key={subject} className="animate-in fade-in duration-1000">
                <div className="flex items-center gap-8 mb-16 pl-10 border-l-[12px] border-indigo-600">
                    <h3 className="text-5xl font-black text-slate-950 uppercase italic tracking-tighter leading-none">{subject}</h3>
                    <span className="bg-indigo-50 text-indigo-600 px-8 py-2 rounded-2xl text-[11px] font-black tracking-[0.2em] shadow-sm uppercase">{subjectBookmarks.length} Records</span>
                </div>
                
                <div className="grid grid-cols-1 gap-16">
                {subjectBookmarks.map((question) => (
                    <div 
                        key={question.id} 
                        className={`group bg-white rounded-[5rem] border-2 border-slate-50 shadow-[0_48px_96px_-24px_rgba(0,0,0,0.06)] hover:shadow-[0_80px_160px_-40px_rgba(0,0,0,0.12)] hover:border-indigo-100 transition-all duration-700 relative overflow-hidden flex flex-col ${purgingId === question.id ? 'scale-50 opacity-0 -translate-x-full rotate-12' : 'animate-in slide-in-from-right-24'}`}
                    >
                        <div className="absolute top-0 right-0 h-full w-4 bg-slate-950 group-hover:bg-indigo-600 transition-colors duration-1000"></div>
                        
                        <div className="p-16 md:p-24">
                            <div className="flex flex-wrap justify-between items-center gap-10 mb-16">
                                <div className="flex gap-6">
                                    <span className="bg-slate-950 text-white px-10 py-3 rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] shadow-2xl">Ref: {question.id.substring(0, 8).toUpperCase()}</span>
                                    <span className="bg-rose-50 text-rose-600 px-10 py-3 rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] border-2 border-rose-100">CONFIDENTIAL</span>
                                </div>
                                <button 
                                  onClick={() => setPurgeTarget(question)}
                                  className="group/btn bg-slate-50 text-slate-400 hover:bg-rose-600 hover:text-white px-10 py-4 rounded-2xl transition-all duration-500 text-[10px] font-black uppercase tracking-[0.3em] shadow-sm flex items-center gap-4 active:scale-95 italic"
                                >
                                  <span className="text-2xl group-hover/btn:rotate-[25deg] transition-transform">🗑️</span>
                                  <span>Purge Intel</span>
                                </button>
                            </div>
                            
                            <h3 className="text-5xl md:text-6xl font-black leading-tight text-slate-950 mb-20 tracking-tighter group-hover:text-indigo-900 transition-colors italic">"{question.text}"</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
                                {question.options.map((opt, i) => (
                                <div 
                                    key={i} 
                                    className={`p-10 rounded-[3.5rem] border-4 transition-all duration-700 flex items-center gap-10 ${i === question.correctAnswer ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-3xl shadow-emerald-100 scale-[1.02]' : 'bg-slate-50/50 border-transparent opacity-30 grayscale scale-95'}`}
                                >
                                    <span className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center font-black text-3xl ${i === question.correctAnswer ? 'bg-emerald-600 text-white shadow-xl' : 'bg-white text-slate-300'}`}>
                                        {String.fromCharCode(65 + i)}
                                    </span>
                                    <span className="font-black text-3xl tracking-tight">{opt}</span>
                                    {i === question.correctAnswer && <span className="ml-auto text-emerald-600 text-5xl animate-bounce">✅</span>}
                                </div>
                                ))}
                            </div>

                            <div className="p-16 bg-slate-950 text-white rounded-[4rem] border-[16px] border-white shadow-3xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 blur-[80px]"></div>
                                <div className="absolute -top-10 left-16 bg-indigo-600 text-white px-10 py-4 rounded-full text-[11px] font-black tracking-[0.5em] uppercase shadow-3xl ring-[12px] ring-white">Official Extraction Brief</div>
                                <p className="text-3xl font-black leading-tight italic opacity-95 tracking-tight relative z-10">
                                "{question.explanation}"
                                </p>
                                <div className="mt-12 pt-10 border-t border-white/5 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.4em] text-slate-600">
                                    <div className="flex items-center gap-4">
                                        <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
                                        VERIFIED_RECORD
                                    </div>
                                    <div className="italic">ACCESS_POINT: HQ_SECURE_NODE</div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookmarksArea;
