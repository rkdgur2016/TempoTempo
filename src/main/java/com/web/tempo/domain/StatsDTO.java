package com.web.tempo.domain;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StatsDTO {
    // 그래프용 라벨 (JAN, FEB / SQUAT, BENCH 등)
    private List<String> labels;

    // 그래프용 수치 데이터
    private List<Double> data;

    // 요약 정보 (StatCard용)
    private String summaryValue;
    private String delta;
}
