import React from 'react';
import { Translation } from '../translations';

interface StatCardProps {
    label: string;
    value: string;
    unit: string;
    delta: string;
    color: string;
    onClick: () => void;
    t: Translation;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, unit, delta, color, onClick, t }) => {
    return (
        <div
            onClick={onClick}
            className="bg-secondary border border-theme rounded-lg relative overflow-hidden group hover:border-blue-500/50 hover:bg-theme transition-all cursor-pointer active:scale-[0.98] aspect-video"
        >
            <div className="absolute inset-0 p-4 sm:p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-600">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full group-hover:bg-blue-500/10 transition-colors pointer-events-none" />
                <div className="flex justify-between items-start relative z-10">
                    <span className="text-[10px] font-bold text-dim uppercase mono tracking-widest group-hover:text-blue-500/60 transition-colors">{label}</span>
                    <div className="text-[8px] mono font-bold text-blue-500/40 group-hover:text-blue-500 uppercase tracking-widest transition-colors flex items-center gap-1">
                        {t.expand} <span className="text-[12px]">→</span>
                    </div>
                </div>
                <div className="flex items-baseline gap-2 mt-4 relative z-10">
                    <span className={`text-3xl sm:text-4xl font-black italic tracking-tight transition-transform group-hover:scale-110 origin-left duration-300 ${color}`}>{value}</span>
                    <span className="text-[10px] sm:text-xs font-bold text-dim uppercase">{unit}</span>
                </div>
                <div className="mt-4 flex items-center gap-2 relative z-10">
                    <div className="h-1 flex-1 bg-theme rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-3/4 group-hover:bg-blue-400 transition-colors" />
                    </div>
                    <span className="text-[9px] font-bold text-blue-500 mono">{delta}</span>
                </div>
                <div className="h-4" />
            </div>
        </div>
    );
};

export default StatCard;
