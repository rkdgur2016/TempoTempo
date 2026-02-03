export type Language = 'ko' | 'en';

export interface Translation {
  // Common
  statusLine: string;
  login: string;
  signup: string;
  logout: string;
  next: string;
  back: string;
  save: string;
  cancel: string;
  delete: string;
  abort: string;
  completed: string;
  processing: string;
  exit: string;
  now: string;
  morning: string;
  evening: string;
  bodyweight: string;

  // Header
  dashboard: string;
  workout: string;
  admin: string;
  statusActive: string;

  // Login/Signup
  sysAuth: string;
  userId: string;
  password: string;
  confirmPassword: string;
  accessKey: string;
  startSystem: string;
  newAccount: string;
  forgotPassword: string;
  existingAccount: string;
  enrollment: string;
  protocolInit: string;
  verifyCreate: string;
  startAsGuest: string;
  guestSession: string;

  // Dashboard Detail
  volumeTitle: string;
  volumeDesc: string;
  consistencyTitle: string;
  consistencyDesc: string;
  powerTitle: string;
  powerDesc: string;
  historyTitle: string;
  historyDesc: string;
  heatmapTitle: string;
  heatmapDesc: string;
  exitAnalytics: string;
  premiumRequired: string;
  upgradeProtocol: string;
  monthLabel: string;
  noHistory: string;
  lowIntensity: string;
  highIntensity: string;
  syncRatio: string;
  operational: string;
  syncPending: string;
  controlCenter: string;
  systemMappingComplete: string;
  bioMetricMappingPending: string;
  updateBio: string;
  startWorkout: string;
  weeklyVolume: string;
  consistency: string;
  performanceIndex: string;
  recentSessions: string;
  viewAllLogs: string;
  trainingHeatmap: string;
  expandActivity: string;
  analyticsUpgradeReq: string;

  // Exercise Names (Visualizer/Admin)
  squat: string;
  bench: string;
  dead: string;
  row: string;
  press: string;
  curl: string;
  pullup: string;
  optimalTempo: string;
  intensityUp: string;

  // Visualizer
  descent: string;
  hold: string;
  ascent: string;
  ready: string;
  success: string;
  oneMoreSet: string;
  backToSetting: string;
  paused: string;
  resume: string;
  pause: string;
  terminate: string;
  returnToParameters: string;
  setsCompleted: string;

  // Exercise Config
  movementSelect: string;
  loadConfig: string;
  intensityFactor: string;
  reps: string;
  sets: string;
  execute: string;

  // Admin
  adminCenter: string;
  authLevel: string;
  adminAuthStatus: string;
  addExercise: string;
  movementName: string;
  movementPlaceholder: string;
  targetArea: string;
  intensityWeight: string;
  intensityGuide: string;
  deployMovement: string;
  movementDatabase: string;
  nodesActive: string;
  movementId: string;
  categoryLabel: string;
  intensityLabel: string;
  managementLabel: string;
  adminGuidelines: string;
  adminGuidelineText: string;
  exerciseSaved: string;
  deploymentError: string;
  networkSyncFailed: string;
  deleteConfirm: string;
  noMovementsIndexed: string;
  upperBody: string;
  lowerBody: string;
  core: string;
  fullBody: string;

  // User Info
  bioMetricMap: string;
  height: string;
  weight: string;
  skeletalMuscle: string;
  trainingGoal: string;
  hypertrophy: string;
  endurance: string;
  strength: string;
  syncData: string;

  // StatCard
  expand: string;

  // Feedback
  invalidEmail: string;
  enterPassword: string;
  loginFailed: string;
  dbError: string;
  minPassword: string;
  passwordMismatch: string;
  signupSuccess: string;
  saveFailed: string;
  connectionFailed: string;
  accessDenied: string;
  unauthorizedProtocol: string;
  returnToBase: string;
  logoMain: string;
  logoSub: string;
  valueExceeded: string;
  invalidPrecision: string;
  ruleIdLength: string;
  ruleIdCombination: string;
  ruleIdAlphanumeric: string;
  rulePwLength: string;
  rulePwNumber: string;
  rulePwSpecial: string;
  idAvailable: string;
  pwMatch: string;
}


