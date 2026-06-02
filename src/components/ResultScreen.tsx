import { GraduationCap, CheckCircle2, AlertCircle, XCircle, RotateCcw, ChevronRight } from 'lucide-react'
import { GraduationResult } from '../lib/graduationCalc'

interface ResultScreenProps {
  result: GraduationResult
  collegeName: string
  departmentName: string
  onReset: () => void
  onEditInput: () => void
}

const statusConfig = {
  possible: {
    icon: CheckCircle2,
    label: '졸업 가능',
    color: 'text-green-600',
    bg: 'bg-green-50',
    border: 'border-green-200',
    barColor: 'bg-green-500',
  },
  partial: {
    icon: AlertCircle,
    label: '일부 요건 부족',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    barColor: 'bg-amber-500',
  },
  impossible: {
    icon: XCircle,
    label: '졸업 불가',
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200',
    barColor: 'bg-red-500',
  },
  check_needed: {
    icon: AlertCircle,
    label: '추가 확인 필요',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    barColor: 'bg-blue-500',
  },
}

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>{value} / {max} 학점</span>
        <span>{pct}%</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

function AreaCard({ title, earned, required, color, deficit }: {
  title: string; earned: number; required: number; color: string; deficit: number
}) {
  const fulfilled = deficit === 0
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-gray-800">{title}</h4>
        {fulfilled
          ? <CheckCircle2 className="w-4 h-4 text-green-500" />
          : <XCircle className="w-4 h-4 text-red-400" />
        }
      </div>
      <ProgressBar value={earned} max={required} color={color} />
      {!fulfilled && (
        <p className="mt-2 text-xs font-medium text-red-500">{deficit}학점 부족</p>
      )}
      {fulfilled && (
        <p className="mt-2 text-xs font-medium text-green-600">충족 ✓</p>
      )}
    </div>
  )
}

export function ResultScreen({ result, collegeName, departmentName, onReset, onEditInput }: ResultScreenProps) {
  const status = statusConfig[result.graduationStatus]
  const StatusIcon = status.icon

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="w-full max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#002D56] flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#002D56]">졸업네비</h1>
            <p className="text-sm text-gray-500">{collegeName} · {departmentName}</p>
          </div>
        </div>

        {/* Summary card */}
        <div className={`rounded-2xl border p-6 mb-5 ${status.bg} ${status.border}`}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <StatusIcon className={`w-5 h-5 ${status.color}`} />
                <span className={`font-bold text-lg ${status.color}`}>{status.label}</span>
              </div>
              <p className="text-sm text-gray-600">졸업 요건 분석 결과입니다</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-[#002D56]">{result.overallProgress}%</div>
              <div className="text-xs text-gray-500">전체 진행률</div>
            </div>
          </div>

          <div className="w-full bg-white/60 rounded-full h-3 mb-4">
            <div
              className={`h-3 rounded-full transition-all duration-700 ${status.barColor}`}
              style={{ width: `${result.overallProgress}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/60 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-gray-800">{result.totalEarned}</div>
              <div className="text-xs text-gray-500">이수 학점</div>
            </div>
            <div className="bg-white/60 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-gray-800">{result.totalArea.deficit}</div>
              <div className="text-xs text-gray-500">부족 학점</div>
            </div>
            <div className="bg-white/60 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-gray-800">
                {result.expectedSemesters === 0 ? '0' : `${result.expectedSemesters}`}
              </div>
              <div className="text-xs text-gray-500">예상 추가학기</div>
            </div>
          </div>
        </div>

        {/* Area breakdown */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <AreaCard
            title="전공"
            earned={result.majorEarned}
            required={result.majorRequired}
            color="bg-blue-500"
            deficit={result.majorArea.deficit}
          />
          <AreaCard
            title="교양"
            earned={result.generalEarned}
            required={result.generalRequired}
            color="bg-green-500"
            deficit={result.generalArea.deficit}
          />
          <AreaCard
            title="기초"
            earned={result.basicEarned}
            required={result.basicRequired}
            color="bg-purple-500"
            deficit={result.basicArea.deficit}
          />
        </div>

        {/* Required courses */}
        {result.requiredCoursesStatus.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-5">
            <h3 className="font-semibold text-gray-800 mb-3">필수 과목 이수 현황</h3>
            <div className="grid grid-cols-2 gap-2">
              {result.requiredCoursesStatus.map(rc => (
                <div key={rc.name} className={`flex items-center gap-2 p-2.5 rounded-lg text-sm ${
                  rc.completed ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
                }`}>
                  {rc.completed
                    ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    : <XCircle className="w-4 h-4 flex-shrink-0" />
                  }
                  <span className="truncate">{rc.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Extra requirements */}
        {result.extraRequirementsStatus.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-5">
            <h3 className="font-semibold text-gray-800 mb-3">졸업요건 충족 현황</h3>
            <div className="space-y-2">
              {result.extraRequirementsStatus.map(req => (
                <div key={req.key} className={`flex items-center gap-3 p-3 rounded-lg text-sm ${
                  req.passed ? 'bg-green-50' : 'bg-red-50'
                }`}>
                  {req.passed
                    ? <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                    : <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  }
                  <span className={req.passed ? 'text-green-700' : 'text-red-600'}>{req.name}</span>
                  <span className={`ml-auto text-xs font-medium ${req.passed ? 'text-green-600' : 'text-red-500'}`}>
                    {req.passed ? '충족' : '미충족'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {result.recommendations.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">추천 안내</h3>
            <div className="space-y-2.5">
              {result.recommendations.map((rec, i) => (
                <div key={i} className={`flex items-start gap-2.5 p-3.5 rounded-xl text-sm ${
                  result.graduationStatus === 'possible'
                    ? 'bg-green-50 border border-green-100'
                    : 'bg-amber-50 border border-amber-100'
                }`}>
                  <ChevronRight className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                    result.graduationStatus === 'possible' ? 'text-green-600' : 'text-amber-600'
                  }`} />
                  <p className="text-gray-700">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={onEditInput}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition"
          >
            입력 수정
          </button>
          <button
            onClick={onReset}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#002D56] text-white text-sm font-semibold hover:bg-[#003D76] transition"
          >
            <RotateCcw className="w-4 h-4" /> 처음으로
          </button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-5 leading-relaxed">
          졸업네비의 분석 결과는 입력된 데이터와 등록된 졸업요건을 기반으로 한 참고용 결과입니다.<br />
          최종 졸업 가능 여부는 한국외국어대학교 공식 졸업사정 결과를 반드시 확인해야 합니다.
        </p>
      </div>
    </div>
  )
}
