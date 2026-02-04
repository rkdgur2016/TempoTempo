import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Visualizer from './components/Visualizer';
import Admin from './components/Admin';
import Login from './components/Login';
import Signup from './components/Signup';
import UserInfoForm from './components/UserInfoForm';
import WorkoutConfig from './components/WorkoutConfig';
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
        <Login
          userEmail={userEmail}
          setUserEmail={setUserEmail}
          password={password}
          setPassword={setPassword}
          onLogin={handleLogin}
          onGuestLogin={handleGuestLogin}
          onSignupRedirect={() => changeScreen('signup')}
          t={t}
          message={message}
        />
      )}

      {screen === 'signup' && (
        <Signup
          userEmail={userEmail}
          setUserEmail={setUserEmail}
          password={password}
          setPassword={setPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          onSignup={handleSignup}
          onLoginRedirect={() => changeScreen('login')}
          t={t}
          message={message}
          idRules={idRules}
          pwRules={pwRules}
          isIdValid={isIdValid}
          isPwValid={isPwValid}
        />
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
        <UserInfoForm
          userInfo={userInfo}
          onUserInfoSubmit={handleUserInfoSubmit}
          onNumericInput={handleNumericInput}
          onGoalChange={(goal) => setUserInfo({ ...userInfo, goal })}
          onCancel={() => changeScreen(isGuest ? 'login' : 'dashboard')}
          t={t}
          validationErrors={validationErrors}
          isProfileComplete={isProfileComplete}
          message={message}
        />
      )}

      {screen === 'workout-info' && (
        <WorkoutConfig
          workoutInfo={workoutInfo}
          setWorkoutInfo={setWorkoutInfo}
          onWorkoutSubmit={handleWorkoutSubmit}
          onNumericInput={handleNumericInput}
          onCancel={() => changeScreen(isGuest ? 'user-info' : 'dashboard')}
          exercises={exercises}
          t={t}
          validationErrors={validationErrors}
        />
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
