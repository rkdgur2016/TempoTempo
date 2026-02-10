package com.web.tempo.controller;

import java.sql.SQLException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.web.tempo.domain.UserDTO;
import com.web.tempo.primary.Logging;
import com.web.tempo.service.UserServiceInterface;

import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController implements Logging {

	private final UserServiceInterface userServiceInterface;
	private final PasswordEncoder passwordEncoder;

	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody UserDTO user,
			HttpSession session) throws SQLException {
		log.debug("로그인 시도 - ID: {}, 비번입력여부: {}", user.getUserId(),
				(user.getPassword() != null && !user.getPassword().isEmpty()));

		try {
			UserDTO outVO = userServiceInterface.getLogin(user);

			if (outVO != null) {
				log.debug("DB 사용자 조회 성공 - ID: {}, DB비번(해시)존재여부: {}", outVO.getUserId(),
						(outVO.getPassword() != null && !outVO.getPassword().isEmpty()));

				boolean isMatch = passwordEncoder.matches(user.getPassword(), outVO.getPassword());
				log.debug("비밀번호 대조 결과: {}", isMatch);

				if (isMatch) {
					session.setAttribute("user", outVO);
					log.debug("로그인 성공 : {}", outVO.getUserId());
					return ResponseEntity.ok(outVO);
				} else {
					log.warn("비밀번호 불일치 - ID: {}", user.getUserId());
					return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
							.body("아이디 또는 비밀번호가 올바르지 않습니다.");
				}
			} else {
				log.warn("사용자를 찾을 수 없음 - ID: {}", user.getUserId());
				return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
						.body("아이디 또는 비밀번호가 올바르지 않습니다.");
			}
		} catch (Exception e) {
			log.error("로그인 중 오류 발생", e);
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body("서버 오류가 발생했습니다.");
		}
	}

	@GetMapping("/duplicationCheck")
	public ResponseEntity<Boolean> duplicateCheck(@RequestParam("userId") String userId) {
		log.debug("userId : {}", userId);

		if (userId == null || userId.isBlank()) {
			return ResponseEntity.badRequest().body(true);
		}

		try {
			boolean exists = userServiceInterface.duplicateCheck(userId) > 0;
			return ResponseEntity.ok(exists);
		} catch (Exception e) {
			log.error("중복 체크 실패: {}", userId, e);
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(true);
		}
	}

	@PostMapping("/register")
	public ResponseEntity<String> register(@RequestBody UserDTO user) {
		log.debug("회원가입 시도 : {}", user);

		try {
			// 아이디 중복 체크 추가
			if (userServiceInterface.duplicateCheck(user.getUserId()) > 0) {
				return ResponseEntity.status(HttpStatus.CONFLICT).body("이미 사용 중인 아이디입니다.");
			}

			if (user.getPassword() == null || user.getPassword().isEmpty()) {
				return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("비밀번호는 필수 입력 항목입니다.");
			}

			String hashPwd = passwordEncoder.encode(user.getPassword());
			user.setPassword(hashPwd);
			int result = userServiceInterface.doRegister(user);

			if (result == 1) {
				return ResponseEntity.status(HttpStatus.CREATED).body("계정 생성 성공");
			} else {
				return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("계정 생성 실패");
			}
		} catch (Exception e) {
			log.error("회원가입 중 오류 발생", e);
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
					.body("서버 오류가 발생했습니다: " + e.getMessage());
		}
	}

	/**
	 * Bio Data (키, 몸무게 등) 업데이트 API
	 */
	@PostMapping("/updateBioData")
	public ResponseEntity<String> updateBio(@RequestBody UserDTO user) throws SQLException {
		log.debug("Bio Data 업데이트 시도 : {}", user);

		int result = userServiceInterface.doUpdate(user);

		if (result == 1) {
			return ResponseEntity.ok("정보 업데이트 성공");
		} else {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("정보 업데이트 실패");
		}
	}

	@GetMapping("/logout")
	public ResponseEntity<Void> logout(HttpSession session) {
		if (session != null) {
			session.invalidate();
		}
		return ResponseEntity.noContent().build();
	}
}
