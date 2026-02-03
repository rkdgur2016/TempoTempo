
export type TrainingLevel = 'beginner' | 'intermediate' | 'advanced';
export type TrainingGoal = 'hypertrophy' | 'endurance' | 'strength';

export interface UserInfo {
  height: number;
  weight: number;
  skeletalMuscle: number;
  level: TrainingLevel;
  goal: TrainingGoal;
  grade?: number;
  subscribeState?: string;
}

export interface WorkoutInfo {
  exercise: string;
  weight: number;
  reps: number;
  setCount: number;
}

export interface Exercise {
  exerciseId?: number;
  exerciseName: string;
  category: string;
  intensityFactor: number;
  creatorId: string;
  createdDate?: string;
}

export interface TempoResult {
  eccentric: number;
  pause: number;
  concentric: number;
  singleRepDuration: number;
  totalDuration: number;
  analysisNote: string;
}

export type ExercisePhase = 'ready' | 'eccentric' | 'pause' | 'concentric' | 'finished';

export type Screen = 'login' | 'signup' | 'dashboard' | 'admin' | 'user-info' | 'workout-info' | 'visualizer';
