package com.web.tempo.algorithm;

import com.web.tempo.domain.ExerciseGoal;
import com.web.tempo.domain.TempoResult;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RealPhysicsTempoCalculatorTest {

    private final RealPhysicsTempoCalculator calculator = new RealPhysicsTempoCalculator();

    @Test
    void testHypertrophyLowIntensity() {
        // Ratio = 40/60 = 0.66 < 1.0
        TempoResult result = calculator.calculate(ExerciseGoal.HYPERTROPHY, 40, 60.0, 10);

        // Base: Ecc 3.0, Pause 0.5, Con 1.0
        // No modifiers applied
        assertEquals(3.0, result.getEccentric());
        assertEquals(0.5, result.getPause());
        assertEquals(1.0, result.getConcentric());
        assertEquals(4.5, result.getSingleRepDuration());
        assertEquals(45.0, result.getTotalSetDuration());
        assertTrue(result.getAnalysisNote().contains("Moderate Intensity"));
    }

    @Test
    void testStrengthHighIntensity() {
        // Ratio = 80/70 = 1.14 >= 1.0 and < 1.3
        TempoResult result = calculator.calculate(ExerciseGoal.STRENGTH, 80, 70.0, 5);

        // Base: Ecc 3.0, Pause 1.0, Con 1.0
        // Modifiers: Ecc +1.0 = 4.0, Pause Max(1.0, 1.0) = 1.0, Con 1.5 (Heavy)
        assertEquals(4.0, result.getEccentric());
        assertEquals(1.0, result.getPause());
        assertEquals(1.5, result.getConcentric());
        assertEquals(6.5, result.getSingleRepDuration());
        assertEquals(32.5, result.getTotalSetDuration());
        assertTrue(result.getAnalysisNote().contains("High Intensity"));
    }

    @Test
    void testVeryHighIntensity() {
        // Ratio = 100/70 = 1.42 >= 1.3 and < 1.6
        TempoResult result = calculator.calculate(ExerciseGoal.STRENGTH, 100, 70.0, 3);

        // Con should be 2.5
        assertEquals(2.5, result.getConcentric());
        assertTrue(result.getAnalysisNote().contains("Very High Intensity"));
    }

    @Test
    void testExtremeIntensity() {
        // Ratio = 120/70 = 1.71 >= 1.6
        TempoResult result = calculator.calculate(ExerciseGoal.ENDURANCE, 120, 70.0, 15);

        // Base: Ecc 2.0, Pause 0.0, Con 1.0
        // Modifiers: Ecc +1.0 = 3.0, Pause Max(0, 1.0) = 1.0, Con 3.0 (Grinding)
        assertEquals(3.0, result.getEccentric());
        assertEquals(1.0, result.getPause());
        assertEquals(3.0, result.getConcentric());
        assertEquals(7.0, result.getSingleRepDuration());
        assertTrue(result.getAnalysisNote().contains("Extreme Intensity"));
    }
}
