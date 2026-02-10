package com.web.tempo.mapper;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;
import org.apache.ibatis.annotations.Mapper;
import com.web.tempo.primary.Logging;

@Mapper
public interface StatsMapper extends Logging {

    /**
     * 월별 운동량(Volume) 통계 조회
     */
    List<Map<String, Object>> getMonthlyVolume(String userId) throws SQLException;

    /**
     * 주간 수행 일관성(Consistency) 통계 조회
     */
    List<Map<String, Object>> getConsistencyStats(String userId) throws SQLException;

    /**
     * 종목별 수행 정확도 데이터 조회
     */
    List<Map<String, Object>> getExerciseAccuracy(String userId) throws SQLException;

    /**
     * 날짜별 활동 빈도(Heatmap) 조회
     */
    List<Map<String, Object>> getDailyActivity(String userId) throws SQLException;
}
