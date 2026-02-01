package com.web.tempo.service;

import java.sql.SQLException;
import java.util.List;
import com.web.tempo.domain.ExerciseDTO;
import com.web.tempo.primary.Logging;
import com.web.tempo.primary.WorkDiv;

public interface ExerciseServiceInterface extends WorkDiv<ExerciseDTO>, Logging {
    List<ExerciseDTO> doRetrieve(ExerciseDTO inVO) throws SQLException;

    boolean isDuplicate(String exerciseName) throws SQLException;
}
