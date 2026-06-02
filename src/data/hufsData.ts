export type CourseCategory = 'major_required' | 'major_elective' | 'general_required' | 'general_elective' | 'basic' | 'graduation_req'

export interface Course {
  id: string
  name: string
  credits: number
  category: CourseCategory
  isRequired?: boolean
  moduleIds?: string[]
}

export interface Track {
  id: string
  name: string
}

export interface Department {
  id: string
  name: string
  tracks?: Track[]
}

export interface College {
  id: string
  name: string
  departments: Department[]
}

export interface ModuleGroup {
  id: string
  name: string
  moduleIds: string[]
}

export interface ModuleRequirement {
  moduleId: string
  name: string
  requiredCredits: number
  isMandatoryModule: boolean
}

/** 점수 항목 옵션 (투어리즘&웰니스 등 점수제 요건에 사용) */
export interface ScoreOption {
  label: string
  score: number
}
export interface ScoreCategory {
  key: string
  name: string
  options: ScoreOption[]
}

/** 특수 졸업요건 */
export interface ExtraReq {
  key: string
  name: string
  description?: string
  /** check: 단순 체크박스 / number_input: 숫자 직접 입력(D코인 등) / score_breakdown: 점수제(투어리즘) */
  type: 'check' | 'number_input' | 'score_breakdown'
  // number_input 전용
  targetValue?: number
  unit?: string
  // score_breakdown 전용
  categories?: ScoreCategory[]
  passingScore?: number
}

export interface GraduationRequirement {
  totalCredits: number
  majorCredits: number
  generalCredits: number
  basicCredits: number
  requiredMajorCourses: string[]
  requiredGeneralCourses: string[]
  /** 졸업논문 필수 여부 */
  thesisRequired: boolean
  /** 졸업시험 필수 여부 */
  graduationExamRequired: boolean
  /** 졸업논문 OR 졸업시험 중 택1 가능 여부 */
  thesisOrExam?: boolean
  /** 영어성적 요건 (각 항목: {name, score} 형식으로 모두 기재) */
  englishScoreRequired: boolean
  englishOptions?: { name: string; score: string }[]
  /** 기타 특수 졸업요건 */
  extraRequirements?: ExtraReq[]
  /** 융합인재학부처럼 선택 모듈별 학점 확인이 필요한 경우 */
  moduleRequirements?: ModuleRequirement[]
}

export const convergenceTalentMandatoryModuleIds = [
  'mod_eng_ti',
  'mod_arabic_ti',
  'mod_chinese_ti',
  'mod_italy_eu',
]

export const convergenceTalentModuleGroups: ModuleGroup[] = [
  {
    id: 'mod1',
    name: '모듈1 통번역 (GloCom)',
    moduleIds: ['mod_eng_ti', 'mod_arabic_ti', 'mod_chinese_ti'],
  },
  {
    id: 'mod2',
    name: '모듈2 국제전략 (InStra)',
    moduleIds: ['mod_italy_eu', 'mod_us_uk', 'mod_me_islam', 'mod_china_strat'],
  },
  {
    id: 'mod3',
    name: '모듈3 문화산업콘텐츠 (InnoCon)',
    moduleIds: ['mod_tech_design', 'mod_fashion_tour', 'mod_game_hallyu'],
  },
  {
    id: 'mod4',
    name: '모듈4 융합비즈니스 (GloBiz)',
    moduleIds: ['mod_globiz'],
  },
  {
    id: 'mod5',
    name: '모듈5 ICT&AI',
    moduleIds: ['mod_ict_ai'],
  },
]

