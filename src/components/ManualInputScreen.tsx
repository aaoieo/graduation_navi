import { useState } from 'react'
import { GraduationCap, ArrowLeft, Sparkles, AlertCircle } from 'lucide-react'
import { Course, CourseCategory, TrackSelection, getCoursesForDepartment } from '../data/hufsData'
import { parseManualInput } from '../lib/graduationCalc'
import { ALL_GENERAL_COURSES, normalizeCourseName } from '../data/generalCourses'

interface ManualInputScreenProps {
  departmentId: string
  trackSelection?: TrackSelection
  admissionYear?: number
  selectionSummary?: string
  onSubmit: (courses: Course[]) => void
  onBack: () => void
}

const categoryLabels: Record<string, string> = {
  major_required: '전공필수',
  major_elective: '전공선택',
  general_required: '교양필수',
  general_elective: '교양선택',
  basic: '기초',
  graduation_req: '졸업요건',
  unmatched: '미분류',
}

const categoryColors: Record<string, string> = {
  major_required: 'bg-blue-100 text-blue-700',
  major_elective: 'bg-blue-50 text-blue-600',
  general_required: 'bg-green-100 text-green-700',
  general_elective: 'bg-green-50 text-green-600',
  basic: 'bg-purple-100 text-purple-700',
  graduation_req: 'bg-orange-100 text-orange-700',
  unmatched: 'bg-gray-100 text-gray-500',
}

interface ParsedCourse {
  name: string
  credits: number
  category: CourseCategory | 'unmatched'
  matched: boolean
  moduleIds?: string[]
}

