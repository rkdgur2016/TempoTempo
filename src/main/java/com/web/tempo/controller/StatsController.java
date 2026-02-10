package com.web.tempo.controller;

import java.sql.SQLException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.web.tempo.primary.Logging;
import com.web.tempo.service.StatsServiceInterface;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
public class StatsController implements Logging {

    private final StatsServiceInterface statsService;

    /**
     * 월별 볼륨 통계 조회
     */
    @GetMapping("/volume")
    public ResponseEntity<?> getVolumeStats(@RequestParam("userId") String userId) {
        try {
            return ResponseEntity.ok(statsService.getVolumeStats(userId));
        } catch (SQLException e) {
            log.error("볼륨 통계 조회 중 오류", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * 수행 일관성 통계 조회
     */
    @GetMapping("/consistency")
    public ResponseEntity<?> getConsistencyStats(@RequestParam("userId") String userId) {
        try {
            return ResponseEntity.ok(statsService.getConsistencyStats(userId));
        } catch (SQLException e) {
            log.error("일관성 통계 조회 중 오류", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * 종목별 수행 정확도 조회
     */
    @GetMapping("/accuracy")
    public ResponseEntity<?> getExerciseAccuracy(@RequestParam("userId") String userId) {
        try {
            return ResponseEntity.ok(statsService.getExerciseAccuracy(userId));
        } catch (SQLException e) {
            log.error("정확도 통계 조회 중 오류", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * 히트맵 데이터 조회
     */
    @GetMapping("/heatmap")
    public ResponseEntity<?> getHeatmapData(@RequestParam("userId") String userId) {
        try {
            return ResponseEntity.ok(statsService.getActivityHeatmap(userId));
        } catch (SQLException e) {
            log.error("히트맵 조회 중 오류", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
