
import { UserInfo, WorkoutInfo, TempoResult } from '../types';

export const calculateTempo = (user: UserInfo, workout: WorkoutInfo, intensityFactor: number = 1.0): TempoResult => {
  const baseTUTMap = {
    hypertrophy: 45,
    endurance: 65,
    strength: 25
  };

  const baseTUT = baseTUTMap[user.goal];
  const muscleRatio = user.skeletalMuscle / user.weight;

  let muscleFactor = 1.0;
  if (muscleRatio < 0.35) muscleFactor = 1.1;
  else if (muscleRatio < 0.45) muscleFactor = 1.0;
  else muscleFactor = 0.9;

  let weightFactor = 1.0;
  if (workout.weight < 0.6 * user.weight) weightFactor = 1.1;
  else if (workout.weight < 0.85 * user.weight) weightFactor = 1.0;
  else weightFactor = 0.85;

  const finalTUT = baseTUT * muscleFactor * weightFactor * intensityFactor;
  const timePerRep = finalTUT / workout.reps;

  return {
    eccentric: timePerRep * 0.5,
    pause: timePerRep * 0.15,
    concentric: timePerRep * 0.35,
    timePerRep,
    totalDuration: finalTUT
  };
};
