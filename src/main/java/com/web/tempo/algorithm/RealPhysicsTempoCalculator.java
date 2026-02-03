package com.web.tempo.algorithm;

import com.web.tempo.domain.ExerciseGoal;
import com.web.tempo.domain.TempoResult;
import org.springframework.stereotype.Component;

/**
 * Senior Backend Developer expert in Sports Science algorithms.
 * Implementation of the "Real-Physics Tempo Calculation" logic.
 */
@Component
public class RealPhysicsTempoCalculator {

    /**
     * Calculates workout tempo based on real-physics constraints.
     *
     * @param goal       Exercise Goal (Hypertrophy, Strength, Endurance)
     * @param liftWeight Lift Weight (kg)
     * @param bodyWeight Body Weight (kg)
     * @param reps       Number of repetitions
     * @return TempoResult containing calculated phases and metadata
     */
    public TempoResult calculate(ExerciseGoal goal, double liftWeight, Double bodyWeight, int reps) {
        // Step A: Initialize Base Tempo (Based on Goal)
        double eccentric;
        double pause;
        double concentric;

        switch (goal) {
            case HYPERTROPHY:
                eccentric = 3.0;
                pause = 0.5;
                concentric = 1.0;
                break;
            case STRENGTH:
                eccentric = 3.0;
                pause = 1.0;
                concentric = 1.0;
                break;
            case ENDURANCE:
                eccentric = 2.0;
                pause = 0.0;
                concentric = 1.0;
                break;
            default:
                throw new IllegalArgumentException("Unknown goal: " + goal);
        }

        // Step B: Calculate Intensity Ratio
        // Note: If Body Weight is 0 or null, default Ratio to 0.8.
        double ratio = (bodyWeight == null || bodyWeight <= 0) ? 0.8 : liftWeight / bodyWeight;

        // Step C: Apply Physics Modifiers (Force-Velocity Adjustment)
        String intensityDescription;

        // 1. Eccentric Modifier (Safety Control)
        if (ratio >= 1.0) {
            eccentric += 1.0;
        }

        // 2. Pause Modifier (Momentum Kill)
        if (ratio >= 1.0) {
            pause = Math.max(pause, 1.0);
        }

        // 3. Concentric Modifier (Grinding Effect)
        if (ratio < 1.0) {
            concentric = 1.0; // Explosive
            intensityDescription = "Moderate Intensity";
        } else if (ratio < 1.3) {
            concentric = 1.5; // Heavy
            intensityDescription = "High Intensity";
        } else if (ratio < 1.6) {
            concentric = 2.5; // Very Heavy / Slow
            intensityDescription = "Very High Intensity";
        } else {
            concentric = 3.0; // Max Effort / Grinding
            intensityDescription = "Extreme Intensity";
        }

        // Step D: Final Output Calculation
        double singleRepDuration = eccentric + pause + concentric;
        double totalSetDuration = singleRepDuration * reps;

        // Generate Analysis Note
        StringBuilder noteBuilder = new StringBuilder();
        noteBuilder.append(intensityDescription)
                .append(String.format(" (%.2fx): ", ratio));

        if (ratio >= 1.6) {
            noteBuilder.append("Grinding logic applied.");
        } else if (ratio >= 1.0) {
            noteBuilder.append("Physics modifiers (Safety/Momentum) applied.");
        } else {
            noteBuilder.append("Explosive concentric phase maintained.");
        }

        return TempoResult.builder()
                .eccentric(eccentric)
                .pause(pause)
                .concentric(concentric)
                .singleRepDuration(singleRepDuration)
                .totalSetDuration(totalSetDuration)
                .analysisNote(noteBuilder.toString())
                .build();
    }
}
