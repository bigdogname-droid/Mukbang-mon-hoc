import React, { useState, useEffect, useRef, useCallback } from 'react';
import Lottie from 'lottie-react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  BookOpen, 
  BarChart2, 
  History as HistoryIcon, 
  LogOut, 
  Send, 
  Image as ImageIcon, 
  CheckCircle, 
  Clock, 
  RefreshCw, 
  Play, 
  Award, 
  ChevronRight,
  Menu,
  X,
  Zap,
  Sparkles,
  BellRing,
  UserCog,
  Camera,
  Save,
  Shield,
  Lock,
  Mail,
  Calendar,
  User as UserIcon,
  Wifi,
  Check,
  ChevronDown,
  Snowflake,
  Flame,
  Star,
  Eye,
  AlertCircle,
  BookMarked,
  TrendingUp,
  Target,
  Gift,
  Heart,
  Palette,
  Cpu,
  Monitor
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  CartesianGrid
} from 'recharts';

import { User, ViewState, Question, QuizResult, ChatMessage, AttendanceDay, SubjectType } from './types';
import { generateMathResponse, generateQuizQuestions, getTopicsForSubject, generateSmartRoast } from './services/geminiService';
import { Crown } from './components/Crown';

// --- Constants ---
const SUBJECTS: SubjectType[] = ['Toán', 'Vật Lý', 'Hóa Học', 'Sinh Học', 'Lịch Sử', 'Địa Lý', 'GDCD', 'Tin Học', 'Công Nghệ'];
const GRADES = ['6', '7', '8', '9'];
const DIFFICULTIES = ['Cơ bản', 'Trung bình', 'Khó'];
const QUIZ_COUNTS = [5, 10, 20, 30, 40, 50];

// --- Helper Components ---

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger', subjectColor?: string, isFestive?: boolean }> = ({ 
  children, variant = 'primary', className = '', subjectColor = 'Toán', isFestive = false, ...props 
}) => {
  const baseStyle = "px-6 py-3 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2 ripple-container relative z-20 border-2";
  
  // Festive (Pastel) Color Map
  const festiveColorMap: Record<string, string> = {
      'Toán': 'bg-gradient-to-r from-teal-200 to-emerald-200 text-teal-800 border-white hover:border-teal-100 shadow-[0_4px_14px_0_rgba(20,184,166,0.2)]',
      'Vật Lý': 'bg-gradient-to-r from-indigo-200 to-blue-200 text-indigo-800 border-white hover:border-indigo-100 shadow-[0_4px_14px_0_rgba(99,102,241,0.2)]',
      // ... (keeping other pastel logic implied or fallback)
  };

  // Tech (Neon) Color Map
  const techColorMap: Record<string, string> = {
      'Toán': 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white border-teal-400/30 hover:border-teal-400 shadow-[0_0_15px_rgba(20,184,166,0.4)]',
      'Vật Lý': 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-400/30 hover:border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.4)]',
      'Hóa Học': 'bg-gradient-to-r from-emerald-600 to-lime-600 text-white border-emerald-400/30 hover:border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]',
      // Fallback for others in tech mode will use Blue/Cyan
  };

  const getPrimaryClass = () => {
      if (isFestive) {
          return festiveColorMap[subjectColor] || festiveColorMap['Toán'];
      }
      return techColorMap[subjectColor] || 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white border-cyan-400/30 hover:border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]';
  };

  const variants = {
    primary: getPrimaryClass(),
    secondary: isFestive 
        ? "bg-white text-slate-600 border-slate-100 hover:bg-rose-50 hover:border-rose-200 shadow-sm"
        : "bg-slate-800/50 text-slate-200 border-slate-700 hover:bg-slate-800 hover:border-cyan-500/50 hover:text-cyan-400 backdrop-blur-sm",
    outline: isFestive
        ? "border-2 border-slate-300 text-slate-500 hover:bg-slate-50"
        : "border-2 border-slate-600 text-slate-400 hover:border-cyan-500 hover:text-cyan-400 bg-transparent",
    ghost: isFestive
        ? "text-slate-500 hover:text-teal-600 hover:bg-teal-50/50 border-transparent"
        : "text-slate-400 hover:text-cyan-400 hover:bg-cyan-950/30 border-transparent",
    danger: "bg-red-500/10 text-red-500 hover:bg-red-500/20 border-red-500/20"
  };
  
  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

const Card: React.FC<{ children: React.ReactNode; className?: string, isFestive?: boolean }> = ({ children, className = '', isFestive = false }) => (
  <div className={`${isFestive ? 'glass-card' : 'glass-card-tech'} p-6 relative z-10 transition-all duration-300 ${className}`}>
    {children}
  </div>
);

// --- NEW COMPONENT: Tech Decoration (Stars & Particles) ---
const TechDecor: React.FC = () => {
  // Generate random stars for twinkling
  const stars = Array.from({ length: 50 }).map((_, i) => ({
    id: i,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    size: Math.random() * 3 + 1, // 1-4px
    animationDelay: `${Math.random() * 3}s`,
    animationDuration: `${Math.random() * 2 + 2}s`
  }));

  // Floating tech particles
  const particles = Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    animationDelay: `${Math.random() * 10}s`,
    animationDuration: `${Math.random() * 10 + 15}s`, // Slow float up
    size: Math.random() * 40 + 10, // 10-50px
    opacity: Math.random() * 0.1 + 0.05
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden font-sans">
      {/* 1. Twinkling Stars */}
      {stars.map((star) => (
        <div
          key={`star-${star.id}`}
          className="absolute rounded-full bg-white animate-twinkle"
          style={{
            top: star.top,
            left: star.left,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: star.animationDelay,
            animationDuration: star.animationDuration,
            boxShadow: `0 0 ${star.size * 2}px rgba(255, 255, 255, 0.8)`
          }}
        />
      ))}

      {/* 2. Floating Tech Hexagons/Circles */}
      {particles.map((p) => (
        <div
          key={`particle-${p.id}`}
          className="absolute border border-cyan-500/30 rounded-full animate-float-up bg-cyan-500/5"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.animationDelay,
            animationDuration: p.animationDuration,
            opacity: p.opacity,
          }}
        />
      ))}
      
      {/* 3. Grid Overlay */}
      <div 
        className="absolute inset-0 opacity-10" 
        style={{
            backgroundImage: 'linear-gradient(rgba(6, 182, 212, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(6, 182, 212, 0.3) 1px, transparent 1px)',
            backgroundSize: '50px 50px'
        }}
      ></div>
    </div>
  );
};

// --- NEW COMPONENT: Subject Selector Popup ---
const SubjectSelector: React.FC<{ 
    isOpen: boolean, 
    onClose: () => void, 
    onSelect: (subject: SubjectType) => void,
    currentSubject: string,
    isFestive: boolean
}> = ({ isOpen, onClose, onSelect, currentSubject, isFestive }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[80] flex flex-col pt-16 items-center justify-start pointer-events-auto">
            <div className={`absolute inset-0 ${isFestive ? 'bg-rose-900/10' : 'bg-slate-900/60'} backdrop-blur-sm`} onClick={onClose}></div>
            <div className={`relative w-full max-w-4xl rounded-[32px] shadow-2xl p-6 animate-slide-up-fade border-2 m-4 ${isFestive ? 'bg-white/95 border-white ring-4 ring-pink-200' : 'bg-slate-900/90 border-cyan-500/30 ring-2 ring-cyan-500/20 text-white'}`}>
                {isFestive && (
                  <>
                    <div className="absolute -top-6 -left-6 text-6xl animate-bounce">🎀</div>
                    <div className="absolute -top-4 -right-4 text-5xl animate-spin-slow">❄️</div>
                  </>
                )}

                <div className={`flex justify-between items-center mb-6 border-b pb-4 ${isFestive ? 'border-rose-100' : 'border-slate-700'}`}>
                    <h2 className={`text-2xl font-bold font-display flex items-center gap-2 ${isFestive ? 'text-slate-800' : 'text-white'}`}>
                        <BookMarked className={isFestive ? "text-rose-400" : "text-cyan-400"} /> 
                        <span className={`bg-clip-text text-transparent ${isFestive ? 'bg-gradient-to-r from-rose-400 to-purple-400' : 'bg-gradient-to-r from-cyan-400 to-purple-400'}`}>
                          Chọn Môn Học
                        </span>
                    </h2>
                    <button onClick={onClose} className={`p-2 rounded-full transition-colors ${isFestive ? 'hover:bg-rose-50 text-rose-400' : 'hover:bg-slate-800 text-slate-400 hover:text-white'}`}><X size={24} /></button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                    {SUBJECTS.map((subj, idx) => {
                        const isSelected = currentSubject === subj;
                        return (
                            <button
                                key={subj}
                                onClick={() => { onSelect(subj); onClose(); }}
                                className={`
                                    p-4 rounded-2xl font-bold text-sm md:text-base transition-all duration-300
                                    flex flex-col items-center justify-center gap-2 border-2
                                    hover:shadow-lg group relative overflow-hidden
                                    ${isSelected 
                                        ? (isFestive ? 'bg-gradient-to-br from-rose-400 to-purple-400 text-white border-transparent scale-105 shadow-xl' : 'bg-gradient-to-br from-cyan-600 to-blue-600 text-white border-transparent scale-105 shadow-cyan-500/50')
                                        : (isFestive ? 'bg-white text-slate-600 border-slate-100 hover:bg-rose-50 hover:border-rose-200' : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:bg-slate-700 hover:border-cyan-500/50 hover:text-cyan-300')
                                    }
                                `}
                                style={{ animationDelay: `${idx * 0.05}s` }}
                            >
                                <span className="relative z-10">{subj}</span>
                                {isSelected && <Heart className="absolute -bottom-2 -right-2 text-white/30" size={32} fill="currentColor" />}
                            </button>
                        )
                    })}
                </div>
            </div>
        </div>
    );
};

