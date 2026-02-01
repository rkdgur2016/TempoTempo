package com.web.tempo.mapper;

import java.sql.SQLException;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import com.web.tempo.domain.ExerciseDTO;
import com.web.tempo.primary.Logging;
import com.web.tempo.primary.WorkDiv;

@Mapper
public interface ExerciseMapper extends WorkDiv<ExerciseDTO>, Logging {

    /**
     * 전체 운동 종목 목록 조회
     */
    List<ExerciseDTO> doRetrieve(ExerciseDTO inVO) throws SQLException;

    /**
     * 종목명 중복 체크
     */
    int duplicateCheck(String exerciseName) throws SQLException;
}
