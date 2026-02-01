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
public class ExerciseDTO {
    private Integer exerciseId; // 종목 식별자
    private String exerciseName; // 종목명 (예: SQUAT.EXE)
    private String category; // 카테고리 (UPPER, LOWER 등)
    private Double intensityFactor; // 강도 가중치 (1.0 기준)
    private String creatorId; // 생성자 ID
    private String createdDate; // 생성 일시

    @Override
    public String toString() {
        return "ExerciseDTO [exerciseId=" + exerciseId + ", exerciseName=" + exerciseName + ", category=" + category
                + "]";
    }
}
