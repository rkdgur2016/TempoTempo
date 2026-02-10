package com.web.tempo.service;

import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.web.tempo.domain.StatsDTO;
import com.web.tempo.mapper.StatsMapper;
import lombok.RequiredArgsConstructor;

@Service("StatsService")
@RequiredArgsConstructor
public class StatsService implements StatsServiceInterface {

    private final StatsMapper statsMapper;

    @Override
    public StatsDTO getVolumeStats(String userId) throws SQLException {
        log.debug("getVolumeStats() : " + userId);
        List<Map<String, Object>> rawData = statsMapper.getMonthlyVolume(userId);

        List<String> labels = new ArrayList<>();
        List<Double> values = new ArrayList<>();

        for (Map<String, Object> map : rawData) {
            labels.add(String.valueOf(map.get("label")));
            values.add(((Number) map.get("value")).doubleValue());
        }

        return StatsDTO.builder()
                .labels(labels)
                .data(values)
                .build();
    }

    @Override
    public StatsDTO getConsistencyStats(String userId) throws SQLException {
        log.debug("getConsistencyStats() : " + userId);
        List<Map<String, Object>> rawData = statsMapper.getConsistencyStats(userId);

        List<String> labels = new ArrayList<>();
        List<Double> values = new ArrayList<>();
        double totalDays = 0;

        for (Map<String, Object> map : rawData) {
            labels.add(String.valueOf(map.get("label")));
            double val = ((Number) map.get("value")).doubleValue();
            values.add(val);
            totalDays += val;
        }

        // 최근 4주 평균 주당 운동 횟수 계산
        double avgDaysPerWeek = rawData.isEmpty() ? 0 : totalDays / rawData.size();
        double ratio = (avgDaysPerWeek / 7.0) * 100; // 최대 7일 기준 비율

        return StatsDTO.builder()
                .labels(labels)
                .data(values)
                .summaryValue(String.format("%.1f", ratio))
                .delta(ratio > 50 ? "STABLE" : "LOW")
                .build();
    }

    @Override
    public StatsDTO getExerciseAccuracy(String userId) throws SQLException {
        log.debug("getExerciseAccuracy() : " + userId);
        List<Map<String, Object>> rawData = statsMapper.getExerciseAccuracy(userId);

        List<String> labels = new ArrayList<>();
        List<Double> values = new ArrayList<>();
        double totalAcc = 0;

        for (Map<String, Object> map : rawData) {
            labels.add(String.valueOf(map.get("label")));
            double val = ((Number) map.get("value")).doubleValue();
            values.add(val);
            totalAcc += val;
        }

        double avgAcc = rawData.isEmpty() ? 0 : totalAcc / rawData.size();

        return StatsDTO.builder()
                .labels(labels)
                .data(values)
                .summaryValue(String.format("%.1f", avgAcc))
                .delta(avgAcc > 90 ? "OPTIMAL" : "NEED_FOCUS")
                .build();
    }

    @Override
    public List<Map<String, Object>> getActivityHeatmap(String userId) throws SQLException {
        log.debug("getActivityHeatmap() : " + userId);
        return statsMapper.getDailyActivity(userId);
    }
}
