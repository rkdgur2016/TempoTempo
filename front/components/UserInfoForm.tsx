import React from 'react';
import { UserInfo, TrainingGoal } from '../types';
import { Translation } from '../translations';

interface UserInfoFormProps {
    userInfo: UserInfo;
    onUserInfoSubmit: (e: React.FormEvent) => void;
    onNumericInput: (val: string, field: string, parent: 'user' | 'workout') => void;
    onGoalChange: (goal: TrainingGoal) => void;
    onCancel: () => void;
    t: Translation;
    validationErrors: Record<string, 'exceeded' | 'precision' | null>;
    isProfileComplete: boolean;
    message: { text: string; type: 'error' | 'success' | null };
}

const UserInfoForm: React.FC<UserInfoFormProps> = ({
    userInfo,
    onUserInfoSubmit,
    onNumericInput,
    onGoalChange,
    onCancel,
    t,
    validationErrors,
    isProfileComplete,
    message
}) => {
    return (
        <div className="w-full max-w-[480px] space-y-12 animate-in fade-in duration-500 flex flex-col justify-center min-h-[70vh]">
            <div className="relative text-center">
                <button
                    onClick={onCancel}
                    className="absolute left-0 top-1/2 -translate-y-1/2 group flex items-center gap-2 text-dim hover:text-primary transition-colors"
                >
                    <div className="w-8 h-8 flex items-center justify-center rounded-full border border-theme group-hover:border-theme-strong">←</div>
                    <span className="text-[10px] mono font-bold uppercase tracking-widest hidden sm:inline">{t.back}</span>
                </button>
                <h1 className="text-5xl font-black italic tracking-tighter leading-none uppercase">{t.bioMetricMap.split('//')[0]}</h1>
                <p className="text-[10px] text-blue-500 font-bold uppercase mt-2 tracking-widest">{t.bioMetricMap.split('//')[1] || t.bioMetricMap}</p>
            </div>
            <form onSubmit={onUserInfoSubmit} className="space-y-8">
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-secondary uppercase mono">{t.height}</label>
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={userInfo.height === 0 ? '' : userInfo.height}
                            onChange={e => onNumericInput((e.target as HTMLInputElement).value, 'height', 'user')}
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
                            onChange={e => onNumericInput((e.target as HTMLInputElement).value, 'weight', 'user')}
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
                        onChange={e => onNumericInput((e.target as HTMLInputElement).value, 'skeletalMuscle', 'user')}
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
                                    onClick={() => onGoalChange(g)}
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
                    onClick={onCancel}
                    className="w-full text-[10px] mono font-bold text-dim hover:text-secondary transition-colors uppercase tracking-[0.4em]"
                >
                    {t.cancel}
                </button>
            </form>
        </div>
    );
};

export default UserInfoForm;
