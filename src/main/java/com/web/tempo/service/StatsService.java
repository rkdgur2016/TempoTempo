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
    public List<Map<String, Object>> getActivityHeatmap(String userId) throws SQLException {
        log.debug("getActivityHeatmap() : " + userId);
        return statsMapper.getDailyActivity(userId);
    }
}
