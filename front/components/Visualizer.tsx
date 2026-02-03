import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { TempoResult, ExercisePhase } from '../types';
import { audioService } from '../services/audioService';
import { Translation } from '../translations';

interface VisualizerProps {
  tempo: TempoResult;
  reps: number;
  onFinish: () => void;
  onCancel: () => void;
  t: Translation;
  theme: 'dark' | 'light';
}

const Visualizer: React.FC<VisualizerProps> = ({ tempo, reps, onFinish, onCancel, t, theme }) => {
  const [currentRep, setCurrentRep] = useState(0);
  const [setCount, setSetCount] = useState(1);
  const [currentPhase, setCurrentPhase] = useState<ExercisePhase>('ready');
  const [phaseTimeLeft, setPhaseTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const [ballY, setBallY] = useState(10); // TOP_MARGIN
  const [scrollX, setScrollX] = useState(0);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const scrollTweenRef = useRef<gsap.core.Tween | null>(null);

  const UNITS_PER_SECOND = 20; // Increased spacing
  const GRAPH_HEIGHT = 300; // Increased height as requested
  const TOP_MARGIN = 20;
  const BOTTOM_Y = GRAPH_HEIGHT + TOP_MARGIN;

  const getColors = () => {
    if (isPaused || currentPhase === 'pause') {
      return { primary: '#eab308', text: 'text-yellow-500', glow: 'shadow-yellow-500/50' };
    }

    switch (currentPhase) {
      case 'eccentric':
        return { primary: '#ef4444', text: 'text-red-500', glow: 'shadow-red-500/50' };
      case 'concentric':
        return { primary: '#3b82f6', text: 'text-blue-500', glow: 'shadow-blue-500/50' };
      case 'finished':
        return { primary: theme === 'dark' ? '#ffffff' : '#000000', text: 'text-primary', glow: 'shadow-white/50' };
      default:
        return { primary: theme === 'dark' ? '#ffffff' : '#000000', text: 'text-primary', glow: 'shadow-white/20' };
    }
  };

  const colors = getColors();

  const startExercise = async () => {
    audioService.init();
    setIsActive(true);
    setIsPaused(false);
    setCurrentRep(1);

    const repWidth = tempo.singleRepDuration * UNITS_PER_SECOND;
    const totalDuration = reps * tempo.singleRepDuration;

    scrollTweenRef.current = gsap.to({}, {
      duration: totalDuration,
      ease: "none",
      onUpdate: function () {
        setScrollX(this.progress() * (reps * repWidth));
      }
    });

    runRep(1);
  };

  const togglePause = () => {
    if (!timelineRef.current || !scrollTweenRef.current) return;
    if (isPaused) {
      timelineRef.current.resume();
      scrollTweenRef.current.resume();
      setIsPaused(false);
    } else {
      timelineRef.current.pause();
      scrollTweenRef.current.pause();
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    if (timelineRef.current) timelineRef.current.kill();
    if (scrollTweenRef.current) scrollTweenRef.current.kill();
    onCancel();
  };

  const runRep = (repNum: number) => {
    const tl = gsap.timeline({
      onComplete: () => {
        if (repNum < reps) {
          setCurrentRep(prev => prev + 1);
          runRep(repNum + 1);
        } else {
          setCurrentPhase('finished');
          setIsActive(false);
          if (scrollTweenRef.current) scrollTweenRef.current.kill();
        }
      }
    });

    timelineRef.current = tl;
    const linearEase = "none";

    tl.to({}, {
      duration: tempo.eccentric,
      ease: linearEase,
      onStart: () => {
        setCurrentPhase('eccentric');
        audioService.playBeep(440);
      },
      onUpdate: function () {
        const p = this.progress();
        setPhaseTimeLeft((1 - p) * tempo.eccentric);
        setBallY(TOP_MARGIN + (p * GRAPH_HEIGHT));
      }
    });

    tl.to({}, {
      duration: tempo.pause,
      ease: linearEase,
      onStart: () => {
        setCurrentPhase('pause');
        audioService.playBeep(220);
      },
      onUpdate: function () {
        const p = this.progress();
        setPhaseTimeLeft((1 - p) * tempo.pause);
        setBallY(BOTTOM_Y);
      }
    });

    tl.to({}, {
      duration: tempo.concentric,
      ease: linearEase,
      onStart: () => {
        setCurrentPhase('concentric');
        audioService.playBeep(880);
      },
      onUpdate: function () {
        const p = this.progress();
        setPhaseTimeLeft((1 - p) * tempo.concentric);
        setBallY(BOTTOM_Y - (p * GRAPH_HEIGHT));
      }
    });
  };

  useEffect(() => {
    return () => {
      if (timelineRef.current) timelineRef.current.kill();
      if (scrollTweenRef.current) scrollTweenRef.current.kill();
    };
  }, []);

  const generatePath = () => {
    const repWidth = tempo.singleRepDuration * UNITS_PER_SECOND;
    const startX = 0;
    let d = `M ${startX} ${TOP_MARGIN}`;

    for (let i = 0; i < reps; i++) {
      const base = startX + i * repWidth;
      const eccX = base + (tempo.eccentric * UNITS_PER_SECOND);
      const pauseX = eccX + (tempo.pause * UNITS_PER_SECOND);
      const conX = base + repWidth;

      d += ` L ${eccX} ${BOTTOM_Y}`;
      d += ` L ${pauseX} ${BOTTOM_Y}`;
      d += ` L ${conX} ${TOP_MARGIN}`;
    }
    return d;
  };

  const getPhaseText = (phase: ExercisePhase) => {
    if (isPaused) return t.paused;
    switch (phase) {
      case 'eccentric': return t.descent;
      case 'pause': return t.hold;
      case 'concentric': return t.ascent;
      case 'finished': return t.completed;
      default: return t.ready;
    }
  };

  const restart = () => {
    setSetCount(prev => prev + 1);
    setCurrentPhase('ready');
    setIsActive(false);
    setIsPaused(false);
    setCurrentRep(0);
    setBallY(TOP_MARGIN);
    setScrollX(0);
  };

  if (currentPhase === 'finished') {
    return (
      <div className="w-full h-[70vh] flex flex-col items-center justify-center animate-in fade-in zoom-in duration-1000 px-4">
        <div className="relative text-center mb-4">
          <div className="absolute inset-0 bg-blue-500/20 blur-[80px] sm:blur-[120px] rounded-full animate-pulse" />
          <span className="text-6xl sm:text-9xl font-black italic tracking-tighter text-primary relative z-10 block">{t.success}</span>
          <div className="h-1 w-full bg-blue-500 mt-4 animate-in slide-in-from-left duration-1000" />
        </div>

        <div className="mb-12 flex flex-col items-center">
          <span className="text-[10px] mono text-blue-400 font-bold tracking-[0.4em] uppercase mb-2">{t.setsCompleted.replace(' ', '_')}</span>
          <span className="text-4xl font-black italic text-primary">{setCount}</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-6 w-full max-w-xl">
          <button
            onClick={restart}
            className="flex-1 bg-blue-600 text-white py-6 rounded-full font-black italic tracking-widest hover:bg-blue-500 transition-all active:scale-95 uppercase text-lg shadow-2xl shadow-blue-600/10"
          >
            {t.oneMoreSet}
          </button>
          <button
            onClick={onFinish}
            className="flex-1 border border-theme-strong text-primary py-6 rounded-full font-black italic tracking-widest hover:bg-secondary transition-all active:scale-95 uppercase text-lg"
          >
            {t.backToSetting}
          </button>
        </div>

        <p className="text-[10px] sm:text-[12px] mono text-dim mt-16 tracking-[0.8em] sm:tracking-[1.5em] font-bold uppercase animate-pulse text-center">
          Session_Archive_Ready
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl flex flex-col items-center select-none gap-8">
      {!isActive && currentPhase === 'ready' && (
        <div className="flex flex-col items-center gap-12">
          <button
            onClick={startExercise}
            className="group relative w-72 h-72 flex items-center justify-center active:scale-95 transition-transform"
          >
            <div className="absolute inset-0 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
            <div className="w-64 h-64 rounded-full border border-theme bg-secondary flex flex-col items-center justify-center hover:border-blue-500 transition-colors">
              <span className="text-[10px] mono text-blue-500 font-bold tracking-[0.4em] mb-4 uppercase">System_Load_100%</span>
              <span className="text-6xl font-black italic tracking-tighter text-primary">START</span>
            </div>
          </button>
          <button
            onClick={onCancel}
            className="group flex items-center gap-3 text-dim hover:text-primary transition-all mono text-[10px] font-bold uppercase tracking-[0.3em]"
          >
            <div className="w-8 h-8 flex items-center justify-center rounded-full border border-theme group-hover:border-theme-strong transition-colors">←</div>
            <span>{t.returnToParameters}</span>
          </button>
        </div>
      )}

      {isActive && (
        <div className="w-full flex flex-col items-center animate-in fade-in duration-500 max-w-4xl px-4">
          <div className="w-full mb-4 py-3 sm:py-6 flex flex-col sm:flex-row items-center justify-between gap-6 border-y border-theme">
            <div className="flex flex-col items-center sm:items-start order-2 sm:order-1 sm:w-[220px]">
              <span className="text-[10px] mono text-dim font-bold tracking-[0.2em] uppercase">Phase</span>
              <span className={`text-xl sm:text-2xl font-black italic tracking-tighter leading-none transition-colors duration-300 ${colors.text} whitespace-nowrap`}>
                {getPhaseText(currentPhase)}
              </span>
            </div>

            <div className={`text-6xl sm:text-8xl font-black italic tracking-tighter tabular-nums leading-none order-1 sm:order-2 transition-colors duration-300 flex-1 text-center ${isPaused || currentPhase === 'pause' ? 'text-yellow-500' : 'text-primary'}`}>
              {phaseTimeLeft.toFixed(1)}<span className="text-xl sm:text-2xl ml-1">s</span>
            </div>

            <div className="flex flex-col items-center sm:items-end order-3 sm:w-[220px]">
              <span className="text-[10px] mono text-dim font-bold tracking-[0.2em] uppercase">Progression</span>
              <span className="text-2xl sm:text-4xl font-black italic tracking-tighter text-primary leading-none">
                {currentRep} <span className="text-dim text-xl mx-0.5 font-normal">/</span> {reps}
              </span>
            </div>
          </div>

          <div className="w-full aspect-[21/11] relative bg-secondary rounded-[20px] sm:rounded-[40px] overflow-hidden border border-theme shadow-[0_40px_100px_rgba(0,0,0,0.1)]">
            <div
              className="absolute inset-0 opacity-[0.05] pointer-events-none"
              style={{
                backgroundImage: `linear-gradient(${theme === 'dark' ? '#fff' : '#000'} 1px, transparent 1px), linear-gradient(90deg, ${theme === 'dark' ? '#fff' : '#000'} 1px, transparent 1px)`,
                backgroundSize: `${UNITS_PER_SECOND * 1}px 40px`
              }}
            />

            <svg
              viewBox={`0 0 400 ${BOTTOM_Y + 20}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-full overflow-visible"
            >
              <defs>
                <mask id="h-mask">
                  <linearGradient id="h-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="black" />
                    <stop offset="0.2" stopColor="white" />
                    <stop offset="0.8" stopColor="white" />
                    <stop offset="1" stopColor="black" />
                  </linearGradient>
                  <rect x="0" y="0" width="400" height={BOTTOM_Y + 20} fill="url(#h-grad)" />
                </mask>
              </defs>

              <g mask="url(#h-mask)">
                <g transform={`translate(${200 - scrollX}, 0)`}>
                  <path
                    d={generatePath()}
                    fill="none"
                    stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}
                    strokeWidth="1"
                    strokeDasharray="4 2"
                  />
                  <path
                    d={generatePath()}
                    fill="none"
                    stroke={colors.primary}
                    strokeWidth="4"
                    strokeLinecap="round"
                    className="opacity-40 transition-colors duration-300"
                  />
                </g>
              </g>

              <circle
                cx="200"
                cy={ballY}
                r="8"
                fill={colors.primary}
                className={`transition-colors duration-300 ${colors.glow}`}
                style={{ filter: `drop-shadow(0 0 15px ${colors.primary})` }}
              />
            </svg>

            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-12 sm:gap-32 text-[9px] mono font-bold text-dim uppercase tracking-[0.2em] sm:tracking-[0.4em]">
              <span className={currentPhase === 'eccentric' && !isPaused ? 'text-red-500' : ''}>{t.descent.split(' ')[0]}</span>
              <span className={(currentPhase === 'pause' || isPaused) ? 'text-yellow-500' : ''}>{t.hold.split(' ')[0]}</span>
              <span className={currentPhase === 'concentric' && !isPaused ? 'text-blue-500' : ''}>{t.ascent.split(' ')[0]}</span>
            </div>
          </div>

          <div className="mt-8 sm:mt-12 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full px-4 sm:w-auto">
            <button
              onClick={togglePause}
              className={`w-full sm:w-auto px-10 py-4 border rounded-full text-[10px] mono font-bold transition-all tracking-[0.4em] uppercase ${isPaused ? 'bg-yellow-500 text-black border-yellow-500' : 'border-theme text-primary hover:bg-secondary'}`}
            >
              {isPaused ? t.resume.replace(' ', '_') : t.pause.replace(' ', '_')}
            </button>
            <button
              onClick={handleStop}
              className="w-full sm:w-auto px-10 py-4 border border-red-500/20 rounded-full text-[10px] mono font-bold text-red-500 hover:bg-red-500 hover:text-white transition-all tracking-[0.4em] uppercase"
            >
              {t.terminate}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Visualizer;
