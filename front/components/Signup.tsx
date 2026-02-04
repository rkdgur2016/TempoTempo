import React from 'react';
import { Translation } from '../translations';

interface SignupProps {
    userEmail: string;
    setUserEmail: (val: string) => void;
    password: string;
    setPassword: (val: string) => void;
    confirmPassword: string;
    setConfirmPassword: (val: string) => void;
    onSignup: (e: React.FormEvent) => void;
    onLoginRedirect: () => void;
    t: Translation;
    message: { text: string; type: 'error' | 'success' | null };
    idRules: { length: boolean; combination: boolean; alphanumeric: boolean };
    pwRules: { length: boolean; number: boolean; special: boolean; match: boolean };
    isIdValid: boolean;
    isPwValid: boolean;
}

const Signup: React.FC<SignupProps> = ({
    userEmail,
    setUserEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    onSignup,
    onLoginRedirect,
    t,
    message,
    idRules,
    pwRules,
    isIdValid,
    isPwValid
}) => {
    return (
        <div className="w-full max-w-[360px] space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col justify-center min-h-[70vh]">
            <div className="text-center">
                <h1 className="text-4xl font-black italic tracking-tighter mb-1 uppercase text-primary transition-colors">{t.enrollment}</h1>
                <p className="text-[10px] text-blue-500 font-bold uppercase mono tracking-[0.2em]">{t.protocolInit}</p>
            </div>
            <form onSubmit={onSignup} className="space-y-4">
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
                <button onClick={onLoginRedirect} className="group flex items-center justify-center gap-2 text-[10px] text-dim font-bold hover:text-primary mono uppercase transition-colors">
                    <span className="text-lg">←</span> {t.existingAccount}
                </button>
            </div>
        </div>
    );
};

export default Signup;
