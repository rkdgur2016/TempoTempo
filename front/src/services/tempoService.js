export const calculateLocalTempo = (user, workout, intensityFactor = 1.0) => {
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

    // Apply Strict Limits
    eccentric = Math.min(eccentric, 3.0);
    pause = Math.min(pause, 1.0);
    concentric = Math.min(concentric, 2.8);

    // Step D: Final Output Calculation
    const singleRepDuration = eccentric + pause + concentric;
    const totalDuration = singleRepDuration * workout.reps;

    // Analysis Note
    let analysisNote = `${intensityDescription} (${ratio.toFixed(2)}x): `;
    if (ratio >= 1.6) analysisNote += "Grinding logic applied.";
    else if (ratio >= 1.0) analysisNote += "Physics modifiers applied.";
    else analysisNote += "Explosive concentric phase maintained.";

    // Recommendation Logic (AI Coaching)
    let recommendation = {
        type: 'optimal',
        label: 'OPTIMAL LOAD // 적정 부하',
        text: '현재 설정은 사용자의 골격근량 대비 매우 적절한 강도입니다. 이대로 진행하세요.'
    };

    if (ratio > 1.5) {
        const suggestedWeight = (workout.weight * 0.8).toFixed(1);
        recommendation = {
            type: 'danger',
            label: 'OVERLOAD WARNING // 부하 초과',
            text: `현재 근육량(SMI) 대비 부하가 너무 높습니다(${ratio.toFixed(2)}x). 부상 위험이 있으니 중량을 약 ${suggestedWeight}kg로 낮추는 것을 권장합니다.`
        };
    } else if (ratio < 0.6) {
        recommendation = {
            type: 'warning',
            label: 'UNDERLOAD DETECTED // 자극 부족',
            text: `현재 설정은 근성장에 필요한 최소 역치에 도달하지 못할 수 있습니다(${ratio.toFixed(2)}x). 중량을 늘리거나 반복 횟수를 높이세요.`
        };
    }

    return {
        eccentric,
        pause,
        concentric,
        singleRepDuration,
        totalDuration,
        analysisNote,
        recommendation
    };
};

export const fetchTempoPreview = async (goal, liftWeight, bodyWeight, reps) => {
    try {
        let url = `/api/workout/tempo-preview?goal=${goal}&liftWeight=${liftWeight}&reps=${reps}`;
        if (bodyWeight && bodyWeight > 0) {
            url += `&bodyWeight=${bodyWeight}`;
        }
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        // console.log('Tempo preview API response:', data); // Debugging log
        return data;
    } catch (error) {
        console.error('Error fetching tempo preview:', error);
        return null;
    }
};
