import React from 'react';
import { WorkoutInfo, Exercise } from '../types';
import { Translation } from '../translations';

interface WorkoutConfigProps {
    workoutInfo: WorkoutInfo;
    setWorkoutInfo: (info: WorkoutInfo) => void;
    onWorkoutSubmit: (e: React.FormEvent) => void;
    onNumericInput: (val: string, field: string, parent: 'user' | 'workout') => void;
    onCancel: () => void;
    exercises: Exercise[];
    t: Translation;
    validationErrors: Record<string, 'exceeded' | 'precision' | null>;
}

const WorkoutConfig: React.FC<WorkoutConfigProps> = ({
    workoutInfo,
    setWorkoutInfo,
    onWorkoutSubmit,
    onNumericInput,
    onCancel,
    exercises,
    t,
    validationErrors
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
                <h1 className="text-5xl font-black italic tracking-tighter leading-none uppercase">LOAD CONFIG</h1>
                <p className="text-[10px] text-red-500 font-bold uppercase mt-2 tracking-widest">{t.loadConfig}</p>
            </div>
            <form onSubmit={onWorkoutSubmit} className="space-y-8">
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
                            onChange={e => onNumericInput((e.target as HTMLInputElement).value, 'weight', 'workout')}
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
                            onChange={e => onNumericInput((e.target as HTMLInputElement).value, 'reps', 'workout')}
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
                    onClick={onCancel}
                    className="w-full text-[10px] mono font-bold text-dim hover:text-secondary transition-colors uppercase tracking-[0.4em]"
                >
                    {t.abort}
                </button>
            </form>
        </div>
    );
};

export default WorkoutConfig;
