import { useState } from 'react'
import { GraduationCap, ArrowLeft, Search, CheckSquare, Square, Plus, X } from 'lucide-react'
import {
  Course,
  GraduationRequirement,
  TrackSelection,
  getCoursesForDepartment,
  getTrackName,
} from '../data/hufsData'
import { ALL_GENERAL_COURSES, normalizeCourseName } from '../data/generalCourses'

interface ListInputScreenProps {
  departmentId: string
  trackSelection?: TrackSelection
  admissionYear?: number
  selectionSummary?: string
  requirement: GraduationRequirement
  onSubmit: (courses: Course[], extraChecks: Record<string, boolean | number>) => void
  onBack: () => void
}

const sectionColors = {
  major: { bg: 'bg-blue-50', border: 'border-blue-100', badge: 'bg-blue-100 text-blue-700', text: 'text-blue-800' },
  general: { bg: 'bg-green-50', border: 'border-green-100', badge: 'bg-green-100 text-green-700', text: 'text-green-800' },
  basic: { bg: 'bg-purple-50', border: 'border-purple-100', badge: 'bg-purple-100 text-purple-700', text: 'text-purple-800' },
}

// 교양선택 검색용 풀 (ALL_GENERAL_COURSES 중 elective만)
const ELECTIVE_POOL = ALL_GENERAL_COURSES.filter(c => c.category === 'general_elective')

