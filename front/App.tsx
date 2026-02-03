import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Visualizer from './components/Visualizer';
import Admin from './components/Admin';
import { UserInfo, WorkoutInfo, TrainingGoal, TempoResult, Screen, Exercise } from './types';
import { calculateTempo } from './services/tempoService';
import { translations, Language } from './translations';

const API_BASE_URL = 'http://localhost:8080';

export default function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [userEmail, setUserEmail] = useState('');
  const [loggedInEmail, setLoggedInEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' | null }>({ text: '', type: null });
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [validationErrors, setValidationErrors] = useState<Record<string, 'exceeded' | 'precision' | null>>({});
  const [isGuest, setIsGuest] = useState(false);

  // Global UI State
  const [language, setLanguage] = useState<Language>('ko');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem('lang') as Language;
    if (savedLang) setLanguage(savedLang);

    const savedTheme = localStorage.getItem('theme') as 'dark' | 'light';
    if (savedTheme) setTheme(savedTheme);

    setIsLoaded(true);
  }, []);

  const t = translations[language];

  // Retention Tracking
  const trackActivity = (feature: string, action: string) => {
    console.log(`[RETENTION_TRACKING] ${new Date().toISOString()} | User: ${loggedInEmail || 'GUEST'} | Feature: ${feature} | Action: ${action}`);
  };

  useEffect(() => {
    if (!isLoaded) return;
    document.documentElement.className = theme;
    localStorage.setItem('theme', theme);
  }, [theme, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('lang', language);
  }, [language, isLoaded]);

  // Support Browser Back Button
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.screen) {
        setScreen(event.state.screen);
        trackActivity('Navigation', `PopState back to ${event.state.screen}`);
      } else {
        setScreen('login');
      }
    };

    window.addEventListener('popstate', handlePopState);
    if (!window.location.hash) {
      window.history.replaceState({ screen: 'login' }, "", "");
    }

    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const changeScreen = (target: Screen) => {
    if (screen === target) return;
    setScreen(target);
    window.history.pushState({ screen: target }, "", `#${target}`);
    trackActivity('Navigation', `Move to ${target}`);
  };

  // Clear message when screen changes
  useEffect(() => {
    setMessage({ text: '', type: null });
  }, [screen]);

  const showFeedback = (text: string, type: 'error' | 'success') => {
    setMessage({ text, type });
    if (type === 'success') {
      setTimeout(() => setMessage({ text: '', type: null }), 3000);
    }
  };

  const [userInfo, setUserInfo] = useState<UserInfo>({
    height: 0,
    weight: 0,
    skeletalMuscle: 0,
    level: 'beginner',
    goal: 'hypertrophy'
  });

  const [workoutInfo, setWorkoutInfo] = useState<WorkoutInfo>({
    exercise: 'squat',
    weight: 40,
    reps: 10,
    setCount: 1
  });

  const [calculatedTempo, setCalculatedTempo] = useState<TempoResult | null>(null);

  useEffect(() => {
    fetchExercises();
  }, []);

  const fetchExercises = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/exercise/list`);
      if (response.ok) {
        const data = await response.json();
        setExercises(data);
        if (data.length > 0) {
          setWorkoutInfo(prev => ({ ...prev, exercise: data[0].exerciseName }));
        }
      }
    } catch (error) {
      console.error('Error fetching exercises:', error);
    }
  };

  const isProfileComplete = userInfo.height > 0 && userInfo.weight > 0 && userInfo.skeletalMuscle > 0;

  const handleNumericInput = (val: string, field: string, parent: 'user' | 'workout') => {
    const num = val === '' ? 0 : parseFloat(val);
    const errorKey = `${parent}-${field}`;

    const parts = val.split('.');
    const isPrecisionError = parts[1] && parts[1].length > 2;
    const isExceededError = num > 999.99;

    if (isExceededError) {
      setValidationErrors(prev => ({ ...prev, [errorKey]: 'exceeded' }));
    } else if (isPrecisionError) {
      setValidationErrors(prev => ({ ...prev, [errorKey]: 'precision' }));
    } else {
      setValidationErrors(prev => ({ ...prev, [errorKey]: null }));
    }

    if (parent === 'user') {
      setUserInfo(prev => ({ ...prev, [field]: num }));
    } else {
      setWorkoutInfo(prev => ({ ...prev, [field]: num }));
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    trackActivity('Auth', 'Login Attempt');

    if (!userEmail) {
      showFeedback(t.userId, 'error');
      return;
    }
    if (!password) {
      showFeedback(t.enterPassword, 'error');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/user/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userEmail, password })
      });

      if (response.ok) {
        const data = await response.json();
        setUserInfo({
          height: data.height || 0,
          weight: data.weight || 0,
          skeletalMuscle: data.skeletalMuscle || 0,
          level: data.level || 'beginner',
          goal: data.goal || 'hypertrophy',
          subscribeState: data.subscribeState,
          grade: data.grade
        });
        setLoggedInEmail(userEmail);
        changeScreen('dashboard');
        trackActivity('Auth', 'Login Success');
      } else {
        showFeedback(t.loginFailed, 'error');
        trackActivity('Auth', 'Login Failed');
      }
    } catch (error) {
      showFeedback(t.dbError, 'error');
    }
  };

  const handleGuestLogin = () => {
    trackActivity('Auth', 'Guest Access');
    setIsGuest(true);
    setLoggedInEmail('');
    setUserInfo({
      height: 0,
      weight: 0,
      skeletalMuscle: 0,
      level: 'beginner',
      goal: 'hypertrophy'
    });
    changeScreen('user-info');
  };

  const idRules = {
    length: userEmail.length >= 4 && userEmail.length <= 12,
    combination: /^(?=.*[a-zA-Z])(?=.*[0-9])/.test(userEmail),
    alphanumeric: /^[a-zA-Z0-9]+$/.test(userEmail) && !userEmail.includes(' ')
  };

  const pwRules = {
    length: password.length >= 8,
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    match: password.length > 0 && password === confirmPassword
  };

  const isIdValid = idRules.length && idRules.combination && idRules.alphanumeric;
  const isPwValid = pwRules.length && pwRules.number && pwRules.special;

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    trackActivity('Auth', 'Signup Attempt');

    if (!isIdValid) {
      showFeedback(t.ruleIdLength, 'error');
      return;
    }
    if (!isPwValid) {
      showFeedback(t.rulePwLength, 'error');
      return;
    }
    if (!pwRules.match) {
      showFeedback(t.passwordMismatch, 'error');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/user/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userEmail, password, name: userEmail })
      });

      if (response.ok) {
        showFeedback(t.signupSuccess, 'success');
        setTimeout(() => changeScreen('login'), 1500);
        trackActivity('Auth', 'Signup Success');
      } else {
        const errorText = await response.text();
        showFeedback(errorText || t.dbError, 'error');
        trackActivity('Auth', 'Signup Failed');
      }
    } catch (error) {
      showFeedback(t.dbError, 'error');
    }
  };

  const handleUserInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    trackActivity('Profile', 'Profile Update Attempt');

    const hasError = Object.keys(validationErrors).some(key => key.startsWith('user-') && validationErrors[key]);
    if (hasError) {
      showFeedback(t.valueExceeded, 'error');
      return;
    }

    if (isGuest) {
      trackActivity('Profile', 'Guest Profile Set');
      changeScreen('workout-info');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/user/updateBioData`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: loggedInEmail, ...userInfo })
      });

      if (response.ok) {
        trackActivity('Profile', 'Profile Update Success');
        changeScreen('workout-info');
      } else {
        showFeedback(t.saveFailed, 'error');
      }
    } catch (error) {
      showFeedback(t.connectionFailed, 'error');
    }
  };

  const handleWorkoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const hasError = Object.keys(validationErrors).some(key => key.startsWith('workout-') && validationErrors[key]);
    if (hasError) {
      showFeedback(t.valueExceeded, 'error');
      return;
    }

    const selectedExercise = exercises.find(ex => ex.exerciseName === workoutInfo.exercise);
    const result = calculateTempo(userInfo, workoutInfo, selectedExercise?.intensityFactor || 1.0);
    setCalculatedTempo(result);
    changeScreen('visualizer');
    trackActivity('Workout', `Started ${workoutInfo.exercise}`);
  };

  const handleLogout = () => {
    trackActivity('Auth', 'Logout');
    setUserEmail('');
    setLoggedInEmail('');
    setIsGuest(false);
    setCalculatedTempo(null);
    changeScreen('login');
  };

  const navigate = (target: Screen) => {
    changeScreen(target);
  };

  const startTrainingSession = () => {
    if (isProfileComplete) {
      changeScreen('workout-info');
    } else {
      changeScreen('user-info');
    }
  };

  if (!isLoaded) return null;

  return (
    <Layout
      userEmail={isGuest ? t.guestSession : (loggedInEmail || undefined)}
      grade={userInfo.grade}
      onLogout={handleLogout}
      onNavigate={navigate}
      currentScreen={screen}
      language={language}
      onLanguageChange={setLanguage}
      theme={theme}
      onThemeChange={setTheme}
      t={t}
      isGuest={isGuest}
    >

      {screen === 'login' && (
        <div className="w-full max-w-[360px] space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col justify-center min-h-[70vh]">
          <div className="text-center">
            <h1 className="text-4xl font-black italic tracking-tighter mb-1 uppercase text-primary transition-colors">{t.sysAuth.split('//')[0]}</h1>
            <p className="text-[10px] text-blue-500 font-bold uppercase mono tracking-[0.2em]">{t.login}</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-secondary uppercase mono">{t.userId}</label>
              <input
                type="text"
                required
                value={userEmail}
                onChange={e => setUserEmail((e.target as HTMLInputElement).value)}
                className="w-full bg-secondary border border-theme px-4 py-4 rounded text-sm focus:border-blue-500 outline-none transition-all mono text-primary shadow-inner"
                placeholder="USER_ID"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-secondary uppercase mono">{t.password}</label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-secondary border border-theme px-4 py-4 rounded text-sm focus:border-blue-500 outline-none transition-all mono text-primary shadow-inner"
                placeholder="********"
              />
            </div>
            <button className="w-full bg-blue-600 hover:bg-blue-500 text-white py-5 font-black italic tracking-widest text-sm rounded active:scale-95 transition-all uppercase shadow-lg shadow-blue-600/20">
              {t.startSystem}
            </button>
          </form>
          {message.text && (
            <div className={`text-center py-2 px-4 rounded border text-[10px] mono font-bold uppercase tracking-widest transition-all animate-in fade-in slide-in-from-top-2 ${message.type === 'error' ? 'bg-red-950/20 border-red-500/50 text-red-500' : 'bg-blue-950/20 border-blue-500/50 text-blue-500'
              }`}>
              {message.text}
            </div>
          )}
          <div className="flex flex-col gap-4 text-center">
            <button
              type="button"
              onClick={handleGuestLogin}
              className="w-full bg-transparent border-2 border-theme hover:border-blue-500/50 text-secondary hover:text-primary py-4 font-bold italic text-[10px] rounded active:scale-95 transition-all uppercase shadow-sm tracking-[0.2em] mono"
            >
              {t.startAsGuest}
            </button>
            <button onClick={() => changeScreen('signup')} className="text-[10px] text-dim font-bold hover:text-primary transition-colors mono uppercase">
              {t.newAccount}
            </button>
          </div>
        </div>
      )}

      {screen === 'signup' && (
        <div className="w-full max-w-[360px] space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col justify-center min-h-[70vh]">
          <div className="text-center">
            <h1 className="text-4xl font-black italic tracking-tighter mb-1 uppercase text-primary transition-colors">{t.enrollment}</h1>
            <p className="text-[10px] text-blue-500 font-bold uppercase mono tracking-[0.2em]">{t.protocolInit}</p>
          </div>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <input
                type="text"
                placeholder={t.userId}
                required
                value={userEmail}
                onChange={e => setUserEmail(e.target.value)}
                className="w-full bg-secondary border border-theme px-4 py-4 rounded text-sm focus:border-blue-500 outline-none transition-all mono text-primary shadow-inner"
              />
              <div className="px-1 space-y-1">
                <div className={`flex items-center gap-2 text-[9px] mono font-bold uppercase tracking-tight ${idRules.length ? 'text-green-500' : 'text-dim'}`}>
                  <span>{idRules.length ? '✓' : '○'}</span> {t.ruleIdLength}
                </div>
                <div className={`flex items-center gap-2 text-[9px] mono font-bold uppercase tracking-tight ${idRules.combination ? 'text-green-500' : 'text-dim'}`}>
                  <span>{idRules.combination ? '✓' : '○'}</span> {t.ruleIdCombination}
                </div>
                <div className={`flex items-center gap-2 text-[9px] mono font-bold uppercase tracking-tight ${idRules.alphanumeric ? 'text-green-500' : 'text-dim'}`}>
                  <span>{idRules.alphanumeric ? '✓' : '○'}</span> {t.ruleIdAlphanumeric}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <input
                type="password"
                placeholder={t.password}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-secondary border border-theme px-4 py-4 rounded text-sm focus:border-blue-500 outline-none transition-all mono text-primary shadow-inner"
              />
              <div className="px-1 space-y-1">
                <div className={`flex items-center gap-2 text-[9px] mono font-bold uppercase tracking-tight ${pwRules.length ? 'text-green-500' : 'text-dim'}`}>
                  <span>{pwRules.length ? '✓' : '○'}</span> {t.rulePwLength}
                </div>
                <div className={`flex items-center gap-2 text-[9px] mono font-bold uppercase tracking-tight ${pwRules.number ? 'text-green-500' : 'text-dim'}`}>
                  <span>{pwRules.number ? '✓' : '○'}</span> {t.rulePwNumber}
                </div>
                <div className={`flex items-center gap-2 text-[9px] mono font-bold uppercase tracking-tight ${pwRules.special ? 'text-green-500' : 'text-dim'}`}>
                  <span>{pwRules.special ? '✓' : '○'}</span> {t.rulePwSpecial}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <input
                type="password"
                placeholder={t.confirmPassword}
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full bg-secondary border border-theme px-4 py-4 rounded text-sm focus:border-blue-500 outline-none transition-all mono text-primary shadow-inner"
              />
              {confirmPassword && (
                <div className={`px-1 flex items-center gap-2 text-[9px] mono font-bold uppercase tracking-tight ${pwRules.match ? 'text-green-500' : 'text-red-500'}`}>
                  <span>{pwRules.match ? '✓' : '×'}</span> {pwRules.match ? t.pwMatch : t.passwordMismatch}
                </div>
              )}
            </div>

            <button
              disabled={!isIdValid || !isPwValid || !pwRules.match}
              className={`w-full py-5 font-black italic tracking-widest text-sm rounded transition-all uppercase shadow-lg ${isIdValid && isPwValid && pwRules.match
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/20 active:scale-95'
                : 'bg-secondary text-dim cursor-not-allowed opacity-50'
                }`}
            >
              {t.verifyCreate}
            </button>
          </form>
          {message.text && (
            <div className={`text-center py-2 px-4 rounded border text-[10px] mono font-bold uppercase tracking-widest transition-all animate-in fade-in slide-in-from-top-2 ${message.type === 'error' ? 'bg-red-950/20 border-red-500/50 text-red-500' : 'bg-blue-950/20 border-blue-500/50 text-blue-500'
              }`}>
              {message.text}
            </div>
          )}
          <div className="text-center">
            <button onClick={() => changeScreen('login')} className="group flex items-center justify-center gap-2 text-[10px] text-dim font-bold hover:text-primary mono uppercase transition-colors">
              <span className="text-lg">←</span> {t.existingAccount}
            </button>
          </div>
        </div>
      )}

      {screen === 'dashboard' && (
        <Dashboard
          userEmail={loggedInEmail}
          isProfileComplete={isProfileComplete}
          isSubscribed={userInfo.subscribeState === '1'}
          onStartTraining={startTrainingSession}
          onEditProfile={() => changeScreen('user-info')}
          t={t}
          theme={theme}
        />
      )}

      {screen === 'admin' && (
        Number(userInfo.grade) === 1 ? (
          <Admin userEmail={loggedInEmail} t={t} theme={theme} />
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4 px-4 text-center">
            <h1 className="text-2xl font-black text-red-500 uppercase italic">{t.accessDenied}</h1>
            <p className="text-[10px] mono text-dim font-bold uppercase tracking-widest">{t.unauthorizedProtocol} (Grade: {userInfo.grade || 0})</p>
            <button onClick={() => changeScreen('dashboard')} className="text-blue-500 underline text-[10px] mono font-bold uppercase">{t.returnToBase}</button>
          </div>
        )
      )}

      {screen === 'user-info' && (
        <div className="w-full max-w-[480px] space-y-12 animate-in fade-in duration-500 flex flex-col justify-center min-h-[70vh]">
          <div className="relative text-center">
            <button
              onClick={() => changeScreen(isGuest ? 'login' : 'dashboard')}
              className="absolute left-0 top-1/2 -translate-y-1/2 group flex items-center gap-2 text-dim hover:text-primary transition-colors"
            >

              <div className="w-8 h-8 flex items-center justify-center rounded-full border border-theme group-hover:border-theme-strong">←</div>
              <span className="text-[10px] mono font-bold uppercase tracking-widest hidden sm:inline">{t.back}</span>
            </button>
            <h1 className="text-5xl font-black italic tracking-tighter leading-none uppercase">{t.bioMetricMap.split('//')[0]}</h1>
            <p className="text-[10px] text-blue-500 font-bold uppercase mt-2 tracking-widest">{t.bioMetricMap.split('//')[1] || t.bioMetricMap}</p>
          </div>
          <form onSubmit={handleUserInfoSubmit} className="space-y-8">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-secondary uppercase mono">{t.height}</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={userInfo.height === 0 ? '' : userInfo.height}
                  onChange={e => handleNumericInput((e.target as HTMLInputElement).value, 'height', 'user')}
                  className={`w-full bg-transparent border-b-2 py-2 text-2xl mono font-bold outline-none transition-colors ${validationErrors['user-height'] ? 'border-red-500 text-red-500' : 'border-theme focus:border-blue-500'}`}
                  placeholder="000.00"
                />
                {validationErrors['user-height'] === 'exceeded' && <p className="text-[9px] text-red-500 font-bold mono uppercase">{t.valueExceeded}</p>}
                {validationErrors['user-height'] === 'precision' && <p className="text-[9px] text-red-500 font-bold mono uppercase">{t.invalidPrecision}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-secondary uppercase mono">{t.weight}</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={userInfo.weight === 0 ? '' : userInfo.weight}
                  onChange={e => handleNumericInput((e.target as HTMLInputElement).value, 'weight', 'user')}
                  className={`w-full bg-transparent border-b-2 py-2 text-2xl mono font-bold outline-none transition-colors ${validationErrors['user-weight'] ? 'border-red-500 text-red-500' : 'border-theme focus:border-blue-500'}`}
                  placeholder="000.00"
                />
                {validationErrors['user-weight'] === 'exceeded' && <p className="text-[9px] text-red-500 font-bold mono uppercase">{t.valueExceeded}</p>}
                {validationErrors['user-weight'] === 'precision' && <p className="text-[9px] text-red-500 font-bold mono uppercase">{t.invalidPrecision}</p>}
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-secondary uppercase mono">{t.skeletalMuscle}</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={userInfo.skeletalMuscle === 0 ? '' : userInfo.skeletalMuscle}
                onChange={e => handleNumericInput((e.target as HTMLInputElement).value, 'skeletalMuscle', 'user')}
                className={`w-full bg-transparent border-b-2 py-2 text-2xl mono font-bold outline-none transition-colors ${validationErrors['user-skeletalMuscle'] ? 'border-red-500 text-red-500' : 'border-theme focus:border-blue-500'}`}
                placeholder="00.00"
              />
              {validationErrors['user-skeletalMuscle'] === 'exceeded' && <p className="text-[9px] text-red-500 font-bold mono uppercase">{t.valueExceeded}</p>}
              {validationErrors['user-skeletalMuscle'] === 'precision' && <p className="text-[9px] text-red-500 font-bold mono uppercase">{t.invalidPrecision}</p>}
            </div>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-secondary uppercase mono">{t.trainingGoal}</label>
                <div className="flex gap-2">
                  {(['hypertrophy', 'endurance', 'strength'] as TrainingGoal[]).map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setUserInfo({ ...userInfo, goal: g });
                        trackActivity('Profile', `Selected Goal: ${g}`);
                      }}
                      className={`flex-1 py-4 text-[10px] font-black uppercase rounded transition-all border ${userInfo.goal === g ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/20' : 'bg-transparent text-dim border-theme hover:border-theme-strong'}`}
                    >
                      {g === 'hypertrophy' ? t.hypertrophy : g === 'endurance' ? t.endurance : t.strength}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <button
              disabled={!isProfileComplete}
              className={`w-full py-5 font-black italic tracking-widest rounded shadow-xl active:scale-[0.98] uppercase transition-all ${isProfileComplete
                  ? 'bg-blue-600 text-white shadow-blue-600/20 hover:bg-blue-500'
                  : 'bg-secondary text-dim cursor-not-allowed opacity-50'
                }`}
            >
              {t.syncData}
            </button>
            {message.text && (
              <div className={`text-center py-2 px-4 rounded border text-[10px] mono font-bold uppercase tracking-widest transition-all animate-in fade-in slide-in-from-top-2 ${message.type === 'error' ? 'bg-red-950/20 border-red-500/50 text-red-500' : 'bg-blue-950/20 border-blue-500/50 text-blue-500'
                }`}>
                {message.text}
              </div>
            )}
            <button
              type="button"
              onClick={() => changeScreen(isGuest ? 'login' : 'dashboard')}
              className="w-full text-[10px] mono font-bold text-dim hover:text-secondary transition-colors uppercase tracking-[0.4em]"
            >
              {t.cancel}
            </button>
          </form>
        </div>
      )}

      {screen === 'workout-info' && (
        <div className="w-full max-w-[480px] space-y-12 animate-in fade-in duration-500 flex flex-col justify-center min-h-[70vh]">
          <div className="relative text-center">
            <button
              onClick={() => changeScreen(isGuest ? 'user-info' : 'dashboard')}
              className="absolute left-0 top-1/2 -translate-y-1/2 group flex items-center gap-2 text-dim hover:text-primary transition-colors"
            >

              <div className="w-8 h-8 flex items-center justify-center rounded-full border border-theme group-hover:border-theme-strong">←</div>
              <span className="text-[10px] mono font-bold uppercase tracking-widest hidden sm:inline">{t.back}</span>
            </button>
            <h1 className="text-5xl font-black italic tracking-tighter leading-none uppercase">LOAD CONFIG</h1>
            <p className="text-[10px] text-red-500 font-bold uppercase mt-2 tracking-widest">{t.loadConfig}</p>
          </div>
          <form onSubmit={handleWorkoutSubmit} className="space-y-8">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-secondary uppercase mono">{t.movementSelect}</label>
              <select
                value={workoutInfo.exercise}
                onChange={e => setWorkoutInfo({ ...workoutInfo, exercise: (e.target as HTMLSelectElement).value })}
                className="w-full bg-secondary border border-theme px-4 py-5 rounded text-sm focus:border-red-600 outline-none appearance-none font-black uppercase italic cursor-pointer hover:border-theme-strong transition-all text-primary"
              >
                {exercises.map(ex => (
                  <option key={ex.exerciseId} value={ex.exerciseName}>{ex.exerciseName.replace('.EXE', '')}.EXE</option>
                ))}
                {exercises.length === 0 && <option value="">NO_DATA</option>}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-secondary uppercase mono">{t.weight}</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={workoutInfo.weight === 0 ? '' : workoutInfo.weight}
                  onChange={e => handleNumericInput((e.target as HTMLInputElement).value, 'weight', 'workout')}
                  className={`w-full bg-transparent border-b-2 py-2 text-4xl mono font-bold outline-none transition-colors ${validationErrors['workout-weight'] ? 'border-red-500 text-red-500' : 'border-theme focus:border-red-600'}`}
                  placeholder="000.00"
                />
                {validationErrors['workout-weight'] === 'exceeded' && <p className="text-[9px] text-red-500 font-bold mono uppercase">{t.valueExceeded}</p>}
                {validationErrors['workout-weight'] === 'precision' && <p className="text-[9px] text-red-500 font-bold mono uppercase">{t.invalidPrecision}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-secondary uppercase mono">{t.reps}</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={workoutInfo.reps === 0 ? '' : workoutInfo.reps}
                  onChange={e => handleNumericInput((e.target as HTMLInputElement).value, 'reps', 'workout')}
                  className={`w-full bg-transparent border-b-2 py-2 text-4xl mono font-bold outline-none transition-colors ${validationErrors['workout-reps'] ? 'border-red-500 text-red-500' : 'border-theme focus:border-red-600'}`}
                  placeholder="00"
                />
                {validationErrors['workout-reps'] === 'exceeded' && <p className="text-[9px] text-red-500 font-bold mono uppercase">{t.valueExceeded.replace('999.99', '999')}</p>}
                {validationErrors['workout-reps'] === 'precision' && <p className="text-[9px] text-red-500 font-bold mono uppercase">{t.invalidPrecision.replace('2자리', '0자리')}</p>}
              </div>
            </div>
            <button className="w-full bg-red-600 text-white py-6 font-black italic tracking-widest rounded shadow-xl shadow-red-600/30 active:scale-[0.98] uppercase text-lg">
              {t.execute}
            </button>
            <button
              type="button"
              onClick={() => changeScreen(isGuest ? 'user-info' : 'dashboard')}
              className="w-full text-[10px] mono font-bold text-dim hover:text-secondary transition-colors uppercase tracking-[0.4em]"
            >
              {t.abort}
            </button>
          </form>
        </div>
      )}

      {screen === 'visualizer' && calculatedTempo && (
        <div className="flex flex-col justify-center min-h-[70vh]">
          <Visualizer
            tempo={calculatedTempo}
            reps={workoutInfo.reps}
            t={t}
            theme={theme}
            onFinish={async () => {
              trackActivity('Workout', `Finished ${workoutInfo.exercise}`);
              try {
                if (!isGuest) {
                  await fetch(`${API_BASE_URL}/workout/save`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      userId: loggedInEmail,
                      exercise: workoutInfo.exercise,
                      weight: workoutInfo.weight,
                      reps: workoutInfo.reps,
                      setCount: workoutInfo.setCount,
                      eccentric: calculatedTempo.eccentric,
                      pause: calculatedTempo.pause,
                      concentric: calculatedTempo.concentric,
                      totalDuration: calculatedTempo.totalDuration
                    })
                  });
                }
                changeScreen('workout-info');
              } catch (error) {
                console.error('Save workout failed:', error);
                changeScreen('workout-info');
              }
            }}
            onCancel={() => {
              trackActivity('Workout', `Cancelled ${workoutInfo.exercise}`);
              changeScreen('workout-info');
            }}
          />
        </div>
      )}
    </Layout>
  );
}
