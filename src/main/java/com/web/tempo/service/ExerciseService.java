package com.web.tempo.service;

import java.sql.SQLException;
import java.util.List;
import org.springframework.stereotype.Service;
import com.web.tempo.domain.ExerciseDTO;
import com.web.tempo.mapper.ExerciseMapper;
import lombok.RequiredArgsConstructor;

@Service("ExerciseService")
@RequiredArgsConstructor
public class ExerciseService implements ExerciseServiceInterface {

    private final ExerciseMapper exerciseMapper;

    @Override
    public int doUpdate(ExerciseDTO inVO) throws SQLException {
        return exerciseMapper.doUpdate(inVO);
    }

    @Override
    public int doDelete(ExerciseDTO inVO) throws SQLException {
        return exerciseMapper.doDelete(inVO);
    }

    @Override
    public int doSave(ExerciseDTO inVO) throws SQLException {
        return exerciseMapper.doSave(inVO);
    }

    @Override
    public ExerciseDTO doSelectOne(ExerciseDTO inVO) throws SQLException, NullPointerException {
        return exerciseMapper.doSelectOne(inVO);
    }

    @Override
    public List<ExerciseDTO> doRetrieve(ExerciseDTO inVO) throws SQLException {
        return exerciseMapper.doRetrieve(inVO);
    }

    @Override
    public boolean isDuplicate(String exerciseName) throws SQLException {
        return exerciseMapper.duplicateCheck(exerciseName) > 0;
    }
}
