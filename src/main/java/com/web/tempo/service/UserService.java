package com.web.tempo.service;

import java.sql.SQLException;

import org.springframework.stereotype.Service;

import com.web.tempo.domain.UserDTO;
import com.web.tempo.mapper.UserMapper;

import lombok.RequiredArgsConstructor;

@Service("UserService")
@RequiredArgsConstructor
public class UserService implements UserServiceInterface {

	public final UserMapper userMapper;

	@Override
	public int doUpdate(UserDTO inVO) throws SQLException {
		return userMapper.doUpdate(inVO);
	}

	@Override
	public int doDelete(UserDTO inVO) throws SQLException {
		return userMapper.doDelete(inVO);
	}

	@Override
	public int doSave(UserDTO inVO) throws SQLException {
		return userMapper.doSave(inVO);
	}

	@Override
	public UserDTO doSelectOne(UserDTO inVO) throws SQLException, NullPointerException {
		return userMapper.doSelectOne(inVO);
	}

	@Override
	public UserDTO getLogin(UserDTO user) throws SQLException {
		return userMapper.getLogin(user);
	}

	@Override
	public int duplicateCheck(String userId) throws SQLException {
		return userMapper.duplicateCheck(userId);
	}

	@Override
	public int doRegister(UserDTO user) throws SQLException {
		return userMapper.doRegister(user);
	}

}
