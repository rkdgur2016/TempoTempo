package com.web.tempo.controller;

import java.sql.SQLException;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.web.tempo.domain.ExerciseDTO;
import com.web.tempo.primary.Logging;
import com.web.tempo.service.ExerciseServiceInterface;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/exercise")
@RequiredArgsConstructor
public class ExerciseController implements Logging {

    private final ExerciseServiceInterface exerciseService;

    /**
     * 운동 종목 신규 등록
     */
    @PostMapping("/save")
    public ResponseEntity<?> saveExercise(@RequestBody ExerciseDTO exerciseDTO) {
        log.debug("종목 등록 시도 : {}", exerciseDTO);
        try {
            if (exerciseService.isDuplicate(exerciseDTO.getExerciseName())) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body("이미 존재하는 종목명입니다.");
            }
            int result = exerciseService.doSave(exerciseDTO);
            return result == 1
                    ? ResponseEntity.status(HttpStatus.CREATED).body("종목 등록 성공")
                    : ResponseEntity.status(HttpStatus.BAD_REQUEST).body("종목 등록 실패");
        } catch (SQLException e) {
            log.error("종목 저장 중 오류", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * 전체 종목 조회
     */
    @GetMapping("/list")
    public ResponseEntity<List<ExerciseDTO>> getExerciseList(
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "search", required = false) String search) {
        try {
            ExerciseDTO searchVO = new ExerciseDTO();
            if (category != null && !category.isEmpty()) {
                searchVO.setCategory(category);
            }
            if (search != null && !search.isEmpty()) {
                searchVO.setExerciseName(search); // Reuse exerciseName for search query
            }
            return ResponseEntity.ok(exerciseService.doRetrieve(searchVO));
        } catch (SQLException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * 종목 정보 수정
     */
    @PutMapping("/update")
    public ResponseEntity<?> updateExercise(@RequestBody ExerciseDTO exerciseDTO) {
        try {
            int result = exerciseService.doUpdate(exerciseDTO);
            return result == 1 ? ResponseEntity.ok("수정 완료") : ResponseEntity.badRequest().build();
        } catch (SQLException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * 종목 삭제
     */
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteExercise(@PathVariable("id") Integer id) {
        try {
            ExerciseDTO inVO = new ExerciseDTO();
            inVO.setExerciseId(id);
            int result = exerciseService.doDelete(inVO);
            return result == 1 ? ResponseEntity.ok("삭제 완료") : ResponseEntity.badRequest().build();
        } catch (SQLException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
