package com.web.tempo.mapper;

import java.sql.SQLException;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import com.web.tempo.domain.WorkoutDTO;
import com.web.tempo.primary.Logging;
import com.web.tempo.primary.WorkDiv;

@Mapper
public interface WorkoutMapper extends WorkDiv<WorkoutDTO>, Logging {

    /**
     * 특정 사용자의 운동 기록 조회
     */
    List<WorkoutDTO> doRetrieve(WorkoutDTO inVO) throws SQLException;
}
