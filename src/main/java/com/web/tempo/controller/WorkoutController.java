package com.web.tempo.controller;

import java.sql.SQLException;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.web.tempo.domain.WorkoutDTO;
import com.web.tempo.primary.Logging;
import com.web.tempo.algorithm.RealPhysicsTempoCalculator;
import com.web.tempo.domain.ExerciseGoal;
import com.web.tempo.domain.TempoResult;
import com.web.tempo.service.WorkoutServiceInterface;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/workout")
@RequiredArgsConstructor
public class WorkoutController implements Logging {

    private final WorkoutServiceInterface workoutService;
    private final RealPhysicsTempoCalculator tempoCalculator;

    /**
     * 운동 기록 저장
     */
    @PostMapping("/save")
    public ResponseEntity<?> saveWorkout(@RequestBody WorkoutDTO workoutDTO) {
        log.debug("운동 기록 저장 시도 : {}", workoutDTO);
        try {
            int result = workoutService.doSave(workoutDTO);
            if (result == 1) {
                return ResponseEntity.status(HttpStatus.CREATED).body("운동 기록 저장 성공");
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("운동 기록 저장 실패");
            }
        } catch (SQLException e) {
            log.error("운동 기록 저장 중 DB 오류 발생", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("DB 오류가 발생했습니다.");
        }
    }

    /**
     * 사용자별 운동 기록 조회
     */
    @GetMapping("/history")
    public ResponseEntity<List<WorkoutDTO>> getWorkoutHistory(@RequestParam("userId") String userId) {
        log.debug("운동 기록 조회 시도 : userId = {}", userId);
        try {
            WorkoutDTO inVO = new WorkoutDTO();
            inVO.setUserId(userId);
            List<WorkoutDTO> history = workoutService.doRetrieve(inVO);
            return ResponseEntity.ok(history);
        } catch (SQLException e) {
            log.error("운동 기록 조회 중 DB 오류 발생", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * 템포 미리보기 계산
     */
    @GetMapping("/tempo-preview")
    public ResponseEntity<TempoResult> getTempoPreview(
            @RequestParam("goal") ExerciseGoal goal,
            @RequestParam("liftWeight") double liftWeight,
            @RequestParam(value = "bodyWeight", required = false) Double bodyWeight,
            @RequestParam("reps") int reps) {
        log.debug("템포 미리보기 요청: goal={}, liftWeight={}, bodyWeight={}, reps={}", goal, liftWeight, bodyWeight, reps);
        try {
            TempoResult tempoResult = tempoCalculator.calculate(goal, liftWeight, bodyWeight, reps);
            return ResponseEntity.ok(tempoResult);
        } catch (IllegalArgumentException e) {
            log.error("유효하지 않은 인자로 템포 계산 실패: {}", e.getMessage());
            return ResponseEntity.badRequest().body(null); // Return null body for bad request
        } catch (Exception e) {
            log.error("템포 미리보기 중 예상치 못한 오류 발생", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
