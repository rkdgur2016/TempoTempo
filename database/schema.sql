-- MariaDB Table Definitions for TempoTempo (CamelCase Applied)

-- 기존 테이블 삭제
DROP TABLE IF EXISTS workoutRecords;
DROP TABLE IF EXISTS exercises;
DROP TABLE IF EXISTS users;

-- 1. 사용자 테이블 (users)
CREATE TABLE users (
    userId           VARCHAR(30)   NOT NULL COMMENT '사용자 ID',
    password         VARCHAR(255)  NOT NULL COMMENT '암호화된 비밀번호',
    name             VARCHAR(50)   NOT NULL COMMENT '사용자 성함/닉네임',
    userState        INT           NOT NULL DEFAULT 1 COMMENT '회원 상태 (1:정상, 0:탈퇴)',
    subscribeState   INT           NOT NULL DEFAULT 0 COMMENT '구독 상태 (0:무료, 1:유료)',
    grade            INT           NOT NULL DEFAULT 0 COMMENT '회원 등급 (0:일반, 1:어드민)',
    createdDate      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '가입 일시',
    deletedDate      DATETIME      COMMENT '탈퇴 일시',
    height           DECIMAL(5,2)  COMMENT '키 (cm)',
    weight           DECIMAL(5,2)  COMMENT '몸무게 (kg)',
    skeletalMuscle   DECIMAL(5,2)  COMMENT '골격근량 (kg)',
    age              INT           COMMENT '나이',
    gender           INT           COMMENT '성별 (1:남성, 2:여성)',
    level            VARCHAR(20)   COMMENT '운동 숙련도',
    goal             VARCHAR(50)   COMMENT '운동 목표',
    PRIMARY KEY (userId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. 운동 종목 마스터 테이블 (exercises)
CREATE TABLE exercises (
    exerciseId       INT           NOT NULL AUTO_INCREMENT PRIMARY KEY COMMENT '종목 PK',
    exerciseName     VARCHAR(100)  NOT NULL UNIQUE COMMENT '종목명',
    category         VARCHAR(50)   COMMENT '카테고리 (UPPER/LOWER 등)',
    intensityFactor  DECIMAL(3,2)  DEFAULT 1.0 COMMENT '강도 가중치 (알고리즘용)',
    creatorId        VARCHAR(30)   NOT NULL COMMENT '생성자 ID',
    createdDate      DATETIME      DEFAULT CURRENT_TIMESTAMP COMMENT '등록 일시',
    CONSTRAINT fk_exercise_creator FOREIGN KEY (creatorId) REFERENCES users (userId) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. 운동 기록 테이블 (workoutRecords)
CREATE TABLE workoutRecords (
    recordId         BIGINT        NOT NULL AUTO_INCREMENT PRIMARY KEY COMMENT '기록 PK',
    userId           VARCHAR(30)   NOT NULL COMMENT '사용자 ID',
    exercise         VARCHAR(100)  NOT NULL COMMENT '수행 종목명',
    weight           DECIMAL(5,2)  COMMENT '사용 무게 (kg)',
    reps             INT           COMMENT '반복 횟수',
    setCount         INT           DEFAULT 1 COMMENT '세트 수',
    eccentric        DECIMAL(4,1)  COMMENT '신장성 시간 (s)',
    pause            DECIMAL(4,1)  COMMENT '정지 시간 (s)',
    concentric       DECIMAL(4,1)  COMMENT '단축성 시간 (s)',
    totalDuration    DECIMAL(7,1)  COMMENT '총 세트 시간 (TUT)',
    workoutDate      DATETIME      DEFAULT CURRENT_TIMESTAMP COMMENT '운동 일시',
    CONSTRAINT fk_workout_user FOREIGN KEY (userId) REFERENCES users (userId) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
