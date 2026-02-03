
import { UserInfo, WorkoutInfo, TempoResult } from '../types';

export const calculateTempo = (user: UserInfo, workout: WorkoutInfo, intensityFactor: number = 1.0): TempoResult => {
  // Step A: Initialize Base Tempo (Based on Goal)
  let eccentric = 0;
  let pause = 0;
  let concentric = 0;

  switch (user.goal) {
    case 'hypertrophy':
      eccentric = 3.0;
      pause = 0.5;
      concentric = 1.0;
      break;
    case 'strength':
      eccentric = 3.0;
      pause = 1.0;
      concentric = 1.0;
      break;
    case 'endurance':
      eccentric = 2.0;
      pause = 0.0;
      concentric = 1.0;
      break;
  }

  // Step B: Calculate Body Balance & Effective Load (SMI-based)
  const heightInMeters = user.height / 100;
  // SMI (Skeletal Muscle Index): Standard athletic male SMI is around 10.0
  const smi = (heightInMeters > 0) ? user.skeletalMuscle / (heightInMeters * heightInMeters) : 0;

  const standardSmi = 10.0;
  const actualRatio = (!user.weight || user.weight <= 0) ? 0.8 : workout.weight / user.weight;

  // Relative Power: If SMI is 12, power is 1.2x (weight feels lighter)
  const relativePower = (smi > 0) ? (smi / standardSmi) : 1.0;

  // Effective Ratio: Perceived load based on body balance
  const ratio = actualRatio / relativePower;

  // Step C: Apply Physics Modifiers (Based on Effective Ratio)
  let intensityDescription = "";

  // 1. Eccentric Modifier (Safety Control) - Based on Perceived Intensity
  if (ratio >= 1.0) eccentric += 1.0;

  // 2. Pause Modifier (Momentum Kill)
  if (ratio >= 1.0) pause = Math.max(pause, 1.0);

  // 3. Concentric Modifier (Grinding Effect)
  if (ratio < 1.0) {
    concentric = 1.0;
    intensityDescription = "Moderate Intensity";
  } else if (ratio < 1.3) {
    concentric = 1.5;
    intensityDescription = "High Intensity";
  } else if (ratio < 1.6) {
    concentric = 2.5;
    intensityDescription = "Very High Intensity";
  } else {
    concentric = 3.0;
    intensityDescription = "Extreme Intensity";
  }

  // Apply Industry intensityFactor (mostly for different exercises)
  eccentric *= intensityFactor;
  pause *= intensityFactor;
  concentric *= intensityFactor;

  // Step D: Final Output Calculation
  const singleRepDuration = eccentric + pause + concentric;
  const totalDuration = singleRepDuration * workout.reps;

  // Analysis Note
  let analysisNote = `${intensityDescription} (${ratio.toFixed(2)}x): `;
  if (ratio >= 1.6) analysisNote += "Grinding logic applied.";
  else if (ratio >= 1.0) analysisNote += "Physics modifiers applied.";
  else analysisNote += "Explosive concentric phase maintained.";

  return {
    eccentric,
    pause,
    concentric,
    singleRepDuration,
    totalDuration,
    analysisNote
  };
};
