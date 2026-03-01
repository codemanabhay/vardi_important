
import React, { useState, useEffect } from 'react';
import { Language, Subject, UserProgress, Question, SubjectBreakdown, HistoryItem } from './types';
import { UI_STRINGS } from './constants';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import PracticeArea from './components/PracticeArea';
import MockExamArea from './components/MockExamArea';
import BookmarksArea from './components/BookmarksArea';
import Onboarding from './components/Onboarding';

type View = 'dashboard' | 'practice' | 'mock' | 'bookmarks';

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('hi');
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  const initialProgress: UserProgress = {
    userId: 'guest',
    completedQuestions: [],
    mistakeQuestions: [],
    bookmarks: [],
    performance: {
      [Subject.GK]: 0,
      [Subject.HINDI]: 0,
      [Subject.NUMERICAL]: 0,
      [Subject.REASONING]: 0
    },
    history: []
  };

  const [progress, setProgress] = useState<UserProgress>(initialProgress);

  useEffect(() => {
    const saved = localStorage.getItem('vardi_path_v7_tactical');
    if (saved) {
      const parsed = JSON.parse(saved);
      setProgress(parsed);
      if (!parsed.userName) setShowOnboarding(true);
    } else {
      setShowOnboarding(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('vardi_path_v7_tactical', JSON.stringify(progress));
  }, [progress]);

  const toggleLanguage = () => setLanguage(prev => prev === 'en' ? 'hi' : 'en');

  const handleNameSubmit = (name: string) => {
    setProgress(prev => ({ ...prev, userName: name }));
    setShowOnboarding(false);
  };

  const handleBookmark = (question: Question) => {
    setProgress(prev => ({
      ...prev,
      bookmarks: prev.bookmarks.some(q => q.id === question.id) 
        ? prev.bookmarks.filter(q => q.id !== question.id) 
        : [...prev.bookmarks, question]
    }));
  };

  const updateScore = (subject: string, score: number, breakdown?: SubjectBreakdown, mistakes: Question[] = []) => {
    setProgress(prev => {
      const newHistory: HistoryItem[] = [...prev.history, {
        date: new Date().toISOString(),
        score,
        subject,
        breakdown
      }];
      
      const newMistakes = [...prev.mistakeQuestions];
      mistakes.forEach(m => {
          if (!newMistakes.some(nm => nm.id === m.id)) newMistakes.push(m);
      });

      const newPerformance = { ...prev.performance };
      Object.values(Subject).forEach(s => {
          const relevant = newHistory.filter(h => h.subject === s || (h.subject === 'Mock' && h.breakdown && h.breakdown[s] !== undefined));
          if (relevant.length > 0) {
            const sum = relevant.reduce((acc, curr) => acc + (curr.subject === s ? curr.score : (curr.breakdown ? curr.breakdown[s] : 0)), 0);
            newPerformance[s] = Math.round(sum / relevant.length);
          }
      });

      return {
        ...prev,
        history: newHistory,
        performance: newPerformance,
        mistakeQuestions: newMistakes
      };
    });
    setCurrentView('dashboard');
  };

  const strings = UI_STRINGS[language];

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans transition-colors duration-1000 relative overflow-x-hidden">
      {/* Dynamic Background Elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none opacity-40 z-0">
          <div className="absolute top-[10%] left-[-5%] w-[40rem] h-[40rem] bg-indigo-100 rounded-full blur-[150px] animate-pulse"></div>
          <div className="absolute bottom-[5%] right-[-5%] w-[35rem] h-[35rem] bg-slate-100 rounded-full blur-[140px] animate-pulse"></div>
      </div>

      <Header language={language} toggleLanguage={toggleLanguage} currentView={currentView} setView={setCurrentView} strings={strings} />
      
      <main className="flex-grow container mx-auto px-6 py-12 max-w-7xl relative z-10">
        {currentView === 'dashboard' && <Dashboard progress={progress} strings={strings} language={language} />}
        {currentView === 'practice' && <PracticeArea language={language} strings={strings} onComplete={updateScore} onBookmark={handleBookmark} bookmarks={progress.bookmarks} mistakePool={progress.mistakeQuestions} />}
        {currentView === 'mock' && <MockExamArea language={language} strings={strings} onComplete={(totalScore, breakdown) => updateScore('Mock', totalScore, breakdown)} />}
        {currentView === 'bookmarks' && <BookmarksArea progress={progress} strings={strings} onRemove={handleBookmark} />}
      </main>

      <footer className="bg-slate-950 text-white py-20 relative z-10">
        <div className="container mx-auto px-6 max-w-6xl flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 bg-white text-slate-950 rounded-2xl flex items-center justify-center font-black text-2xl shadow-white/10 shadow-2xl">V</div>
            <div className="flex flex-col">
                <span className="font-black tracking-tighter text-2xl italic leading-none">{strings.appName}</span>
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mt-1">Strategic Command Hub</span>
            </div>
          </div>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.5em]">
            &copy; {new Date().getFullYear()} Vardi Path Intel. Advanced Operational Node.
          </p>
        </div>
      </footer>

      {showOnboarding && <Onboarding onSubmit={handleNameSubmit} />}
    </div>
  );
};

export default App;
