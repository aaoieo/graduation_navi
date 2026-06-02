import { Course, GraduationRequirement } from '../data/hufsData'

export interface AreaResult {
  earned: number
  required: number
  status: 'fulfilled' | 'warning' | 'deficit'
  deficit: number
}

export interface GraduationResult {
  totalEarned: number
  majorEarned: number
  generalEarned: number
  basicEarned: number
  totalRequired: number
  majorRequired: number
  generalRequired: number
  basicRequired: number
  overallProgress: number
  majorProgress: number
  generalProgress: number
  basicProgress: number
  totalArea: AreaResult
  majorArea: AreaResult
  generalArea: AreaResult
  basicArea: AreaResult
  graduationStatus: 'possible' | 'partial' | 'impossible' | 'check_needed'
  expectedSemesters: number
  requiredCoursesStatus: { name: string; completed: boolean }[]
  extraRequirementsStatus: { key: string; name: string; passed: boolean }[]
  recommendations: string[]
}

function areaResult(earned: number, required: number): AreaResult {
  const deficit = Math.max(0, required - earned)
  return {
    earned,
    required,
    deficit,
    status: deficit === 0 ? 'fulfilled' : earned >= required * 0.8 ? 'warning' : 'deficit',
  }
}

export function calculateGraduation(
  selectedCourses: Course[],
  requirement: GraduationRequirement,
  extraChecks: Record<string, boolean | number> = {},
): GraduationResult {
  const majorEarned = selectedCourses
    .filter(c => c.category === 'major_required' || c.category === 'major_elective')
    .reduce((sum, c) => sum + c.credits, 0)

  const generalEarned = selectedCourses
    .filter(c => c.category === 'general_required' || c.category === 'general_elective')
    .reduce((sum, c) => sum + c.credits, 0)

  const basicEarned = selectedCourses
    .filter(c => c.category === 'basic')
    .reduce((sum, c) => sum + c.credits, 0)

  const totalEarned = majorEarned + generalEarned + basicEarned

  const overallProgress = Math.min(100, Math.round((totalEarned / requirement.totalCredits) * 100))
  const majorProgress = Math.min(100, Math.round((majorEarned / requirement.majorCredits) * 100))
  const generalProgress = Math.min(100, Math.round((generalEarned / requirement.generalCredits) * 100))
  const basicProgress = Math.min(100, Math.round((basicEarned / requirement.basicCredits) * 100))

  const totalArea = areaResult(totalEarned, requirement.totalCredits)
  const majorArea = areaResult(majorEarned, requirement.majorCredits)
  const generalArea = areaResult(generalEarned, requirement.generalCredits)
  const basicArea = areaResult(basicEarned, requirement.basicCredits)

  const completedCourseNames = new Set(selectedCourses.map(c => c.name))
  const requiredCoursesStatus = [
    ...requirement.requiredMajorCourses,
    ...requirement.requiredGeneralCourses,
  ].map(name => ({ name, completed: completedCourseNames.has(name) }))

  const extraRequirementsStatus: { key: string; name: string; passed: boolean; description?: string }[] = []

  // 영어성적
  if (requirement.englishScoreRequired) {
    const optStr = requirement.englishOptions
      ? requirement.englishOptions.map(o => `${o.name} ${o.score}`).join(' / ')
      : 'FLEX 551 / TOEIC 645 이상'
    extraRequirementsStatus.push({
      key: 'english_score',
      name: `영어성적 인증 (${optStr})`,
      passed: !!(extraChecks['english_score'] ?? false),
    })
  }

  // 졸업논문 / 졸업시험
  if (requirement.thesisOrExam) {
    // 논문 or 시험 중 택1
    const thesisDone = !!(extraChecks['thesis'] ?? false)
    const examDone = !!(extraChecks['graduation_exam'] ?? false)
    extraRequirementsStatus.push({
      key: 'thesis',
      name: '졸업논문 통과',
      passed: !!thesisDone,
    })
    extraRequirementsStatus.push({
      key: 'graduation_exam',
      name: '졸업시험 합격',
      passed: !!examDone,
      description: '졸업논문 또는 졸업시험 중 1개만 통과해도 충족',
    })
  } else {
    if (requirement.thesisRequired) {
      extraRequirementsStatus.push({
        key: 'thesis',
        name: '졸업논문 통과',
        passed: !!(extraChecks['thesis'] ?? false),
      })
    }
    if (requirement.graduationExamRequired) {
      extraRequirementsStatus.push({
        key: 'graduation_exam',
        name: '졸업시험 합격',
        passed: !!(extraChecks['graduation_exam'] ?? false),
      })
    }
  }

  // 기타 특수 요건
  if (requirement.extraRequirements) {
    for (const req of requirement.extraRequirements) {
      if (extraRequirementsStatus.find(e => e.key === req.key)) continue

      if (req.type === 'number_input') {
        const val = Number(extraChecks[req.key + '_value'] ?? 0)
        const target = req.targetValue ?? 0
        extraRequirementsStatus.push({
          key: req.key,
          name: `${req.name} (현재: ${val}${req.unit ?? ''} / 목표: ${target}${req.unit ?? ''})`,
          passed: val >= target,
          description: req.description,
        })
      } else if (req.type === 'score_breakdown') {
        // 각 카테고리 선택값 합산
        const total = (req.categories ?? []).reduce((sum, cat) => {
          const selScore = Number(extraChecks[`${req.key}_${cat.key}`] ?? 0)
          return sum + selScore
        }, 0)
        const passing = req.passingScore ?? 100
        extraRequirementsStatus.push({
          key: req.key,
          name: `${req.name} (${total}점 / ${passing}점 기준)`,
          passed: total >= passing,
          description: req.description,
        })
      } else {
        const softwareBasicCompleted = req.key === 'software_basic' &&
          selectedCourses.some(course => [
            '컴퓨팅사고',
            '컴퓨터프로그래밍',
            '정보사회의통계활용',
            '데이터리터러시',
          ].includes(course.name))
        const collegeEnglishCompleted = req.key === 'college_english_or_advanced' &&
          selectedCourses.some(course => [
            'College English',
            'College English(Advanced)',
            'College English 1',
            'College English 2',
            'College English(Advanced) 1',
            'College English(Advanced) 2',
            'College English(L/S)',
            'College English(R/W)',
            'College English Advanced(L/S)',
            'College English Advanced(R/W)',
          ].includes(course.name))

        extraRequirementsStatus.push({
          key: req.key,
          name: req.name,
          passed: softwareBasicCompleted || collegeEnglishCompleted || !!(extraChecks[req.key] ?? false),
          description: req.description,
        })
      }
    }
  }

  if (requirement.moduleRequirements) {
    for (const moduleReq of requirement.moduleRequirements) {
      const earned = selectedCourses
        .filter(course => course.moduleIds?.includes(moduleReq.moduleId))
        .reduce((sum, course) => sum + course.credits, 0)
      const label = moduleReq.isMandatoryModule ? '필수세부모듈' : '선택세부모듈'

      extraRequirementsStatus.push({
        key: `module_${moduleReq.moduleId}`,
        name: `${label} ${moduleReq.name} ${earned}/${moduleReq.requiredCredits}학점`,
        passed: earned >= moduleReq.requiredCredits,
      })
    }
  }

  const creditsOk = totalArea.status === 'fulfilled' && majorArea.status === 'fulfilled' &&
    generalArea.status === 'fulfilled' && basicArea.status === 'fulfilled'
  const requiredCoursesOk = requiredCoursesStatus.every(r => r.completed)
  // thesisOrExam: thesis OR graduation_exam 둘 중 하나만 통과해도 OK
  const extraOk = requirement.thesisOrExam
    ? extraRequirementsStatus
        .filter(r => r.key !== 'thesis' && r.key !== 'graduation_exam').every(r => r.passed) &&
      (extraRequirementsStatus.find(r => r.key === 'thesis')?.passed ||
       extraRequirementsStatus.find(r => r.key === 'graduation_exam')?.passed) === true
    : extraRequirementsStatus.every(r => r.passed)

  let graduationStatus: GraduationResult['graduationStatus']
  if (creditsOk && requiredCoursesOk && extraOk) {
    graduationStatus = 'possible'
  } else if (!creditsOk && totalArea.deficit > requirement.totalCredits * 0.3) {
    graduationStatus = 'impossible'
  } else if (creditsOk && requiredCoursesOk && !extraOk) {
    graduationStatus = 'check_needed'
  } else {
    graduationStatus = 'partial'
  }

  const totalDeficit = totalArea.deficit
  const expectedSemesters = totalDeficit === 0 ? 0 : Math.ceil(totalDeficit / 18)

  const recommendations: string[] = []
  if (majorArea.deficit > 0) {
    recommendations.push(
      `전공 과목이 ${majorArea.deficit}학점 부족합니다. 다음 학기 전공 과목 ${Math.ceil(majorArea.deficit / 3)}개 이상 이수를 권장합니다.`
    )
  }
  if (generalArea.deficit > 0) {
    recommendations.push(
      `교양 과목이 ${generalArea.deficit}학점 부족합니다. 필수 교양 영역을 확인해주세요.`
    )
  }
  if (basicArea.deficit > 0) {
    recommendations.push(
      `기초 과목이 ${basicArea.deficit}학점 부족합니다. 기초 필수 과목을 이수해주세요.`
    )
  }
  const incompleteRequired = requiredCoursesStatus.filter(r => !r.completed)
  if (incompleteRequired.length > 0) {
    recommendations.push(
      `필수 과목 미이수: ${incompleteRequired.map(r => r.name).join(', ')}. 반드시 이수해야 합니다.`
    )
  }
  const incompleteExtra = extraRequirementsStatus.filter(r => !r.passed)
  if (incompleteExtra.length > 0) {
    recommendations.push(
      `졸업요건 미충족: ${incompleteExtra.map(r => r.name).join(', ')}를 확인해주세요.`
    )
  }
  if (graduationStatus === 'possible') {
    recommendations.push('모든 졸업 요건을 충족했습니다. 학교 공식 졸업사정을 통해 최종 확인해주세요.')
  }

  return {
    totalEarned,
    majorEarned,
    generalEarned,
    basicEarned,
    totalRequired: requirement.totalCredits,
    majorRequired: requirement.majorCredits,
    generalRequired: requirement.generalCredits,
    basicRequired: requirement.basicCredits,
    overallProgress,
    majorProgress,
    generalProgress,
    basicProgress,
    totalArea,
    majorArea,
    generalArea,
    basicArea,
    graduationStatus,
    expectedSemesters,
    requiredCoursesStatus,
    extraRequirementsStatus,
    recommendations,
  }
}

export function parseManualInput(text: string): string[] {
  return text
    .split(/[,\n，、]/)
    .map(s => s.trim())
    .filter(s => s.length > 0)
}
