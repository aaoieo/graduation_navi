import { useState } from 'react'
import { GraduationCap, ChevronDown } from 'lucide-react'
import { colleges, convergenceTalentMandatoryModuleIds, convergenceTalentModuleGroups } from '../data/hufsData'

interface MainScreenProps {
  onNext: (data: { college: string; department: string; track: string | string[]; admissionYear: number }) => void
}

const currentYear = new Date().getFullYear()
const admissionYears = Array.from({ length: 10 }, (_, i) => currentYear - i)

export function MainScreen({ onNext }: MainScreenProps) {
  const [college, setCollege] = useState('')
  const [department, setDepartment] = useState('')
  const [track, setTrack] = useState('')
  const [selectedModules, setSelectedModules] = useState<string[]>([])
  const [admissionYear, setAdmissionYear] = useState<number>(currentYear)

  const selectedCollege = colleges.find(c => c.id === college)
  const departments = selectedCollege?.departments || []
  const selectedDept = departments.find(d => d.id === department)
  const tracks = selectedDept?.tracks || []
  const isConvergenceTalent = department === 'convergence_talent'
  const requiresTrack = department === 'semiconductor'
  const hasMandatoryModule = selectedModules.some(moduleId => convergenceTalentMandatoryModuleIds.includes(moduleId))

  const toggleModule = (moduleId: string) => {
    setSelectedModules(prev => {
      if (prev.includes(moduleId)) {
        return prev.filter(m => m !== moduleId)
      }
      if (prev.length >= 3) return prev
      return [...prev, moduleId]
    })
  }

  const handleSubmit = () => {
    if (college && department && !isSubmitDisabled) {
      if (isConvergenceTalent) {
        onNext({ college, department, track: selectedModules, admissionYear })
      } else {
        onNext({ college, department, track, admissionYear })
      }
    }
  }

  const isSubmitDisabled = !college || !department ||
    (isConvergenceTalent && (selectedModules.length !== 3 || !hasMandatoryModule)) ||
    (requiresTrack && !track)

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#002D56] mb-4">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-[#002D56] mb-2">졸업네비</h1>
          <p className="text-gray-500 text-sm leading-relaxed">
            학과와 수강 과목 정보를 기반으로 졸업까지 남은 요건을<br />
            시각적으로 분석해주는 한국외국어대학교 전용 졸업 시뮬레이터
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-6">학과 정보를 선택해주세요</h2>

          <div className="space-y-4">
            {/* College select */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">단과대학</label>
              <div className="relative">
                  <select
                    value={college}
                    onChange={e => { setCollege(e.target.value); setDepartment(''); setTrack(''); setSelectedModules([]) }}
                  className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 pr-10 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#002D56] focus:border-transparent transition"
                >
                  <option value="">단과대학을 선택하세요</option>
                  {colleges.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Department select */}
            {college && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">학과</label>
                <div className="relative">
                  <select
                    value={department}
                    onChange={e => { setDepartment(e.target.value); setTrack(''); setSelectedModules([]) }}
                    className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 pr-10 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#002D56] focus:border-transparent transition"
                  >
                    <option value="">학과를 선택하세요</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            )}

            {/* Track select or Module multi-select */}
            {department && tracks.length > 0 && (
              isConvergenceTalent ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    세부모듈 선택 <span className="text-[#002D56] font-semibold">({selectedModules.length}/3)</span>
                  </label>
                  <p className="text-xs text-amber-600 mb-3 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    영어통번역·아랍어통번역·중국어통번역·이탈리아·EU전략 중 1개 필수 포함 · 정확히 3개 선택
                  </p>
                  <div className="space-y-3">
                    {convergenceTalentModuleGroups.map(group => (
                      <div key={group.id} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{group.name}</p>
                        <div className="space-y-1.5">
                          {group.moduleIds.map(modId => {
                            const modTrack = tracks.find(t => t.id === modId)
                            if (!modTrack) return null
                            const checked = selectedModules.includes(modId)
                            const disabled = !checked && selectedModules.length >= 3
                            const isMandatoryOption = convergenceTalentMandatoryModuleIds.includes(modId)
                            return (
                              <label
                                key={modId}
                                className={`flex items-center gap-2.5 cursor-pointer rounded-md px-2 py-1.5 transition ${
                                  checked ? 'bg-[#002D56]/10' : disabled ? 'opacity-40' : 'hover:bg-gray-100'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={disabled}
                                  onChange={() => toggleModule(modId)}
                                  className="w-4 h-4 accent-[#002D56]"
                                />
                                <span className={`text-sm ${checked ? 'text-[#002D56] font-medium' : 'text-gray-700'}`}>
                                  {modTrack.name}
                                  {isMandatoryOption && (
                                    <span className="ml-1.5 text-[11px] text-amber-600">필수후보</span>
                                  )}
                                </span>
                              </label>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  {selectedModules.length === 3 && !hasMandatoryModule && (
                    <p className="text-xs text-red-500 mt-2">
                      필수 세부모듈 후보 4개 중 1개를 포함해야 합니다.
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {requiresTrack ? '전공' : '트랙'}
                    {!requiresTrack && <span className="text-gray-400 font-normal"> (선택사항)</span>}
                  </label>
                  <div className="relative">
                    <select
                      value={track}
                      onChange={e => setTrack(e.target.value)}
                      className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 pr-10 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#002D56] focus:border-transparent transition"
                    >
                      <option value="">
                        {requiresTrack ? '전공을 선택하세요' : '트랙을 선택하세요 (선택안함 가능)'}
                      </option>
                      {tracks.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                  {requiresTrack && (
                    <p className="text-xs text-amber-600 mt-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      반도체전자공학부는 반도체공학전공 또는 전자공학전공 중 하나를 선택해야 합니다.
                    </p>
                  )}
                </div>
              )
            )}

            {/* Admission year select */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">학번</label>
              <div className="relative">
                <select
                  value={admissionYear}
                  onChange={e => setAdmissionYear(Number(e.target.value))}
                  className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 pr-10 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#002D56] focus:border-transparent transition"
                >
                  {admissionYears.map(y => (
                    <option key={y} value={y}>{y}학번</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              <p className="text-xs text-gray-400 mt-1">학번에 따라 졸업요건이 다를 수 있습니다.</p>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isSubmitDisabled}
              className="w-full mt-2 py-3.5 rounded-xl bg-[#002D56] text-white font-semibold text-base hover:bg-[#003D76] disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              다음 단계로 →
            </button>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="text-center text-xs text-gray-400 mt-6 leading-relaxed">
          졸업네비의 분석 결과는 입력된 데이터와 등록된 졸업요건을 기반으로 한 참고용 결과입니다.<br />
          최종 졸업 가능 여부는 한국외국어대학교 공식 졸업사정 결과를 반드시 확인해야 합니다.
        </p>
      </div>
    </div>
  )
}
