
import React, { useState } from 'react';
import { UserProgress, Subject } from '../types';
import { SUBJECT_METADATA } from '../constants';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';

interface DashboardProps {
  progress: UserProgress;
  strings: any;
  language: string;
}

const Dashboard: React.FC<DashboardProps> = ({ progress, strings }) => {
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const chartData = progress.history.slice(-10).map((h, i) => ({
    name: i + 1,
    score: h.score,
    date: new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }));

  const masteryData = SUBJECT_METADATA.map(sub => ({
    name: sub.id,
    value: progress.performance[sub.id as Subject] || 1,
    color: sub.id === Subject.GK ? '#4f46e5' : sub.id === Subject.HINDI ? '#e11d48' : sub.id === Subject.NUMERICAL ? '#10b981' : '#d97706'
  }));

  const TacticalCalendar = () => {
    const today = new Date();
    const monthName = today.toLocaleString('default', { month: 'long' });
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const startDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
    const currentDay = today.getDate();

    const calendarDays = [];
    for (let i = 0; i < startDay; i++) calendarDays.push(null);
    for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

    return (
        <div className="bg-slate-950 p-12 rounded-[5rem] text-white shadow-[0_80px_160px_-40px_rgba(0,0,0,0.8)] border-b-[20px] border-slate-900 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 blur-[100px] pointer-events-none"></div>
            <div className="flex items-center justify-between mb-12 relative z-10">
                <h4 className="text-4xl font-black italic tracking-tighter uppercase leading-none">
                    {monthName} <span className="text-indigo-500">{today.getFullYear()}</span>
                </h4>
                <div className="bg-white/5 px-6 py-2 rounded-full border border-white/10 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tactical Feed Active</span>
                </div>
            </div>
            
            <div className="grid grid-cols-7 gap-4 text-center relative z-10">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                    <div key={i} className={`text-[11px] font-black mb-4 ${i === 0 ? 'text-rose-500' : 'text-slate-600'}`}>{d}</div>
                ))}
                {calendarDays.map((day, idx) => {
                    const isSunday = idx % 7 === 0;
                    const isToday = day === currentDay;
                    const hasActivity = day && progress.history.some(h => new Date(h.date).getDate() === day && new Date(h.date).getMonth() === today.getMonth());

                    return (
                        <div 
                            key={idx} 
                            onMouseEnter={() => day && setHoveredDay(day)}
                            onMouseLeave={() => setHoveredDay(null)}
                            className={`relative flex items-center justify-center aspect-square rounded-2xl transition-all duration-500 cursor-default ${!day ? 'opacity-0' : 'bg-white/5 border border-white/5'} ${isToday ? 'bg-indigo-600 ring-[12px] ring-indigo-500/10 shadow-[0_0_40px_rgba(79,70,229,0.4)] z-20 scale-110' : 'hover:bg-white/10'} ${hasActivity ? 'border-emerald-500/40' : ''}`}
                        >
                            <span className={`font-black text-xl italic ${isToday ? 'text-white' : isSunday ? 'text-rose-900' : 'text-slate-500'}`}>{day}</span>
                            {hasActivity && <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981]"></div>}
                            {isSunday && day && <div className="absolute bottom-2 w-6 h-1 bg-rose-600/30 rounded-full"></div>}
                        </div>
                    );
                })}
            </div>
            <div className="mt-12 flex items-center justify-between text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] relative z-10 border-t border-white/5 pt-10">
                <div className="flex items-center gap-4">
                    <div className="w-3 h-3 rounded bg-indigo-600"></div>
                    <span>Current Cycle</span>
                </div>
                <div className="flex items-center gap-4">
                    <div className="w-3 h-3 rounded bg-emerald-500"></div>
                    <span>Ops Logged</span>
                </div>
            </div>
        </div>
    );
  };

  return (
    <div className="space-y-16 animate-in fade-in slide-in-from-bottom-24 duration-1000">
      
      {/* Immersive War Room Header */}
      <section className="relative overflow-hidden bg-slate-950 rounded-[6rem] p-16 md:p-32 text-white shadow-[0_100px_200px_-50px_rgba(0,0,0,0.9)] group border-b-[32px] border-slate-900">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay scale-110 group-hover:scale-100 transition-transform duration-[10s]"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-900/20 via-transparent to-slate-900/40"></div>
        
        <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-24">
          <div className="flex-1 text-center xl:text-left">
            <div className="flex flex-wrap items-center justify-center xl:justify-start gap-8 mb-16">
                <div className="flex items-center gap-4 bg-white/5 px-10 py-4 rounded-[2rem] border border-white/10 shadow-2xl">
                    <div className="w-4 h-4 rounded-full bg-indigo-500 animate-pulse"></div>
                    <span className="text-[12px] font-black uppercase tracking-[0.5em] text-white">
                        OPERATOR: {progress.userName?.toUpperCase() || 'CHANDAN'}
                    </span>
                </div>
                <div className="flex items-center gap-4 bg-emerald-500/10 px-10 py-4 rounded-[2rem] border border-emerald-500/20 shadow-2xl">
                    <span className="text-[12px] font-black uppercase tracking-[0.5em] text-emerald-400">
                        RANK: COMMANDER
                    </span>
                </div>
            </div>
            <h2 className="text-8xl md:text-[10rem] font-black tracking-tighter italic uppercase mb-12 leading-none">
                Command <span className="text-indigo-500">Center</span>
            </h2>
            <p className="text-slate-400 font-medium max-w-2xl text-3xl md:text-4xl leading-tight opacity-70">
                Strategic readiness confirmed. Terminal synchronized with central command nodes.
            </p>
          </div>

          <div className="w-full xl:w-[32rem]">
            <TacticalCalendar />
          </div>
        </div>
      </section>

      {/* Intelligence Hub Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Performance Mapping */}
        <div className="lg:col-span-2 bg-white p-16 md:p-24 rounded-[6rem] border-2 border-slate-50 shadow-[0_64px_128px_-32px_rgba(0,0,0,0.08)] relative overflow-hidden group">
            <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-50 rounded-full blur-[100px] group-hover:bg-indigo-100 transition-colors duration-1000"></div>
            <div className="flex flex-col sm:flex-row items-center justify-between mb-20 gap-8 relative z-10">
                <div>
                    <h3 className="text-6xl font-black tracking-tighter text-slate-950 uppercase italic leading-none">Intel Flow</h3>
                    <p className="text-slate-400 text-[11px] font-black uppercase tracking-[0.6em] mt-6">Historical efficiency tracking</p>
                </div>
                <div className="bg-slate-950 p-8 rounded-[2.5rem] flex items-center gap-6 shadow-3xl">
                    <div className="text-right">
                        <p className="text-indigo-400 text-[9px] font-black uppercase tracking-widest mb-1">Peak Score</p>
                        <p className="text-4xl font-black italic text-white leading-none">
                            {progress.history.length > 0 ? Math.max(...progress.history.map(h => h.score)) : 0}%
                        </p>
                    </div>
                    <div className="w-px h-10 bg-white/10"></div>
                    <div className="text-3xl">🚀</div>
                </div>
            </div>
            
            <div className="h-[450px] -ml-12 relative z-10">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="12 12" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 14, fontWeight: '900'}} dy={30} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 14, fontWeight: '900'}} domain={[0, 100]} />
                        <Tooltip 
                            content={({ active, payload }) => active && payload ? (
                                <div className="bg-slate-950 text-white p-10 rounded-[3rem] shadow-[0_40px_80px_rgba(0,0,0,0.5)] border border-white/10 animate-in zoom-in-95">
                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-4">{payload[0].payload.date}</p>
                                    <div className="flex items-center gap-6">
                                        <p className="text-7xl font-black italic">{payload[0].value}%</p>
                                        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-2xl">🎯</div>
                                    </div>
                                </div>
                            ) : null} 
                        />
                        <Area 
                            type="monotone" 
                            dataKey="score" 
                            stroke="#4f46e5" 
                            strokeWidth={12} 
                            fillOpacity={1} 
                            fill="url(#colorScore)"
                            animationDuration={4000}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Sector Distribution */}
        <div className="bg-slate-950 p-20 rounded-[6rem] shadow-[0_100px_200px_-50px_rgba(0,0,0,0.4)] flex flex-col items-center text-white relative overflow-hidden border-b-[24px] border-slate-900 group">
            <div className="absolute top-0 right-0 w-[80%] h-[80%] bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none"></div>
            <h3 className="text-5xl font-black tracking-tighter uppercase italic mb-16 w-full leading-none group-hover:translate-x-4 transition-transform duration-1000">Sector Mastery</h3>
            
            <div className="h-[28rem] w-full relative group">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={masteryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={110}
                            outerRadius={160}
                            paddingAngle={12}
                            dataKey="value"
                            stroke="none"
                        >
                            {masteryData.map((entry, index) => (
                                <Cell 
                                    key={`cell-${index}`} 
                                    fill={entry.color} 
                                    className="outline-none hover:opacity-80 transition-opacity duration-500 cursor-pointer" 
                                />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[14px] font-black text-slate-600 uppercase tracking-[0.4em] mb-2">Readiness</span>
                    <span className="text-7xl font-black text-white italic tracking-tighter">ELITE</span>
                    <div className="w-24 h-1 bg-indigo-600 mt-4 rounded-full shadow-[0_0_20px_#4f46e5]"></div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-x-12 gap-y-10 w-full mt-20 pt-16 border-t border-white/5">
                {masteryData.map((m, i) => (
                    <div key={i} className="flex items-center gap-6 group/item cursor-help">
                        <div className="w-6 h-6 rounded-xl shadow-2xl transition-transform group-hover/item:scale-125" style={{ backgroundColor: m.color }}></div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{m.name.split(' ')[0]}</span>
                            <span className="text-2xl font-black italic text-white leading-none mt-1">{m.value}%</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
