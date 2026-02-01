package com.web.tempo.mapper;

import java.sql.SQLException;

import org.apache.ibatis.annotations.Mapper;

import com.web.tempo.domain.UserDTO;
import com.web.tempo.primary.Logging;
import com.web.tempo.primary.WorkDiv;

@Mapper
public interface UserMapper extends WorkDiv<UserDTO>, Logging {

    UserDTO getLogin(UserDTO user) throws SQLException;

    int duplicateCheck(String userId) throws SQLException;
    
    int doRegister(UserDTO user) throws SQLException;
}
    