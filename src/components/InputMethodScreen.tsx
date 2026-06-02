import { GraduationCap, PenLine, ListChecks, ArrowLeft } from 'lucide-react'

interface InputMethodScreenProps {
  departmentName: string
  onSelectMethod: (method: 'manual' | 'list') => void
  onBack: () => void
}

export function InputMethodScreen({ departmentName, onSelectMethod, onBack }: InputMethodScreenProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#002D56] mb-4">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-[#002D56] mb-2">졸업네비</h1>
          <p className="text-gray-500 text-sm">{departmentName}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">과목 입력 방식을 선택하세요</h2>
          <p className="text-sm text-gray-500 mb-6">수강한 과목을 어떤 방식으로 입력하시겠어요?</p>

          <div className="space-y-3">
            <button
              onClick={() => onSelectMethod('list')}
              className="w-full flex items-start gap-4 p-5 rounded-xl border-2 border-[#002D56] bg-[#002D56]/5 hover:bg-[#002D56]/10 transition text-left"
            >
              <div className="mt-0.5 w-10 h-10 rounded-lg bg-[#002D56] flex items-center justify-center flex-shrink-0">
                <ListChecks className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-semibold text-[#002D56] mb-1">리스트에서 선택</div>
                <div className="text-sm text-gray-500">학과별 과목 목록에서 이수한 과목을 체크하는 방식 · 추천</div>
              </div>
            </button>

            <button
              onClick={() => onSelectMethod('manual')}
              className="w-full flex items-start gap-4 p-5 rounded-xl border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition text-left"
            >
              <div className="mt-0.5 w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                <PenLine className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-800 mb-1">직접 입력</div>
                <div className="text-sm text-gray-500">수강한 과목명을 직접 텍스트로 입력하는 방식</div>
              </div>
            </button>
          </div>
        </div>

        <button
          onClick={onBack}
          className="mt-6 mx-auto flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition"
        >
          <ArrowLeft className="w-4 h-4" /> 이전 단계로
        </button>
      </div>
    </div>
  )
}