export const colleges: College[] = [
  {
    id: 'humanities',
    name: '인문대학',
    departments: [
      { id: 'philosophy', name: '철학과' },
      { id: 'history', name: '사학과' },
      { id: 'linguistics', name: '언어인지과학과' },
    ],
  },
  {
    id: 'national_strategy_lang',
    name: '국가전략언어대학',
    departments: [
      { id: 'polish', name: '폴란드학과' },
      { id: 'romanian', name: '루마니아학과' },
      { id: 'czech_slovak', name: '체코·슬로바키아학과' },
      { id: 'hungarian', name: '헝가리학과' },
      { id: 'serbian_croatian', name: '세르비아·크로아티아학과' },
      { id: 'greek_bulgarian', name: '그리스·불가리아학과' },
      { id: 'central_asian', name: '중앙아시아학과' },
      { id: 'african', name: '아프리카학부' },
      { id: 'ukrainian', name: '우크라이나학과' },
      { id: 'korean_studies', name: '한국학과' },
    ],
  },
  {
    id: 'business',
    name: '경상대학',
    departments: [
      { id: 'gbt', name: 'Global Business & Technology학부' },
      { id: 'intl_finance', name: '국제금융학과' },
    ],
  },
  {
    id: 'natural_science',
    name: '자연과학대학',
    departments: [
      { id: 'mathematics', name: '수학과' },
      { id: 'statistics', name: '통계학과' },
      { id: 'electronic_physics', name: '전자물리학과' },
      { id: 'environment', name: '환경학과' },
      { id: 'biotech', name: '생명공학과' },
      { id: 'chemistry', name: '화학과' },
    ],
  },
  {
    id: 'engineering',
    name: '공과대학',
    departments: [
      {
        id: 'cs',
        name: '컴퓨터공학부',
        tracks: [
          { id: 'cv_ai', name: '컴퓨터비전AI 트랙' },
          { id: 'multimodal_ai', name: '멀티모달AI 트랙' },
          { id: 'bigdata', name: '빅데이터처리 트랙' },
          { id: 'game', name: '게임 및 메타버스 트랙' },
          { id: 'cloud', name: '시스템 및 클라우드(AIoT) 트랙' },
        ],
      },
      {
        id: 'ict',
        name: '정보통신공학과',
      },
      {
        id: 'semiconductor',
        name: '반도체전자공학부',
        tracks: [
          { id: 'semiconductor_engineering', name: '반도체공학전공' },
          { id: 'electronic_engineering', name: '전자공학전공' },
        ],
      },
      {
        id: 'industrial',
        name: '산업경영공학과',
      },
    ],
  },
  {
    id: 'convergence_talent_college',
    name: '융합인재대학',
    departments: [
      {
        id: 'convergence_talent',
        name: '융합인재학부',
        tracks: [
          { id: 'mod_eng_ti', name: '영어통번역' },
          { id: 'mod_arabic_ti', name: '아랍어통번역' },
          { id: 'mod_chinese_ti', name: '중국어통번역' },
          { id: 'mod_italy_eu', name: '이탈리아·EU전략' },
          { id: 'mod_us_uk', name: '미국·영연방전략' },
          { id: 'mod_me_islam', name: '중동·이슬람전략' },
          { id: 'mod_china_strat', name: '중화권전략' },
          { id: 'mod_tech_design', name: '테크노미디어디자인' },
          { id: 'mod_fashion_tour', name: '패션관광문화산업' },
          { id: 'mod_game_hallyu', name: '게임한류문화산업' },
          { id: 'mod_globiz', name: '융합비즈니스' },
          { id: 'mod_ict_ai', name: 'ICT&AI' },
        ],
      },
    ],
  },
  {
    id: 'culture_tech',
    name: 'Culture & Technology 융합대학',
    departments: [
      {
        id: 'sports',
        name: '글로벌스포츠산업학부',
        tracks: [
          { id: 'gsi', name: '글로벌스포츠산업전공' },
          { id: 'gem', name: '글로벌e스포츠매니지먼트전공' },
        ],
      },
      {
        id: 'digital_content',
        name: '디지털콘텐츠학부',
        tracks: [
          { id: 'game_content', name: '게임콘텐츠 트랙' },
          { id: 'media_content', name: '미디어콘텐츠 트랙' },
        ],
      },
      {
        id: 'tourism_wellness',
        name: '투어리즘&웰니스학부',
        tracks: [
          { id: 'tourism', name: '관광학 트랙' },
          { id: 'wellness', name: '웰니스 트랙' },
        ],
      },
    ],
  },
  {
    id: 'ai_convergence',
    name: 'AI융합대학',
    departments: [
      { id: 'ai_convergence_dept', name: 'AI융합학부' },
      { id: 'finance_ai', name: 'Finance&AI융합학부' },
    ],
  },
  {
    id: 'biomedical_college',
    name: '바이오메디컬공학부',
    departments: [
      { id: 'biomedical', name: '바이오메디컬공학부' },
    ],
  },
  {
    id: 'climate_college',
    name: '기후변화융합학부',
    departments: [
      { id: 'climate', name: '기후변화융합학부' },
    ],
  },
  {
    id: 'free_major_college',
    name: '자유전공학부-글로벌',
    departments: [
      {
        id: 'free_major',
        name: '자유전공학부',
        tracks: [
          { id: 'major_entry', name: '일반 전공 선택 예정' },
          { id: 'autonomous_convergence', name: '자율융합트랙 예정' },
        ],
      },
    ],
  },
]

