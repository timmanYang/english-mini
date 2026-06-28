import type { Item, UnitsResponse, ApiResponse } from '../types'
import words from '../data/words'
import sentences from '../data/sentences'
import readings from '../data/readings'
import units from '../data/units'

export const fetchWords = (grade: number, semester: string): Item[] =>
  words[grade]?.[semester as 'upper' | 'lower'] || []

export const fetchSentences = (grade: number, semester: string): Item[] =>
  sentences[grade]?.[semester as 'upper' | 'lower'] || []

export const fetchReadings = (grade: number, semester: string): Item[] =>
  readings[grade]?.[semester as 'upper' | 'lower'] || []

export const fetchUnits = (grade: number, semester: string): UnitsResponse => {
  const list = units[grade]?.[semester as 'upper' | 'lower'] || []
  return { grade, totalUnits: list.length, units: list }
}

export const fetchGrades = (): ApiResponse => ({
  grade: 0, count: 4, label: 'grades', items: []
})