export function ListInputScreen({
  departmentId,
  trackSelection,
  admissionYear,
  selectionSummary,
  requirement,
  onSubmit,
  onBack,
}: ListInputScreenProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [majorSearch, setMajorSearch] = useState('')

  // 전공 직접 추가
  const [majorAddSearch, setMajorAddSearch] = useState('')
  const [addedMajorCourses, setAddedMajorCourses] = useState<Course[]>([])

  // 교양선택 직접 추가
  const [electiveSearch, setElectiveSearch] = useState('')
  const [addedElectives, setAddedElectives] = useState<Course[]>([])
  const [extraChecks, setExtraChecks] = useState<Record<string, boolean | number>>({})

  const courseData = getCoursesForDepartment(departmentId, trackSelection, admissionYear)
  const selectedModuleIds = Array.isArray(trackSelection)
    ? trackSelection
    : trackSelection ? [trackSelection] : []
  const isConvergenceTalent = departmentId === 'convergence_talent' && selectedModuleIds.length > 0

  // 교양필수만 필터
  const requiredGeneralCourses = courseData.general.filter(c => c.category === 'general_required')

  // 검색어에 따라 교양선택 제안 (인라인 표시)
  const electiveSuggestions = (() => {
    const q = electiveSearch.trim()
    if (q.length < 1) return []
    const normQ = normalizeCourseName(q)
    return ELECTIVE_POOL.filter(c => {
      const normC = normalizeCourseName(c.name)
      return normC.includes(normQ) || c.name.toLowerCase().includes(q.toLowerCase())
    }).slice(0, 10)
  })()

  const toggle = (id: string) => {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelectedIds(next)
  }

  const toggleAll = (courses: Course[]) => {
    const ids = courses.map(c => c.id)
    const allSelected = ids.every(id => selectedIds.has(id))
    const next = new Set(selectedIds)
    if (allSelected) ids.forEach(id => next.delete(id))
    else ids.forEach(id => next.add(id))
    setSelectedIds(next)
  }

  // 교양선택 추가
  const addElective = (course: Course) => {
    if (!addedElectives.find(e => e.id === course.id)) {
      setAddedElectives(prev => [...prev, course])
    }
    setElectiveSearch('')
  }

  // 직접 입력으로 추가 (목록에 없는 경우)
  const addCustomElective = () => {
    const name = electiveSearch.trim()
    if (!name) return
    const existing = addedElectives.find(e => normalizeCourseName(e.name) === normalizeCourseName(name))
    if (existing) return
    const custom: Course = {
      id: `custom_elec_${Date.now()}`,
      name,
      credits: 3,
      category: 'general_elective',
    }
    setAddedElectives(prev => [...prev, custom])
    setElectiveSearch('')
  }

  const removeElective = (id: string) => {
    setAddedElectives(prev => prev.filter(e => e.id !== id))
  }

  // 전공 직접 추가 — 기존 목록에서 미추가 과목 제안
  const majorAddSuggestions = (() => {
    const q = majorAddSearch.trim()
    if (q.length < 1) return []
    const norm = (s: string) => s.replace(/\s/g, '').toLowerCase()
    const addedNames = new Set(addedMajorCourses.map(c => norm(c.name)))
    return courseData.major
      .filter(c => !selectedIds.has(c.id) && !addedNames.has(norm(c.name)) && norm(c.name).includes(norm(q)))
      .slice(0, 8)
  })()

  const addMajorCourse = (course: Course) => {
    if (!addedMajorCourses.find(c => c.id === course.id)) {
      setAddedMajorCourses(prev => [...prev, { ...course, id: `added_major_${course.id}` }])
    }
    setMajorAddSearch('')
  }

  const addCustomMajorCourse = () => {
    const name = majorAddSearch.trim()
    if (!name) return
    const norm = (s: string) => s.replace(/\s/g, '').toLowerCase()
    if (addedMajorCourses.find(c => norm(c.name) === norm(name))) return
    setAddedMajorCourses(prev => [...prev, {
      id: `custom_major_${Date.now()}`,
      name,
      credits: 3,
      category: 'major_elective',
    }])
    setMajorAddSearch('')
  }

  const removeAddedMajorCourse = (id: string) => {
    setAddedMajorCourses(prev => prev.filter(c => c.id !== id))
  }

  // 전체 코스: 전공 + 기초 + 교양필수(선택된것) + 교양선택(추가된것)
  const allListCourses = [...courseData.major, ...courseData.basic, ...requiredGeneralCourses]
  const totalSelected = selectedIds.size + addedMajorCourses.length + addedElectives.length

  const requiredCredits = allListCourses.filter(c => selectedIds.has(c.id)).reduce((s, c) => s + c.credits, 0)
  const addedMajorCredits = addedMajorCourses.reduce((s, c) => s + c.credits, 0)
  const electiveCredits = addedElectives.reduce((s, c) => s + c.credits, 0)
  const totalCredits = requiredCredits + addedMajorCredits + electiveCredits

  const filteredMajor = majorSearch
    ? courseData.major.filter(c => c.name.toLowerCase().includes(majorSearch.toLowerCase()))
    : courseData.major
  const filteredBasic = majorSearch
    ? courseData.basic.filter(c => c.name.toLowerCase().includes(majorSearch.toLowerCase()))
    : courseData.basic

  const moduleForCourse = (course: Course) =>
    course.moduleIds?.find(moduleId => selectedModuleIds.includes(moduleId))

  const majorCourseGroups = (() => {
    if (!isConvergenceTalent) {
      return [{ id: 'all', name: '전공 과목', courses: filteredMajor, showTitle: false }]
    }

    const commonCourses = filteredMajor.filter(course => !moduleForCourse(course))
    const moduleGroups = selectedModuleIds.map(moduleId => ({
      id: moduleId,
      name: getTrackName(departmentId, moduleId),
      courses: filteredMajor.filter(course => moduleForCourse(course) === moduleId),
      showTitle: true,
    }))

    return [
      ...(commonCourses.length > 0
        ? [{ id: 'common', name: '공통 전공', courses: commonCourses, showTitle: true }]
        : []),
      ...moduleGroups,
    ].filter(group => group.courses.length > 0)
  })()

  const handleSubmit = () => {
    const selectedFromList = allListCourses.filter(c => selectedIds.has(c.id))
    onSubmit([...selectedFromList, ...addedMajorCourses, ...addedElectives], extraChecks)
  }

  // ── 졸업요건 항목 빌드 ──
  // 영어성적
  const engLabel = requirement.englishOptions
    ? requirement.englishOptions.map(o => `${o.name} ${o.score}`).join(' / ')
    : 'FLEX 551 / TOEIC 645 이상'

  // 논문·시험 레이블
  const thesisOrExam = requirement.thesisOrExam ?? false

  // 공통 체크리스트 행
  const CourseRow = ({ course }: { course: Course }) => {
    const checked = selectedIds.has(course.id)
    return (
      <label className={`flex items-center gap-3 px-5 py-3 cursor-pointer hover:bg-gray-50 transition ${checked ? 'bg-blue-50/30' : ''}`}>
        <div className="flex-shrink-0">
          {checked ? <CheckSquare className="w-5 h-5 text-[#002D56]" /> : <Square className="w-5 h-5 text-gray-300" />}
        </div>
        <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggle(course.id)} />
        <div className="flex-1 min-w-0">
          <span className="text-sm text-gray-800">{course.name}</span>
          {course.isRequired && (
            <span className="ml-2 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">필수</span>
          )}
        </div>
        <span className="text-xs text-gray-400 flex-shrink-0">{course.credits}학점</span>
      </label>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="w-full max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#002D56] flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#002D56]">졸업네비</h1>
            <p className="text-sm text-gray-500">수강한 과목을 선택해주세요</p>
          </div>
        </div>

        {selectionSummary && (
          <div className="mb-5 rounded-xl border border-[#002D56]/10 bg-white px-5 py-3 shadow-sm">
            <p className="text-xs font-semibold text-gray-400 mb-1">선택한 학과 정보</p>
            <p className="text-sm font-medium text-[#002D56] break-keep">{selectionSummary}</p>
          </div>
        )}

        {/* 전공/기초 검색 */}
        <div className="relative mb-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={majorSearch}
            onChange={e => setMajorSearch(e.target.value)}
            placeholder="전공·기초 과목명 검색..."
            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#002D56] focus:border-transparent transition"
          />
        </div>

        {/* 진행 요약 */}
        <div className="sticky top-3 z-10 bg-white border border-gray-100 rounded-xl shadow-sm px-5 py-3 mb-5 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            <span className="font-semibold text-[#002D56]">{totalSelected}개</span> 과목 ·{' '}
            <span className="font-semibold text-[#002D56]">{totalCredits}학점</span>
          </div>
          <div className="text-xs text-gray-400">총 {requirement.totalCredits}학점 필요</div>
        </div>

        <div className="space-y-5">
          {/* ── 전공 과목 ── */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className={`flex items-center justify-between px-5 py-4 ${sectionColors.major.bg} border-b ${sectionColors.major.border}`}>
              <div>
                <h3 className={`font-semibold ${sectionColors.major.text}`}>전공 과목</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {courseData.major.filter(c => selectedIds.has(c.id)).reduce((s, c) => s + c.credits, 0) + addedMajorCredits} / {requirement.majorCredits}학점
                </p>
              </div>
              <button
                onClick={() => toggleAll(filteredMajor)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
                  filteredMajor.length > 0 && filteredMajor.every(c => selectedIds.has(c.id))
                    ? 'bg-gray-200 text-gray-600' : sectionColors.major.badge
                }`}
              >
                {filteredMajor.length > 0 && filteredMajor.every(c => selectedIds.has(c.id)) ? '전체 해제' : '전체 선택'}
              </button>
            </div>
            {filteredMajor.length === 0 && !majorSearch
              ? <div className="px-5 py-6 text-center text-sm text-gray-400">등록된 전공 과목 없음</div>
              : filteredMajor.length === 0
              ? <div className="px-5 py-6 text-center text-sm text-gray-400">검색 결과 없음</div>
              : (
                <div className="divide-y divide-gray-50">
                  {majorCourseGroups.map(group => (
                    <div key={group.id}>
                      {group.showTitle && (
                        <div className="flex items-center justify-between px-5 py-2.5 bg-gray-50/70">
                          <span className="text-xs font-semibold text-gray-600">{group.name}</span>
                          <span className="text-xs text-gray-400">
                            {group.courses.filter(c => selectedIds.has(c.id)).reduce((s, c) => s + c.credits, 0)}
                            {' / '}
                            {group.courses.reduce((s, c) => s + c.credits, 0)}학점
                          </span>
                        </div>
                      )}
                      <div className="divide-y divide-gray-50">
                        {group.courses.map(c => <CourseRow key={c.id} course={c} />)}
                      </div>
                    </div>
                  ))}
                </div>
              )
            }

            {/* 전공 직접 추가 */}
            <div className="border-t border-gray-100">
              <div className="px-5 py-2.5 bg-blue-50/60 border-b border-blue-50">
                <span className="text-xs font-semibold text-blue-600">전공선택 추가 <span className="font-normal text-gray-400">— 목록에 없는 과목을 검색하거나 직접 입력하세요</span></span>
              </div>

              {/* 추가된 전공 과목 태그 */}
              {addedMajorCourses.length > 0 && (
                <div className="px-5 py-3 flex flex-wrap gap-2 border-b border-gray-50">
                  {addedMajorCourses.map(course => (
                    <div key={course.id} className="flex items-center gap-1.5 bg-blue-100 text-blue-800 text-xs px-2.5 py-1.5 rounded-full">
                      <span>{course.name}</span>
                      <span className="text-blue-500">({course.credits}학점)</span>
                      <button onClick={() => removeAddedMajorCourse(course.id)} className="ml-0.5 text-blue-500 hover:text-blue-900 transition">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* 검색 입력 */}
              <div className="px-5 pt-3 pb-0">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    type="text"
                    value={majorAddSearch}
                    onChange={e => setMajorAddSearch(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        if (majorAddSuggestions.length > 0) addMajorCourse(majorAddSuggestions[0])
                        else addCustomMajorCourse()
                      }
                      if (e.key === 'Escape') setMajorAddSearch('')
                    }}
                    placeholder="과목명 검색 또는 직접 입력 후 Enter..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-24 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#002D56] focus:border-transparent transition"
                  />
                  {majorAddSearch && (
                    <button
                      onClick={addCustomMajorCourse}
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs bg-[#002D56] text-white px-2.5 py-1 rounded-md hover:bg-[#003D76] transition"
                    >
                      <Plus className="w-3 h-3" /> 직접 추가
                    </button>
                  )}
                </div>
              </div>

              {/* 제안 목록 */}
              {majorAddSuggestions.length > 0 && (
                <div className="mx-5 mt-2 mb-3 border border-gray-200 rounded-xl overflow-hidden">
                  {majorAddSuggestions.map((course, idx) => (
                    <button
                      key={course.id}
                      onClick={() => addMajorCourse(course)}
                      className={`w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-blue-50 active:bg-blue-100 transition text-left ${idx !== 0 ? 'border-t border-gray-100' : ''}`}
                    >
                      <span className="text-gray-800">{course.name}</span>
                      <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{course.credits}학점</span>
                    </button>
                  ))}
                </div>
              )}

              {majorAddSearch.trim() && majorAddSuggestions.length === 0 && (
                <p className="px-5 pb-3 text-xs text-gray-400 mt-1">
                  검색 결과 없음 — <span className="text-[#002D56] font-medium">직접 추가</span> 버튼으로 추가하세요
                </p>
              )}
              <div className="pb-2" />
            </div>
          </div>

          {/* ── 교양 과목 (필수만 체크리스트 + 선택은 검색 추가) ── */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className={`px-5 py-4 ${sectionColors.general.bg} border-b ${sectionColors.general.border}`}>
              <h3 className={`font-semibold ${sectionColors.general.text}`}>교양 과목</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {[...requiredGeneralCourses.filter(c => selectedIds.has(c.id)), ...addedElectives].reduce((s, c) => s + c.credits, 0)} / {requirement.generalCredits}학점
              </p>
            </div>

            {/* 교양필수 */}
            {requiredGeneralCourses.length > 0 && (
              <div>
                <div className="flex items-center justify-between px-5 py-2.5 bg-green-50/60 border-b border-green-50">
                  <span className="text-xs font-semibold text-green-700">교양필수</span>
                  <button
                    onClick={() => toggleAll(requiredGeneralCourses)}
                    className="text-xs text-green-700 hover:text-green-900 transition"
                  >
                    {requiredGeneralCourses.every(c => selectedIds.has(c.id)) ? '전체 해제' : '전체 선택'}
                  </button>
                </div>
                <div className="divide-y divide-gray-50">
                  {requiredGeneralCourses.map(c => <CourseRow key={c.id} course={c} />)}
                </div>
              </div>
            )}

            {/* 교양선택 추가 */}
            <div className="border-t border-gray-100">
              <div className="px-5 py-2.5 bg-gray-50/70 border-b border-gray-100">
                <span className="text-xs font-semibold text-gray-500">교양선택 <span className="font-normal text-gray-400">— 검색해서 추가하거나 직접 입력하세요</span></span>
              </div>

              {/* 이미 추가된 교양선택 과목들 */}
              {addedElectives.length > 0 && (
                <div className="px-5 py-3 flex flex-wrap gap-2 border-b border-gray-50">
                  {addedElectives.map(course => (
                    <div key={course.id} className="flex items-center gap-1.5 bg-green-100 text-green-800 text-xs px-2.5 py-1.5 rounded-full">
                      <span>{course.name}</span>
                      <span className="text-green-600">({course.credits}학점)</span>
                      <button onClick={() => removeElective(course.id)} className="ml-0.5 text-green-600 hover:text-green-900 transition">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* 검색 입력 */}
              <div className="px-5 pt-3 pb-0">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    type="text"
                    value={electiveSearch}
                    onChange={e => setElectiveSearch(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        if (electiveSuggestions.length > 0) addElective(electiveSuggestions[0])
                        else addCustomElective()
                      }
                      if (e.key === 'Escape') setElectiveSearch('')
                    }}
                    placeholder="과목명 검색 또는 직접 입력 후 Enter..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-24 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#002D56] focus:border-transparent transition"
                  />
                  {electiveSearch && (
                    <button
                      onClick={addCustomElective}
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs bg-[#002D56] text-white px-2.5 py-1 rounded-md hover:bg-[#003D76] transition"
                    >
                      <Plus className="w-3 h-3" /> 직접 추가
                    </button>
                  )}
                </div>
              </div>

              {/* 검색 결과 — 인라인으로 펼쳐서 스크롤 가능 */}
              {electiveSuggestions.length > 0 && (
                <div className="mx-5 mt-2 mb-3 border border-gray-200 rounded-xl overflow-hidden">
                  {electiveSuggestions.map((course, idx) => (
                    <button
                      key={course.id}
                      onClick={() => addElective(course)}
                      className={`w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-green-50 active:bg-green-100 transition text-left ${idx !== 0 ? 'border-t border-gray-100' : ''}`}
                    >
                      <span className="text-gray-800">{course.name}</span>
                      <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{course.credits}학점</span>
                    </button>
                  ))}
                </div>
              )}

              {/* 검색어 있는데 결과 없을 때 */}
              {electiveSearch.trim() && electiveSuggestions.length === 0 && (
                <p className="px-5 pb-3 text-xs text-gray-400 mt-1">
                  검색 결과 없음 — <span className="text-[#002D56] font-medium">직접 추가</span> 버튼으로 추가하세요
                </p>
              )}
              <div className="pb-2" />
            </div>
          </div>

          {/* ── 기초 과목 ── */}
          {courseData.basic.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className={`flex items-center justify-between px-5 py-4 ${sectionColors.basic.bg} border-b ${sectionColors.basic.border}`}>
                <div>
                  <h3 className={`font-semibold ${sectionColors.basic.text}`}>기초 과목</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {courseData.basic.filter(c => selectedIds.has(c.id)).reduce((s, c) => s + c.credits, 0)} / {requirement.basicCredits}학점
                  </p>
                </div>
                <button
                  onClick={() => toggleAll(filteredBasic)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
                    filteredBasic.length > 0 && filteredBasic.every(c => selectedIds.has(c.id))
                      ? 'bg-gray-200 text-gray-600' : sectionColors.basic.badge
                  }`}
                >
                  {filteredBasic.length > 0 && filteredBasic.every(c => selectedIds.has(c.id)) ? '전체 해제' : '전체 선택'}
                </button>
              </div>
              <div className="divide-y divide-gray-50">
                {filteredBasic.map(c => <CourseRow key={c.id} course={c} />)}
              </div>
            </div>
          )}

          {/* ── 졸업요건 체크 ── */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="flex items-center px-5 py-4 bg-orange-50 border-b border-orange-100">
              <h3 className="font-semibold text-orange-800">졸업요건 체크</h3>
            </div>
            <div className="divide-y divide-gray-50">

              {/* 영어성적 */}
              {requirement.englishScoreRequired && (
                <label className="flex items-start gap-3 px-5 py-3.5 cursor-pointer hover:bg-gray-50 transition">
                  <div className="flex-shrink-0 mt-0.5">
                    {extraChecks['english_score']
                      ? <CheckSquare className="w-5 h-5 text-[#002D56]" />
                      : <Square className="w-5 h-5 text-gray-300" />
                    }
                  </div>
                  <input type="checkbox" className="sr-only"
                    checked={!!(extraChecks['english_score'] ?? false)}
                    onChange={e => setExtraChecks(p => ({ ...p, english_score: e.target.checked }))} />
                  <div>
                    <div className="text-sm text-gray-800 font-medium">영어성적 인증 완료</div>
                    <div className="text-xs text-gray-500 mt-0.5">인정 기준 (택1): {engLabel}</div>
                  </div>
                </label>
              )}

              {/* 졸업논문 */}
              {(requirement.thesisRequired || thesisOrExam) && (
                <label className="flex items-start gap-3 px-5 py-3.5 cursor-pointer hover:bg-gray-50 transition">
                  <div className="flex-shrink-0 mt-0.5">
                    {extraChecks['thesis']
                      ? <CheckSquare className="w-5 h-5 text-[#002D56]" />
                      : <Square className="w-5 h-5 text-gray-300" />
                    }
                  </div>
                  <input type="checkbox" className="sr-only"
                    checked={!!(extraChecks['thesis'] ?? false)}
                    onChange={e => setExtraChecks(p => ({ ...p, thesis: e.target.checked }))} />
                  <div>
                    <div className="text-sm text-gray-800 font-medium">졸업논문 통과</div>
                    {thesisOrExam && <div className="text-xs text-orange-500 mt-0.5">졸업시험과 택1</div>}
                  </div>
                </label>
              )}

              {/* 졸업시험 */}
              {(requirement.graduationExamRequired || thesisOrExam) && (
                <label className="flex items-start gap-3 px-5 py-3.5 cursor-pointer hover:bg-gray-50 transition">
                  <div className="flex-shrink-0 mt-0.5">
                    {extraChecks['graduation_exam']
                      ? <CheckSquare className="w-5 h-5 text-[#002D56]" />
                      : <Square className="w-5 h-5 text-gray-300" />
                    }
                  </div>
                  <input type="checkbox" className="sr-only"
                    checked={!!(extraChecks['graduation_exam'] ?? false)}
                    onChange={e => setExtraChecks(p => ({ ...p, graduation_exam: e.target.checked }))} />
                  <div>
                    <div className="text-sm text-gray-800 font-medium">졸업시험 합격</div>
                    {thesisOrExam && <div className="text-xs text-orange-500 mt-0.5">졸업논문과 택1</div>}
                  </div>
                </label>
              )}

              {/* 기타 특수 요건 */}
              {(requirement.extraRequirements ?? []).map(req => {
                // D코인 등 숫자 입력
                if (req.type === 'number_input') {
                  const val = Number(extraChecks[`${req.key}_value`] ?? 0)
                  const pct = Math.min(100, Math.round((val / (req.targetValue ?? 1)) * 100))
                  return (
                    <div key={req.key} className="px-5 py-4">
                      <div className="text-sm font-medium text-gray-800 mb-1">{req.name}</div>
                      {req.description && <div className="text-xs text-gray-500 mb-2">{req.description}</div>}
                      <div className="flex items-center gap-3">
                        <input
                          type="number" min={0} max={req.targetValue ? req.targetValue * 2 : 9999}
                          value={typeof extraChecks[`${req.key}_value`] === 'number' ? (extraChecks[`${req.key}_value`] as number) : ''}
                          onChange={e => setExtraChecks(p => ({ ...p, [`${req.key}_value`]: Number(e.target.value) }))}
                          placeholder={`0 ~ ${req.targetValue}${req.unit ?? ''}`}
                          className="w-32 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#002D56]"
                        />
                        <span className="text-sm text-gray-500">/ {req.targetValue}{req.unit}</span>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${val >= (req.targetValue ?? 0) ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {pct}%
                        </span>
                      </div>
                      <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full transition-all ${val >= (req.targetValue ?? 0) ? 'bg-green-500' : 'bg-orange-400'}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                }

                // 투어리즘&웰니스 등 점수제
                if (req.type === 'score_breakdown') {
                  const total = (req.categories ?? []).reduce((sum, cat) => sum + Number(extraChecks[`${req.key}_${cat.key}`] ?? 0), 0)
                  const passing = req.passingScore ?? 100
                  return (
                    <div key={req.key} className="px-5 py-4">
                      <div className="flex items-center justify-between mb-1">
                        <div className="text-sm font-medium text-gray-800">{req.name}</div>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${total >= passing ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                          {total} / {passing}점
                        </span>
                      </div>
                      {req.description && <div className="text-xs text-gray-500 mb-3">{req.description}</div>}
                      <div className="space-y-3">
                        {(req.categories ?? []).map(cat => (
                          <div key={cat.key}>
                            <div className="text-xs font-medium text-gray-600 mb-1">{cat.name}</div>
                            <div className="space-y-1">
                              {/* 없음 옵션 */}
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name={`${req.key}_${cat.key}`} value="0"
                                  checked={!extraChecks[`${req.key}_${cat.key}`] || extraChecks[`${req.key}_${cat.key}`] === false}
                                  onChange={() => setExtraChecks(p => ({ ...p, [`${req.key}_${cat.key}`]: 0 }))}
                                  className="accent-[#002D56]" />
                                <span className="text-xs text-gray-500">해당 없음 (0점)</span>
                              </label>
                              {cat.options.map(opt => (
                                <label key={opt.score} className="flex items-center gap-2 cursor-pointer">
                                  <input type="radio" name={`${req.key}_${cat.key}`} value={opt.score}
                                    checked={Number(extraChecks[`${req.key}_${cat.key}`]) === opt.score}
                                    onChange={() => setExtraChecks(p => ({ ...p, [`${req.key}_${cat.key}`]: opt.score }))}
                                    className="accent-[#002D56]" />
                                  <span className="text-xs text-gray-700">{opt.label} <span className="text-[#002D56] font-medium">+{opt.score}점</span></span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                }

                // 단순 체크
                return (
                  <label key={req.key} className="flex items-start gap-3 px-5 py-3.5 cursor-pointer hover:bg-gray-50 transition">
                    <div className="flex-shrink-0 mt-0.5">
                      {extraChecks[req.key]
                        ? <CheckSquare className="w-5 h-5 text-[#002D56]" />
                        : <Square className="w-5 h-5 text-gray-300" />
                      }
                    </div>
                    <input type="checkbox" className="sr-only"
                      checked={!!(extraChecks[req.key] ?? false)}
                      onChange={e => setExtraChecks(p => ({ ...p, [req.key]: e.target.checked }))} />
                    <div>
                      <div className="text-sm text-gray-800 font-medium">{req.name}</div>
                      {req.description && <div className="text-xs text-gray-500 mt-0.5">{req.description}</div>}
                    </div>
                  </label>
                )
              })}
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-4 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition"
          >
            <ArrowLeft className="w-4 h-4" /> 이전
          </button>
          <button
            onClick={handleSubmit}
            disabled={totalSelected === 0}
            className="flex-1 py-3 rounded-xl bg-[#002D56] text-white text-sm font-semibold hover:bg-[#003D76] disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            분석 결과 보기 ({totalSelected}개 과목) →
          </button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          졸업네비의 분석 결과는 참고용입니다. 최종 졸업 가능 여부는 학교 공식 졸업사정을 확인하세요.
        </p>
      </div>
    </div>
  )
}
