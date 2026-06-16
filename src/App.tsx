import { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  Trash2, 
  Plus, 
  Clock, 
  Award, 
  Sparkles, 
  BookOpen, 
  CheckSquare, 
  Square,
  TrendingUp
} from 'lucide-react';

interface Task {
  id: string;
  text: string;
  tag: string;
  completed: boolean;
}

const STUDY_TIPS = [
  {
    title: "The Feynman Technique",
    desc: "Explain the concept you are studying to a fictional 5-year-old child in simple terms. This immediately highlights gaps in your understanding."
  },
  {
    title: "Spaced Repetition",
    desc: "Review your notes at increasing intervals (1 day, 3 days, 7 days, 14 days) to transfer knowledge from short-term to long-term memory."
  },
  {
    title: "Active Recall",
    desc: "Instead of passively re-reading a textbook, close the book and write down everything you remember, or quiz yourself with flashcards."
  },
  {
    title: "The Pomodoro Rule",
    desc: "Divide your work into 25-minute sprints. Take a strict 5-minute break to walk around, rest your eyes, and drink water."
  },
  {
    title: "Binaural Beats & Focus",
    desc: "Listening to 40 Hz binaural audio has been shown in studies to improve focus, cognitive flexibility, and memory retention."
  }
];

export default function App() {
  // --- STATE DEFINITIONS ---
  
  // Timer State
  const [mode, setMode] = useState<'work' | 'shortBreak' | 'longBreak'>('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<number | null>(null);
  
  // Tasks State
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('studyflow_tasks');
    return saved ? JSON.parse(saved) : [
      { id: '1', text: 'Prepare notes for OS final exam', tag: 'CS', completed: false },
      { id: '2', text: 'Solve 3 medium Leetcode problems', tag: 'Coding', completed: true },
      { id: '3', text: 'Write abstract for Green AI research paper', tag: 'Research', completed: false }
    ];
  });
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskTag, setNewTaskTag] = useState('Study');

  // Focus Stats State
  const [totalMinutes, setTotalMinutes] = useState<number>(() => {
    const saved = localStorage.getItem('studyflow_minutes');
    return saved ? parseInt(saved, 10) : 50; // default initial display value
  });

  const [activeTipIndex, setActiveTipIndex] = useState(0);

  // Mode durations (in seconds)
  const DURATIONS = {
    work: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
  };

  // --- PERSISTENCE EFFECTS ---
  useEffect(() => {
    localStorage.setItem('studyflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('studyflow_minutes', totalMinutes.toString());
  }, [totalMinutes]);

  // --- AUDIO FEEDBACK (WEB AUDIO API) ---
  const playCompletionSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Node creation
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      // Bell chime synthesizer parameters
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
      osc1.frequency.exponentialRampToValueAtTime(783.99, audioCtx.currentTime + 0.15); // G5
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(329.63, audioCtx.currentTime); // E4
      
      gainNode.gain.setValueAtTime(0.4, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      
      osc1.start(audioCtx.currentTime);
      osc2.start(audioCtx.currentTime);
      
      osc1.stop(audioCtx.currentTime + 0.5);
      osc2.stop(audioCtx.currentTime + 0.5);
    } catch (err) {
      console.error("Audio playback error:", err);
    }
  };

  // --- TIMER LOGIC ---
  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            // Timer expired
            playCompletionSound();
            setIsRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            
            // Handle timer stats increment
            if (mode === 'work') {
              setTotalMinutes(m => m + 25);
            }
            
            // Auto transition
            if (mode === 'work') {
              setMode('shortBreak');
              return DURATIONS.shortBreak;
            } else {
              setMode('work');
              return DURATIONS.work;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode]);

  const toggleTimer = () => setIsRunning(!isRunning);
  
  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(DURATIONS[mode]);
  };

  const handleModeChange = (newMode: 'work' | 'shortBreak' | 'longBreak') => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(DURATIONS[newMode]);
  };

  // --- TASK LOGIC ---
  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      text: newTaskText.trim(),
      tag: newTaskTag.trim(),
      completed: false
    };
    setTasks([...tasks, newTask]);
    setNewTaskText('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // --- CALCULATED METRICS ---
  const completedTasksCount = tasks.filter(t => t.completed).length;
  const progressPercent = tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;
  
  // Timer SVG math
  const maxSeconds = DURATIONS[mode];
  const progressRatio = timeLeft / maxSeconds;
  const strokeDashoffset = 2 * Math.PI * 90 * (1 - progressRatio);

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const rotateTip = () => {
    setActiveTipIndex(prev => (prev + 1) % STUDY_TIPS.length);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-4 sm:p-8">
      {/* --- GLOWS --- */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-rose-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* --- HEADER --- */}
      <header className="w-full max-w-6xl flex flex-col sm:flex-row justify-between items-center mb-8 border-b border-slate-900 pb-5 z-10">
        <div className="flex items-center gap-3 mb-4 sm:mb-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
            <Clock className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              StudyFlow
            </h1>
            <p className="text-xs text-slate-400">Peak Performance Tracker</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-sm bg-slate-900/80 border border-slate-800/80 px-3 py-1.5 rounded-full text-slate-300 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            Vercel Live App
          </span>
        </div>
      </header>

      {/* --- MAIN CONTAINER --- */}
      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 z-10">
        
        {/* LEFT PANEL: TIMER & ANALYTICS (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          
          {/* TIMER COMPONENT */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-3xl p-6 sm:p-8 flex flex-col items-center relative overflow-hidden shadow-xl">
            {/* Mode Selector */}
            <div className="flex bg-slate-950/80 p-1.5 rounded-full border border-slate-900 mb-8 w-full max-w-md justify-between">
              {(['work', 'shortBreak', 'longBreak'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => handleModeChange(m)}
                  className={`flex-1 text-center py-2 px-3 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                    mode === m 
                      ? 'bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-md shadow-rose-500/10' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m === 'work' ? '💻 Work' : m === 'shortBreak' ? '☕ Short Break' : '🧘 Long Break'}
                </button>
              ))}
            </div>

            {/* Circular Progress & Display */}
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 mb-8 select-none flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                {/* Background Track */}
                <circle
                  cx="50%"
                  cy="50%"
                  r="90"
                  className="stroke-slate-950 fill-none"
                  strokeWidth="8"
                />
                {/* Active Indicator */}
                <circle
                  cx="50%"
                  cy="50%"
                  r="90"
                  className="stroke-rose-500 fill-none transition-all duration-1000 ease-linear"
                  strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 90}`}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              
              {/* Centered Numbers */}
              <div className="absolute flex flex-col items-center">
                <span className="text-5xl sm:text-6xl font-extrabold tracking-tighter tabular-nums text-white">
                  {formatTime(timeLeft)}
                </span>
                <span className="text-xs uppercase tracking-widest text-slate-500 mt-2 font-medium">
                  {mode === 'work' ? 'Focusing' : 'Resting'}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex gap-4">
              <button
                onClick={toggleTimer}
                className="w-16 h-16 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all duration-200"
              >
                {isRunning ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
              </button>
              <button
                onClick={resetTimer}
                className="w-16 h-16 rounded-full bg-slate-950 border border-slate-800 text-slate-300 flex items-center justify-center hover:bg-slate-900 hover:scale-105 active:scale-95 transition-all duration-200"
              >
                <RotateCcw className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* METRICS ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Total Focus</p>
                <h3 className="text-xl font-bold text-white">{totalMinutes} mins</h3>
              </div>
            </div>

            <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Task Log</p>
                <h3 className="text-xl font-bold text-white">{completedTasksCount} Completed</h3>
              </div>
            </div>

            <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Daily Score</p>
                <h3 className="text-xl font-bold text-white">
                  {totalMinutes >= 100 ? '🔥 Elite' : totalMinutes >= 50 ? '⚡ Good' : '🌱 Starting'}
                </h3>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT PANEL: TASKS & ADVICE (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          
          {/* TASK COMPONENT */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-3xl p-6 flex flex-col h-[480px] shadow-xl">
            <div className="flex justify-between items-center mb-4 border-b border-slate-800/50 pb-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-rose-500" />
                  Study Session Tasks
                </h2>
                <p className="text-xs text-slate-500">Organize your active workflow</p>
              </div>
              <span className="text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2.5 py-1 rounded-full">
                {progressPercent}% Done
              </span>
            </div>

            {/* Task input form */}
            <form onSubmit={addTask} className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="What are we learning next?"
                value={newTaskText}
                onChange={e => setNewTaskText(e.target.value)}
                className="flex-1 bg-slate-950/80 border border-slate-850 px-4 py-2 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-rose-500/60 transition-colors"
              />
              <select
                value={newTaskTag}
                onChange={e => setNewTaskTag(e.target.value)}
                className="bg-slate-950/80 border border-slate-850 text-xs px-2.5 rounded-xl text-slate-400 focus:outline-none focus:border-rose-500/60"
              >
                <option value="Study">Study</option>
                <option value="Coding">Coding</option>
                <option value="Research">Research</option>
                <option value="Intern">Intern</option>
              </select>
              <button
                type="submit"
                className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-655 hover:to-rose-655 text-white p-2.5 rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md shadow-rose-500/10"
              >
                <Plus className="w-5 h-5" />
              </button>
            </form>

            {/* Task List (Scrollable) */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {tasks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-2">
                  <BookOpen className="w-8 h-8 opacity-40" />
                  <p className="text-sm">No tasks added for this session.</p>
                </div>
              ) : (
                tasks.map(task => (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300 ${
                      task.completed 
                        ? 'bg-slate-950/30 border-slate-900/80 opacity-60' 
                        : 'bg-slate-950/60 border-slate-900 hover:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className="text-slate-500 hover:text-rose-400 transition-colors flex-shrink-0"
                      >
                        {task.completed 
                          ? <CheckSquare className="w-5 h-5 text-rose-500" /> 
                          : <Square className="w-5 h-5" />
                        }
                      </button>
                      
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm text-slate-200 truncate ${task.completed ? 'line-through text-slate-500' : ''}`}>
                          {task.text}
                        </p>
                        <span className={`inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded mt-1 ${
                          task.tag === 'Coding' ? 'bg-indigo-500/10 text-indigo-400' :
                          task.tag === 'Research' ? 'bg-amber-500/10 text-amber-400' :
                          task.tag === 'Intern' ? 'bg-emerald-500/10 text-emerald-400' :
                          'bg-slate-800 text-slate-400'
                        }`}>
                          {task.tag}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="text-slate-655 hover:text-rose-400 p-1.5 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* DYNAMIC STUDY TIPS */}
          <div className="bg-gradient-to-br from-indigo-950/20 to-slate-900/40 border border-slate-800/60 rounded-3xl p-6 relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl" />
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Productivity Insights</h4>
            </div>
            
            <div className="min-h-[100px] flex flex-col justify-between">
              <div>
                <h5 className="text-sm font-bold text-rose-400 mb-1">
                  {STUDY_TIPS[activeTipIndex].title}
                </h5>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {STUDY_TIPS[activeTipIndex].desc}
                </p>
              </div>

              <button
                type="button"
                onClick={rotateTip}
                className="text-right text-[10px] text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider mt-4 flex items-center justify-end gap-1"
              >
                Next Tip &rarr;
              </button>
            </div>
          </div>

        </div>

      </main>
      
      {/* --- FOOTER --- */}
      <footer className="w-full max-w-6xl mt-12 border-t border-slate-900 pt-6 text-center text-xs text-slate-600 flex flex-col sm:flex-row justify-between items-center z-10 gap-2">
        <p>Developed with 💙 by Lakshay Gupta</p>
        <div className="flex gap-4">
          <a href="https://github.com/Lakshayg136" target="_blank" rel="noopener noreferrer" className="hover:text-slate-400">GitHub Profile</a>
          <a href="https://personal-portfolio-tau-hazel-19.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-slate-400">Portfolio OS</a>
        </div>
      </footer>
    </div>
  );
}
