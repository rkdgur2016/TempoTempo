package com.web.tempo.service;

import java.sql.SQLException;
import java.util.List;
import com.web.tempo.domain.WorkoutDTO;
import com.web.tempo.primary.Logging;
import com.web.tempo.primary.WorkDiv;

public interface WorkoutServiceInterface extends WorkDiv<WorkoutDTO>, Logging {
	
    List<WorkoutDTO> doRetrieve(WorkoutDTO inVO) throws SQLException;
}
