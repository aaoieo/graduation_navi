import { useState } from 'react'
import { GraduationCap, ArrowLeft, CheckSquare, Square, Plus } from 'lucide-react'
import { Course, GraduationRequirement } from '../data/hufsData'

interface RequirementsCheckScreenProps {
  courses: Course[]
  requirement: GraduationRequirement
  selectionSummary?: string
  onSubmit: (extraChecks: Record<string, boolean | number>) => void
  onBack: () => void
}

export function RequirementsCheckScreen({
  courses,
  requirement,
  selectionSummary,
  onSubmit,
  onBack,
}: RequirementsCheckScreenProps) {
  const [extraChecks, setExtraChecks] = useState<Record<string, boolean | number>>({})

  const majorCredits = courses
    .filter(c => c.category === 'major_required' || c.category === 'major_elective')
    .reduce((s, c) => s + c.credits, 0)
  const generalCredits = courses
    .filter(c => c.category === 'general_required' || c.category === 'general_elective')
    .reduce((s, c) => s + c.credits, 0)
  const basicCredits = courses
    .filter(c => c.category === 'basic')
    .reduce((s, c) => s + c.credits, 0)
  const totalCredits = majorCredits + generalCredits + basicCredits

  const engLabel = requirement.englishOptions
    ? requirement.englishOptions.map(o => `${o.name} ${o.score}`).join(' / ')
    : 'FLEX 551 / TOEIC 645 이상'

  const thesisOrExam = requirement.thesisOrExam ?? false

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="w-full max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#002D56] flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#002D56]">졸업네비</h1>
            <p className="text-sm text-gray-500">졸업요건을 확인해주세요</p>
          </div>
        </div>

        {selectionSummary && (
          <div className="mb-5 rounded-xl border border-[#002D56]/10 bg-white px-5 py-3 shadow-sm">
            <p className="text-xs font-semibold text-gray-400 mb-1">선택한 학과 정보</p>
            <p className="text-sm font-medium text-[#002D56] break-keep">{selectionSummary}</p>
          </div>
        )}

        {/* 입력 과목 요약 */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 mb-5">
          <p className="text-xs font-semibold text-gray-400 mb-3">입력한 과목 요약</p>
          <div className="grid grid-cols-4 gap-3 text-center">
            <div>
              <p className="text-lg font-bold text-[#002D56]">{totalCredits}</p>
              <p className="text-xs text-gray-400">총 학점</p>
            </div>
            <div>
              <p className="text-lg font-bold text-blue-600">{majorCredits}</p>
              <p className="text-xs text-gray-400">전공</p>
            </div>
            <div>
              <p className="text-lg font-bold text-green-600">{generalCredits}</p>
              <p className="text-xs text-gray-400">교양</p>
            </div>
            <div>
              <p className="text-lg font-bold text-purple-600">{basicCredits}</p>
              <p className="text-xs text-gray-400">기초</p>
            </div>
          </div>
        </div>

        {/* 졸업요건 체크리스트 */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-5">
          <div className="flex items-center px-5 py-4 bg-orange-50 border-b border-orange-100">
            <h3 className="font-semibold text-orange-800">졸업요건 체크</h3>
            <p className="text-xs text-orange-600 ml-2">— 해당하는 항목을 모두 체크해주세요</p>
          </div>
          <div className="divide-y divide-gray-50">

            {/* 영어성적 */}
            {requirement.englishScoreRequired && (
              <label className="flex items-start gap-3 px-5 py-4 cursor-pointer hover:bg-gray-50 transition">
                <div className="flex-shrink-0 mt-0.5">
                  {extraChecks['english_score']
                    ? <CheckSquare className="w-5 h-5 text-[#002D56]" />
                    : <Square className="w-5 h-5 text-gray-300" />}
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
              <label className="flex items-start gap-3 px-5 py-4 cursor-pointer hover:bg-gray-50 transition">
                <div className="flex-shrink-0 mt-0.5">
                  {extraChecks['thesis']
                    ? <CheckSquare className="w-5 h-5 text-[#002D56]" />
                    : <Square className="w-5 h-5 text-gray-300" />}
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
              <label className="flex items-start gap-3 px-5 py-4 cursor-pointer hover:bg-gray-50 transition">
                <div className="flex-shrink-0 mt-0.5">
                  {extraChecks['graduation_exam']
                    ? <CheckSquare className="w-5 h-5 text-[#002D56]" />
                    : <Square className="w-5 h-5 text-gray-300" />}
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

              return (
                <label key={req.key} className="flex items-start gap-3 px-5 py-4 cursor-pointer hover:bg-gray-50 transition">
                  <div className="flex-shrink-0 mt-0.5">
                    {extraChecks[req.key]
                      ? <CheckSquare className="w-5 h-5 text-[#002D56]" />
                      : <Square className="w-5 h-5 text-gray-300" />}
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

            {/* 아무 요건도 없을 때 */}
            {!requirement.englishScoreRequired &&
              !requirement.thesisRequired &&
              !requirement.graduationExamRequired &&
              !thesisOrExam &&
              (requirement.extraRequirements ?? []).length === 0 && (
              <div className="px-5 py-6 text-center text-sm text-gray-400">
                별도 확인이 필요한 졸업요건이 없습니다
              </div>
            )}
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-4 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition"
          >
            <ArrowLeft className="w-4 h-4" /> 이전
          </button>
          <button
            onClick={() => onSubmit(extraChecks)}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#002D56] text-white text-sm font-semibold hover:bg-[#003D76] transition"
          >
            <Plus className="w-4 h-4" /> 결과 분석하기 →
          </button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          졸업네비의 분석 결과는 참고용입니다. 최종 졸업 가능 여부는 학교 공식 졸업사정을 확인하세요.
        </p>
      </div>
    </div>
  )
}