const excelRequiredMajorCoursesByDepartment: Record<string, string[]> = {
  serbian_croatian: [
    '세르비아어문법작문1',
    '세르비아어회화1',
    '세어번역연습1',
    '유고학개론1',
    '유고역사1',
    '크로아티아어문법작문1',
    '크로아티아어회화1',
    '크어번역연습1',
    '세르비아어문법작문2',
    '세르비아어회화2',
    '세어번역연습2',
    '유고학개론2',
    '유고역사2',
    '크로아티아어문법작문2',
    '크로아티아어회화2',
    '크어번역연습2',
  ],
  czech_slovak: [
    '초급체코어문법작문1',
    '초급체코어회화1',
    '중급체코어문법작문1',
    '중급체코어회화1',
    '초급체코어문법작문2',
    '초급체코어회화2',
    '기초슬로바키아어',
    '중급체코어문법작문2',
    '중급체코어회화2',
  ],
  mathematics: [
    '선형대수학및연습1',
    '해석학개론1',
    '미적분학및연습2',
    '선형대수학및연습2',
    '해석학개론2',
  ],
  statistics: [
    '통계행렬론',
    '수리통계학',
    '통계학의활용및실습',
    '확률분포론',
    '회귀분석',
  ],
  electronic_physics: [
    '일반물리실험1',
    '일반물리2',
    '일반물리실험2',
  ],
}

