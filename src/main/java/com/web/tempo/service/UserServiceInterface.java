package com.web.tempo.service;

import java.sql.SQLException;

import com.web.tempo.domain.UserDTO;
import com.web.tempo.primary.Logging;
import com.web.tempo.primary.WorkDiv;

public interface UserServiceInterface extends WorkDiv<UserDTO>, Logging {

	UserDTO getLogin(UserDTO user) throws SQLException;

	int duplicateCheck(String userId) throws SQLException;

	int doRegister(UserDTO user) throws SQLException;
}
