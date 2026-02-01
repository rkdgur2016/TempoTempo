import React, { useState } from 'react';
import StatCard from './StatCard';
import { Translation } from '../translations';

interface DashboardProps {
  onStartTraining: () => void;
  onEditProfile: () => void;
  userEmail: string;
  isProfileComplete: boolean;
  isSubscribed: boolean;
  t: Translation;
  theme: 'dark' | 'light';
}

type DetailView = 'volume' | 'consistency' | 'power' | 'history' | 'heatmap' | null;

const Dashboard: React.FC<DashboardProps> = ({ onStartTraining, onEditProfile, userEmail, isProfileComplete, isSubscribed, t }) => {
  const [activeDetail, setActiveDetail] = useState<DetailView>(null);
  const [selectedMonth, setSelectedMonth] = useState('5월');

  const renderModal = () => {
    if (!activeDetail) return null;

    const content = {
      volume: {
        title: t.volumeTitle,
        desc: t.volumeDesc,
        data: [12000, 15000, 8000, 19000, 22000, 14000, 18000, 16000, 21000, 25000, 19000, 23000],
        labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map(v => `${v}${t.monthLabel}`)
      },
      consistency: {
        title: t.consistencyTitle,
        desc: t.consistencyDesc,
        data: [98, 95, 100, 92, 99, 88, 94],
        labels: [t.squat, t.bench, t.dead, t.row, t.press, t.curl, t.pullup]
      },
      power: {
        title: t.powerTitle,
        desc: t.powerDesc,
        data: [1.1, 1.15, 1.12, 1.18, 1.25, 1.30, 1.35, 1.42],
        labels: ['23-Q1', '23-Q2', '23-Q3', '23-Q4', '24-Q1', '24-Q2', '24-Q3', t.now]
      },
      history: {
        title: t.historyTitle,
        desc: t.historyDesc,
      },
      heatmap: {
        title: t.heatmapTitle,
        desc: t.heatmapDesc,
      }
    };

    const active = content[activeDetail as keyof typeof content];

    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
        <div className="h-full w-full max-w-4xl bg-secondary border border-theme rounded-2xl sm:rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-2xl flex flex-col">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-blue-400 to-blue-600" />

          <button
            onClick={() => setActiveDetail(null)}
            className="absolute top-4 right-4 sm:top-10 sm:right-10 z-[110] group flex items-center gap-2 text-dim hover:text-primary transition-colors mono text-[10px] font-bold uppercase tracking-widest"
          >
            <span className="hidden sm:inline-block opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{t.exitAnalytics}</span>
            <div className="w-8 h-8 flex items-center justify-center rounded-full border border-theme group-hover:border-theme-strong bg-secondary/80 backdrop-blur-sm">✕</div>
          </button>

          <div className="mb-12 pr-10 sm:pr-0">
            <h2 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tighter text-primary leading-tight break-words max-w-[85%] sm:max-w-none">
              {active?.title}
            </h2>
            <p className="text-[11px] text-dim font-bold uppercase mono tracking-[0.2em] mt-3">{active?.desc}</p>
          </div>

          {['volume', 'consistency', 'power'].includes(activeDetail) ? (
            <div className="flex-1 overflow-y-auto min-h-0 custom-scrollbar pr-2 relative">
              {!isSubscribed && (
                <div className="absolute inset-0 z-20 bg-primary/60 backdrop-blur-md rounded-xl flex items-center justify-center border border-blue-500/20">
                  <div className="bg-secondary border border-blue-500/30 p-8 rounded-xl flex flex-col items-center gap-4 text-center">
                    <div className="w-12 h-12 rounded-full border border-blue-500/50 flex items-center justify-center text-blue-500 text-xl font-black">!</div>
                    <div>
                      <h3 className="text-primary font-black italic tracking-widest text-sm mb-1 uppercase">Advanced Analytics Locked</h3>
                      <p className="text-[10px] text-dim font-bold uppercase mono tracking-widest">{t.premiumRequired}</p>
                    </div>
                    <button className="mt-2 px-6 py-2 bg-blue-600 text-white text-[10px] font-black italic tracking-widest uppercase rounded-sm hover:bg-blue-500 transition-colors uppercase">{t.upgradeProtocol}</button>
                  </div>
                </div>
              )}
              <div className="hidden md:flex aspect-[3/1] max-h-[40vh] items-end gap-3 px-4">
                {(active as any).data?.map((val: number, i: number) => {
                  const max = Math.max(...(active as any).data);
                  const height = (val / max) * 100;
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
                      <div className="w-full bg-blue-500/10 rounded-t-sm relative transition-all duration-500 hover:bg-blue-500/40" style={{ height: `${height}%` }}>
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 text-[10px] mono font-bold text-blue-400 opacity-0 group-hover:opacity-100 transition-all transform group-hover:-translate-y-1">
                          {val}{activeDetail === 'consistency' ? '%' : ''}
                        </div>
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
                      </div>
                      <span className="text-[9px] mono font-bold text-dim uppercase group-hover:text-blue-500 transition-colors">{(active as any).labels[i]}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex md:hidden flex-col gap-6 px-2 pb-10">
                {(active as any).data?.map((val: number, i: number) => {
                  const max = Math.max(...(active as any).data);
                  const width = (val / max) * 100;
                  return (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between items-end">
                        <span className="text-[10px] mono font-bold text-primary uppercase">{(active as any).labels[i]}</span>
                        <span className="text-[10px] mono font-bold text-blue-500">{val}{activeDetail === 'consistency' ? '%' : ''}</span>
                      </div>
                      <div className="h-4 bg-primary/5 rounded-full overflow-hidden flex items-center p-1">
                        <div
                          className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.3)] animate-in slide-in-from-left duration-1000"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : activeDetail === 'history' ? (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex gap-2 overflow-x-auto pb-6 mb-4 custom-scrollbar shrink-0 no-scrollbar">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map(m => `${m}${t.monthLabel}`).map((m) => (
                  <button
                    key={m}
                    onClick={() => setSelectedMonth(m)}
                    className={`px-4 py-2 rounded-full border mono text-[10px] font-bold tracking-widest transition-all shrink-0 ${selectedMonth === m
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-theme text-dim hover:border-theme-strong hover:text-primary'
                      }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <div className="space-y-10 pb-10">
                  {[
                    {
                      date: '2024-05-18',
                      month: `5${t.monthLabel}`,
                      logs: [
                        { id: '82C', type: t.squat, time: t.morning + ' 08:30', stats: '100kg x 12' },
                        { id: '82B', type: t.bench, time: t.morning + ' 08:45', stats: '80kg x 10' }
                      ]
                    },
                    {
                      date: '2024-05-17',
                      month: `5${t.monthLabel}`,
                      logs: [
                        { id: '81F', type: t.dead, time: t.morning + ' 09:12', stats: '140kg x 5' },
                        { id: '81E', type: t.row, time: t.morning + ' 09:35', stats: '70kg x 12' },
                        { id: '81D', type: t.press, time: t.morning + ' 09:50', stats: '50kg x 8' }
                      ]
                    },
                    {
                      date: '2024-04-22',
                      month: `4${t.monthLabel}`,
                      logs: [
                        { id: '7FA', type: t.curl, time: t.evening + ' 18:20', stats: '35kg x 15' },
                        { id: '7F9', type: t.pullup, time: t.evening + ' 18:40', stats: t.bodyweight + ' x 12' }
                      ]
                    }
                  ]
                    .filter(group => group.month === selectedMonth)
                    .map((group, groupIdx) => (
                      <div key={groupIdx} className="space-y-4">
                        <div className="flex items-center gap-4">
                          <div className="h-[1px] flex-1 bg-theme" />
                          <span className="text-[10px] mono font-bold text-blue-500/60 uppercase tracking-[0.3em]">{group.date}</span>
                          <div className="h-[1px] w-8 bg-theme" />
                        </div>

                        <div className="space-y-3">
                          {group.logs.map((log, i) => (
                            <div key={i} className="group flex justify-between items-center p-5 bg-primary/5 border border-theme hover:border-blue-500/30 rounded-xl transition-all">
                              <div className="flex items-center gap-6">
                                <span className="text-[9px] mono font-bold text-dim">#{log.id}</span>
                                <div>
                                  <div className="text-xs font-black italic uppercase text-primary tracking-widest">{log.type} // {t.completed}</div>
                                  <div className="text-[9px] mono text-dim mt-0.5">{log.time} // {t.bioMetricMap.split('//')[1]}</div>
                                </div>
                              </div>
                              <div className="flex items-center gap-12">
                                <div className="text-right">
                                  <div className="text-[10px] font-bold text-primary mono">{log.stats}</div>
                                  <div className="text-[8px] font-bold text-blue-500 uppercase tracking-widest">TUT_SYNCED</div>
                                </div>
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                  {[
                    {
                      date: '2024-05-18',
                      month: `5${t.monthLabel}`,
                    }
                  ].filter(group => group.month === selectedMonth).length === 0 && (
                      <div className="h-40 flex flex-col items-center justify-center border border-theme rounded-2xl bg-primary/5">
                        <span className="text-[10px] mono font-bold text-dim uppercase tracking-widest">{selectedMonth}{t.noHistory}</span>
                      </div>
                    )}
                </div>
              </div>
            </div>
          ) : activeDetail === 'heatmap' ? (
            <div className="flex-1 flex flex-col gap-8 min-h-0 overflow-hidden">
              <div className="overflow-x-auto pb-4 custom-scrollbar">
                <div className="grid grid-cols-[repeat(52,minmax(12px,1fr))] gap-1 md:gap-1.5 min-w-[700px] md:min-w-0">
                  {Array.from({ length: 52 * 7 }).map((_, i) => {
                    const intensity = Math.random();
                    const bgColor = intensity > 0.9 ? 'bg-blue-400' : intensity > 0.7 ? 'bg-blue-600' : intensity > 0.4 ? 'bg-blue-900/40' : 'bg-primary/10';
                    return (
                      <div
                        key={i}
                        className={`aspect-square rounded-[1px] md:rounded-[2px] ${bgColor} hover:scale-150 hover:shadow-xl transition-all duration-300 relative group cursor-crosshair`}
                      >
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-primary text-secondary text-[8px] font-bold mono uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-10 rounded shadow-lg">
                          Day {i}: {Math.floor(intensity * 100)}% Sync
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-between items-center text-[9px] mono font-bold text-dim uppercase tracking-widest border-t border-theme pt-6 shrink-0">
                <div className="flex items-center gap-4">
                  <span>{t.lowIntensity}</span>
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 bg-primary/10 rounded-[1px]" />
                    <div className="w-2.5 h-2.5 bg-blue-900/40 rounded-[1px]" />
                    <div className="w-2.5 h-2.5 bg-blue-600 rounded-[1px]" />
                    <div className="w-2.5 h-2.5 bg-blue-400 rounded-[1px]" />
                  </div>
                  <span>{t.highIntensity}</span>
                </div>
                <span>{t.syncRatio}: 94.2% ({t.operational})</span>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    );
  };

  const handleStatClick = (id: DetailView) => {
    setActiveDetail(id);
  };

  return (
    <div className="w-full space-y-8 sm:space-y-12 animate-in fade-in duration-700 relative">
      {renderModal()}
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-l-4 border-blue-500 pl-4 sm:pl-6">
        <div>
          <h1 className="text-4xl sm:text-5xl font-black italic tracking-tighter uppercase leading-none">{t.controlCenter}</h1>
          <p className="text-[10px] text-dim font-bold uppercase mt-2 tracking-[0.3em] mono">
            Operative {userEmail.split('@')[0]} // {t.statusLine}: {isProfileComplete ? t.systemMappingComplete : t.bioMetricMappingPending}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={onEditProfile}
            className="w-full sm:w-auto border border-theme text-dim hover:text-primary px-6 py-4 font-bold tracking-widest rounded-sm transition-all uppercase text-[10px] mono"
          >
            {t.updateBio}
          </button>
          <button
            onClick={onStartTraining}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 font-black italic tracking-widest rounded-sm shadow-xl shadow-blue-600/20 active:scale-95 transition-all uppercase text-sm flex items-center justify-between gap-4"
          >
            <span>{t.startWorkout}</span>
            <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shrink-0">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </div>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {[
          { id: 'volume' as DetailView, label: t.weeklyVolume, value: '42,500', unit: 'kg', delta: '+12%', color: 'text-primary' },
          { id: 'consistency' as DetailView, label: t.consistency, value: '98.4', unit: '%', delta: 'STABLE', color: 'text-blue-500' },
          { id: 'power' as DetailView, label: t.performanceIndex, value: '1.42', unit: 'ratio', delta: 'UP', color: 'text-primary' }
        ].map((stat, i) => (
          <StatCard
            key={i}
            {...stat}
            onClick={() => handleStatClick(stat.id)}
            t={t}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-8 relative">
        {!isSubscribed && (
          <div className="absolute inset-0 z-10 bg-primary/40 backdrop-blur-[2px] rounded-2xl flex items-center justify-center border border-theme">
             <div className="bg-secondary border border-blue-500/30 p-8 rounded-xl flex flex-col items-center gap-4 text-center">
                <div className="w-12 h-12 rounded-full border border-blue-500/50 flex items-center justify-center text-blue-500 text-xl font-black">!</div>
                <div>
                  <h3 className="text-primary font-black italic tracking-widest text-sm mb-1 uppercase">Advanced Analytics Locked</h3>
                  <p className="text-[10px] text-dim font-bold uppercase mono tracking-widest">{t.analyticsUpgradeReq}</p>
                </div>
                <button className="mt-2 px-6 py-2 bg-blue-600 text-white text-[10px] font-black italic tracking-widest uppercase rounded-sm hover:bg-blue-500 transition-colors uppercase">{t.upgradeProtocol}</button>
             </div>
          </div>
        )}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-theme pb-2">
            <h2 className="text-sm font-black italic uppercase tracking-widest">{t.recentSessions}</h2>
            <button
              onClick={() => setActiveDetail('history')}
              className="text-[9px] font-bold text-blue-500 hover:text-blue-400 uppercase mono tracking-widest"
            >
              {t.viewAllLogs}
            </button>
          </div>
          <div className="space-y-3">
            {[
              { type: t.squat, date: '2024-05-18', reps: '12 x 4', status: t.optimalTempo },
              { type: t.bench, date: '2024-05-17', reps: '10 x 3', status: t.intensityUp },
              { type: t.dead, date: '2024-05-15', reps: '5 x 5', status: t.optimalTempo }
            ].map((log, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-secondary border border-theme hover:bg-theme transition-colors rounded">
                <div className="flex items-center gap-4">
                  <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                  <div>
                    <div className="text-xs font-black italic uppercase tracking-wider">{log.type}</div>
                    <div className="text-[9px] font-bold text-dim mono">{log.date}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold text-primary mono">{log.reps}</div>
                  <div className="text-[9px] font-bold text-blue-500 uppercase">{log.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-theme pb-2">
            <h2 className="text-sm font-black italic uppercase tracking-widest">{t.trainingHeatmap}</h2>
            <button
              onClick={() => setActiveDetail('heatmap')}
              className="text-[9px] font-bold text-blue-500 hover:text-blue-400 uppercase mono tracking-widest"
            >
              {t.expandActivity}
            </button>
          </div>
          <div className="bg-secondary border border-theme p-4 sm:p-8 aspect-video rounded-lg flex flex-col items-center justify-center relative overflow-hidden group">
            <div className="grid grid-cols-7 gap-1 w-full h-full opacity-20 group-hover:opacity-40 transition-opacity">
              {Array.from({ length: 49 }).map((_, i) => (
                <div key={i} className={`rounded-sm ${Math.random() > 0.7 ? 'bg-blue-500' : 'bg-primary/5'}`} />
              ))}
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
              <span className="text-[10px] font-black italic tracking-[0.3em] sm:tracking-[0.5em] text-primary/50 uppercase">{t.syncPending}</span>
              <div className="w-24 sm:w-32 h-[1px] bg-blue-500/30 mt-2" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
