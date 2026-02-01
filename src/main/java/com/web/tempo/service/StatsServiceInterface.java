package com.web.tempo.service;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;
import com.web.tempo.domain.StatsDTO;
import com.web.tempo.primary.Logging;

public interface StatsServiceInterface extends Logging {

    /**
     * 월별 볼륨 통계 (StatsDTO 형식)
     */
    StatsDTO getVolumeStats(String userId) throws SQLException;

    /**
     * 날짜별 활동 히트맵 데이터
     */
    List<Map<String, Object>> getActivityHeatmap(String userId) throws SQLException;
}
