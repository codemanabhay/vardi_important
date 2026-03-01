
import React, { useState, useEffect, useRef } from 'react';
import { Subject, Question, Language, Difficulty, SessionMode } from '../types';
import { generateQuestions, askTutor } from '../services/geminiService';
import { SUBJECT_METADATA } from '../constants';

interface PracticeAreaProps {
  language: Language;
  strings: any;
  onComplete: (subject: Subject, score: number, breakdown?: any, mistakes?: Question[]) => void;
  onBookmark: (q: Question) => void;
  bookmarks: Question[];
  mistakePool: Question[];
}

const PracticeArea: React.FC<PracticeAreaProps> = ({ language, strings, onComplete, onBookmark, bookmarks, mistakePool }) => {
  const [selectedSubjects, setSelectedSubjects] = useState<Subject[]>([]);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [sessionMode, setSessionMode] = useState<SessionMode>(SessionMode.NEW);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  const [bounceId, setBounceId] = useState<number | null>(null);
  const [pulseCorrectId, setPulseCorrectId] = useState<number | null>(null);
  
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [totalTime, setTotalTime] = useState<number>(0);
  const timerRef = useRef<any>(null);

  const [tutorQuery, setTutorQuery] = useState('');
  const [tutorResponse, setTutorResponse] = useState<string | null>(null);
  const [tutorLoading, setTutorLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0 && !completed) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => (prev !== null && prev > 0) ? prev - 1 : 0);
      }, 1000);
    } else if (timeLeft === 0 && !completed && questions.length > 0) {
      handleComplete();
    }
    return () => clearInterval(timerRef.current);
  }, [timeLeft, completed, questions]);

  const requestFullscreen = () => {
    if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen();
        setIsFullScreen(true);
    }
  };

  const startSession = async () => {
    setLoading(true);
    try {
      let sessionQuestions: Question[] = [];
      const subjectsToFetch = selectedSubjects.length > 0 ? selectedSubjects : [Subject.GK, Subject.HINDI, Subject.NUMERICAL, Subject.REASONING];
      
      if (sessionMode === SessionMode.MISTAKES) {
        sessionQuestions = mistakePool.length === 0 
          ? await generateQuestions(subjectsToFetch, language, questionCount, difficulty)
          : [...mistakePool].sort(() => Math.random() - 0.5).slice(0, questionCount);
      } else if (sessionMode === SessionMode.MIXED) {
        const mistakeBatch = [...mistakePool].sort(() => Math.random() - 0.5).slice(0, Math.floor(questionCount / 2));
        const newBatch = await generateQuestions(subjectsToFetch, language, questionCount - mistakeBatch.length, difficulty);
        sessionQuestions = [...mistakeBatch, ...newBatch].sort(() => Math.random() - 0.5);
      } else {
        sessionQuestions = await generateQuestions(subjectsToFetch, language, questionCount, difficulty);
      }

      setQuestions(sessionQuestions);
      setUserAnswers(new Array(sessionQuestions.length).fill(null));
      setCurrentIndex(0);
      setCompleted(false);

      const limit = sessionQuestions.length * 60; 
      setTimeLeft(limit);
      setTotalTime(limit);

      requestFullscreen();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (idx: number) => {
    if (userAnswers[currentIndex] !== null) return;
    
    setBounceId(idx);
    setTimeout(() => setBounceId(null), 300);

    const isCorrect = idx === questions[currentIndex].correctAnswer;
    const newAnswers = [...userAnswers];
    newAnswers[currentIndex] = idx;
    setUserAnswers(newAnswers);

    if (!isCorrect) {
      setTimeout(() => {
        setPulseCorrectId(questions[currentIndex].correctAnswer);
        setTimeout(() => setPulseCorrectId(null), 2000);
      }, 500);
    }
  };

  const handleComplete = () => {
    if (completed) return;
    if (document.fullscreenElement) document.exitFullscreen();
    setIsFullScreen(false);

    const correctCount = userAnswers.reduce((acc, ans, idx) => ans === questions[idx].correctAnswer ? acc + 1 : acc, 0);
    const score = Math.round((correctCount / questions.length) * 100);
    const mistakes = questions.filter((q, idx) => userAnswers[idx] !== null && userAnswers[idx] !== q.correctAnswer);
    onComplete(questions[0].subject, score, undefined, mistakes);
    setCompleted(true);
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowExplanation(false);
      setTutorResponse(null);
      setPulseCorrectId(null);
    } else {
      handleComplete();
    }
  };

  const handleTutorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorQuery.trim()) return;
    setTutorLoading(true);
    const response = await askTutor(questions[currentIndex], tutorQuery, language, {
      correct: userAnswers.filter((a, i) => a === questions[i].correctAnswer).length,
      incorrect: userAnswers.filter((a, i) => a !== null && a !== questions[i].correctAnswer).length,
      total: userAnswers.filter(a => a !== null).length
    });
    setTutorResponse(response);
    setTutorLoading(false);
  };

  if (questions.length === 0 && !loading) {
    return (
      <div className="max-w-6xl mx-auto py-8 md:py-12 px-4 animate-in fade-in slide-in-from-bottom-12 duration-1000">
        <div className="text-center mb-10 md:mb-20">
          <h2 className="text-4xl md:text-9xl font-black text-slate-950 italic tracking-tighter uppercase mb-4 md:mb-6 leading-none">Field Ops</h2>
          <p className="text-slate-400 font-black text-sm md:text-2xl uppercase tracking-[0.3em] md:tracking-[0.4em] opacity-60 italic">Strategic Selection</p>
        </div>
        
        <div className="bg-white p-6 md:p-32 rounded-[2rem] md:rounded-[6rem] shadow-xl border-2 border-slate-50 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-3 md:h-4 bg-indigo-600"></div>
          
          <div className="mb-12 md:mb-24">
            <h3 className="text-[10px] md:text-[12px] font-black text-slate-400 uppercase tracking-[0.5em] mb-8 md:mb-12 text-center">Operation Sectors</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-10">
              {SUBJECT_METADATA.map((sub) => (
                <label 
                  key={sub.id} 
                  className={`flex items-center p-6 md:p-12 border-[3px] md:border-[6px] rounded-[1.5rem] md:rounded-[4rem] cursor-pointer transition-all duration-700 ${selectedSubjects.includes(sub.id as Subject) ? 'border-indigo-600 bg-indigo-50 shadow-xl' : 'border-slate-50 bg-slate-50/40 hover:border-slate-200'}`}
                >
                  <input type="checkbox" className="hidden" checked={selectedSubjects.includes(sub.id as Subject)} onChange={() => setSelectedSubjects(prev => prev.includes(sub.id as Subject) ? prev.filter(s => s !== sub.id) : [...prev, sub.id as Subject])} />
                  <div className={`w-12 h-12 md:w-24 md:h-24 ${sub.color} rounded-xl md:rounded-2rem flex items-center justify-center text-2xl md:text-6xl mr-6 md:mr-12 shadow-xl`}>{sub.icon}</div>
                  <div className="flex flex-col">
                      <span className="font-black text-slate-950 tracking-tight text-lg md:text-4xl uppercase italic leading-none">{sub.id}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-12 mb-12 md:mb-24">
             <div className="bg-slate-50 p-6 md:p-12 rounded-[1.5rem] md:rounded-[5rem]">
                <h3 className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[0.5em] mb-6 md:mb-10 text-center">Protocol Mode</h3>
                <div className="space-y-3 md:space-y-4">
                  {[SessionMode.NEW, SessionMode.MISTAKES, SessionMode.MIXED].map(mode => (
                    <button key={mode} onClick={() => setSessionMode(mode)} className={`w-full p-4 md:p-8 rounded-2xl md:rounded-[2.5rem] border-4 text-[9px] md:text-[12px] font-black uppercase tracking-widest transition-all ${sessionMode === mode ? 'bg-slate-950 text-white border-slate-950 shadow-xl scale-105' : 'bg-white text-slate-400 border-transparent'}`}>
                      {mode}
                    </button>
                  ))}
                </div>
             </div>

             <div className="bg-slate-50 p-6 md:p-12 rounded-[1.5rem] md:rounded-[5rem] flex flex-col justify-between">
                <div>
                   <h3 className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[0.5em] mb-6 md:mb-10 text-center">Intensity</h3>
                   <div className="flex gap-3 md:gap-4">
                      {Object.values(Difficulty).map(d => (
                        <button key={d} onClick={() => setDifficulty(d)} className={`flex-1 py-4 md:py-8 rounded-xl md:rounded-2rem font-black text-[9px] md:text-[12px] uppercase transition-all ${difficulty === d ? 'bg-indigo-600 text-white shadow-xl scale-105' : 'bg-white text-slate-400'}`}>{d}</button>
                      ))}
                   </div>
                </div>
                <div className="mt-6 md:mt-8">
                   <h3 className="text-[10px] md:text-[11px] font-black text-slate-400 uppercase tracking-[0.5em] mb-6 md:mb-10 text-center">Load</h3>
                   <div className="flex gap-3 md:gap-4">
                      {[10, 20, 30].map(c => (
                        <button key={c} onClick={() => setQuestionCount(c)} className={`flex-1 py-4 md:py-8 rounded-xl md:rounded-2rem font-black text-[9px] md:text-[12px] uppercase transition-all ${questionCount === c ? 'bg-indigo-600 text-white shadow-xl scale-105' : 'bg-white text-slate-400'}`}>{c}</button>
                      ))}
                   </div>
                </div>
             </div>

             <div className="bg-slate-950 p-6 md:p-12 rounded-[1.5rem] md:rounded-[5rem] text-white flex flex-col items-center justify-center relative shadow-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-transparent"></div>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-8 relative z-10 text-center">Focus Enhancement</p>
                <div className="relative z-10 text-center">
                    <div className="w-12 h-12 md:w-20 md:h-20 bg-white/5 rounded-2xl flex items-center justify-center text-2xl md:text-4xl mb-4 mx-auto">🖥️</div>
                    <p className="text-white/40 text-[8px] md:text-[10px] font-black uppercase tracking-widest">Automatic Fullscreen<br/>Active</p>
                </div>
             </div>
          </div>

          <button onClick={startSession} className="w-full py-8 md:py-14 rounded-[2rem] md:rounded-[5rem] font-black text-xl md:text-5xl tracking-[0.3em] md:tracking-[0.4em] transition-all bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl active:scale-95 uppercase italic border-b-[8px] md:border-b-[16px] border-indigo-900">
            Commence Mission
          </button>
        </div>
      </div>
    );
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-60 gap-16 bg-white fixed inset-0 z-[500]">
      <div className="w-32 h-32 md:w-56 md:h-56 border-[16px] md:border-[24px] border-slate-50 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-slate-950 font-black text-2xl md:text-5xl uppercase tracking-[0.5em] italic animate-pulse">Syncing Intel...</p>
    </div>
  );

  const currentQ = questions[currentIndex];
  const timeProgress = timeLeft !== null ? (timeLeft / totalTime) * 100 : 100;

  return (
    <div ref={containerRef} className={`w-full h-full transition-all duration-700 ${isFullScreen ? 'bg-slate-950 flex items-center justify-center p-0' : 'max-w-7xl mx-auto'}`}>
      <div className={`bg-white rounded-[1.5rem] md:rounded-[6rem] border-b-[16px] md:border-b-[40px] border-slate-100 border-2 shadow-2xl overflow-hidden relative flex flex-col transition-all duration-700 ${isFullScreen ? 'w-screen h-screen rounded-none border-none' : 'min-h-[800px]'}`}>
        
        <div className="absolute top-0 left-0 w-full h-3 md:h-6 bg-slate-100 z-50">
            <div 
                className={`h-full transition-all duration-1000 ease-linear shadow-lg ${timeProgress < 20 ? 'bg-rose-600' : 'bg-indigo-600'}`} 
                style={{ width: `${timeProgress}%` }}
            >
                <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            </div>
        </div>

        <div className="p-6 md:p-24 bg-slate-50/50 border-b-4 md:border-b-8 border-slate-100 relative mt-4 md:mt-6">
            <div className="flex flex-wrap justify-between items-center mb-6 md:mb-12 gap-6 md:gap-10">
                <div className="flex items-center gap-4 md:gap-10">
                    <div className="flex flex-col">
                        <span className="text-[7px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-1 md:mb-2">Extraction Status</span>
                        <div className={`px-6 md:px-12 py-2 md:py-4 rounded-xl md:rounded-[1.5rem] font-mono text-xl md:text-5xl font-black shadow-xl border-2 md:border-4 transition-all ${timeLeft < 60 ? 'bg-rose-50 border-rose-600 text-rose-600 animate-pulse' : 'bg-slate-950 border-slate-800 text-white'}`}>
                            {timeLeft !== null ? `${Math.floor(timeLeft/60)}:${(timeLeft%60).toString().padStart(2, '0')}` : '--:--'}
                        </div>
                    </div>
                    <div className="hidden sm:flex flex-col">
                        <span className="text-[7px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-2">Tactical Node</span>
                        <span className="bg-slate-950 text-white px-8 md:px-10 py-3 md:py-5 rounded-xl md:rounded-[1.5rem] text-[9px] md:text-[12px] font-black uppercase tracking-[0.4em] shadow-xl">OBJ {currentIndex + 1} / {questions.length}</span>
                    </div>
                </div>
                <button onClick={() => onBookmark(currentQ)} className={`text-4xl md:text-7xl transition-all ${bookmarks.some(b => b.id === currentQ.id) ? 'grayscale-0' : 'opacity-20 hover:opacity-100 grayscale'}`}>🔖</button>
            </div>
            <h3 className="text-2xl md:text-7xl font-black text-slate-950 leading-tight tracking-tighter mb-4 italic">"{currentQ.text}"</h3>
        </div>

        <div className="p-6 md:p-32 flex-grow relative overflow-y-auto custom-scrollbar">
            <div className="grid grid-cols-1 gap-4 md:gap-10 mb-12 md:mb-24">
            {currentQ.options.map((opt, i) => {
                const isSelected = userAnswers[currentIndex] === i;
                const isCorrect = i === currentQ.correctAnswer;
                const answered = userAnswers[currentIndex] !== null;
                const isPulse = pulseCorrectId === i;
                const isBounce = bounceId === i;

                let classes = "p-6 md:p-16 rounded-[1.5rem] md:rounded-[4rem] border-[3px] md:border-[6px] text-left transition-all duration-500 flex items-center gap-4 md:gap-12 group ";
                if (answered) {
                    if (isCorrect) classes += "bg-emerald-50 border-emerald-500 text-emerald-950 scale-[1.02] shadow-xl ";
                    else if (isSelected) classes += "bg-rose-50 border-rose-500 text-rose-950 shadow-md scale-[0.98] ";
                    else classes += "bg-slate-50 border-transparent opacity-20 scale-95 ";
                } else {
                    classes += "bg-slate-50 border-transparent hover:bg-white hover:border-indigo-600 hover:shadow-xl ";
                }

                if (isBounce) classes += " animate-bounce-subtle";
                if (isPulse) classes += " animate-pulse-tactical z-10 border-indigo-600";

                return (
                <button key={i} disabled={answered} onClick={() => handleAnswer(i)} className={classes}>
                    <span className={`w-10 h-10 md:w-24 md:h-24 rounded-lg md:rounded-[1.8rem] flex items-center justify-center font-black text-lg md:text-5xl shadow-lg transition-all ${answered && isCorrect ? 'bg-emerald-600 text-white' : isSelected ? 'bg-rose-600 text-white' : isPulse ? 'bg-indigo-600 text-white' : 'bg-white text-slate-400 border'}`}>
                        {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-sm md:text-5xl font-black tracking-tight leading-snug">{opt}</span>
                    {answered && isCorrect && <span className="ml-auto text-emerald-600 text-3xl md:text-6xl animate-bounce">✅</span>}
                </button>
                );
            })}
            </div>

            <div className="flex flex-col md:flex-row gap-4 md:gap-12">
                {userAnswers[currentIndex] !== null && (
                    <button onClick={() => setShowExplanation(!showExplanation)} className={`flex-1 py-4 md:py-12 rounded-[1rem] md:rounded-[4rem] font-black uppercase tracking-[0.4em] text-[10px] md:text-lg transition-all shadow-xl italic ${showExplanation ? 'bg-indigo-600 text-white shadow-indigo-100' : 'bg-slate-950 text-white'}`}>
                        {showExplanation ? 'Intelligence Displayed' : 'Intelligence Briefing'}
                    </button>
                )}
                {userAnswers[currentIndex] !== null && (
                    <button onClick={nextQuestion} className="flex-[2] bg-indigo-600 text-white py-4 md:py-12 rounded-[1rem] md:rounded-[4rem] font-black uppercase tracking-[0.4em] text-[10px] md:text-lg hover:bg-indigo-700 transition-all shadow-xl active:scale-95 italic border-b-[6px] md:border-b-[12px] border-indigo-900">
                        {currentIndex === questions.length - 1 ? 'End Op' : 'Next Objective →'}
                    </button>
                )}
            </div>

            {showExplanation && (
                <div className="mt-16 md:mt-32 space-y-8 md:space-y-32 animate-in slide-in-from-bottom-24 duration-1000 pb-20 md:pb-32">
                    <div className="p-6 md:p-20 bg-slate-950 text-white rounded-[1.5rem] md:rounded-[5rem] border-[8px] md:border-[20px] border-white shadow-2xl relative overflow-hidden">
                        <div className="absolute -top-10 left-8 md:left-24 bg-indigo-600 text-white px-6 md:px-12 py-2 md:py-5 rounded-full text-[8px] md:text-[12px] font-black tracking-[0.4em] md:tracking-[0.6em] uppercase shadow-xl ring-[6px] md:ring-[16px] ring-white">Official Logic Decryption</div>
                        <p className="text-sm md:text-5xl leading-tight italic font-black opacity-95 tracking-tight relative z-10 p-2 md:p-4">"{currentQ.explanation}"</p>
                    </div>

                    <div className="p-6 md:p-20 bg-white rounded-[1.5rem] md:rounded-[5rem] border-4 md:border-8 border-slate-50 shadow-xl relative">
                        <div className="absolute -top-10 -right-4 md:-right-12 w-16 h-16 md:w-32 md:h-32 bg-indigo-600 rounded-[1.5rem] md:rounded-[3rem] flex items-center justify-center text-3xl md:text-7xl shadow-2xl animate-pulse ring-[6px] md:ring-[16px] ring-indigo-50">🤖</div>
                        <div className="flex items-center gap-4 md:gap-12 mb-8 md:mb-16">
                            <div>
                                <h4 className="font-black text-slate-950 uppercase tracking-[0.4em] text-sm md:text-2xl italic">Tactical AI Tutor</h4>
                                <span className="text-[8px] md:text-[11px] font-black text-indigo-500 uppercase tracking-[0.4em] md:tracking-[0.6em] mt-2 block">Adaptive performance mentorship</span>
                            </div>
                        </div>
                        <form onSubmit={handleTutorSubmit} className="flex flex-col xl:flex-row gap-4 md:gap-10">
                            <input 
                                type="text" 
                                value={tutorQuery} 
                                onChange={(e) => setTutorQuery(e.target.value)} 
                                placeholder="Request clarification..."
                                className="flex-grow bg-slate-50 px-6 md:px-16 py-6 md:py-12 rounded-[1.5rem] md:rounded-[3.5rem] font-black text-lg md:text-3xl border-none outline-none focus:ring-[12px] md:ring-[24px] focus:ring-indigo-50 focus:bg-white transition-all shadow-inner text-slate-950"
                            />
                            <button type="submit" disabled={tutorLoading} className="bg-slate-950 text-white px-10 md:px-24 py-6 md:py-12 rounded-[1.5rem] md:rounded-[3.5rem] font-black uppercase tracking-[0.4em] text-sm md:text-xl hover:bg-indigo-600 transition-all disabled:opacity-50 italic">
                                {tutorLoading ? 'Syncing...' : 'Enquire'}
                            </button>
                        </form>
                        {tutorResponse && (
                            <div className="mt-8 md:mt-20 p-6 md:p-20 bg-indigo-950 text-indigo-100 rounded-[1.5rem] md:rounded-[5rem] font-black text-lg md:text-4xl leading-relaxed italic animate-in zoom-in-95 border-[8px] md:border-[16px] border-white/5">
                                <span className="block text-[8px] md:text-[12px] font-black uppercase text-indigo-500 tracking-[0.6em] md:tracking-[0.8em] mb-4 md:mb-10 pb-4 md:pb-6 border-b border-white/10">Guidance Transmitted</span>
                                {tutorResponse}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default PracticeArea;
