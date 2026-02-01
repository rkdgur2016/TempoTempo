import React, { useState, useEffect } from 'react';
import { Exercise } from '../types';
import { Translation } from '../translations';

interface AdminProps {
  userEmail: string;
  t: Translation;
  theme: 'dark' | 'light';
}

const API_BASE_URL = 'http://localhost:8080';

const Admin: React.FC<AdminProps> = ({ userEmail, t }) => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [newExercise, setNewExercise] = useState({
    exerciseName: '',
    category: 'UPPER',
    intensityFactor: 1.0
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchExercises();
  }, []);

  const fetchExercises = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/exercise/list`);
      if (response.ok) {
        const data = await response.json();
        setExercises(data);
      }
    } catch (error) {
      console.error('Error fetching exercises:', error);
    }
  };

  const handleAddExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/admin/exercise/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newExercise,
          creatorId: userEmail
        })
      });

      if (response.ok) {
        setMessage(t.exerciseSaved);
        setNewExercise({ exerciseName: '', category: 'UPPER', intensityFactor: 1.0 });
        fetchExercises();
      } else {
        const err = await response.text();
        setMessage(`${t.deploymentError}: ${err}`);
      }
    } catch (error) {
      setMessage(t.networkSyncFailed);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleDeleteExercise = async (id: number) => {
    if (!window.confirm(t.deleteConfirm)) return;
    try {
      const response = await fetch(`${API_BASE_URL}/admin/exercise/delete/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        fetchExercises();
      }
    } catch (error) {
      console.error('Error deleting exercise:', error);
    }
  };

  return (
    <div className="w-full space-y-8 sm:space-y-12 animate-in fade-in slide-in-from-top-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-l-4 border-red-600 pl-6">
        <div>
          <h1 className="text-4xl sm:text-5xl font-black italic tracking-tighter uppercase leading-none text-red-600">SYSTEM COMMAND</h1>
          <p className="text-[10px] text-dim font-bold uppercase mt-2 tracking-[0.3em] mono">{t.adminCenter} // {t.authLevel}: 09</p>
        </div>
        <div className="flex gap-6">
          <div className="text-right">
            <div className="text-[9px] font-bold text-dim uppercase mono tracking-widest">{t.adminAuthStatus}</div>
            <div className="text-sm font-black text-primary uppercase italic">{userEmail}</div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          <div className="flex items-center gap-4 border-b border-red-900/20 pb-3">
            <h2 className="text-sm font-black italic uppercase tracking-widest text-dim">NEW_MOVEMENT_REGISTRY // {t.addExercise}</h2>
            <div className="h-[1px] flex-1 bg-red-900/20" />
          </div>
          
          <form onSubmit={handleAddExercise} className="space-y-6 bg-secondary p-8 rounded-2xl border border-red-900/10">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-dim uppercase mono">MOVEMENT_ID // {t.movementName}</label>
                <input
                  type="text"
                  required
                  value={newExercise.exerciseName}
                  onChange={e => setNewExercise({ ...newExercise, exerciseName: e.target.value })}
                  placeholder={t.movementPlaceholder}
                  className="w-full bg-primary/5 border border-theme rounded px-4 py-3 text-sm mono text-primary outline-none focus:border-red-600/50 transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-dim uppercase mono">ANATOMICAL_TARGET // {t.targetArea}</label>
                <select
                  value={newExercise.category}
                  onChange={e => setNewExercise({ ...newExercise, category: e.target.value })}
                  className="w-full bg-primary/5 border border-theme rounded px-4 py-3 text-sm mono text-primary outline-none focus:border-red-600/50 transition-colors appearance-none cursor-pointer"
                >
                  <option value="UPPER">{t.upperBody} (UPPER_BODY)</option>
                  <option value="LOWER">{t.lowerBody} (LOWER_BODY)</option>
                  <option value="CORE">{t.core} (CORE_STABILITY)</option>
                  <option value="FULL">{t.fullBody} (FULL_BODY)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-dim uppercase mono flex justify-between">
                <span>INTENSITY_SCALAR // {t.intensityWeight}</span>
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  min="0.1"
                  max="5.0"
                  step="0.01"
                  value={newExercise.intensityFactor}
                  onChange={e => setNewExercise({ ...newExercise, intensityFactor: parseFloat(e.target.value) || 1.0 })}
                  className="flex-1 bg-primary/5 border border-theme rounded px-4 py-3 text-sm mono text-primary outline-none focus:border-red-600/50 transition-colors"
                />
                <div className="text-red-500 font-black italic text-sm">{newExercise.intensityFactor}x</div>
              </div>
              <p className="text-[8px] mono text-dim uppercase pt-1">
                {t.intensityGuide}
              </p>
            </div>

            <button
              disabled={loading}
              className="w-full bg-red-600 text-white py-4 font-black italic uppercase tracking-[0.2em] text-xs rounded shadow-lg shadow-red-600/20 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {loading ? t.processing : `DEPLOY_MOVEMENT_NODE // ${t.deployMovement}`}
            </button>

            {message && (
              <div className="text-center py-2 px-4 rounded border border-red-500/50 bg-red-950/20 text-red-500 text-[9px] font-bold uppercase tracking-widest animate-in fade-in slide-in-from-top-2">
                {message}
              </div>
            )}
          </form>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-red-900/20 pb-3">
            <h2 className="text-sm font-black italic uppercase tracking-widest text-dim">MOVEMENT_MATRIX // {t.movementDatabase}</h2>
            <span className="text-[9px] mono font-bold text-dim uppercase">{exercises.length} {t.nodesActive}</span>
          </div>

          <div className="bg-secondary border border-red-900/10 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[9px] font-bold text-dim uppercase mono border-b border-red-900/10 bg-red-900/[0.02]">
                    <th className="p-5">{t.movementId}</th>
                    <th className="p-5">{t.categoryLabel}</th>
                    <th className="p-5 text-center">{t.intensityLabel}</th>
                    <th className="p-5 text-right">{t.managementLabel}</th>
                  </tr>
                </thead>
                <tbody className="text-[10px] mono">
                  {exercises.map((ex, i) => (
                    <tr key={i} className="border-b border-red-900/5 hover:bg-red-900/[0.03] transition-colors group">
                      <td className="p-5 font-bold text-primary/80 group-hover:text-primary transition-colors uppercase italic">{ex.exerciseName}</td>
                      <td className="p-5 text-dim">{ex.category}</td>
                      <td className="p-5 text-center">
                        <span className={`px-2 py-0.5 rounded ${ex.intensityFactor > 1.2 ? 'bg-red-900/30 text-red-500' : 'bg-blue-900/30 text-blue-500'}`}>
                          {ex.intensityFactor}x
                        </span>
                      </td>
                      <td className="p-5 text-right">
                        <button
                          onClick={() => ex.exerciseId && handleDeleteExercise(ex.exerciseId)}
                          className="text-red-900 hover:text-red-600 transition-colors uppercase font-black italic text-[9px] tracking-widest"
                        >
                          {t.delete}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {exercises.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-5 text-center text-dim italic">{t.noMovementsIndexed}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-12 border-t border-red-900/10">
        <div className="bg-red-600/5 border border-red-600/20 p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-12 h-12 rounded-2xl border border-red-600/40 flex items-center justify-center">
              <span className="text-red-600 text-2xl font-black italic">i</span>
            </div>
            <div>
              <h4 className="text-xs font-black uppercase italic text-red-600 tracking-widest">Protocol Intelligence Notice // {t.adminGuidelines}</h4>
              <p className="text-[10px] text-dim font-bold uppercase mono mt-1">{t.adminGuidelineText}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
