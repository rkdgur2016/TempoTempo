import React from 'react';
import { Translation } from '../translations';

interface LoginProps {
    userEmail: string;
    setUserEmail: (val: string) => void;
    password: string;
    setPassword: (val: string) => void;
    onLogin: (e: React.FormEvent) => void;
    onGuestLogin: () => void;
    onSignupRedirect: () => void;
    t: Translation;
    message: { text: string; type: 'error' | 'success' | null };
}

const Login: React.FC<LoginProps> = ({
    userEmail,
    setUserEmail,
    password,
    setPassword,
    onLogin,
    onGuestLogin,
    onSignupRedirect,
    t,
    message
}) => {
    return (
        <div className="w-full max-w-[360px] space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col justify-center min-h-[70vh]">
            <div className="text-center">
                <h1 className="text-4xl font-black italic tracking-tighter mb-1 uppercase text-primary transition-colors">{t.sysAuth.split('//')[0]}</h1>
                <p className="text-[10px] text-blue-500 font-bold uppercase mono tracking-[0.2em]">{t.login}</p>
            </div>
            <form onSubmit={onLogin} className="space-y-4">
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
                    onClick={onGuestLogin}
                    className="w-full bg-transparent border-2 border-theme hover:border-blue-500/50 text-secondary hover:text-primary py-4 font-bold italic text-[10px] rounded active:scale-95 transition-all uppercase shadow-sm tracking-[0.2em] mono"
                >
                    {t.startAsGuest}
                </button>
                <button onClick={onSignupRedirect} className="text-[10px] text-dim font-bold hover:text-primary transition-colors mono uppercase">
                    {t.newAccount}
                </button>
            </div>
        </div>
    );
};

export default Login;