export const graduationRequirements: Record<string, GraduationRequirement> = {
  // ── 공과대학 ─────────────────────────────────────────────────────────────
  cs: {
    totalCredits: 126, majorCredits: 42, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: ['자료구조', '캡스톤프로젝트'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기', '미네르바인문(2)읽기와토의·토론'],
    thesisRequired: true, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'FLEX Speaking', score: '160점 이상' },
      { name: 'TOEIC', score: '645점 이상' }, { name: 'TOEIC Speaking', score: '110점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
  },
  ict: {
    totalCredits: 134, majorCredits: 54, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: ['자료구조', '신호및시스템', '데이터통신', '컴퓨터네트워크'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기', '미네르바인문(2)읽기와토의·토론'],
    thesisRequired: true, graduationExamRequired: true, thesisOrExam: true,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'FLEX Speaking', score: '160점 이상' },
      { name: 'TOEIC', score: '645점 이상' }, { name: 'TOEIC Speaking', score: '110점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
    extraRequirements: [
      { key: 'thesis_or_exam', name: '졸업논문 통과 또는 졸업시험 합격', type: 'check',
        description: '전공심화→졸업논문 필수, 이중전공→졸업시험 필수 (연 2회 시행, 평균 60점 이상·과락 40점 미만 없어야 함)' },
    ],
  },
  semiconductor: {
    totalCredits: 126, majorCredits: 42, generalCredits: 32, basicCredits: 9,
    requiredMajorCourses: ['회로이론', '디지털논리회로', '캡스톤디자인'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기', '미네르바인문(2)읽기와토의·토론'],
    thesisRequired: true, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'FLEX Speaking', score: '160점 이상' },
      { name: 'TOEIC', score: '645점 이상' }, { name: 'TOEIC Speaking', score: '110점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
    extraRequirements: [
      { key: 'basic_9', name: '기초과목 9학점 이상 이수 (공업수학1 필수 포함)', type: 'check',
        description: '2025학번부터 적용. 공업수학1(Q02017)은 학과 내규상 졸업 필수 기초 과목' },
      { key: 'senior_major_9', name: '4학년 전공 9학점 이상 이수', type: 'check' },
    ],
  },
  electronic_engineering: {
    totalCredits: 126, majorCredits: 42, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: ['전기회로', '전자공학종합설계프로젝트', '프로세서응용종합설계'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기', '미네르바인문(2)읽기와토의·토론'],
    thesisRequired: false, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'TOEIC', score: '750점 이상' },
    ],
    extraRequirements: [
      { key: 'capstone_pass', name: '캡스톤 디자인 통과', type: 'check' },
      { key: 'senior_major_9', name: '4학년 전공 9학점 이상 이수', type: 'check',
        description: '전자공학종합설계프로젝트 포함' },
    ],
  },
  biomedical: {
    totalCredits: 126, majorCredits: 42, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: ['컴퓨터프로그래밍및실습', '공업수학1', '의용회로및실습', '의용기계공학', '선형대수'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기', '미네르바인문(2)읽기와토의·토론'],
    thesisRequired: true, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'FLEX Speaking', score: '160점 이상' },
      { name: 'TOEIC', score: '645점 이상' }, { name: 'TOEIC Speaking', score: '110점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
  },
  industrial: {
    totalCredits: 126, majorCredits: 42, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: ['산업경영공학개론', '캡스톤디자인프로젝트'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기'],
    thesisRequired: true, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'FLEX Speaking', score: '160점 이상' },
      { name: 'TOEIC', score: '645점 이상' }, { name: 'TOEIC Speaking', score: '110점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
  },

  // ── AI융합대학 ────────────────────────────────────────────────────────────
  ai_convergence_dept: {
    totalCredits: 130, majorCredits: 45, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: ['AI개론', '머신러닝기초', 'AI캡스톤디자인'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기'],
    thesisRequired: true, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'TOEIC', score: '645점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
    extraRequirements: [
      { key: 'basic_6', name: '기초과목 6학점 이수 (인공지능개론·인공지능수학 포함)', type: 'check',
        description: '2025학번부터 적용' },
    ],
  },
  ai_data: {
    totalCredits: 130, majorCredits: 45, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: ['머신러닝', '빅데이터모델링', 'AI데이터융합세미나', 'AI데이터기초설계', 'AI데이터종합설계', 'AI데이터융합논문'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기'],
    thesisRequired: true, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'TOEIC', score: '645점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
    extraRequirements: [
      { key: 'basic_6', name: '기초과목 6학점 이수 (인공지능개론·인공지능수학 포함)', type: 'check',
        description: '2025학번부터 적용' },
    ],
  },
  finance_ai: {
    totalCredits: 130, majorCredits: 45, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: ['Finance&AI캡스톤디자인(1)', 'Finance&AI캡스톤디자인(2)'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기'],
    thesisRequired: true, graduationExamRequired: true, thesisOrExam: true,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '611점 이상' }, { name: 'FLEX Speaking', score: '170점 이상' },
      { name: 'TOEIC', score: '700점 이상' },
    ],
  },

  // ── 경상대학 ─────────────────────────────────────────────────────────────
  intl_finance: {
    totalCredits: 134, majorCredits: 45, generalCredits: 35, basicCredits: 6,
    requiredMajorCourses: ['재무관리', '투자론', '금융시장론', '금융계량분석'],
    requiredGeneralCourses: ['대학영어1', '대학영어2'],
    thesisRequired: false, graduationExamRequired: true,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '611점 이상' }, { name: 'FLEX Speaking', score: '170점 이상' },
      { name: 'TOEIC', score: '700점 이상' }, { name: 'TOEIC Speaking', score: '120점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
    extraRequirements: [
      { key: 'graduation_exam', name: '졸업시험 합격', type: 'check',
        description: '16학번 이후: 재무관리·투자론·금융시장론·파이낸스어낼리틱스 — 총점 60% 이상·개별 40% 이상' },
    ],
  },
  gbt: {
    totalCredits: 130, majorCredits: 45, generalCredits: 35, basicCredits: 6,
    requiredMajorCourses: ['융합인재학부캡스톤디자인'],
    requiredGeneralCourses: ['대학영어1', '대학영어2'],
    thesisRequired: true, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '611점 이상' }, { name: 'FLEX Speaking', score: '170점 이상' },
      { name: 'TOEIC', score: '700점 이상' }, { name: 'TOEIC Speaking', score: '120점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
  },

  // ── 인문대학 ─────────────────────────────────────────────────────────────
  philosophy: {
    totalCredits: 130, majorCredits: 45, generalCredits: 35, basicCredits: 6,
    requiredMajorCourses: ['철학개론', '인식론', '윤리학'],
    requiredGeneralCourses: ['대학영어1', '대학영어2'],
    thesisRequired: false, graduationExamRequired: true,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'TOEIC', score: '645점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
    extraRequirements: [
      { key: 'graduation_exam', name: '졸업시험 합격', type: 'check',
        description: '25학번 이후: 범주분석, 의미론, 분석철학 3과목 필수 포함' },
    ],
  },
  history: {
    totalCredits: 130, majorCredits: 45, generalCredits: 35, basicCredits: 6,
    requiredMajorCourses: ['한국사론', '한국사회사', '한국사전공세미나', '사학방법론'],
    requiredGeneralCourses: ['대학영어1', '대학영어2'],
    thesisRequired: false, graduationExamRequired: true,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'TOEIC', score: '645점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
    extraRequirements: [
      { key: 'graduation_exam', name: '졸업시험 합격', type: 'check',
        description: '8회(필기 7회) 이상 출석, 전체 평균평점 2.00 이상, 필수 과목 이수' },
    ],
  },
  linguistics: {
    totalCredits: 130, majorCredits: 45, generalCredits: 35, basicCredits: 6,
    requiredMajorCourses: ['언어학개론', '인지과학입문', '음성학기초', '언어학과심리실험'],
    requiredGeneralCourses: ['대학영어1', '대학영어2'],
    thesisRequired: true, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'TOEIC', score: '645점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
  },

  // ── 국가전략언어대학 (공통 구조) ──────────────────────────────────────────
  ...(function() {
    const langDepts = ['polish','romanian','czech_slovak','hungarian','serbian_croatian',
      'greek_bulgarian','central_asian','african','ukrainian','korean_studies']
    const result: Record<string, GraduationRequirement> = {}
    for (const id of langDepts) {
      result[id] = {
        totalCredits: 130, majorCredits: 45, generalCredits: 35, basicCredits: 6,
        requiredMajorCourses: excelRequiredMajorCoursesByDepartment[id] ?? [],
        requiredGeneralCourses: ['대학영어1', '대학영어2'],
        thesisRequired: true, graduationExamRequired: false,
        englishScoreRequired: true,
        englishOptions: [
          { name: 'FLEX', score: '551점 이상' }, { name: 'TOEIC', score: '645점 이상' },
          { name: 'OPIc', score: 'IM1 이상' },
        ],
        extraRequirements: [
          { key: 'lang_cert', name: '전공언어 FLEX 500점 이상 (또는 졸업프로젝트 통과)', type: 'check',
            description: '이중전공자는 450점 이상. 학과별 기준 상이하므로 학과사무실 확인 필요' },
        ],
      }
    }
    return result
  })(),

  // ── 자연과학대학 ──────────────────────────────────────────────────────────
  ...(function() {
    const sciDepts = ['mathematics','statistics','electronic_physics','environment','biotech','chemistry']
    const result: Record<string, GraduationRequirement> = {}
    for (const id of sciDepts) {
      result[id] = {
        totalCredits: 130, majorCredits: 45, generalCredits: 35, basicCredits: 6,
        requiredMajorCourses: excelRequiredMajorCoursesByDepartment[id] ?? [],
        requiredGeneralCourses: ['대학영어1', '대학영어2'],
        thesisRequired: true, graduationExamRequired: false,
        englishScoreRequired: true,
        englishOptions: [
          { name: 'FLEX', score: '551점 이상' }, { name: 'TOEIC', score: '645점 이상' },
          { name: 'OPIc', score: 'IM1 이상' },
        ],
      }
    }
    return result
  })(),

  // ── Culture & Technology 융합대학 ─────────────────────────────────────────
  sports: {
    totalCredits: 126, majorCredits: 42, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: ['스포츠경영학개론', '국제스포츠산업론', '스포츠이벤트기획및실습(캡스톤디자인)'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기'],
    thesisRequired: true, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'TOEIC', score: '900점 이상' },
      { name: 'OPIc', score: 'IH 이상' },
      { name: 'TOEIC Speaking', score: 'Level 7 이상' },
    ],
    extraRequirements: [
      { key: 'internship', name: '인턴십 1회 이상 이수', type: 'check',
        description: '스포츠경영인턴십1 또는 스포츠경영인턴십2 이수' },
      { key: 'thesis_project', name: '졸업논문 또는 졸업프로젝트성 과목 이수', type: 'check',
        description: '졸업리서치팀프로젝트실습 또는 스포츠융합산업프로젝트실습 중 택1' },
      { key: 'micro_degree', name: '마이크로디그리 1개 이상 이수 (2025학번 이후 1전공생)', type: 'check',
        description: '글로벌스포츠산업전공 개설 마이크로디그리 4개 중 1개 필수' },
    ],
  },
  digital_content: {
    totalCredits: 126, majorCredits: 42, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: [
      'Introduction to Digital Contents', 'AI in Content Creation',
      'Design Thinking for Digital Contents', 'Global Leadership and Digital Citizenship',
      'Practicum of Digital Content Open Market',
    ],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기'],
    thesisRequired: false, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'TOEIC', score: '645점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
    extraRequirements: [
      {
        key: 'dcoin', name: 'D코인 400개 이상 취득',
        description: 'HUFSAbility 포인트 × 4 = D코인. 학과 행사 참석 10코인, 방학 중 개인 프로젝트 10코인, 대형 실습/특별 행사 20코인',
        type: 'number_input', targetValue: 400, unit: 'D코인',
      },
    ],
  },
  tourism_wellness: {
    totalCredits: 126, majorCredits: 42, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: ['GTH개론', 'GWH개론', '서비스사이언스개론'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기'],
    thesisRequired: false, graduationExamRequired: false,
    englishScoreRequired: false,
    extraRequirements: [
      {
        key: 'graduation_cert', name: '졸업인증 총점 100점 이상',
        description: '외국어·자격증·전공·취업 영역 합산 100점 이상 필요',
        type: 'score_breakdown',
        passingScore: 100,
        categories: [
          {
            key: 'lang', name: '외국어 영역 (TOEIC / TOEFL / TEPS / FLEX 중 택1)',
            options: [
              { label: 'TOEIC 700점 이상 (또는 동급)', score: 60 },
              { label: 'TOEIC 800점 이상 (또는 동급)', score: 70 },
              { label: 'TOEIC 900점 이상 (또는 동급)', score: 80 },
            ],
          },
          {
            key: 'cert', name: '자격증 영역',
            options: [
              { label: '컴퓨터활용능력·사회조사분석사·빅데이터분석기사·보건교육사 등', score: 60 },
              { label: '기타 자격증 (내부 심사 후 인정)', score: 30 },
            ],
          },
          {
            key: 'major', name: '전공 영역',
            options: [
              { label: '전공필수 18학점 + 전공선택 24학점 이수', score: 20 },
              { label: '졸업논문 / 인턴십 / 캡스톤디자인 / 전공프로젝트 완료', score: 20 },
            ],
          },
          {
            key: 'employ', name: '취업 영역',
            options: [
              { label: '취업 확정', score: 60 },
            ],
          },
        ],
      },
    ],
  },

  // ── 융합인재대학 ──────────────────────────────────────────────────────────
  convergence_talent: {
    totalCredits: 150, majorCredits: 104, generalCredits: 32, basicCredits: 14,
    requiredMajorCourses: [
      'International Organizations & Leadership',
      'Global Culture & Future of Contents Industries',
      'Introduction to Business and Convergence Management',
      'Computer Technologies',
      'Translation, Interpreting & Future Industries',
      'Practicum of Career Writing & Presentation',
      'Practicum of Project for Graduation',
    ],
    requiredGeneralCourses: [
      '미네르바인문(1)읽기와 쓰기',
      '미네르바인문(2)읽기와토의·토론',
      '대학영어1',
      '대학영어2',
      '마이크로전공(영어)',
    ],
    thesisRequired: false, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'TOEIC', score: '830점 이상(자료 예시)' },
    ],
    extraRequirements: [
      { key: 'software_basic', name: '소프트웨어기초 1과목 이상 이수', type: 'check',
        description: '컴퓨팅사고·컴퓨터프로그래밍·정보사회의통계활용·데이터리터러시 중 1과목' },
    ],
  },

  // ── 기후변화융합학부 ──────────────────────────────────────────────────────
  climate: {
    totalCredits: 130, majorCredits: 45, generalCredits: 32, basicCredits: 6,
    requiredMajorCourses: ['기후변화과학', '탄소중립정책', '기후변화융합캡스톤디자인'],
    requiredGeneralCourses: ['미네르바인문(1)읽기와 쓰기'],
    thesisRequired: true, graduationExamRequired: false,
    englishScoreRequired: true,
    englishOptions: [
      { name: 'FLEX', score: '551점 이상' }, { name: 'TOEIC', score: '645점 이상' },
      { name: 'OPIc', score: 'IM1 이상' },
    ],
  },

  // ── 자유전공학부 ──────────────────────────────────────────────────────────
  free_major: {
    totalCredits: 130, majorCredits: 3, generalCredits: 35, basicCredits: 6,
    requiredMajorCourses: ['신입생세미나(자유전공학부)', '전공탐색세미나'],
    requiredGeneralCourses: [],
    thesisRequired: false, graduationExamRequired: false,
    englishScoreRequired: false,
    extraRequirements: [
      {
        key: 'college_english_or_advanced',
        name: '신입생진단평가 결과에 따른 College English 또는 College English(Advanced) 이수',
        type: 'check',
      },
    ],
  },
}

import {
  csData, ictData, semiconductorData, electronicEngineeringData, biomedicalData, industrialData,
  aiDataData, aiConvergenceData, financeAiData,
  intlFinanceData, gbtData,
  philosophyData, historyData, linguisticsData,
  polishData, romanianData, czechSlovakData, hungarianData, serbianCroatianData,
  greekBulgarianData, centralAsianData, africanData, ukrainianData, koreanStudiesData,
  mathematicsData, statisticsData, electronicPhysicsData, environmentData, biotechData, chemistryData,
  sportsData, digitalContentData, tourismWellnessData,
  convergenceTalentData, climateData, freeMajorData,
} from './courseData'

const coursesByDepartment: Record<string, { major: Course[]; general: Course[]; basic: Course[] }> = {
  cs: csData,
  ict: ictData,
  semiconductor: semiconductorData,
  electronic_engineering: electronicEngineeringData,
  biomedical: biomedicalData,
  industrial: industrialData,
  ai_convergence_dept: aiConvergenceData,
  ai_data: aiDataData,
  finance_ai: financeAiData,
  intl_finance: intlFinanceData,
  gbt: gbtData,
  philosophy: philosophyData,
  history: historyData,
  linguistics: linguisticsData,
  polish: polishData,
  romanian: romanianData,
  czech_slovak: czechSlovakData,
  hungarian: hungarianData,
  serbian_croatian: serbianCroatianData,
  greek_bulgarian: greekBulgarianData,
  central_asian: centralAsianData,
  african: africanData,
  ukrainian: ukrainianData,
  korean_studies: koreanStudiesData,
  mathematics: mathematicsData,
  statistics: statisticsData,
  electronic_physics: electronicPhysicsData,
  environment: environmentData,
  biotech: biotechData,
  chemistry: chemistryData,
  sports: sportsData,
  digital_content: digitalContentData,
  tourism_wellness: tourismWellnessData,
  convergence_talent: convergenceTalentData,
  climate: climateData,
  free_major: freeMajorData,
}

export type TrackSelection = string | string[] | undefined
const COLLEGE_ENGLISH_START_YEAR = 2026

function trackIdsFromSelection(trackSelection?: TrackSelection): string[] {
  if (!trackSelection) return []
  return Array.isArray(trackSelection)
    ? trackSelection.filter(Boolean)
    : trackSelection ? [trackSelection] : []
}

function semiconductorDataKeyFromTrack(trackSelection?: TrackSelection): 'semiconductor' | 'electronic_engineering' {
  const [trackId] = trackIdsFromSelection(trackSelection)
  return trackId === 'electronic_engineering' ? 'electronic_engineering' : 'semiconductor'
}

export function getTrackName(departmentId: string, trackId: string): string {
  const department = colleges
    .flatMap(college => college.departments)
    .find(dept => dept.id === departmentId)

  return department?.tracks?.find(track => track.id === trackId)?.name ?? trackId
}

function buildConvergenceTalentModuleRequirements(
  selectedModuleIds: string[],
  admissionYear?: number,
): ModuleRequirement[] {
  if (selectedModuleIds.length === 0) return []

  const mandatoryModuleId = selectedModuleIds.find(id => convergenceTalentMandatoryModuleIds.includes(id))
  const year = admissionYear ?? new Date().getFullYear()
  const mandatoryCredits = year >= 2025 ? 42 : 33
  const selectedCredits = year >= 2025 ? 31 : 33

  return selectedModuleIds.map(moduleId => {
    const isMandatoryModule = moduleId === mandatoryModuleId
    return {
      moduleId,
      name: getTrackName('convergence_talent', moduleId),
      requiredCredits: isMandatoryModule ? mandatoryCredits : selectedCredits,
      isMandatoryModule,
    }
  })
}

function applyEnglishRequirementByAdmissionYear<T extends { general: Course[] }>(
  courseData: T,
  admissionYear?: number,
): T {
  if ((admissionYear ?? 0) < COLLEGE_ENGLISH_START_YEAR) return courseData

  return {
    ...courseData,
    general: courseData.general.map(course => {
      if (course.name === '대학영어1') return { ...course, name: 'College English 1' }
      if (course.name === '대학영어2') return { ...course, name: 'College English 2' }
      return course
    }),
  }
}

function applyEnglishRequiredNamesByAdmissionYear(
  requirement: GraduationRequirement,
  admissionYear?: number,
): GraduationRequirement {
  if ((admissionYear ?? 0) < COLLEGE_ENGLISH_START_YEAR) return requirement

  return {
    ...requirement,
    requiredGeneralCourses: requirement.requiredGeneralCourses.map(courseName => {
      if (courseName === '대학영어1') return 'College English 1'
      if (courseName === '대학영어2') return 'College English 2'
      return courseName
    }),
  }
}

function applyCreditRequirementByAdmissionYear(
  requirementKey: string,
  requirement: GraduationRequirement,
  admissionYear?: number,
): GraduationRequirement {
  if ((admissionYear ?? 0) < 2025) return { ...requirement, basicCredits: 0 }

  if (requirementKey === 'convergence_talent') {
    return { ...requirement, totalCredits: 150, majorCredits: 104, generalCredits: 32, basicCredits: 14 }
  }

  return {
    ...requirement,
    totalCredits: 126,
    majorCredits: requirementKey === 'free_major' ? requirement.majorCredits : 42,
    generalCredits: 32,
    basicCredits: requirementKey === 'semiconductor' ? 9 : 6,
  }
}

export function getCoursesForDepartment(
  departmentId: string,
  trackSelection?: TrackSelection,
  admissionYear?: number,
) {
  if (departmentId === 'semiconductor') {
    const courseData = coursesByDepartment[semiconductorDataKeyFromTrack(trackSelection)]
    return applyEnglishRequirementByAdmissionYear(courseData, admissionYear)
  }

  const courseData = coursesByDepartment[departmentId] || freeMajorData
  if (departmentId === 'free_major') {
    const selectedTrackIds = trackIdsFromSelection(trackSelection)
    const requiresConvergenceSeminar = selectedTrackIds.includes('autonomous_convergence')

    return applyEnglishRequirementByAdmissionYear({
      ...courseData,
      major: courseData.major.map(course =>
        course.name === '융합설계세미나'
          ? { ...course, isRequired: requiresConvergenceSeminar }
          : course
      ),
    }, admissionYear)
  }

  if (departmentId === 'tourism_wellness') {
    // 24학번 이전: Global CT - Data Science를 전공과목으로 인정
    const data = (admissionYear ?? 9999) <= 2024
      ? {
          ...courseData,
          major: [
            ...courseData.major,
            { id: 'ctb2_as_major', name: 'Global CT - Data Science', credits: 2, category: 'major_elective' as const },
          ],
        }
      : courseData
    return applyEnglishRequirementByAdmissionYear(data, admissionYear)
  }

  if (departmentId !== 'convergence_talent') {
    return applyEnglishRequirementByAdmissionYear(courseData, admissionYear)
  }

  const selectedModuleIds = trackIdsFromSelection(trackSelection)
  if (selectedModuleIds.length === 0) {
    return applyEnglishRequirementByAdmissionYear(courseData, admissionYear)
  }

  return applyEnglishRequirementByAdmissionYear({
    ...courseData,
    major: courseData.major.filter(course =>
      !course.moduleIds?.length || course.moduleIds.some(moduleId => selectedModuleIds.includes(moduleId))
    ),
  }, admissionYear)
}

export function getRequirementsForDepartment(
  departmentId: string,
  trackSelection?: TrackSelection,
  admissionYear?: number,
): GraduationRequirement {
  const requirementKey = departmentId === 'semiconductor'
    ? semiconductorDataKeyFromTrack(trackSelection)
    : departmentId

  let requirement = applyEnglishRequiredNamesByAdmissionYear(graduationRequirements[requirementKey] || {
    totalCredits: 130,
    majorCredits: 45,
    generalCredits: 35,
    basicCredits: 6,
    requiredMajorCourses: [],
    requiredGeneralCourses: ['대학영어'],
    graduationExamRequired: false,
    thesisRequired: true,
    englishScoreRequired: true,
    englishScoreDetail: 'FLEX 551 / TOEIC 645 이상',
  }, admissionYear)

  if (
    departmentId === 'semiconductor' &&
    requirementKey === 'electronic_engineering' &&
    admissionYear !== undefined &&
    admissionYear >= 2014 &&
    admissionYear <= 2017
  ) {
    requirement = {
      ...requirement,
      requiredMajorCourses: [...requirement.requiredMajorCourses, '전자회로설계'],
      extraRequirements: [
        ...(requirement.extraRequirements ?? []),
        {
          key: 'electronic_circuit_design_1417',
          name: '14~17학번 전자회로설계 전공필수 확인',
          type: 'check',
          description: '전자회로설계는 전자공학전공 자료 비고상 14~17학번 전공필수로 표기되어 있습니다.',
        },
      ],
    }
  }

  if (departmentId === 'free_major') {
    const selectedTrackIds = trackIdsFromSelection(trackSelection)
    const requiresConvergenceSeminar = selectedTrackIds.includes('autonomous_convergence')

    return applyCreditRequirementByAdmissionYear(requirementKey, {
      ...requirement,
      majorCredits: requiresConvergenceSeminar ? 5 : 3,
      requiredMajorCourses: requiresConvergenceSeminar
        ? [...requirement.requiredMajorCourses, '융합설계세미나']
        : requirement.requiredMajorCourses,
    }, admissionYear)
  }

  if (departmentId !== 'convergence_talent') {
    return applyCreditRequirementByAdmissionYear(requirementKey, requirement, admissionYear)
  }

  const selectedModuleIds = trackIdsFromSelection(trackSelection)
  return applyCreditRequirementByAdmissionYear(requirementKey, {
    ...requirement,
    moduleRequirements: buildConvergenceTalentModuleRequirements(selectedModuleIds, admissionYear),
  }, admissionYear)
}
