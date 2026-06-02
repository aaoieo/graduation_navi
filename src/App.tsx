import { useState } from 'react'
import { MainScreen } from './components/MainScreen'
import { InputMethodScreen } from './components/InputMethodScreen'
import { ManualInputScreen } from './components/ManualInputScreen'
import { ListInputScreen } from './components/ListInputScreen'
import { RequirementsCheckScreen } from './components/RequirementsCheckScreen'
import { ResultScreen } from './components/ResultScreen'
import { colleges, Course, getRequirementsForDepartment } from './data/hufsData'
import { calculateGraduation } from './lib/graduationCalc'

type Step = 'main' | 'inputMethod' | 'manual' | 'requirementsCheck' | 'list' | 'result'

interface Selection {
  college: string
  department: string
  track: string | string[]
  admissionYear: number
}

export default function App() {
  const [step, setStep] = useState<Step>('main')
  const [selection, setSelection] = useState<Selection | null>(null)
  const [inputMethod, setInputMethod] = useState<'manual' | 'list' | null>(null)
  const [pendingCourses, setPendingCourses] = useState<Course[]>([])
  const [resultData, setResultData] = useState<ReturnType<typeof calculateGraduation> | null>(null)

  const getCollegeName = () => {
    if (!selection) return ''
    return colleges.find(c => c.id === selection.college)?.name || selection.college
  }

  const getDepartmentName = () => {
    if (!selection) return ''
    const college = colleges.find(c => c.id === selection.college)
    const dept = college?.departments.find(d => d.id === selection.department)
    const deptName = dept?.name || selection.department
    if (Array.isArray(selection.track) && selection.track.length > 0) {
      const trackNames = selection.track.map(tid =>
        dept?.tracks?.find(t => t.id === tid)?.name || tid
      )
      return `${deptName} (${trackNames.join(' + ')})`
    }
    if (typeof selection.track === 'string' && selection.track) {
      const trackName = dept?.tracks?.find(t => t.id === selection.track)?.name || selection.track
      return `${deptName} (${trackName})`
    }
    return deptName
  }

  const handleMainNext = (data: Selection) => {
    setSelection(data)
    setStep('inputMethod')
  }

  const handleMethodSelect = (method: 'manual' | 'list') => {
    setInputMethod(method)
    setStep(method === 'manual' ? 'manual' : 'list')
  }

  // manual 입력 완료 → 요건 체크 화면으로
  const handleManualCoursesSubmit = (courses: Course[]) => {
    setPendingCourses(courses)
    setStep('requirementsCheck')
  }

  // 요건 체크 완료 → 결과 도출
  const handleRequirementsSubmit = (extraChecks: Record<string, boolean | number>) => {
    if (!selection) return
    const req = getRequirementsForDepartment(selection.department, selection.track, selection.admissionYear)
    const result = calculateGraduation(pendingCourses, req, extraChecks)
    setResultData(result)
    setStep('result')
  }

  // list 입력 완료 → 결과 도출 (기존과 동일)
  const handleListCoursesSubmit = (courses: Course[], extraChecks: Record<string, boolean | number> = {}) => {
    if (!selection) return
    const req = getRequirementsForDepartment(selection.department, selection.track, selection.admissionYear)
    const result = calculateGraduation(courses, req, extraChecks)
    setResultData(result)
    setStep('result')
  }

  const handleReset = () => {
    setStep('main')
    setSelection(null)
    setInputMethod(null)
    setPendingCourses([])
    setResultData(null)
  }

  const handleEditInput = () => {
    setStep(inputMethod === 'manual' ? 'manual' : 'list')
    setPendingCourses([])
    setResultData(null)
  }

  const getSelectionSummary = () => {
    if (!selection) return ''
    return `${getCollegeName()} · ${getDepartmentName()} · ${selection.admissionYear}학번`
  }

  return (
    <div className="min-h-screen">
      {step === 'main' && (
        <MainScreen onNext={handleMainNext} />
      )}
      {step === 'inputMethod' && selection && (
        <InputMethodScreen
          departmentName={`${getDepartmentName()} (${selection.admissionYear}학번)`}
          onSelectMethod={handleMethodSelect}
          onBack={() => setStep('main')}
        />
      )}
      {step === 'manual' && selection && (
        <ManualInputScreen
          departmentId={selection.department}
          trackSelection={selection.track}
          admissionYear={selection.admissionYear}
          selectionSummary={getSelectionSummary()}
          onSubmit={handleManualCoursesSubmit}
          onBack={() => setStep('inputMethod')}
        />
      )}
      {step === 'requirementsCheck' && selection && (
        <RequirementsCheckScreen
          courses={pendingCourses}
          requirement={getRequirementsForDepartment(selection.department, selection.track, selection.admissionYear)}
          selectionSummary={getSelectionSummary()}
          onSubmit={handleRequirementsSubmit}
          onBack={() => setStep('manual')}
        />
      )}
      {step === 'list' && selection && (
        <ListInputScreen
          departmentId={selection.department}
          trackSelection={selection.track}
          admissionYear={selection.admissionYear}
          selectionSummary={getSelectionSummary()}
          requirement={getRequirementsForDepartment(selection.department, selection.track, selection.admissionYear)}
          onSubmit={handleListCoursesSubmit}
          onBack={() => setStep('inputMethod')}
        />
      )}
      {step === 'result' && resultData && selection && (
        <ResultScreen
          result={resultData}
          collegeName={getCollegeName()}
          departmentName={`${getDepartmentName()} (${selection.admissionYear}학번)`}
          onReset={handleReset}
          onEditInput={handleEditInput}
        />
      )}
    </div>
  )
}