export function ManualInputScreen({
  departmentId,
  trackSelection,
  admissionYear,
  selectionSummary,
  onSubmit,
  onBack,
}: ManualInputScreenProps) {
  const [inputText, setInputText] = useState('')
  const [parsed, setParsed] = useState<ParsedCourse[] | null>(null)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)

  const deptCourses = getCoursesForDepartment(departmentId, trackSelection, admissionYear)
  // 학과 전공/기초 + 전체 교양 통합 풀
  const allCourses: Course[] = [
    ...deptCourses.major,
    ...deptCourses.basic,
    ...ALL_GENERAL_COURSES,
  ]

  // 정규화 매칭: 공백·특수문자 제거 후 비교
  function findCourse(input: string): Course | undefined {
    const normInput = normalizeCourseName(input)

    // 1) 정규화 완전일치
    let found = allCourses.find(c => normalizeCourseName(c.name) === normInput)
    if (found) return found

    // 2) 정규화 포함관계 (입력값이 과목명 안에 포함 or 과목명이 입력값 안에 포함)
    //    단, 너무 짧은 입력(2자 미만)은 제외
    if (normInput.length >= 2) {
      found = allCourses.find(c => {
        const normC = normalizeCourseName(c.name)
        return normC.includes(normInput) || normInput.includes(normC)
      })
      if (found) return found
    }

    // 3) 숫자 제거 후 재시도 (예: "대학영어" → "대학영어1", "대학영어2" 둘 다 매칭)
    const normNoNum = normInput.replace(/\d/g, '')
    if (normNoNum.length >= 2 && normNoNum !== normInput) {
      found = allCourses.find(c => {
        const normC = normalizeCourseName(c.name).replace(/\d/g, '')
        return normC === normNoNum
      })
      if (found) return found
    }

    return undefined
  }

  const handleParse = () => {
    const names = parseManualInput(inputText)
    const result: ParsedCourse[] = names.map(name => {
      const matched = findCourse(name.trim())
      if (matched) {
        return {
          name: matched.name,
          credits: matched.credits,
          category: matched.category,
          matched: true,
          moduleIds: matched.moduleIds,
        }
      }
      return { name: name.trim(), credits: 3, category: 'unmatched', matched: false }
    })
    setParsed(result)
  }

  const handleCategoryChange = (index: number, category: string) => {
    if (!parsed) return
    const updated = [...parsed]
    updated[index] = { ...updated[index], category: category as CourseCategory | 'unmatched' }
    setParsed(updated)
  }

  const handleCreditsChange = (index: number, credits: number) => {
    if (!parsed) return
    const updated = [...parsed]
    updated[index] = { ...updated[index], credits }
    setParsed(updated)
  }

  const handleRemove = (index: number) => {
    if (!parsed) return
    setParsed(parsed.filter((_, i) => i !== index))
  }

  const handleSubmit = () => {
    if (!parsed) return
    const courses: Course[] = parsed
      .filter(c => c.category !== 'unmatched')
      .map((c, i) => ({
        id: `manual_${i}`,
        name: c.name,
        credits: c.credits,
        category: c.category as CourseCategory,
        moduleIds: c.moduleIds,
      }))
    onSubmit(courses)
  }

  const unmatchedCount = parsed?.filter(c => !c.matched).length ?? 0

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="w-full max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#002D56] mb-3">
            <GraduationCap className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-[#002D56]">졸업네비</h1>
        </div>

        {selectionSummary && (
          <div className="mb-5 rounded-xl border border-[#002D56]/10 bg-white px-5 py-3 shadow-sm">
            <p className="text-xs font-semibold text-gray-400 mb-1">선택한 학과 정보</p>
            <p className="text-sm font-medium text-[#002D56] break-keep">{selectionSummary}</p>
          </div>
        )}

        {!parsed ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-lg font-semibold text-gray-800 mb-1">수강한 과목을 입력해주세요</h2>
            <p className="text-sm text-gray-500 mb-4">쉼표(,) 또는 줄바꿈으로 구분하여 입력하세요</p>

            <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-500 mb-4">
              <span className="font-medium">입력 예시: </span>
              미시경제학, 국제정치학개론, 대학영어, 컴퓨팅사고, 한국외대진로설계
            </div>

            <textarea
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="과목명을 입력하세요&#10;예: 자료구조, 알고리즘, 운영체제, 대학영어"
              rows={8}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#002D56] focus:border-transparent resize-none transition"
            />

            <div className="mt-4 flex gap-3">
              <button
                onClick={onBack}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition"
              >
                <ArrowLeft className="w-4 h-4" /> 이전
              </button>
              <button
                onClick={handleParse}
                disabled={!inputText.trim()}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#002D56] text-white text-sm font-semibold hover:bg-[#003D76] disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <Sparkles className="w-4 h-4" /> 과목 분석하기
              </button>
            </div>
          </div>
        ) : (
          <div>
            {unmatchedCount > 0 && (
              <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-amber-800">
                  {unmatchedCount}개 과목이 자동 매칭되지 않았습니다. 아래에서 영역과 학점을 직접 수정해주세요.
                </p>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-4">
              <h2 className="text-base font-semibold text-gray-800 mb-4">
                분석된 과목 <span className="text-gray-400 font-normal">({parsed.length}개)</span>
              </h2>

              <div className="space-y-2">
                {parsed.map((course, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-3 p-3 rounded-lg border ${
                      course.matched ? 'border-gray-100 bg-gray-50' : 'border-amber-100 bg-amber-50'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">{course.name}</div>
                      {editingIndex === idx ? (
                        <div className="flex gap-2 mt-2 flex-wrap">
                          <select
                            value={course.category}
                            onChange={e => handleCategoryChange(idx, e.target.value)}
                            className="text-xs bg-white border border-gray-200 rounded px-2 py-1 focus:outline-none"
                          >
                            <option value="major_required">전공필수</option>
                            <option value="major_elective">전공선택</option>
                            <option value="general_required">교양필수</option>
                            <option value="general_elective">교양선택</option>
                            <option value="basic">기초</option>
                            <option value="unmatched">제외</option>
                          </select>
                          <select
                            value={course.credits}
                            onChange={e => handleCreditsChange(idx, Number(e.target.value))}
                            className="text-xs bg-white border border-gray-200 rounded px-2 py-1 focus:outline-none"
                          >
                            {[1, 2, 3, 4].map(n => (
                              <option key={n} value={n}>{n}학점</option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[course.category] || categoryColors.unmatched}`}>
                            {categoryLabels[course.category] || course.category}
                          </span>
                          <span className="text-xs text-gray-400">{course.credits}학점</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingIndex(editingIndex === idx ? null : idx)}
                        className="text-xs px-2 py-1 rounded text-gray-500 hover:text-gray-700 hover:bg-gray-200 transition"
                      >
                        {editingIndex === idx ? '완료' : '수정'}
                      </button>
                      <button
                        onClick={() => handleRemove(idx)}
                        className="text-xs px-2 py-1 rounded text-red-400 hover:text-red-600 hover:bg-red-50 transition"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setParsed(null); setEditingIndex(null) }}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition"
              >
                <ArrowLeft className="w-4 h-4" /> 다시 입력
              </button>
              <button
                onClick={handleSubmit}
                disabled={parsed.filter(c => c.category !== 'unmatched').length === 0}
                className="flex-1 py-2.5 rounded-xl bg-[#002D56] text-white text-sm font-semibold hover:bg-[#003D76] disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                결과 분석하기 →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
