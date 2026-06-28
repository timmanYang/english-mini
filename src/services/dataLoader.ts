import { fetchWords, fetchSentences, fetchReadings, fetchUnits } from './api'
import type { DataType, DataState, Unit } from '../types'

function fetchData(type: DataType, grade: number, semester: string) {
  switch (type) {
    case 'words': return fetchWords(grade, semester)
    case 'sentences': return fetchSentences(grade, semester)
    case 'readings': return fetchReadings(grade, semester)
    default: return []
  }
}

export function useData(grade: number | undefined, type: DataType, semester: string = 'upper'): DataState {
  if (grade === undefined) return { list: [], loading: false, error: null }
  return { list: fetchData(type, grade, semester), loading: false, error: null }
}

export function useUnits(grade: number | undefined, semester: string = 'upper') {
  if (grade === undefined) return { units: [], loading: false, error: null }
  const res = fetchUnits(grade, semester)
  return { units: res.units, loading: false, error: null }
}
