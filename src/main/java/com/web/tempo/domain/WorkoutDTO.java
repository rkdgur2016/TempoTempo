package com.web.tempo.domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Data
public class WorkoutDTO {

    private Long recordId; // 기록 식별자
    private String userId; // 사용자 ID
    private String exercise; // 운동 종목 (예: squat, bench)
    private Double weight; // 운동 무게 (kg)
    private Integer reps; // 반복 횟수
    private Integer setCount; // 세트 수

    // 템포 및 시간 상세 (TempoResult 연동)
    private Double eccentric; // 신장성 시간 (s)
    private Double pause; // 정지 시간 (s)
    private Double concentric; // 단축성 시간 (s)
    private Double totalDuration; // 총 세트 시간 (TUT)

    private String workoutDate; // 운동 날짜/시간

    @Override
    public String toString() {
        return "WorkoutDTO [recordId=" + recordId + ", userId=" + userId + ", exercise=" + exercise + ", weight="
                + weight + ", reps=" + reps + ", setCount=" + setCount + ", totalDuration=" + totalDuration
                + ", workoutDate=" + workoutDate + "]";
    }
}