// --- NEW COMPONENT: Smart Roast Popup ---
const SmartPopup: React.FC<{ message: string, onClose: () => void, isFestive: boolean }> = ({ message, onClose, isFestive }) => {
    const [visible, setVisible] = useState(false);
    
    useEffect(() => {
        setTimeout(() => setVisible(true), 100);
        const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2578/2578-preview.mp3");
        audio.volume = 0.5;
        audio.play().catch(()=>{});
    }, []);

    const handleClose = () => {
        setVisible(false);
        setTimeout(onClose, 300);
    };

    if (!message) return null;

    return (
        <div className={`fixed bottom-8 right-8 z-[90] max-w-sm transition-all duration-500 transform ${visible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-90'}`}>
            <div className={`backdrop-blur-xl rounded-[24px] shadow-2xl p-6 border-2 relative overflow-visible group hover:scale-105 transition-transform ${isFestive ? 'bg-white/90 border-white ring-2 ring-pink-100' : 'bg-slate-900/90 border-cyan-500/30 ring-2 ring-cyan-500/20 text-white'}`}>
                {/* Decoration */}
                {isFestive && (
                  <>
                    <div className="absolute -top-4 -left-4 text-4xl animate-bounce">🎅</div>
                    <div className="absolute -bottom-2 -right-2 text-3xl animate-pulse">🎄</div>
                  </>
                )}
                
                <button onClick={handleClose} className={`absolute top-2 right-2 rounded-full p-1 ${isFestive ? 'text-rose-300 hover:text-rose-500 bg-rose-50' : 'text-slate-400 hover:text-white bg-slate-800'}`}><X size={14}/></button>
                
                <div className="flex gap-4 pt-2">
                    <div className="text-4xl">
                      <div className="animate-wiggle">{isFestive ? '⛄' : '🤖'}</div>
                    </div>
                    <div>
                        <h4 className={`font-bold text-sm mb-1 uppercase tracking-wider flex items-center gap-1 ${isFestive ? 'text-rose-500' : 'text-cyan-400'}`}>
                           <Sparkles size={12}/> Thông báo từ AI
                        </h4>
                        <p className={`text-sm leading-relaxed font-medium italic ${isFestive ? 'text-slate-600' : 'text-slate-300'}`}>"{message}"</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Christmas Decoration Component (CUTE VERSION) ---
const ChristmasDecor: React.FC = () => {
  // Generate random snowflakes
  const snowflakes = Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    animationDuration: `${Math.random() * 15 + 10}s`, // Slower (10-25s)
    animationDelay: `${Math.random() * 10}s`,
    size: Math.random() * 6 + 4, // Smaller, rounder (4-10px)
    type: Math.random() > 0.6 ? '●' : '❄', // Mostly round dots
    opacity: Math.random() * 0.3 + 0.1
  }));

  const bgIcons = [
      { icon: '🍬', top: '15%', left: '8%', delay: '0s', size: '2rem' }, // Candy
      { icon: '⭐', top: '25%', left: '85%', delay: '2s', size: '1.5rem' }, // Star
      { icon: '❄️', top: '70%', left: '12%', delay: '4s', size: '2rem' },
      { icon: '🍭', top: '55%', right: '8%', delay: '1s', size: '2.5rem' }, // Lollipop
      { icon: '✨', top: '40%', left: '50%', delay: '3s', size: '1.5rem' },
      { icon: '🎄', top: '85%', left: '80%', delay: '5s', size: '2rem' },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden font-sans">
      {/* 1. Background Motifs (Low Opacity Pastel) */}
      {bgIcons.map((item, idx) => (
          <div 
             key={idx}
             className="absolute opacity-15 animate-float-slow filter sepia-[0.3]"
             style={{ 
                 top: item.top, 
                 left: item.left, 
                 right: item.right as any, 
                 fontSize: item.size,
                 animationDelay: item.delay 
             }}
          >
              {item.icon}
          </div>
      ))}

      {/* 2. Falling Snow Cute (Round & Slow) */}
      {snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute top-[-20px] text-white/60"
          style={{
            left: flake.left,
            fontSize: `${flake.size}px`,
            animation: `snowfall-cute ${flake.animationDuration} linear infinite`,
            animationDelay: flake.animationDelay,
            opacity: flake.opacity,
            textShadow: '0 0 3px rgba(255,255,255,0.5)'
          }}
        >
          {flake.type}
        </div>
      ))}
      
      {/* 3. Gradient Overlay for Softness */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/0 via-white/0 to-white/30 pointer-events-none"></div>
    </div>
  );
};

// --- Registration Success Popup ---
const RegSuccessPopup: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-rose-100/30 backdrop-blur-md animate-fade-in">
       <div className="bg-white/95 p-8 rounded-[32px] shadow-2xl flex flex-col items-center animate-scale-in max-w-sm w-full mx-4 border-4 border-white relative">
          <div className="absolute -top-6 text-5xl">🎉</div>
          {/* Icon Circle */}
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6 relative mt-4">
             <div className="absolute inset-0 bg-green-100 rounded-full animate-ping opacity-20"></div>
             {/* Checkmark scales 1.2 -> 1.0 via animation class or inline style if needed, using standard bounce/pulse for effect */}
             <CheckCircle className="w-10 h-10 text-green-500 animate-[bounce_1s_ease-in-out_1]" strokeWidth={3} />
          </div>
          
          <h3 className="text-xl font-bold text-slate-800 mb-2 text-center">Tài khoản đã được tạo!</h3>
          <p className="text-slate-500 text-sm mb-6 text-center font-medium">Đang chuyển đến lớp học vui vẻ…</p>
          
          {/* Loading Bar */}
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
             <div className="h-full bg-gradient-to-r from-green-300 to-green-500 rounded-full animate-[loading_1.5s_ease-in-out_infinite] w-1/3"></div>
          </div>
       </div>
    </div>
  );
};

// --- Main App Component ---