export const translations: Record<Language, Translation> = {
  ko: {
    statusLine: '상태: 온라인',
    login: '로그인',
    signup: '회원가입',
    logout: '로그아웃',
    next: '다음',
    back: '뒤로',
    save: '저장',
    cancel: '취소',
    delete: '삭제',
    abort: '중단',
    completed: '수행 완료',
    processing: '처리 중...',
    exit: '종료',
    now: '현재',
    morning: '오전',
    evening: '오후',
    bodyweight: '체중',
    dashboard: '대시보드',
    workout: '워크아웃',
    admin: '관리자 모드',
    statusActive: '활성',
    sysAuth: 'SYSTEM AUTHENTICATION // 오퍼레이터 인증',
    userId: 'USER_IDENTIFIER // 계정 아이디',
    password: 'ACCESS_KEY // 비밀번호',
    confirmPassword: 'KEY_CONFIRM // 비밀번호 확인',
    accessKey: 'ACCESS_KEY',
    startSystem: '시스템 연동 시작',
    newAccount: '신규 사용자 등록 (회원가입)',
    forgotPassword: '비밀번호 분실',
    existingAccount: '기존 계정으로 로그인 (LOGIN)',
    enrollment: '신규 사용자 등록',
    protocolInit: '회원가입',
    verifyCreate: '계정 생성 및 활성화',
    volumeTitle: '트레이닝 볼륨 분석 (Volume Matrix)',
    volumeDesc: '현재 훈련 주기 내 누적 하중 분포 (kg) 데이터입니다.',
    consistencyTitle: '템포 수행 일관성 (TUT Precision)',
    consistencyDesc: '주요 종목별 목표 템포 유지 정확도(±5% 범위 내) 분석입니다.',
    powerTitle: '수행 능력 대비 지수 (Power Progression)',
    powerDesc: '골격근량 대비 상대적 훈련 강도 및 효율성 변화 추이입니다.',
    historyTitle: '세션 실행 로그 (Operational Logs)',
    historyDesc: '수행된 모든 종목의 템포 및 중량 실행 아카이브입니다.',
    heatmapTitle: '트레이닝 빈도 (Activity Heatmap)',
    heatmapDesc: '최근 1년(365일)간의 훈련 동기화 및 빈도 맵입니다.',
    exitAnalytics: '분석 종료 (EXIT)',
    premiumRequired: '프리미엄 구독을 통해 상세 퍼포먼스 분석을 확인하세요',
    upgradeProtocol: '프로토콜 업그레이드',
    monthLabel: '월',
    noHistory: '의 기록이 존재하지 않습니다.',
    lowIntensity: '훈련 부족',
    highIntensity: '고강도 세션',
    syncRatio: '시스템 동기화 비율',
    operational: '정상 작동',
    syncPending: '분석 동기화 대기중',
    controlCenter: '통합 관제 센터',
    systemMappingComplete: '시스템 매핑 완료',
    bioMetricMappingPending: '생체 분석 대기중',
    updateBio: 'Update Bio',
    startWorkout: '워크아웃 시작',
    weeklyVolume: '주간 훈련량',
    consistency: '수행 일관성',
    performanceIndex: '퍼포먼스 지수',
    recentSessions: '최근 세션 기록',
    viewAllLogs: '전체 로그 보기',
    trainingHeatmap: '트레이닝 히트맵',
    expandActivity: '활동 데이터 확장',
    analyticsUpgradeReq: '분석 기능을 사용하려면 프리미엄 구독이 필요합니다',
    squat: '스쿼트 (SQUAT)',
    bench: '벤치 프레스 (BENCH)',
    dead: '데드리프트 (DEAD)',
    row: '바벨 로우 (ROW)',
    press: '숄더 프레스 (PRESS)',
    curl: '고립 컬 (CURL)',
    pullup: '풀업 (PULL-UP)',
    optimalTempo: '최적 템포',
    intensityUp: '강도 상승',
    descent: '하강 (DESCENT)',
    hold: '버티기 (HOLD)',
    ascent: '상승 (ASCENT)',
    ready: '준비',
    success: 'SUCCESS',
    oneMoreSet: 'One More Set',
    backToSetting: 'Back to Setting',
    paused: '정지됨',
    resume: '다시 시작',
    pause: '일시 정지',
    terminate: '훈련 중단',
    returnToParameters: '설정으로 돌아가기',
    setsCompleted: '완료된 세트 수',
    movementSelect: '운동 종목 // MOVEMENT',
    loadConfig: '워크아웃 세션 부하 설정',
    intensityFactor: '강도 가중치',
    reps: '반복 횟수 (REPS)',
    sets: '세트 수 (SETS)',
    execute: '세션 시작 (EXECUTE)',
    adminCenter: '시스템 관리 센터',
    authLevel: '권한 레벨',
    adminAuthStatus: '관리자 인증 상태',
    addExercise: '종목 추가',
    movementName: '종목 명칭',
    movementPlaceholder: '예: FRONT_SQUAT',
    targetArea: '부하 부위',
    intensityWeight: '강도 가중치 (알고리즘 보정)',
    intensityGuide: '권장 사항: 복합 관절 (1.2+), 표준 (1.0), 단순 관절 고립 (0.8-)',
    deployMovement: '종목 데이터 배포',
    movementDatabase: '종목 데이터베이스',
    nodesActive: '개의 노드 활성화됨',
    movementId: '종목 식별자 (ID)',
    categoryLabel: '분류',
    intensityLabel: '강도 가중치',
    managementLabel: '관리',
    adminGuidelines: '관리자 지침',
    adminGuidelineText: '종목 강도 가중치는 TUT(운동 유지 시간) 계산 매트릭스에 직접적인 영향을 미칩니다.',
    exerciseSaved: '종목 데이터가 성공적으로 배포되었습니다',
    deploymentError: '배포 오류',
    networkSyncFailed: '네트워크 동기화 실패',
    deleteConfirm: '해당 종목을 시스템에서 제거하시겠습니까?',
    noMovementsIndexed: 'No movements indexed in system memory.',
    upperBody: '상체',
    lowerBody: '하체',
    core: '코어',
    fullBody: '전신',
    bioMetricMap: 'BIO-METRIC // 신체 지표',
    height: '신장 (cm)',
    weight: '체중 (kg)',
    skeletalMuscle: '골격근량 (kg)',
    trainingGoal: '트레이닝 목표 // PROTOCAL',
    hypertrophy: '근비대',
    endurance: '근지구력',
    strength: '스트렝스',
    syncData: '데이터 동기화 및 보정',
    expand: '확장',
    invalidEmail: '올바른 이메일 형식이 아닙니다.',
    enterPassword: '비밀번호를 입력해주세요.',
    loginFailed: '아이디 또는 비밀번호가 일치하지 않습니다.',
    dbError: '서버(DB) 연결 실패. 관리자에게 문의하세요.',
    minPassword: '비밀번호는 최소 4자 이상이어야 합니다.',
    passwordMismatch: '비밀번호가 일치하지 않습니다.',
    signupSuccess: '회원가입 성공! 로그인 화면으로 이동합니다.',
    saveFailed: '데이터 저장 실패.',
    connectionFailed: '연결 실패.',
    accessDenied: '접근 거부',
    unauthorizedProtocol: '승인되지 않은 프로토콜 접근이 감지되었습니다.',
    returnToBase: '운영 기지로 복귀',
    logoMain: '템포',
    logoSub: '템포',
    valueExceeded: '최대 허용 범위를 초과했습니다 (MAX: 999.99)',
    invalidPrecision: '소수점은 최대 2자리까지 입력 가능합니다.',
    startAsGuest: '게스트로 시작하기 (GUEST MODE)',
    guestSession: '게스트 세션',
    ruleIdLength: '4~12자 사이의 길이',
    ruleIdCombination: '영문/숫자 조합 필수',
    ruleIdAlphanumeric: '공백 및 특수문자 금지',
    rulePwLength: '최소 8자 이상의 길이',
    rulePwNumber: '숫자 1개 이상 포함',
    rulePwSpecial: '특수문자 1개 이상 포함',
    idAvailable: '사용 가능한 아이디 형식입니다',
    pwMatch: '비밀번호가 일치합니다'
  },
  en: {
    statusLine: 'Status: Online',
    login: 'Login',
    signup: 'Signup',
    logout: 'Logout',
    next: 'Next',
    back: 'Back',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    abort: 'Abort',
    completed: 'COMPLETED',
    processing: 'Processing...',
    exit: 'EXIT',
    now: 'Current',
    morning: 'AM',
    evening: 'PM',
    bodyweight: 'BW',
    dashboard: 'Dashboard',
    workout: 'Workout',
    admin: 'Admin Panel',
    statusActive: 'Active',
    sysAuth: 'SYSTEM AUTHENTICATION',
    userId: 'USER_IDENTIFIER',
    password: 'ACCESS_KEY',
    confirmPassword: 'KEY_CONFIRM',
    accessKey: 'ACCESS_KEY',
    startSystem: 'START SYSTEM',
    newAccount: 'REGISTER NEW OPERATOR',
    forgotPassword: 'Forgot Password?',
    existingAccount: 'RETURN TO LOGIN',
    enrollment: 'SYSTEM_ENROLL',
    protocolInit: 'PROTOCOL_INITIALIZATION',
    verifyCreate: 'VERIFY & CREATE',
    volumeTitle: 'Volume Matrix Analysis',
    volumeDesc: 'Cumulative load distribution within current training cycle.',
    consistencyTitle: 'TUT Precision Analysis',
    consistencyDesc: 'Target tempo maintenance accuracy (within ±5% range).',
    powerTitle: 'Power Progression Index',
    powerDesc: 'Relative training intensity vs skeletal muscle mass.',
    historyTitle: 'Operational Logs Archive',
    historyDesc: 'Archive of tempo and load execution for all movements.',
    heatmapTitle: 'Activity Heatmap Sync',
    heatmapDesc: 'Annual (365 days) training frequency mapping.',
    exitAnalytics: 'EXIT ANALYTICS',
    premiumRequired: 'Unlock advanced patterns with Premium membership',
    upgradeProtocol: 'UPGRADE PROTOCOL',
    monthLabel: '',
    noHistory: ' records not found.',
    lowIntensity: 'Low Intensity',
    highIntensity: 'High Intensity',
    syncRatio: 'System Sync Ratio',
    operational: 'Operational',
    syncPending: 'Awaiting sync analysis...',
    controlCenter: 'COMMAND CENTER',
    systemMappingComplete: 'CALIBRATED',
    bioMetricMappingPending: 'AWAITING_BIO_SYNC',
    updateBio: 'UPDATE BIO',
    startWorkout: 'START WORKOUT',
    weeklyVolume: 'WEEKLY VOLUME',
    consistency: 'CONSISTENCY',
    performanceIndex: 'PERFORMANCE INDEX',
    recentSessions: 'RECENT SESSIONS',
    viewAllLogs: 'VIEW FULL ARCHIVE',
    trainingHeatmap: 'TRAINING HEATMAP',
    expandActivity: 'EXPAND SYNC MATRIX',
    analyticsUpgradeReq: 'Advanced analytics requires protocol upgrade',
    squat: 'SQUAT',
    bench: 'BENCH PRESS',
    dead: 'DEADLIFT',
    row: 'BARBELL ROW',
    press: 'SHOULDER PRESS',
    curl: 'ISOLATION CURL',
    pullup: 'PULL-UP',
    optimalTempo: 'OPTIMAL TEMPO',
    intensityUp: 'INTENSITY UP',
    descent: 'DESCENT',
    hold: 'HOLD',
    ascent: 'ASCENT',
    ready: 'READY',
    success: 'SUCCESS',
    oneMoreSet: 'ONE MORE SET',
    backToSetting: 'BACK TO SETTING',
    paused: 'PAUSED',
    resume: 'RESUME',
    pause: 'PAUSE',
    terminate: 'TERMINATE',
    returnToParameters: 'RETURN TO PARAMETERS',
    setsCompleted: 'SETS COMPLETED',
    movementSelect: 'MOVEMENT SELECTION',
    loadConfig: 'WORKOUT LOAD CONFIG',
    intensityFactor: 'INTENSITY FACTOR',
    reps: 'REPS',
    sets: 'SETS',
    execute: 'EXECUTE',
    adminCenter: 'ADMIN COMMAND CENTER',
    authLevel: 'AUTH LEVEL',
    adminAuthStatus: 'ADMIN AUTH STATUS',
    addExercise: 'ADD MOVEMENT',
    movementName: 'MOVEMENT NAME',
    movementPlaceholder: 'E.g., FRONT_SQUAT',
    targetArea: 'TARGET AREA',
    intensityWeight: 'INTENSITY WEIGHT',
    intensityGuide: 'REC: Compound (1.2+), Standard (1.0), Isolation (0.8-)',
    deployMovement: 'DEPLOY MOVEMENT',
    movementDatabase: 'MOVEMENT DATABASE',
    nodesActive: 'nodes active',
    movementId: 'MOVEMENT ID',
    categoryLabel: 'CATEGORY',
    intensityLabel: 'WEIGHT',
    managementLabel: 'MANAGEMENT',
    adminGuidelines: 'ADMIN GUIDELINES',
    adminGuidelineText: 'Movement weights directly impact TUT calculation matrix.',
    exerciseSaved: 'Movement data deployed successfully',
    deploymentError: 'DEPLOYMENT_ERR',
    networkSyncFailed: 'NETWORK_SYNC_FAILED',
    deleteConfirm: 'Remove movement node from system memory?',
    noMovementsIndexed: 'No movements indexed in system memory.',
    upperBody: 'UPPER BODY',
    lowerBody: 'LOWER BODY',
    core: 'CORE',
    fullBody: 'FULL BODY',
    bioMetricMap: 'BIO-METRIC // Physical Indicators',
    height: 'HEIGHT (cm)',
    weight: 'WEIGHT (kg)',
    skeletalMuscle: 'SKELETAL MUSCLE (kg)',
    trainingGoal: 'TRAINING GOAL // PROTOCOL',
    hypertrophy: 'HYPERTROPHY',
    endurance: 'ENDURANCE',
    strength: 'STRENGTH',
    syncData: 'SYNC & CALIBRATE',
    expand: 'EXPAND',
    invalidEmail: 'Invalid email format.',
    enterPassword: 'Please enter your password.',
    loginFailed: 'Incorrect ID or password.',
    dbError: 'Database connection failed. Contact ADMIN.',
    minPassword: 'Password must be at least 4 characters.',
    passwordMismatch: 'Passwords do not match.',
    signupSuccess: 'Signup success! Navigating to login...',
    saveFailed: 'Save failed.',
    connectionFailed: 'Connection failed.',
    accessDenied: 'ACCESS DENIED',
    unauthorizedProtocol: 'Unauthorized protocol access detected.',
    returnToBase: 'Return to operational base',
    logoMain: 'TEMPO',
    logoSub: 'TEMPO',
    valueExceeded: 'Maximum limit exceeded (MAX: 999.99)',
    invalidPrecision: 'Maximum 2 decimal places allowed.',
    startAsGuest: 'START AS GUEST',
    guestSession: 'GUEST SESSION',
    ruleIdLength: '4-12 characters long',
    ruleIdCombination: 'Must combine letters & numbers',
    ruleIdAlphanumeric: 'No spaces or special characters',
    rulePwLength: 'Min 8 characters',
    rulePwNumber: 'At least one number',
    rulePwSpecial: 'At least one special character',
    idAvailable: 'ID format valid',
    pwMatch: 'Passwords match'
  }
};
