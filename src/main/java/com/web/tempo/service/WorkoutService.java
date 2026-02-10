package com.web.tempo.service;

import java.sql.SQLException;
import java.util.List;
import org.springframework.stereotype.Service;
import com.web.tempo.domain.WorkoutDTO;
import com.web.tempo.mapper.WorkoutMapper;
import lombok.RequiredArgsConstructor;

@Service("WorkoutService")
@RequiredArgsConstructor
public class WorkoutService implements WorkoutServiceInterface {

    private final WorkoutMapper workoutMapper;

    @Override
    public int doUpdate(WorkoutDTO inVO) throws SQLException {
        log.debug("doUpdate() : " + inVO);
        return workoutMapper.doUpdate(inVO);
    }

    @Override
    public int doDelete(WorkoutDTO inVO) throws SQLException {
        log.debug("doDelete() : " + inVO);
        return workoutMapper.doDelete(inVO);
    }

    @Override
    public int doSave(WorkoutDTO inVO) throws SQLException {
        log.debug("doSave() : " + inVO);
        return workoutMapper.doSave(inVO);
    }

    @Override
    public WorkoutDTO doSelectOne(WorkoutDTO inVO) throws SQLException, NullPointerException {
        return workoutMapper.doSelectOne(inVO);
    }

    @Override
    public List<WorkoutDTO> doRetrieve(WorkoutDTO inVO) throws SQLException {
        return workoutMapper.doRetrieve(inVO);
    }
}