const App: React.FC = () => {
  // Theme State
  const [isFestive, setIsFestive] = useState(false);

  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState('');
  
  // Registration Success State
  const [showRegSuccess, setShowRegSuccess] = useState(false);

  // App State
  const [currentView, setCurrentView] = useState<ViewState>('LOGIN');
  const [isSidebarOpen, setSidebarOpen] = useState(false); // Mobile sidebar
  const [loading, setLoading] = useState(false);
  
  // --- NEW STATES FOR SUBJECT & POPUP ---
  const [currentSubject, setCurrentSubject] = useState<SubjectType>('Toán');
  const [showSubjectSelector, setShowSubjectSelector] = useState(false);
  const [smartRoastMessage, setSmartRoastMessage] = useState<string>('');
  const [availableTopics, setAvailableTopics] = useState<string[]>([]);

  // Audio References
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const clickRef = useRef<HTMLAudioElement | null>(null); // For generic clicks

  // Attendance State
  const [attendance, setAttendance] = useState<AttendanceDay[]>([
    { day: 1, label: 'T2', checked: false },
    { day: 2, label: 'T3', checked: false },
    { day: 3, label: 'T4', checked: false },
    { day: 4, label: 'T5', checked: false },
    { day: 5, label: 'T6', checked: false },
    { day: 6, label: 'T7', checked: false },
    { day: 7, label: 'CN', checked: false },
  ]);
  const [isTodayChecked, setIsTodayChecked] = useState(false);
  const [history, setHistory] = useState<QuizResult[]>([]);
  
  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    username: '',
    fullName: '',
    email: '',
    dob: '',
    gender: 'Nam',
    grade: '9'
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdForm, setPwdForm] = useState({ old: '', new: '', confirm: '' });
  const [pwdError, setPwdError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);

  // Quiz State
  const [quizConfig, setQuizConfig] = useState({ topic: '', grade: '9', difficulty: DIFFICULTIES[0], count: 5 });
  const [activeQuiz, setActiveQuiz] = useState<Question[] | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<{[key: string]: string}>({});
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [quizTimer, setQuizTimer] = useState(0);
  const [showReview, setShowReview] = useState(false);
  const timerRef = useRef<any>(null);

  // Chat State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { id: '0', role: 'model', text: 'Chào em! Thầy là Thầy Bảo AI. Em cần giúp gì về bài tập hôm nay?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatImage, setChatImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- Effects ---

  // Initialize Audio
  useEffect(() => {
    bgmRef.current = new Audio("https://assets.mixkit.co/music/preview/mixkit-christmas-magic-284.mp3");
    bgmRef.current.loop = true;
    bgmRef.current.volume = 0.2; // Volume level
    clickRef.current = new Audio("https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3");

    return () => {
      bgmRef.current?.pause();
      bgmRef.current = null;
    };
  }, []);

  // Update topics when subject/grade changes
  useEffect(() => {
    const topics = getTopicsForSubject(currentSubject, quizConfig.grade);
    setAvailableTopics(topics);
    // Reset topic selection if not in list
    if (!topics.includes(quizConfig.topic)) {
        setQuizConfig(prev => ({ ...prev, topic: topics[0] }));
    }
  }, [currentSubject, quizConfig.grade]);

  // Manage Background Music based on View
  useEffect(() => {
    const playBGM = async () => {
      if (!bgmRef.current) return;
      try {
        if (currentView === 'PRACTICE') {
          bgmRef.current.pause();
        } else {
          if (isFestive) {
            await bgmRef.current.play();
          } else {
            bgmRef.current.pause(); // Only play BGM in festive mode
          }
        }
      } catch (err) {
        console.log("Autoplay prevented, waiting for interaction");
      }
    };
    playBGM();
  }, [currentView, isFestive]);

  // Global Click Listener to unlock Audio
  useEffect(() => {
    const unlockAudio = () => {
      if (bgmRef.current && bgmRef.current.paused && currentView !== 'PRACTICE' && isFestive) {
        bgmRef.current.play().catch(() => {});
      }
    };
    window.addEventListener('click', unlockAudio);
    return () => window.removeEventListener('click', unlockAudio);
  }, [currentView, isFestive]);


  useEffect(() => {
    const saved = localStorage.getItem('toanThayBaoEmail');
    if (saved) setEmailInput(saved);
  }, []);

  // Update attendance UI based on streak
  useEffect(() => {
    if (user) {
      const currentStreak = user.streak || 0;
      const newAttendance = attendance.map((day, idx) => {
        const effectiveCount = currentStreak % 7 === 0 && currentStreak > 0 ? 7 : currentStreak % 7;
        let isChecked = false;
        if (idx < effectiveCount) {
          isChecked = true;
        }
        return { ...day, checked: isChecked };
      });
      setAttendance(newAttendance);
    }
  }, [user?.streak]);

  // Sync profile form
  useEffect(() => {
    if (user && currentView === 'PROFILE') {
      setProfileForm({
        username: user.name,
        fullName: user.fullName || '',
        email: user.email,
        dob: user.dob || '',
        gender: user.gender || 'Nam',
        grade: user.grade
      });
      setAvatarPreview(user.avatar || null);
    }
  }, [user, currentView]);

  useEffect(() => {
    if (activeQuiz && !quizResult) {
      timerRef.current = setInterval(() => {
        setQuizTimer(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [activeQuiz, quizResult]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  // --- Handlers ---

  const handleSubjectChange = async (subject: SubjectType) => {
    // 1. Play sound
    playSound('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3');
    
    // 2. Update state
    setCurrentSubject(subject);
    
    // 3. Reset chat
    setChatHistory([{ id: '0', role: 'model', text: `Chào em! Thầy là Thầy Bảo AI. Em cần giúp gì về môn ${subject} hôm nay?` }]);

    // 4. Trigger Smart Roast
    const roast = await generateSmartRoast(user?.name || "Bạn", {
        streak: user?.streak,
        lastSubject: subject,
        totalTests: history.length,
        droppedTests: 0 // Mock data
    });
    setSmartRoastMessage(roast);
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const isValidDomain = emailInput.endsWith('@gmail.com') || emailInput.endsWith('@school.edu.vn');
    if (!isValidDomain) {
      setAuthError('Email phải có đuôi @gmail.com hoặc @school.edu.vn');
      return;
    }

    if (passwordInput.length < 6) {
      setAuthError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    const dbKey = 'ttb_users_db';
    const storedUsers = JSON.parse(localStorage.getItem(dbKey) || '{}');

    if (isRegistering) {
      if (storedUsers[emailInput]) {
        setAuthError('Email này đã được đăng ký. Vui lòng đăng nhập.');
        return;
      }
      
      const newUser = {
        password: passwordInput,
        name: emailInput.split('@')[0],
        grade: '9',
        level: 1,
        streak: 0,
        joinDate: new Date().toLocaleDateString('vi-VN'),
        avatar: null,
        fullName: '',
        gender: 'Nam',
        dob: ''
      };
      
      storedUsers[emailInput] = newUser;
      localStorage.setItem(dbKey, JSON.stringify(storedUsers));
      
      // --- REGISTRATION SUCCESS FLOW ---
      
      // 1. Play Sound (Ting/Ping)
      const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3"); // Soft chime
      audio.play().catch(()=>{});
      
      // 2. Show Popup
      setShowRegSuccess(true);
      
      // 3. Auto Redirect after delay
      setTimeout(() => {
        setShowRegSuccess(false);
        loginUser(newUser, emailInput);
      }, 1800);

    } else {
      const userRecord = storedUsers[emailInput];
      if (!userRecord) {
        setAuthError('Tài khoản chưa tồn tại. Vui lòng đăng ký.');
        return;
      }
      
      if (userRecord.password !== passwordInput) {
        setAuthError('Mật khẩu không chính xác.');
        return;
      }

      loginUser(userRecord, emailInput);
    }
  };

  const loginUser = async (userData: any, email: string) => {
    localStorage.setItem('toanThayBaoEmail', email);
    setIsTodayChecked(false); 

    setUser({
      email: email,
      name: userData.name || email.split('@')[0],
      grade: userData.grade || '9',
      level: userData.level || 1,
      streak: userData.streak || 0,
      joinDate: userData.joinDate || new Date().toLocaleDateString('vi-VN'),
      avatar: userData.avatar,
      fullName: userData.fullName,
      dob: userData.dob,
      gender: userData.gender,
      password: userData.password 
    });
    setCurrentView('HOME');

    // Trigger Smart Roast on Login
    // Check if first login or special occasion logic here if needed
    // Default welcome message if not a "roast" situation, but keeping roast for consistency
    const roast = await generateSmartRoast(userData.name || "Bạn", {
        streak: userData.streak,
        lastSubject: currentSubject,
        totalTests: history.length
    });
    setSmartRoastMessage(roast || `❄️🎀 Chúc ${userData.name} mùa Noel thật dễ thương! Sẵn sàng học chưa?`);
  };

  const playSound = (url: string) => {
    const audio = new Audio(url);
    audio.volume = 0.6;
    audio.play().catch(e => console.error("Audio play failed", e));
  };
  
  const playClickSound = () => {
      // Small interaction sound
      if (clickRef.current) {
          clickRef.current.currentTime = 0;
          clickRef.current.volume = 0.5;
          clickRef.current.play().catch(()=>{});
      }
  }

  const handleCheckIn = () => {
    if (!user || isTodayChecked) return;

    playSound('https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3');

    const newStreak = (user.streak || 0) + 1;
    
    const dbKey = 'ttb_users_db';
    const storedUsers = JSON.parse(localStorage.getItem(dbKey) || '{}');
    if (storedUsers[user.email]) {
      storedUsers[user.email].streak = newStreak;
      localStorage.setItem(dbKey, JSON.stringify(storedUsers));
    }

    setIsTodayChecked(true);
    setUser({ ...user, streak: newStreak });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    if (!user) return;
    if (profileForm.email !== user.email && !profileForm.email.includes('@')) {
       alert("Email không hợp lệ"); return;
    }

    const dbKey = 'ttb_users_db';
    const storedUsers = JSON.parse(localStorage.getItem(dbKey) || '{}');
    const updatedUser = {
      ...storedUsers[user.email], 
      name: profileForm.username,
      fullName: profileForm.fullName,
      email: profileForm.email,
      dob: profileForm.dob,
      gender: profileForm.gender,
      grade: profileForm.grade,
      avatar: avatarPreview
    };

    storedUsers[user.email] = updatedUser;
    localStorage.setItem(dbKey, JSON.stringify(storedUsers));

    setUser({
      ...user,
      name: profileForm.username,
      fullName: profileForm.fullName,
      email: profileForm.email,
      dob: profileForm.dob,
      gender: profileForm.gender,
      grade: profileForm.grade,
      avatar: avatarPreview || undefined
    });

    playSound('https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3'); 
    setShowSuccessOverlay(true);
    setSaveSuccess(true);
    setTimeout(() => { setSaveSuccess(false); setShowSuccessOverlay(false); }, 2000);
  };

  const handleChangePassword = () => {
    if (!user) return;
    setPwdError('');
    if (pwdForm.old !== user.password) { setPwdError('Mật khẩu cũ không đúng'); return; }
    if (pwdForm.new.length < 6) { setPwdError('Mật khẩu mới quá ngắn'); return; }
    if (pwdForm.new !== pwdForm.confirm) { setPwdError('Xác nhận mật khẩu không khớp'); return; }

    const dbKey = 'ttb_users_db';
    const storedUsers = JSON.parse(localStorage.getItem(dbKey) || '{}');
    if (storedUsers[user.email]) {
      storedUsers[user.email].password = pwdForm.new;
      localStorage.setItem(dbKey, JSON.stringify(storedUsers));
    }

    setUser({...user, password: pwdForm.new});
    setShowPwdModal(false);
    setPwdForm({ old: '', new: '', confirm: '' });
    playSound('https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3');
    setShowSuccessOverlay(true);
    setTimeout(() => setShowSuccessOverlay(false), 2000);
  };

  const handleLogout = () => {
    setUser(null);
    setPasswordInput('');
    setAuthError('');
    setCurrentView('LOGIN');
  };

  const startQuiz = async (specialMode?: 'MISTAKES' | 'FREQUENT') => {
    setLoading(true);
    const count = specialMode ? 10 : quizConfig.count; 
    
    // Call new API with currentSubject
    const questions = await generateQuizQuestions(
        currentSubject,
        quizConfig.topic, 
        quizConfig.grade, 
        quizConfig.difficulty, 
        count,
        specialMode
    );
    
    if (questions.length > 0) {
      setActiveQuiz(questions);
      setCurrentQuestionIdx(0);
      setQuizAnswers({});
      setQuizResult(null);
      setQuizTimer(0);
      setShowReview(false);
      setCurrentView('PRACTICE');
    } else {
       alert("Không thể tạo câu hỏi lúc này. Vui lòng thử lại sau.");
    }
    setLoading(false);
  };

  const submitQuiz = () => {
    if (!activeQuiz) return;
    
    // Play sound
    playSound('https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3');

    let score = 0;
    activeQuiz.forEach(q => { if (quizAnswers[q.id] === q.correctAnswer) score++; });
    const result: QuizResult = {
      id: Date.now().toString(),
      subject: currentSubject, // Store subject in result
      topic: quizConfig.topic,
      score,
      totalQuestions: activeQuiz.length,
      date: new Date().toLocaleDateString('vi-VN'),
      timeSpentSeconds: quizTimer,
      difficulty: quizConfig.difficulty
    };
    setQuizResult(result);
    setHistory([result, ...history]);
  };

  const handleNextQuestion = () => {
    if (activeQuiz && currentQuestionIdx < activeQuiz.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      playClickSound();
    }
  };

  const playAnswerSFX = () => {
    playClickSound();
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() && !chatImage) return;
    const newUserMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: chatInput, image: chatImage || undefined };
    setChatHistory(prev => [...prev, newUserMsg]);
    setChatInput(''); setChatImage(null); setLoading(true);
    // Updated prompt context with current subject
    const contextPrompt = `(Môn: ${currentSubject}) ${newUserMsg.text}`;
    const aiText = await generateMathResponse(chatHistory, contextPrompt, newUserMsg.image);
    const newAiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: aiText };
    setChatHistory(prev => [...prev, newAiMsg]);
    setLoading(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Views ---

  if (currentView === 'LOGIN') {
    return (
      <div 
        className={`min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-cover bg-center transition-all duration-700`}
        style={{
          backgroundImage: isFestive 
            ? `url('https://images.unsplash.com/photo-1512413914633-b5043f4041ea?q=80&w=2031&auto=format&fit=crop')` // Winter/Christmas
            : `url('https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=2070&auto=format&fit=crop')` // Abstract Fluid Neon (Blue/Purple)
        }}
        onClick={playClickSound}
      >
        <div className={`absolute inset-0 backdrop-blur-[3px] transition-colors duration-500 ${isFestive ? 'bg-rose-50/60' : 'bg-slate-900/60'}`}></div>
        
        {/* Registration Success Popup */}
        {showRegSuccess && <RegSuccessPopup />}
        
        {isFestive ? <ChristmasDecor /> : <TechDecor />}

        {/* Theme Toggle Button (Login Screen) */}
        <div className="absolute top-6 right-6 z-50">
             <button
               onClick={() => setIsFestive(!isFestive)}
               className={`backdrop-blur px-4 py-2 rounded-full font-bold shadow-lg transition-all flex items-center gap-2 border ${isFestive ? 'bg-white/80 text-slate-600 border-slate-200 hover:bg-white' : 'bg-slate-900/80 text-cyan-400 border-cyan-500/50 hover:bg-slate-800'}`}
             >
                {isFestive ? <Gift className="text-pink-500" size={18} /> : <Cpu className="text-cyan-400" size={18} />}
                {isFestive ? 'Chế độ Giáng Sinh' : 'MUKBANG MÔN HỌC'}
             </button>
        </div>
        
        <div className={`z-10 w-full max-w-5xl flex rounded-[32px] overflow-hidden shadow-2xl animate-fade-in-up transition-all duration-500 border-4 ${isFestive ? 'border-pink-200 hover:shadow-pink-300/40' : 'border-cyan-500/30 hover:shadow-cyan-500/40 bg-slate-900/80'}`}>
          
          {/* LEFT: Login Form */}
          <div className={`w-full md:w-1/2 p-10 md:p-14 flex flex-col justify-center relative backdrop-blur-sm ${isFestive ? 'bg-white/95' : 'bg-slate-900/90 text-white'}`}>
            <div className="mb-8">
               <h1 className={`text-4xl font-display font-bold mb-2 flex items-center gap-2 ${isFestive ? 'text-slate-800' : 'text-white'}`}>
                 {isRegistering ? 'Đăng Ký' : 'Chào bạn!'} <span className="text-3xl animate-bounce">{isFestive ? '🎄' : '👋'}</span>
               </h1>
               <p className={`font-medium ${isFestive ? 'text-slate-500' : 'text-slate-400'}`}>
                 {isRegistering ? 'Tham gia lớp học vui vẻ cùng MUKBANG MÔN HỌC.' : (isFestive ? 'Hôm nay trời lạnh, nhớ mặc ấm và học bài nhé!' : 'Sẵn sàng nạp kiến thức công nghệ cao chưa?')}
               </p>
            </div>

            <form onSubmit={handleAuth} className="space-y-5">
              <div>
                <label className={`block text-sm font-bold mb-2 ml-1 ${isFestive ? 'text-slate-700' : 'text-cyan-400'}`}>Email</label>
                <div className="relative">
                  <input 
                    type="email" 
                    required 
                    className={`w-full px-5 py-4 rounded-2xl border-2 focus:outline-none focus:ring-4 transition-all font-medium ${isFestive ? 'text-slate-800 border-rose-100 bg-rose-50/50 focus:ring-rose-200 placeholder-rose-300 focus:bg-white' : 'text-white border-slate-700 bg-slate-800/50 focus:ring-cyan-500/30 placeholder-slate-500 focus:border-cyan-500'}`}
                    placeholder="student@gmail.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                  />
                </div>
              </div>
              
              <div>
                <label className={`block text-sm font-bold mb-2 ml-1 ${isFestive ? 'text-slate-700' : 'text-cyan-400'}`}>Mật khẩu</label>
                <input 
                  type="password" 
                  required 
                  className={`w-full px-5 py-4 rounded-2xl border-2 focus:outline-none focus:ring-4 transition-all font-medium ${isFestive ? 'text-slate-800 border-rose-100 bg-rose-50/50 focus:ring-rose-200 placeholder-rose-300 focus:bg-white' : 'text-white border-slate-700 bg-slate-800/50 focus:ring-cyan-500/30 placeholder-slate-500 focus:border-cyan-500'}`}
                  placeholder="••••••••"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                />
              </div>

              {authError && (
                <div className="text-red-500 text-sm bg-red-500/10 p-3 rounded-2xl border border-red-500/20 flex items-center gap-2 animate-pulse">
                  <X size={16} /> {authError}
                </div>
              )}

              <Button type="submit" className={`w-full py-4 text-lg font-bold shadow-xl mt-4 group text-white border-none ${isFestive ? 'bg-gradient-to-r from-rose-400 to-pink-400 shadow-rose-300/30' : 'bg-gradient-to-r from-cyan-600 to-blue-600 shadow-cyan-500/40 hover:shadow-cyan-400/60'}`} isFestive={isFestive}>
                {isRegistering ? 'Tạo Tài Khoản Mới' : 'Vào Lớp Học'}
                <ChevronRight className="group-hover:translate-x-1 transition-transform" />
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className={`mb-2 ${isFestive ? 'text-slate-500' : 'text-slate-400'}`}>{isRegistering ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}</p>
              <button 
                onClick={() => { setIsRegistering(!isRegistering); setAuthError(''); }}
                className={`font-bold hover:underline transition-all text-lg ${isFestive ? 'text-rose-500 hover:text-rose-600' : 'text-cyan-400 hover:text-cyan-300'}`}
              >
                {isRegistering ? 'Đăng nhập tại đây' : 'Đăng ký miễn phí'}
              </button>
            </div>
          </div>

          {/* RIGHT: Feature Panel */}
          <div className={`hidden md:flex md:w-1/2 backdrop-blur-md relative flex-col justify-center items-center p-12 border-l ${isFestive ? 'bg-rose-100/50 border-white/50 text-slate-700' : 'bg-slate-900/50 border-cyan-500/20 text-slate-300'}`}>
             {/* Background Pattern */}
             <div className="absolute inset-0 opacity-20" style={{backgroundImage: `radial-gradient(${isFestive ? '#f472b6' : '#22d3ee'} 1px, transparent 1px)`, backgroundSize: '20px 20px'}}></div>
            
            <div className="relative z-10 text-center mb-12 animate-float">
              <h2 className={`text-4xl font-display font-black mb-4 text-transparent bg-clip-text drop-shadow-sm animate-text-shimmer ${isFestive ? 'bg-gradient-to-r from-rose-500 to-purple-500' : 'bg-gradient-to-r from-cyan-400 to-purple-500'}`}>
                MUKBANG MÔN HỌC
              </h2>
              <p className={`text-lg italic font-medium ${isFestive ? 'text-slate-600' : 'text-cyan-200'}`}>"{isFestive ? 'Học vui như đi hội, kiến thức vào như kẹo ngọt' : 'Nạp kiến thức tốc độ cao, bứt phá giới hạn'}"</p>
            </div>

            <div className="relative z-10 w-full space-y-4">
              <div className={`flex items-center gap-4 p-4 rounded-3xl border transition-all cursor-default group hover:scale-105 duration-300 shadow-sm ${isFestive ? 'bg-white/60 border-white hover:bg-white/80' : 'bg-slate-800/60 border-cyan-500/20 hover:bg-slate-800/80 hover:border-cyan-500/50'}`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-inner ${isFestive ? 'bg-yellow-100 text-yellow-500' : 'bg-yellow-500/20 text-yellow-400'}`}>
                  <Zap size={24} className="fill-current animate-pulse" />
                </div>
                <div>
                  <h3 className={`font-bold text-lg ${isFestive ? 'text-slate-800' : 'text-white'}`}>Học Cấp Tốc</h3>
                  <p className={`text-sm ${isFestive ? 'text-slate-500' : 'text-slate-400'}`}>Nhanh gọn lẹ.</p>
                </div>
              </div>
              <div className={`flex items-center gap-4 p-4 rounded-3xl border transition-all cursor-default group hover:scale-105 duration-300 shadow-sm ${isFestive ? 'bg-white/60 border-white hover:bg-white/80' : 'bg-slate-800/60 border-cyan-500/20 hover:bg-slate-800/80 hover:border-cyan-500/50'}`}>
                 <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-inner ${isFestive ? 'bg-blue-100 text-blue-500' : 'bg-blue-500/20 text-blue-400'}`}>
                  <BookOpen size={24} />
                </div>
                <div>
                  <h3 className={`font-bold text-lg ${isFestive ? 'text-slate-800' : 'text-white'}`}>Kiến Thức Chuẩn</h3>
                  <p className={`text-sm ${isFestive ? 'text-slate-500' : 'text-slate-400'}`}>Sách giáo khoa mới.</p>
                </div>
              </div>
              <div className={`flex items-center gap-4 p-4 rounded-3xl border transition-all cursor-default group hover:scale-105 duration-300 shadow-sm ${isFestive ? 'bg-white/60 border-white hover:bg-white/80' : 'bg-slate-800/60 border-cyan-500/20 hover:bg-slate-800/80 hover:border-cyan-500/50'}`}>
                 <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-inner ${isFestive ? 'bg-purple-100 text-purple-500' : 'bg-purple-500/20 text-purple-400'}`}>
                  <Sparkles size={24} className="animate-spin-slow" />
                </div>
                <div>
                  <h3 className={`font-bold text-lg ${isFestive ? 'text-slate-800' : 'text-white'}`}>Gia Sư AI {isFestive ? 'Cute' : 'Pro'}</h3>
                  <p className={`text-sm ${isFestive ? 'text-slate-500' : 'text-slate-400'}`}>Hỏi gì đáp nấy.</p>
                </div>
              </div>
            </div>

            <div className={`absolute bottom-6 right-6 font-display italic text-sm animate-pulse ${isFestive ? 'text-rose-300' : 'text-cyan-600'}`}>
               Trần Gia Bảo Signature {isFestive ? '🎄' : '⚡'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Authenticated Layout ---

  return (
    <div 
        className={`min-h-screen flex overflow-hidden relative transition-colors duration-700 ${isFestive ? 'bg-gradient-to-br from-rose-50 via-sky-50 to-violet-50' : 'bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950'}`}
        onClick={playClickSound} // Unlock audio on click
    >
      
      {/* Background Layers */}
      {isFestive ? <ChristmasDecor /> : <TechDecor />}

      {/* Popups */}
      <SubjectSelector 
        isOpen={showSubjectSelector} 
        onClose={() => setShowSubjectSelector(false)} 
        onSelect={handleSubjectChange}
        currentSubject={currentSubject}
        isFestive={isFestive}
      />
      <SmartPopup 
        message={smartRoastMessage} 
        onClose={() => setSmartRoastMessage('')}
        isFestive={isFestive}
      />

      {/* Mobile Menu Button */}
      <button 
        className={`fixed top-4 left-4 z-50 md:hidden p-2 rounded-xl shadow-md ${isFestive ? 'bg-white text-rose-500' : 'bg-slate-800 text-cyan-400 border border-cyan-500/30'}`}
        onClick={() => setSidebarOpen(!isSidebarOpen)}
      >
        {isSidebarOpen ? <X /> : <Menu />}
      </button>

      {/* Sidebar */}
      <aside className={`
        fixed md:relative z-40 w-64 h-screen backdrop-blur-xl border-r shadow-xl transition-transform duration-300 ease-in-out flex flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        ${isFestive ? 'bg-white/80 border-rose-100 border-r-4' : 'bg-slate-900/80 border-cyan-500/20 border-r'}
      `}>
        <div className={`p-8 flex items-center justify-center border-b relative ${isFestive ? 'border-rose-50' : 'border-slate-800'}`}>
          {isFestive && <div className="absolute top-4 left-4 text-2xl animate-spin-slow opacity-50">❄️</div>}
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mr-3 shadow-lg ${isFestive ? 'bg-gradient-to-br from-rose-300 to-pink-300 shadow-rose-200' : 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-cyan-500/50'}`}>
            <span className="text-white font-bold text-2xl">π</span>
          </div>
          <h2 className={`font-display font-bold text-xl ${isFestive ? 'text-slate-700' : 'text-white'}`}>MUKBANG</h2>
        </div>

        <nav className="p-4 space-y-3 mt-4 flex-1">
          {[
            { id: 'HOME', icon: LayoutDashboard, label: 'Trang Chủ' },
            { id: 'SUBJECT', icon: BookMarked, label: 'Đổi Môn Học', action: () => setShowSubjectSelector(true) }, // New Item
            { id: 'PRACTICE', icon: BookOpen, label: 'Luyện Tập' },
            { id: 'CHAT', icon: MessageSquare, label: 'Hỏi Đáp AI' },
            { id: 'PROGRESS', icon: BarChart2, label: 'Tiến Độ' },
            { id: 'HISTORY', icon: HistoryIcon, label: 'Lịch Sử' },
            { id: 'PROFILE', icon: UserCog, label: 'Hồ Sơ' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => { 
                if (item.action) item.action(); 
                else setCurrentView(item.id as ViewState); 
                setSidebarOpen(false); 
              }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-300 border border-transparent ${
                currentView === item.id 
                  ? (isFestive 
                      ? 'bg-rose-50 text-rose-500 font-bold shadow-sm border-rose-100' 
                      : 'bg-cyan-950/30 text-cyan-400 font-bold shadow-sm border-cyan-500/30 shadow-cyan-500/10')
                  : (isFestive ? 'text-slate-500 hover:bg-slate-50 hover:text-slate-600' : 'text-slate-400 hover:bg-slate-800 hover:text-white')
              }`}
            >
              <item.icon size={20} className={currentView === item.id ? 'animate-bounce' : ''} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Sidebar Footer: Theme Toggle & Logout */}
        <div className={`p-4 border-t space-y-2 ${isFestive ? 'border-slate-100' : 'border-slate-800'}`}>
           <button
             onClick={() => setIsFestive(!isFestive)}
             className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-2xl transition-all border ${isFestive ? 'bg-pink-50 text-pink-600 border-pink-100 hover:bg-pink-100' : 'bg-slate-800 text-cyan-400 border-slate-700 hover:border-cyan-500/50 hover:bg-slate-700'}`}
           >
              {isFestive ? <Gift size={18} /> : <Cpu size={18} />}
              <span className="font-bold text-sm">{isFestive ? 'Chế độ Noel' : 'MUKBANG MÔN HỌC'}</span>
           </button>

          <button 
            onClick={handleLogout}
            className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-2xl transition-colors border border-transparent ${isFestive ? 'text-slate-500 hover:bg-red-50 hover:text-red-500 hover:border-red-100' : 'text-slate-400 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20'}`}
          >
            <LogOut size={20} />
            <span>Đăng Xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-screen overflow-y-auto p-4 md:p-8 relative z-10">
        <div className="max-w-6xl mx-auto pb-12">
          
          {/* Header Bar */}
          <div className="flex justify-between items-center mb-8 pl-10 md:pl-0">
            <div>
              <h1 className={`text-2xl font-bold font-display animate-float flex gap-2 items-center ${isFestive ? 'text-slate-800' : 'text-white'}`} style={{ animationDuration: '4s' }}>
                {/* Dynamic Subject Title in Header if needed, or keep generic */}
                {currentView === 'HOME' && (
                    <span className={`bg-clip-text text-transparent animate-text-shimmer flex items-center gap-2 ${isFestive ? 'bg-gradient-to-r from-rose-500 via-purple-500 to-rose-500' : 'bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400'}`}>
                        Chào {user?.name} {isFestive ? '🎄' : '👋'} <span className={`text-sm px-3 py-1 rounded-full border font-normal ${isFestive ? 'bg-white/50 border-white text-slate-500' : 'bg-slate-800/50 border-cyan-500/30 text-cyan-200'}`}>Môn: {currentSubject}</span>
                    </span>
                )}
                {currentView === 'PRACTICE' && `Luyện tập - ${currentSubject}`}
                {currentView === 'CHAT' && `Trợ lý AI - ${currentSubject}`}
                {currentView === 'PROGRESS' && `Thống kê - ${currentSubject}`}
                {currentView === 'HISTORY' && `Lịch sử - ${currentSubject}`}
                {currentView === 'PROFILE' && 'Hồ sơ cá nhân'}
              </h1>
              <p className={`text-sm mt-1 font-medium ${isFestive ? 'text-slate-500' : 'text-slate-400'}`}>✨ Chúc bạn một ngày học tập siêu năng suất!</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className={`hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full shadow-sm border ${isFestive ? 'bg-white/80 border-white' : 'bg-slate-800/50 border-cyan-500/30'}`}>
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                <span className={`text-xs font-bold ${isFestive ? 'text-slate-600' : 'text-cyan-200'}`}>Online</span>
              </div>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center overflow-visible shadow-lg border-2 ring-2 relative group cursor-pointer transition-transform hover:scale-110 ${isFestive ? 'border-white ring-rose-100' : 'border-slate-800 ring-cyan-500/50'}`}>
                 {/* Santa Hat Overlay */}
                 {isFestive && (
                   <div className="absolute -top-5 -right-3 text-3xl pointer-events-none transform rotate-12 animate-wiggle origin-bottom">🎅</div>
                 )}
                 <div className="w-full h-full rounded-full overflow-hidden">
                    {user?.avatar ? (
                    <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                    <div className={`w-full h-full bg-gradient-to-tr flex items-center justify-center text-white font-bold ${isFestive ? 'from-rose-300 to-purple-300' : 'from-cyan-500 to-blue-600'}`}>
                        {user?.name.charAt(0).toUpperCase()}
                    </div>
                    )}
                 </div>
              </div>
            </div>
          </div>

          {/* VIEW: HOME */}
          {currentView === 'HOME' && (
            <div className="space-y-8 animate-slide-in-right">
              
              {/* Attendance Section */}
              <Card className={`relative overflow-hidden border-2 ${isFestive ? 'bg-gradient-to-r from-white to-rose-50 border-white' : 'bg-gradient-to-r from-slate-900/50 to-slate-800/50 border-cyan-500/20'}`} isFestive={isFestive}>
                <div className="flex flex-col xl:flex-row justify-between items-center mb-6 gap-6">
                  {/* Left Side: Title & Image */}
                  <div className="flex items-center gap-4 flex-1">
                     <h3 className="text-xl md:text-3xl font-black font-display text-gold-shine leading-tight uppercase tracking-tight drop-shadow-sm">
                      Đăng nhập 7 ngày nhận Iphone 17 Pro Max
                    </h3>
                    <div className="w-16 h-20 relative group flex-shrink-0 animate-float">
                        <img 
                            src="https://img.tgdd.vn/imgt/f_webp,fit_outside,quality_100/https://cdn.tgdd.vn/Products/Images/42/305659/iphone-15-pro-max-gold-thumbnew-600x600.jpg" 
                            alt="Iphone 17 Pro Max" 
                            className="w-full h-full object-contain rounded-lg drop-shadow-md group-hover:scale-110 transition-transform duration-300"
                        />
                    </div>
                  </div>
                  
                  {/* Right Side: Action Button & Streak */}
                  <div className="flex items-center gap-4">
                     {!isTodayChecked ? (
                        <button 
                          onClick={handleCheckIn}
                          className="bg-gradient-to-r from-amber-300 to-orange-400 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-orange-200 hover:scale-110 active:scale-95 transition-all animate-bounce flex items-center gap-2 relative z-20 border-2 border-white"
                        >
                          <BellRing className="animate-wiggle" size={20} />
                          Điểm Danh
                        </button>
                     ) : (
                        <div className="bg-green-100 text-green-700 px-6 py-3 rounded-full font-bold flex items-center gap-2 border-2 border-white shadow-sm">
                          <CheckCircle size={20} />
                          Đã điểm danh
                        </div>
                     )}
                     
                     <div className={`text-center px-4 py-2 rounded-2xl border-2 shadow-sm ${isFestive ? 'bg-white border-slate-50' : 'bg-slate-800 border-slate-700'}`}>
                        <div className={`text-xs uppercase font-bold ${isFestive ? 'text-slate-400' : 'text-slate-500'}`}>Chuỗi</div>
                        <div className={`text-2xl font-bold ${isFestive ? 'text-rose-500' : 'text-cyan-400'}`}>{user?.streak} 🔥</div>
                     </div>
                  </div>
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-2 md:gap-4 mt-2">
                  {attendance.map((day, idx) => (
                    <div 
                      key={idx} 
                      className="flex flex-col items-center group relative z-20"
                    >
                      <Crown active={day.checked} animate={day.checked} />
                      <div className={`
                        w-10 h-10 md:w-14 md:h-14 mt-2 rounded-2xl flex items-center justify-center font-bold text-sm md:text-base transition-all duration-500 border-2
                        ${day.checked 
                          ? 'bg-gradient-to-b from-yellow-200 to-yellow-400 text-white shadow-lg shadow-yellow-200 scale-110 border-white' 
                          : (isFestive ? 'bg-white text-slate-300 border-slate-100' : 'bg-slate-800 text-slate-600 border-slate-700')}
                      `}>
                        {day.label}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Quick Actions Grid */}
              <div className="grid md:grid-cols-3 gap-6">
                
                {/* Config & Start Card */}
                <Card className={`md:col-span-2 bg-gradient-to-br border-2 ${isFestive ? 'border-white from-indigo-50 to-purple-50 shadow-indigo-100/50' : 'border-cyan-500/20 from-slate-900 to-slate-800 shadow-cyan-500/10'}`} isFestive={isFestive}>
                  <h3 className={`text-xl font-bold mb-4 flex items-center gap-2 ${isFestive ? 'text-indigo-800' : 'text-white'}`}>
                    <BookMarked size={24} className={isFestive ? 'text-indigo-400' : 'text-cyan-400'} />
                    Cấu hình bài học - <span className={isFestive ? 'text-rose-500' : 'text-cyan-400'}>{currentSubject}</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {/* Grade Selector */}
                    <div className="group relative z-20">
                        <select 
                          className={`w-full appearance-none border-2 rounded-2xl px-4 py-3 focus:outline-none focus:ring-4 cursor-pointer transition-all duration-300 font-bold ${isFestive ? 'bg-white border-indigo-100 text-indigo-900 focus:ring-indigo-100' : 'bg-slate-800 border-slate-700 text-cyan-100 focus:ring-cyan-500/30'}`}
                          value={quizConfig.grade}
                          onChange={e => setQuizConfig({...quizConfig, grade: e.target.value})}
                        >
                          {GRADES.map(g => <option key={g} value={g} className={isFestive ? 'text-slate-800' : 'bg-slate-800 text-white'}>Lớp {g}</option>)}
                        </select>
                        <ChevronDown className="absolute right-3 top-3.5 text-indigo-300 pointer-events-none" size={16} />
                    </div>

                    {/* Topic Selector */}
                    <div className="group relative z-20">
                        <select 
                          className={`w-full appearance-none border-2 rounded-2xl px-4 py-3 focus:outline-none focus:ring-4 cursor-pointer transition-all duration-300 font-bold ${isFestive ? 'bg-white border-indigo-100 text-indigo-900 focus:ring-indigo-100' : 'bg-slate-800 border-slate-700 text-cyan-100 focus:ring-cyan-500/30'}`}
                          value={quizConfig.topic}
                          onChange={e => setQuizConfig({...quizConfig, topic: e.target.value})}
                        >
                          {availableTopics.map(t => <option key={t} value={t} className={isFestive ? 'text-slate-800' : 'bg-slate-800 text-white'}>{t}</option>)}
                        </select>
                        <ChevronDown className="absolute right-3 top-3.5 text-indigo-300 pointer-events-none" size={16} />
                    </div>

                    {/* Difficulty Selector */}
                    <div className="group relative z-20">
                        <select 
                          className={`w-full appearance-none border-2 rounded-2xl px-4 py-3 focus:outline-none focus:ring-4 cursor-pointer transition-all duration-300 font-bold ${isFestive ? 'bg-white border-indigo-100 text-indigo-900 focus:ring-indigo-100' : 'bg-slate-800 border-slate-700 text-cyan-100 focus:ring-cyan-500/30'}`}
                          value={quizConfig.difficulty}
                          onChange={e => setQuizConfig({...quizConfig, difficulty: e.target.value})}
                        >
                          {DIFFICULTIES.map(d => <option key={d} value={d} className={isFestive ? 'text-slate-800' : 'bg-slate-800 text-white'}>{d}</option>)}
                        </select>
                        <ChevronDown className="absolute right-3 top-3.5 text-indigo-300 pointer-events-none" size={16} />
                    </div>
                  </div>
                  
                  {/* Number of Questions */}
                  <div className="flex gap-2 mb-4 justify-center md:justify-start relative z-20 flex-wrap">
                     {QUIZ_COUNTS.map(count => (
                        <button
                          key={count}
                          onClick={() => setQuizConfig({...quizConfig, count})}
                          className={`px-3 py-1 rounded-full text-xs font-bold transition-all border ${quizConfig.count === count ? (isFestive ? 'bg-indigo-400 text-white scale-110 shadow-md border-transparent' : 'bg-cyan-600 text-white scale-110 shadow-md shadow-cyan-500/50 border-cyan-400') : (isFestive ? 'bg-white text-indigo-300 border-indigo-100 hover:bg-indigo-50' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-cyan-400 hover:border-cyan-500/50')}`}
                        >
                          {count}
                        </button>
                     ))}
                  </div>

                  {/* SPECIAL QUIZ BUTTONS */}
                  <div className="flex gap-4 mb-6 relative z-20">
                      <button
                         onClick={() => startQuiz('MISTAKES')}
                         disabled={loading}
                         className="flex-1 bg-gradient-to-r from-red-300 to-rose-300 hover:from-red-400 hover:to-rose-400 text-white py-3 rounded-2xl text-sm font-bold shadow-lg shadow-rose-200 flex items-center justify-center gap-2 hover:scale-105 transition-transform border-2 border-white"
                      >
                         <Flame size={18} className="text-yellow-200 animate-pulse" /> TOP DỄ SAI
                      </button>
                      <button
                         onClick={() => startQuiz('FREQUENT')}
                         disabled={loading}
                         className="flex-1 bg-gradient-to-r from-amber-300 to-yellow-300 hover:from-amber-400 hover:to-yellow-400 text-white py-3 rounded-2xl text-sm font-bold shadow-lg shadow-yellow-200 flex items-center justify-center gap-2 hover:scale-105 transition-transform border-2 border-white"
                      >
                         <Star size={18} className="text-white animate-spin-slow" /> TOP HAY RA
                      </button>
                  </div>

                  <div className="flex gap-4">
                    <button 
                      onClick={() => startQuiz()}
                      disabled={loading}
                      className={`text-white px-6 py-4 rounded-2xl font-bold shadow-lg hover:scale-105 active:scale-95 transition-transform flex items-center gap-2 ripple-container relative z-20 w-full justify-center border-2 border-white text-lg ${isFestive ? 'bg-gradient-to-r from-indigo-400 to-purple-400 shadow-indigo-200' : 'bg-gradient-to-r from-cyan-600 to-blue-600 shadow-cyan-500/40'}`}
                    >
                      {loading ? <RefreshCw className="animate-spin"/> : <Play size={24} fill="currentColor"/>}
                      Luyện Tập Ngay
                    </button>
                    <button 
                      onClick={() => setCurrentView('CHAT')}
                      className={`border-2 px-6 py-4 rounded-2xl font-bold transition-colors flex items-center gap-2 relative z-20 shadow-sm ${isFestive ? 'bg-white text-indigo-500 border-indigo-100 hover:bg-indigo-50' : 'bg-slate-800 text-cyan-400 border-slate-700 hover:bg-slate-700 hover:border-cyan-500/50'}`}
                    >
                      <MessageSquare size={24}/>
                      Hỏi AI
                    </button>
                  </div>
                </Card>

                {/* Mini Stats */}
                {(() => {
                  const subjectHistory = history.filter(h => h.subject === currentSubject);
                  const totalQuestions = subjectHistory.reduce((acc, curr) => acc + curr.totalQuestions, 0);
                  const totalScore = subjectHistory.reduce((acc, curr) => acc + curr.score, 0);
                  const correctRate = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;

                  return (
                    <Card className={`flex flex-col justify-center items-center text-center space-y-4 border-2 ${isFestive ? 'border-white bg-white/60' : 'border-cyan-500/20 bg-slate-900/50'}`} isFestive={isFestive}>
                      <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-2 shadow-inner animate-glow-pastel ${isFestive ? 'bg-sky-100 text-sky-500' : 'bg-cyan-500/10 text-cyan-400 shadow-cyan-500/20'}`}>
                        <Award size={40} />
                      </div>
                      <div>
                        <div className={`text-4xl font-black tracking-tight ${isFestive ? 'text-slate-800' : 'text-white'}`}>{correctRate}%</div>
                        <div className={`text-sm font-bold uppercase ${isFestive ? 'text-slate-500' : 'text-slate-400'}`}>Tỉ lệ đúng {currentSubject}</div>
                      </div>
                      <div className={`w-full h-3 rounded-full overflow-hidden border ${isFestive ? 'bg-slate-100 border-slate-200' : 'bg-slate-800 border-slate-700'}`}>
                        <div 
                          className={`h-full rounded-full shadow-sm transition-all duration-1000 ease-out ${isFestive ? 'bg-gradient-to-r from-sky-300 to-blue-400' : 'bg-gradient-to-r from-cyan-500 to-blue-600'}`}
                          style={{ width: `${correctRate}%` }}
                        ></div>
                      </div>
                    </Card>
                  );
                })()}
              </div>
            </div>
          )}

          {/* VIEW: CHAT */}
          {currentView === 'CHAT' && (
            <div className={`h-[calc(100vh-180px)] flex flex-col p-0 overflow-hidden animate-slide-in-right border-4 ${isFestive ? 'glass-card border-white' : 'glass-card-tech border-cyan-500/20'}`}>
              <div className="flex-1 overflow-y-auto p-6 space-y-6 relative z-20">
                {chatHistory.map(msg => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-3xl p-5 shadow-sm ${
                      msg.role === 'user' 
                        ? (isFestive ? 'bg-gradient-to-br from-rose-300 to-pink-300 shadow-rose-200 text-white' : 'bg-gradient-to-br from-cyan-600 to-blue-600 shadow-cyan-500/20 text-white') + ' rounded-br-sm' 
                        : (isFestive ? 'bg-white border-2 border-slate-100 text-slate-700' : 'bg-slate-800 border border-slate-700 text-slate-200') + ' rounded-bl-sm'
                    }`}>
                      {msg.image && (
                        <img src={msg.image} alt="Upload" className="max-w-xs rounded-2xl mb-3 border-4 border-white/30"/>
                      )}
                      <div className="prose prose-sm max-w-none whitespace-pre-wrap font-mono text-sm leading-relaxed">
                        {msg.text.split('\n').map((line, i) => (
                          <p key={i} className="mb-1 min-h-[1.2em]">
                            {line}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                {loading && (
                   <div className="flex justify-start">
                     <div className={`p-4 rounded-3xl rounded-bl-sm flex gap-2 items-center text-sm font-bold ${isFestive ? 'bg-white border-2 border-slate-100 text-slate-500' : 'bg-slate-800 border border-slate-700 text-cyan-400'}`}>
                       <div className={`w-2 h-2 rounded-full animate-bounce ${isFestive ? 'bg-rose-400' : 'bg-cyan-400'}`}></div>
                       <div className={`w-2 h-2 rounded-full animate-bounce delay-100 ${isFestive ? 'bg-rose-400' : 'bg-cyan-400'}`}></div>
                       <div className={`w-2 h-2 rounded-full animate-bounce delay-200 ${isFestive ? 'bg-rose-400' : 'bg-cyan-400'}`}></div>
                       Thầy đang suy nghĩ...
                     </div>
                   </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              
              <div className={`p-4 border-t relative z-20 backdrop-blur-sm ${isFestive ? 'bg-white/80 border-rose-100' : 'bg-slate-900/80 border-cyan-500/20'}`}>
                <div className="flex items-center gap-2">
                  <input 
                    type="file" 
                    id="img-upload" 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                  <label htmlFor="img-upload" className={`p-3 rounded-full cursor-pointer transition-colors relative ${isFestive ? 'text-slate-400 hover:text-rose-500 hover:bg-rose-50' : 'text-slate-500 hover:text-cyan-400 hover:bg-slate-800'}`}>
                    <ImageIcon size={24} />
                    {chatImage && <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>}
                  </label>
                  
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                    placeholder={`Hỏi thầy về môn ${currentSubject}...`}
                    className={`flex-1 border-2 rounded-full px-6 py-4 focus:outline-none focus:ring-4 shadow-inner transition-all ${isFestive ? 'bg-slate-50 border-rose-100 text-slate-800 focus:ring-rose-100 focus:border-rose-300' : 'bg-slate-800 border-slate-700 text-white focus:ring-cyan-500/20 focus:border-cyan-500/50 placeholder-slate-500'}`}
                  />
                  <button 
                    onClick={handleSendMessage}
                    disabled={loading || (!chatInput && !chatImage)}
                    className={`p-4 text-white rounded-full hover:scale-105 disabled:opacity-50 shadow-lg transition-all active:scale-95 ${isFestive ? 'bg-gradient-to-r from-rose-400 to-pink-400 shadow-rose-200' : 'bg-gradient-to-r from-cyan-600 to-blue-600 shadow-cyan-500/40'}`}
                  >
                    <Send size={20} fill="currentColor" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: PRACTICE */}
          {currentView === 'PRACTICE' && (
            <div className="max-w-3xl mx-auto animate-slide-in-right relative z-20">
              {!quizResult ? (
                <div className="space-y-6">
                  {activeQuiz ? (
                    <>
                      {/* Progress & Timer */}
                      <div className="flex justify-between items-center mb-4">
                        <div className={`font-bold px-4 py-2 rounded-full backdrop-blur-sm border ${isFestive ? 'bg-white/50 text-slate-500 border-white' : 'bg-slate-800/50 text-slate-300 border-slate-700'}`}>
                          Câu {currentQuestionIdx + 1} <span className="opacity-50">/</span> {activeQuiz.length}
                        </div>
                        <div className={`flex items-center gap-2 font-bold px-4 py-2 rounded-full shadow-sm border ${isFestive ? 'text-rose-500 bg-white border-white' : 'text-cyan-400 bg-slate-800 border-cyan-500/30'}`}>
                          <Clock size={18} />
                          {Math.floor(quizTimer / 60)}:{(quizTimer % 60).toString().padStart(2, '0')}
                        </div>
                      </div>
                      
                      {/* Question Card */}
                      <div key={currentQuestionIdx} className="animate-slide-up-fade">
                          <Card className={`min-h-[300px] flex flex-col justify-center border-4 shadow-xl ${isFestive ? 'border-white shadow-rose-100/50' : 'border-cyan-500/20 shadow-cyan-500/10'}`} isFestive={isFestive}>
                            <h2 className={`text-xl md:text-2xl font-bold mb-8 leading-relaxed font-mono ${isFestive ? 'text-slate-800' : 'text-white'}`}>
                              {activeQuiz[currentQuestionIdx].content}
                            </h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {activeQuiz[currentQuestionIdx].options.map((opt, idx) => {
                                const isSelected = quizAnswers[activeQuiz[currentQuestionIdx].id] === opt;
                                return (
                                  <button
                                    key={idx}
                                    onClick={() => {
                                        playAnswerSFX(); // Play sound on click
                                        setQuizAnswers({...quizAnswers, [activeQuiz[currentQuestionIdx].id]: opt});
                                    }}
                                    className={`
                                      p-5 rounded-2xl border-2 text-left transition-all duration-200 flex items-center gap-3 ripple-container active:scale-95 font-mono text-sm md:text-base group
                                      ${isSelected 
                                        ? (isFestive ? 'border-rose-400 bg-rose-50 text-rose-800 shadow-md ring-2 ring-rose-200' : 'border-cyan-400 bg-cyan-900/30 text-cyan-100 shadow-md shadow-cyan-500/20 ring-2 ring-cyan-500/30')
                                        : (isFestive ? 'border-slate-100 bg-white hover:border-slate-300 text-slate-600 hover:shadow-sm' : 'border-slate-700 bg-slate-800/50 text-slate-300 hover:border-cyan-500/50 hover:bg-slate-800')
                                      }
                                    `}
                                  >
                                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${isSelected ? (isFestive ? 'border-rose-400 bg-rose-400 text-white' : 'border-cyan-400 bg-cyan-500 text-white') : (isFestive ? 'border-slate-200 bg-slate-50 group-hover:border-slate-300' : 'border-slate-600 bg-slate-700 group-hover:border-cyan-500/50')}`}>
                                      {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                                    </div>
                                    <span className="font-bold">{opt}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </Card>
                      </div>

                      {/* Navigation */}
                      <div className="flex justify-between mt-8">
                        <Button 
                          variant="ghost"
                          isFestive={isFestive}
                          disabled={currentQuestionIdx === 0}
                          onClick={() => setCurrentQuestionIdx(prev => prev - 1)}
                        >
                          Quay lại
                        </Button>
                        
                        {currentQuestionIdx < activeQuiz.length - 1 ? (
                          <Button 
                            subjectColor={currentSubject}
                            isFestive={isFestive}
                            onClick={handleNextQuestion}
                          >
                            Câu tiếp theo <ChevronRight size={18}/>
                          </Button>
                        ) : (
                          <Button 
                            subjectColor={currentSubject}
                            isFestive={isFestive}
                            onClick={submitQuiz}
                          >
                            Nộp bài
                          </Button>
                        )}
                      </div>
                    </>
                  ) : (
                     <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                        {loading ? (
                          <>
                             <div className={`w-16 h-16 border-4 rounded-full animate-spin mb-6 ${isFestive ? 'border-rose-100 border-t-rose-400' : 'border-slate-700 border-t-cyan-400'}`}></div>
                             <p className={`animate-pulse font-bold ${isFestive ? 'text-rose-400' : 'text-cyan-400'}`}>Thầy Bảo AI đang soạn đề...</p>
                             <p className={`text-xs mt-2 font-medium px-3 py-1 rounded-full border ${isFestive ? 'text-slate-400 bg-white/50 border-white' : 'text-slate-500 bg-slate-800/50 border-slate-700'}`}>
                                (Đang tải kiến thức lớp {quizConfig.grade} - {quizConfig.topic})
                             </p>
                          </>
                        ) : (
                          <p className={isFestive ? "text-slate-500" : "text-slate-400"}>Vui lòng chọn cấu hình ở trang chủ để bắt đầu.</p>
                        )}
                     </div>
                  )}
                </div>
              ) : (
                // Result View & Review Mode
                <>
                {showReview ? (
                    // Review Mode
                    <div className="space-y-6 animate-slide-in-right pb-10">
                        <div className="flex justify-between items-center">
                            <h2 className={`text-2xl font-bold flex items-center gap-2 ${isFestive ? 'text-slate-800' : 'text-white'}`}>
                                <BookOpen className={isFestive ? "text-rose-500" : "text-cyan-400"} /> Xem lại đáp án
                            </h2>
                            <Button variant="outline" isFestive={isFestive} onClick={() => setShowReview(false)}>
                                <X size={18} /> Đóng
                            </Button>
                        </div>

                        {activeQuiz?.map((q, idx) => {
                            const userAnswer = quizAnswers[q.id];
                            const isCorrect = userAnswer === q.correctAnswer;
                            const isSkipped = !userAnswer;

                            return (
                                <Card key={q.id} className={`border-2 shadow-sm ${isFestive ? 'border-white' : 'border-slate-700'}`} isFestive={isFestive}>
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className={`
                                            w-10 h-10 rounded-full flex items-center justify-center font-bold text-white flex-shrink-0 text-lg shadow-md
                                            ${isCorrect ? 'bg-green-400' : isSkipped ? 'bg-slate-300' : 'bg-red-400'}
                                        `}>
                                            {idx + 1}
                                        </div>
                                        <div className="flex-1">
                                            <p className={`font-bold text-lg font-mono mb-4 p-3 rounded-xl border ${isFestive ? 'text-slate-800 bg-slate-50/50 border-slate-100' : 'text-white bg-slate-800/50 border-slate-700'}`}>{q.content}</p>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                                                {q.options.map((opt, oIdx) => {
                                                    let bgClass = isFestive ? "bg-white border-slate-200 text-slate-600" : "bg-slate-800 border-slate-700 text-slate-300";
                                                    let icon = null;

                                                    if (opt === q.correctAnswer) {
                                                        bgClass = isFestive ? "bg-green-50 border-green-400 text-green-700 font-bold ring-2 ring-green-100" : "bg-green-900/20 border-green-500 text-green-400 font-bold ring-1 ring-green-500/50";
                                                        icon = <CheckCircle size={18} className="text-green-500"/>;
                                                    } else if (opt === userAnswer) {
                                                        bgClass = isFestive ? "bg-red-50 border-red-400 text-red-700 font-bold ring-2 ring-red-100" : "bg-red-900/20 border-red-500 text-red-400 font-bold ring-1 ring-red-500/50";
                                                        icon = <AlertCircle size={18} className="text-red-500"/>;
                                                    }

                                                    return (
                                                        <div key={oIdx} className={`p-4 rounded-xl border-2 flex items-center justify-between font-mono text-sm ${bgClass}`}>
                                                            <span>{opt}</span>
                                                            {icon}
                                                        </div>
                                                    )
                                                })}
                                            </div>

                                            <div className={`p-5 rounded-2xl border text-sm ${isFestive ? 'bg-sky-50/80 border-sky-100' : 'bg-indigo-900/30 border-indigo-500/30'}`}>
                                                <div className={`flex items-center gap-2 font-bold mb-2 ${isFestive ? 'text-sky-600' : 'text-indigo-300'}`}>
                                                    <Sparkles size={16} /> Lời giải của thầy:
                                                </div>
                                                <p className={`leading-relaxed ${isFestive ? 'text-slate-700' : 'text-slate-300'}`}>{q.explanation}</p>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                        
                        <div className="flex justify-center pt-6">
                             <Button onClick={() => setShowReview(false)} isFestive={isFestive} className="w-full md:w-auto">Quay lại kết quả</Button>
                        </div>
                    </div>
                ) : (
                    // Score Card
                    <div className={`glass-card${!isFestive ? '-tech' : ''} p-10 text-center animate-slide-up-fade max-w-lg mx-auto border-4 shadow-2xl ${isFestive ? 'border-white' : 'border-cyan-500/30'}`}>
                        <div className={`w-28 h-28 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner animate-glow-pastel ${isFestive ? 'bg-yellow-100' : 'bg-yellow-500/20'}`}>
                            <Award size={64} className="text-yellow-500 animate-bounce" />
                        </div>
                        <h2 className={`text-4xl font-black mb-2 ${isFestive ? 'text-slate-800' : 'text-white'}`}>Hoàn thành!</h2>
                        <p className={`mb-8 font-medium ${isFestive ? 'text-slate-500' : 'text-slate-400'}`}>Em đã làm rất tốt bài tập {quizResult.topic}</p>
                        
                        <div className="grid grid-cols-3 gap-4 mb-8">
                            <div className={`p-4 rounded-2xl border ${isFestive ? 'bg-teal-50 border-teal-100' : 'bg-teal-900/20 border-teal-500/30'}`}>
                            <div className="text-2xl font-bold text-teal-600">{quizResult.score}/{quizResult.totalQuestions}</div>
                            <div className="text-xs text-teal-800/60 uppercase font-bold mt-1">Điểm số</div>
                            </div>
                            <div className={`p-4 rounded-2xl border ${isFestive ? 'bg-blue-50 border-blue-100' : 'bg-blue-900/20 border-blue-500/30'}`}>
                            <div className="text-2xl font-bold text-blue-600">{Math.round((quizResult.score/quizResult.totalQuestions)*100)}%</div>
                            <div className="text-xs text-blue-800/60 uppercase font-bold mt-1">Chính xác</div>
                            </div>
                            <div className={`p-4 rounded-2xl border ${isFestive ? 'bg-purple-50 border-purple-100' : 'bg-purple-900/20 border-purple-500/30'}`}>
                            <div className="text-2xl font-bold text-purple-600">{quizResult.timeSpentSeconds}s</div>
                            <div className="text-xs text-purple-800/60 uppercase font-bold mt-1">Thời gian</div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Button onClick={() => setShowReview(true)} className="w-full bg-gradient-to-r from-indigo-400 to-blue-400 shadow-indigo-200" isFestive={isFestive}>
                                <Eye size={18} /> Xem lại đáp án & Lời giải
                            </Button>
                            <div className="flex gap-3 justify-center">
                                <Button variant="secondary" onClick={() => setCurrentView('HOME')} className="flex-1" isFestive={isFestive}>Về trang chủ</Button>
                                <Button onClick={() => startQuiz()} className="flex-1 bg-gradient-to-r from-emerald-400 to-teal-400" isFestive={isFestive}>Làm lại bộ khác</Button>
                            </div>
                        </div>
                    </div>
                )}
                </>
              )}
            </div>
          )}

          {/* VIEW: PROFILE & HISTORY & PROGRESS (Keep existing with minor bg updates inherited) */}
          {(currentView === 'PROFILE' || currentView === 'HISTORY' || currentView === 'PROGRESS') && (
            <div className="animate-slide-in-right">
               {currentView === 'PROFILE' && (
                 /* Profile UI */
                 <div className="space-y-6 max-w-4xl mx-auto">
                      <Card className={`flex flex-col md:flex-row items-center gap-8 relative overflow-hidden border-2 ${isFestive ? 'border-white' : 'border-cyan-500/20'}`} isFestive={isFestive}>
                        {/* Lottie Animation Background for Profile Avatar */}
                        <div className="absolute top-4 right-4 w-40 h-40 opacity-20 pointer-events-none">
                            <Lottie 
                                animationData={null} 
                                path="https://assets2.lottiefiles.com/packages/lf20_jcikwtux.json" // Learning animation
                                loop={true}
                                autoplay={true}
                            />
                        </div>

                        <div className="relative group z-10">
                          <div className={`w-36 h-36 rounded-full border-4 shadow-xl overflow-hidden flex items-center justify-center bg-white group-hover:scale-105 transition-transform duration-300 ring-4 ${isFestive ? 'border-white ring-rose-100' : 'border-slate-800 ring-cyan-500/50'}`}>
                            {avatarPreview ? <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" /> : <div className={`text-5xl font-bold ${isFestive ? 'text-rose-300' : 'text-cyan-600'}`}>{profileForm.username.charAt(0).toUpperCase()}</div>}
                          </div>
                          <label htmlFor="avatar-upload" className={`absolute bottom-2 right-2 text-white p-2.5 rounded-full shadow-lg cursor-pointer transition-colors border-4 border-white ${isFestive ? 'bg-rose-400 hover:bg-rose-500' : 'bg-cyan-500 hover:bg-cyan-600'}`}>
                            <Camera size={18} />
                            <input type="file" id="avatar-upload" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                          </label>
                        </div>
                        <div className="flex-1 text-center md:text-left z-10">
                          <h2 className={`text-3xl font-display font-bold mb-2 ${isFestive ? 'text-slate-800' : 'text-white'}`}>{profileForm.fullName || profileForm.username}</h2>
                          <p className={`mb-4 font-medium ${isFestive ? 'text-slate-500' : 'text-slate-400'}`}>Học viên chăm chỉ tại MUKBANG MÔN HỌC</p>
                          <div className="flex items-center justify-center md:justify-start gap-4">
                             <div className={`px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-1 border ${isFestive ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-rose-900/20 text-rose-400 border-rose-500/30'}`}><Award size={16} /> Level {user?.level}</div>
                             <div className={`px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-1 border ${isFestive ? 'bg-sky-50 text-sky-600 border-sky-100' : 'bg-cyan-900/20 text-cyan-400 border-cyan-500/30'}`}><Zap size={16} /> Streak {user?.streak}</div>
                          </div>
                        </div>
                      </Card>
                      <div className="grid md:grid-cols-3 gap-6">
                        <Card className={`md:col-span-2 border-2 ${isFestive ? 'border-white' : 'border-cyan-500/20'}`} isFestive={isFestive}>
                           <h3 className={`font-bold mb-6 flex items-center gap-2 border-b pb-2 ${isFestive ? 'text-slate-700 border-slate-100' : 'text-white border-slate-700'}`}><UserIcon className={isFestive ? "text-rose-400" : "text-cyan-400"} /> Thông tin cá nhân</h3>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div className="space-y-1"><label className="text-xs font-bold text-slate-400 uppercase">Họ và tên</label><input type="text" className={`w-full p-3 rounded-2xl border-2 outline-none transition-all ${isFestive ? 'border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-4 focus:ring-rose-100 focus:border-rose-300' : 'border-slate-700 bg-slate-800 text-white focus:border-cyan-500 focus:ring-cyan-500/30'}`} value={profileForm.fullName} onChange={e => setProfileForm({...profileForm, fullName: e.target.value})}/></div>
                             <div className="space-y-1"><label className="text-xs font-bold text-slate-400 uppercase">Email</label><input type="email" className={`w-full p-3 rounded-2xl border-2 outline-none transition-all ${isFestive ? 'border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-4 focus:ring-rose-100 focus:border-rose-300' : 'border-slate-700 bg-slate-800 text-white focus:border-cyan-500 focus:ring-cyan-500/30'}`} value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})}/></div>
                             <div className="space-y-1"><label className="text-xs font-bold text-slate-400 uppercase">Lớp</label><select className={`w-full p-3 rounded-2xl border-2 outline-none transition-all ${isFestive ? 'border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-4 focus:ring-rose-100 focus:border-rose-300' : 'border-slate-700 bg-slate-800 text-white focus:border-cyan-500 focus:ring-cyan-500/30'}`} value={profileForm.grade} onChange={e => setProfileForm({...profileForm, grade: e.target.value})}>{GRADES.map(g => <option key={g} value={g}>Lớp {g}</option>)}</select></div>
                           </div>
                           <Button className={`mt-6 w-full border-none ${isFestive ? 'bg-gradient-to-r from-rose-400 to-pink-400' : 'bg-gradient-to-r from-cyan-600 to-blue-600'}`} onClick={handleSaveProfile}><Save /> Lưu thay đổi</Button>
                        </Card>
                        <Card className={`border-2 ${isFestive ? 'border-white' : 'border-cyan-500/20'}`} isFestive={isFestive}>
                           <h3 className={`font-bold mb-6 flex items-center gap-2 border-b pb-2 ${isFestive ? 'text-slate-700 border-slate-100' : 'text-white border-slate-700'}`}><Shield className={isFestive ? "text-rose-400" : "text-cyan-400"} /> Bảo mật</h3>
                           <Button variant="secondary" isFestive={isFestive} className="w-full justify-between" onClick={() => setShowPwdModal(true)}>Đổi mật khẩu <ChevronRight size={16} /></Button>
                        </Card>
                      </div>
                 </div>
               )}
               
               {/* HISTORY VIEW: SUBJECT AWARE */}
               {currentView === 'HISTORY' && (
                  <div className="max-w-4xl mx-auto">
                      <div className="flex items-center justify-between mb-6">
                          <h3 className={`text-xl font-bold flex items-center gap-2 ${isFestive ? 'text-slate-700' : 'text-white'}`}>
                              <HistoryIcon className={isFestive ? "text-rose-400" : "text-cyan-400"} /> Lịch sử {currentSubject}
                          </h3>
                          <div className={`text-sm px-4 py-2 rounded-full shadow-sm border font-bold ${isFestive ? 'text-slate-500 bg-white border-slate-100' : 'text-slate-400 bg-slate-800 border-slate-700'}`}>
                             Tổng số bài: {history.filter(h => h.subject === currentSubject).length}
                          </div>
                      </div>
                      
                      <div className="space-y-4">
                        {history.filter(h => h.subject === currentSubject).length > 0 ? (
                           history
                           .filter(h => h.subject === currentSubject)
                           .map((item, idx) => (
                             <Card key={idx} className={`flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-lg transition-shadow border-2 ${isFestive ? 'border-white hover:border-rose-100' : 'border-cyan-500/20 hover:border-cyan-500/50'}`} isFestive={isFestive}>
                                <div className="flex items-start gap-4">
                                   <div className={`
                                      w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-white text-lg shadow-md
                                      ${(item.score / item.totalQuestions) >= 0.8 ? 'bg-green-400' : (item.score / item.totalQuestions) >= 0.5 ? 'bg-yellow-400' : 'bg-red-400'}
                                   `}>
                                      {Math.round((item.score / item.totalQuestions) * 10)}
                                   </div>
                                   <div>
                                      <h4 className={`font-bold text-lg ${isFestive ? 'text-slate-800' : 'text-white'}`}>{item.topic}</h4>
                                      <div className={`flex gap-3 text-sm mt-1 ${isFestive ? 'text-slate-500' : 'text-slate-400'}`}>
                                         <span className={`flex items-center gap-1 px-2 py-1 rounded-lg ${isFestive ? 'bg-slate-50' : 'bg-slate-800'}`}><Calendar size={14}/> {item.date}</span>
                                         <span className={`flex items-center gap-1 px-2 py-1 rounded-lg ${isFestive ? 'bg-slate-50' : 'bg-slate-800'}`}><Clock size={14}/> {item.timeSpentSeconds}s</span>
                                         <span className={`px-2 py-1 rounded-lg text-xs font-bold uppercase border ${isFestive ? 'bg-rose-50 text-rose-500 border-rose-100' : 'bg-rose-900/20 text-rose-400 border-rose-500/30'}`}>{item.difficulty}</span>
                                      </div>
                                   </div>
                                </div>
                                <div className="flex items-center gap-6 pl-16 md:pl-0">
                                   <div className="text-right">
                                      <div className={`text-2xl font-black ${isFestive ? 'text-slate-800' : 'text-white'}`}>{item.score}/{item.totalQuestions}</div>
                                      <div className="text-xs text-slate-400 uppercase font-bold">Câu đúng</div>
                                   </div>
                                </div>
                             </Card>
                           ))
                        ) : (
                           <div className={`text-center py-20 rounded-[32px] border-4 border-dotted ${isFestive ? 'bg-white/60 border-rose-200' : 'bg-slate-800/50 border-slate-700'}`}>
                              <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 animate-float ${isFestive ? 'bg-rose-50 text-rose-300' : 'bg-slate-700 text-slate-500'}`}>
                                 <HistoryIcon size={40} />
                              </div>
                              <p className={`font-bold text-lg ${isFestive ? 'text-slate-500' : 'text-slate-400'}`}>Chưa có lịch sử môn {currentSubject}</p>
                              <p className={`text-sm mb-6 ${isFestive ? 'text-slate-400' : 'text-slate-500'}`}>Hãy làm bài tập đầu tiên nhé!</p>
                              <Button onClick={() => setCurrentView('HOME')} className={`mt-4 border-none ${isFestive ? 'bg-rose-400 text-white shadow-rose-200' : 'bg-cyan-600 text-white shadow-cyan-500/30'}`}>Làm bài ngay</Button>
                           </div>
                        )}
                      </div>
                  </div>
               )}
               
               {/* PROGRESS VIEW: SUBJECT AWARE */}
               {currentView === 'PROGRESS' && (
                  <div className="space-y-6 max-w-5xl mx-auto">
                      <div className="grid md:grid-cols-3 gap-6">
                         {/* Stats Cards */}
                         {(() => {
                            const subjectHistory = history.filter(h => h.subject === currentSubject);
                            const totalTests = subjectHistory.length;
                            const avgScore = totalTests ? Math.round(subjectHistory.reduce((a, b) => a + (b.score/b.totalQuestions)*100, 0) / totalTests) : 0;
                            const totalQuestions = subjectHistory.reduce((a, b) => a + b.totalQuestions, 0);
                            const totalCorrect = subjectHistory.reduce((a, b) => a + b.score, 0);

                            return (
                               <>
                                 <Card className={`flex flex-col justify-center items-center text-center p-8 border-2 ${isFestive ? 'bg-gradient-to-br from-white to-blue-50 border-white shadow-blue-100' : 'bg-slate-900/50 border-blue-500/20 shadow-blue-500/10'}`} isFestive={isFestive}>
                                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-inner ${isFestive ? 'bg-blue-100 text-blue-500' : 'bg-blue-500/20 text-blue-400'}`}>
                                       <Target size={40} />
                                    </div>
                                    <div className={`text-4xl font-black mb-1 ${isFestive ? 'text-slate-800' : 'text-white'}`}>{avgScore}%</div>
                                    <div className="text-sm font-bold text-slate-400 uppercase tracking-wide">Điểm trung bình</div>
                                 </Card>
                                 
                                 <Card className={`flex flex-col justify-center items-center text-center p-8 border-2 ${isFestive ? 'bg-gradient-to-br from-white to-teal-50 border-white shadow-teal-100' : 'bg-slate-900/50 border-teal-500/20 shadow-teal-500/10'}`} isFestive={isFestive}>
                                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-inner ${isFestive ? 'bg-teal-100 text-teal-500' : 'bg-teal-500/20 text-teal-400'}`}>
                                       <BookOpen size={40} />
                                    </div>
                                    <div className={`text-4xl font-black mb-1 ${isFestive ? 'text-slate-800' : 'text-white'}`}>{totalTests}</div>
                                    <div className="text-sm font-bold text-slate-400 uppercase tracking-wide">Bài đã làm</div>
                                 </Card>

                                 <Card className={`flex flex-col justify-center items-center text-center p-8 border-2 ${isFestive ? 'bg-gradient-to-br from-white to-purple-50 border-white shadow-purple-100' : 'bg-slate-900/50 border-purple-500/20 shadow-purple-500/10'}`} isFestive={isFestive}>
                                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-inner ${isFestive ? 'bg-purple-100 text-purple-500' : 'bg-purple-500/20 text-purple-400'}`}>
                                       <TrendingUp size={40} />
                                    </div>
                                    <div className={`text-4xl font-black mb-1 ${isFestive ? 'text-slate-800' : 'text-white'}`}>{totalCorrect}/{totalQuestions}</div>
                                    <div className="text-sm font-bold text-slate-400 uppercase tracking-wide">Câu đúng</div>
                                 </Card>
                               </>
                            );
                         })()}
                      </div>

                      <Card className={`p-8 border-2 shadow-sm ${isFestive ? 'border-white' : 'border-cyan-500/20'}`} isFestive={isFestive}>
                          <h3 className={`text-lg font-bold mb-6 flex items-center gap-2 ${isFestive ? 'text-slate-700' : 'text-white'}`}>
                             <BarChart2 className={isFestive ? "text-rose-400" : "text-cyan-400"}/> Biểu đồ năng lực môn {currentSubject}
                          </h3>
                          <div className="h-80 w-full">
                             {history.filter(h => h.subject === currentSubject).length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                   <BarChart data={history.filter(h => h.subject === currentSubject).slice(-10)}>
                                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isFestive ? "#f1f5f9" : "#334155"} />
                                      <XAxis dataKey="date" tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                                      <YAxis hide domain={[0, 'auto']} />
                                      <RechartsTooltip 
                                         cursor={{fill: isFestive ? '#fff0f5' : '#1e293b'}}
                                         contentStyle={{
                                             borderRadius: '16px', 
                                             border: 'none', 
                                             boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                                             backgroundColor: isFestive ? '#fff' : '#0f172a',
                                             color: isFestive ? '#000' : '#fff'
                                         }}
                                      />
                                      <Bar dataKey="score" fill={isFestive ? "#fb7185" : "#06b6d4"} radius={[8, 8, 0, 0]} barSize={40} animationDuration={1500}>
                                        {history.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? (isFestive ? '#fb7185' : '#06b6d4') : (isFestive ? '#f472b6' : '#22d3ee')} />
                                        ))}
                                      </Bar>
                                   </BarChart>
                                </ResponsiveContainer>
                             ) : (
                                <div className="h-full flex flex-col items-center justify-center text-slate-300">
                                   <BarChart2 size={64} className="mb-4 opacity-20" />
                                   <p className="font-bold">Chưa có dữ liệu biểu đồ</p>
                                </div>
                             )}
                          </div>
                      </Card>
                  </div>
               )}
            </div>
          )}

        </div>
        <div className={`absolute bottom-4 right-6 font-display italic text-xs md:text-sm animate-float opacity-80 pointer-events-none z-0 ${isFestive ? 'text-slate-400' : 'text-slate-500'}`}>
          Trần Gia Bảo Signature {isFestive ? '🎄' : '⚡'}
        </div>
      </main>

      {/* Password Modal (Existing) */}
      {showPwdModal && (
        <div className={`fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-4 animate-fade-in ${isFestive ? 'bg-rose-100/40' : 'bg-slate-900/60'}`}>
          <div className={`rounded-[32px] shadow-2xl p-8 w-full max-w-md relative animate-scale-in border-4 ${isFestive ? 'bg-white/95 border-white' : 'bg-slate-900 border-cyan-500/20'}`}>
            <button 
              onClick={() => setShowPwdModal(false)}
              className={`absolute top-4 right-4 rounded-full transition-colors p-2 ${isFestive ? 'text-slate-400 hover:text-slate-600 bg-slate-50' : 'text-slate-500 hover:text-white bg-slate-800'}`}
            >
              <X size={20} />
            </button>
            <h3 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${isFestive ? 'text-slate-800' : 'text-white'}`}>
              <Lock className={isFestive ? "text-rose-400" : "text-cyan-400"} /> Đổi mật khẩu
            </h3>
            <div className="space-y-4">
              <div><label className="block text-sm font-bold text-slate-500 mb-1">Mật khẩu hiện tại</label><input type="password" className={`w-full p-3 rounded-2xl border-2 outline-none transition-all ${isFestive ? 'border-slate-100 bg-slate-50/50 focus:ring-4 focus:ring-rose-100' : 'border-slate-700 bg-slate-800 text-white focus:border-cyan-500'}`} value={pwdForm.old} onChange={e => setPwdForm({...pwdForm, old: e.target.value})}/></div>
              <div><label className="block text-sm font-bold text-slate-500 mb-1">Mật khẩu mới</label><input type="password" className={`w-full p-3 rounded-2xl border-2 outline-none transition-all ${isFestive ? 'border-slate-100 bg-slate-50/50 focus:ring-4 focus:ring-rose-100' : 'border-slate-700 bg-slate-800 text-white focus:border-cyan-500'}`} value={pwdForm.new} onChange={e => setPwdForm({...pwdForm, new: e.target.value})}/></div>
              <div><label className="block text-sm font-bold text-slate-500 mb-1">Xác nhận mật khẩu mới</label><input type="password" className={`w-full p-3 rounded-2xl border-2 outline-none transition-all ${isFestive ? 'border-slate-100 bg-slate-50/50 focus:ring-4 focus:ring-rose-100' : 'border-slate-700 bg-slate-800 text-white focus:border-cyan-500'}`} value={pwdForm.confirm} onChange={e => setPwdForm({...pwdForm, confirm: e.target.value})}/></div>
              {pwdError && <div className="text-red-500 text-sm bg-red-500/10 p-3 rounded-xl flex items-center gap-2 animate-shake"><X size={14} /> {pwdError}</div>}
              <Button onClick={handleChangePassword} className={`w-full py-3 mt-4 border-none text-white ${isFestive ? 'bg-rose-400 shadow-rose-200' : 'bg-cyan-600 shadow-cyan-500/30'}`}>Xác nhận thay đổi</Button>
            </div>
          </div>
        </div>
      )}

      {/* Success Popup Overlay for Profile Save */}
      {showSuccessOverlay && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-sm animate-fade-in">
             <div className="bg-white/95 p-8 rounded-[32px] shadow-2xl flex flex-col items-center animate-scale-in max-w-sm w-full mx-4 border-4 border-white relative">
                  {/* Decoration */}
                  <div className="absolute -top-3 -left-3 text-3xl animate-bounce">✨</div>
                  <div className="absolute -bottom-2 -right-2 text-2xl animate-spin-slow">🎀</div>

                  <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-4 relative shadow-inner">
                     <div className="absolute inset-0 bg-green-200 rounded-full animate-ping opacity-30"></div>
                     <CheckCircle className="w-10 h-10 text-green-500 animate-[bounce_1s_ease-in-out_1]" strokeWidth={3} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 text-center mb-1">Thành công!</h3>
                  <p className="text-slate-500 font-medium text-center">Bạn đã thay đổi thông tin thành công.</p>
             </div>
        </div>
      )}
    </div>
  );
};

export default App;