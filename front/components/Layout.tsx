
import React from 'react';

import { Translation, Language } from '../translations';

interface LayoutProps {
  children: React.ReactNode;
  userEmail?: string;
  onLogout?: () => void;
  onNavigate?: (screen: any) => void;
  currentScreen?: string;
  grade?: number;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  theme: 'dark' | 'light';
  onThemeChange: (theme: 'dark' | 'light') => void;
  t: Translation;
  isGuest?: boolean;
}


const Layout: React.FC<LayoutProps> = ({
  children, userEmail, onLogout, onNavigate, currentScreen, grade,
  language, onLanguageChange, theme, onThemeChange, t, isGuest
}) => {

  // 사용자의 요청에 따라 오직 DB의 grade 데이터가 1인 경우에만 어드민으로 판단
  const isAdmin = Number(grade) === 1;

  return (
    <div className={`min-h-screen flex flex-col bg-primary text-primary transition-colors duration-300`}>
      <header className="h-[64px] border-b border-theme flex items-center justify-between px-6 shrink-0 z-50 bg-header-bg backdrop-blur-md sticky top-0">
        <div
          onClick={() => {
            if (isGuest) {
              onNavigate?.('user-info');
            } else if (userEmail) {
              onNavigate?.('dashboard');
            } else {
              onNavigate?.('login');
            }
          }}
          className="text-2xl font-black italic tracking-tighter uppercase leading-none cursor-pointer group"
        >
          {t.logoMain}<span className="text-blue-500 group-hover:text-blue-400 transition-colors">{t.logoSub}</span>
        </div>


        {userEmail && !['login', 'signup'].includes(currentScreen || '') && (
          <nav className="flex items-center gap-4 sm:gap-8 overflow-x-auto no-scrollbar py-2">
            {!isGuest && (
              <button
                onClick={() => onNavigate?.('dashboard')}
                className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-widest transition-colors whitespace-nowrap ${currentScreen === 'dashboard' ? 'text-blue-500' : 'text-secondary hover:text-primary'}`}
              >
                {t.dashboard}
              </button>
            )}

            <button
              onClick={() => onNavigate?.('user-info')}
              className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-widest transition-colors whitespace-nowrap ${['user-info', 'workout-info', 'visualizer'].includes(currentScreen || '') ? 'text-blue-500' : 'text-secondary hover:text-primary'}`}
            >
              {t.workout}
            </button>
            {isAdmin && (
              <button
                onClick={() => onNavigate?.('admin')}
                className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-widest transition-colors whitespace-nowrap ${currentScreen === 'admin' ? 'text-red-500' : 'text-secondary hover:text-red-400'}`}
              >
                {t.admin}
              </button>
            )}
          </nav>
        )}

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Global Controls */}
          <div className="flex items-center gap-1 border border-theme rounded-full p-1 bg-secondary/50">
            <button
              onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
              className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-primary transition-colors text-[12px]"
              title="Toggle Theme"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <div className="w-[1px] h-3 bg-theme" />
            <button
              onClick={() => onLanguageChange(language === 'ko' ? 'en' : 'ko')}
              className="px-2 h-7 flex items-center justify-center rounded-full hover:bg-primary transition-colors text-[8px] font-black mono tracking-tighter"
              title="Change Language"
            >
              {language.toUpperCase()}
            </button>
          </div>

          {userEmail && !['login', 'signup'].includes(currentScreen || '') && (
            <>
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-[10px] uppercase text-dim font-bold mono leading-none mb-1">{t.statusLine}</span>
                <span className="text-[10px] uppercase text-secondary font-bold mono leading-none">{userEmail}</span>
              </div>
              <button
                onClick={onLogout}
                className="w-8 h-8 flex items-center justify-center rounded border border-theme-strong hover:border-red-500 hover:text-red-500 transition-colors"
                title="Logout"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              </button>
            </>
          )}
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center p-4 sm:p-6 w-full max-w-7xl mx-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;
