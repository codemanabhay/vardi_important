
import { Subject } from './types';

export const UI_STRINGS = {
  en: {
    appName: 'Vardi Path',
    dashboard: 'Command Center',
    practice: 'Field Ops',
    mockExam: 'Tactical Sim',
    bookmarks: 'Intel Archive',
    settings: 'System Config',
    language: 'Language',
    startPractice: 'Commence Drill',
    viewResults: 'Analyze Data',
    subjects: 'Sectors',
    dailyGoal: 'Operational Goal',
    recentActivity: 'Mission Logs',
    performance: 'Combat Readiness',
    explanation: 'Tactical Brief',
    next: 'Advance',
    submit: 'Finalize',
    finish: 'Extraction',
    enterFullScreen: 'Launch Simulation (Full Screen)',
    mockLocked: 'Simulation restricted. System window opens Sundays.',
    sundayMessage: 'Terminal Active. Weekly audit ready for deployment.',
  },
  hi: {
    appName: 'वर्दी पथ',
    dashboard: 'कमांड सेंटर',
    practice: 'फील्ड ऑप्स',
    mockExam: 'टैक्टिकल सिम',
    bookmarks: 'इंटेलेक्चुअल आर्काइव',
    settings: 'सिस्टम कॉन्फ़िगर',
    language: 'भाषा',
    startPractice: 'अभ्यास शुरू करें',
    viewResults: 'डेटा विश्लेषण',
    subjects: 'सेक्टर',
    dailyGoal: 'दैनिक लक्ष्य',
    recentActivity: 'मिशन लॉग्स',
    performance: 'तैयारी का स्तर',
    explanation: 'टैक्टिकल ब्रीफ',
    next: 'आगे बढ़ें',
    submit: 'जमा करें',
    finish: 'निकासी',
    enterFullScreen: 'सिमुलेशन शुरू करें (फुल स्क्रीन)',
    mockLocked: 'सिमुलेशन प्रतिबंधित है। रविवार को सिस्टम विंडो खुलती है।',
    sundayMessage: 'टर्मिनल सक्रिय। साप्ताहिक ऑडिट के लिए तैयार।',
  }
};

export const SUBJECT_METADATA = [
  { id: Subject.GK, color: 'bg-indigo-600', lightColor: 'bg-indigo-50', textColor: 'text-indigo-600', icon: '🌍' },
  { id: Subject.HINDI, color: 'bg-rose-600', lightColor: 'bg-rose-50', textColor: 'text-rose-600', icon: '✍️' },
  { id: Subject.NUMERICAL, color: 'bg-emerald-600', lightColor: 'bg-emerald-50', textColor: 'text-emerald-600', icon: '🔢' },
  { id: Subject.REASONING, color: 'bg-amber-600', lightColor: 'bg-amber-50', textColor: 'text-amber-600', icon: '🧠' },
];
