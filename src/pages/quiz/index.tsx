import { useState, useMemo, useCallback } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useData } from '../../services/dataLoader'
import { playCorrect, playWrong, playComplete } from '../../utils/sound'
import { getResultMsg } from '../../utils/messages'
import { pickItems } from '../../utils/shuffle'
import Confetti from '../../components/Confetti'
import SpeakerButton from '../../components/SpeakerButton'
import type { DataType, Question } from '../../types'
import './index.css'

const QUIZ_COUNT = 10

function buildQuestions(list: { en: string; zh: string }[], count: number): Question[] {
  const shuffled = [...list].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count).map(item => {
    const others = list.filter(w => w.zh !== item.zh).sort(() => Math.random() - 0.5).slice(0, 3)
    const options = [item.zh, ...others.map(w => w.zh)].sort(() => Math.random() - 0.5)
    return { en: item.en, zh: item.zh, options }
  })
}

export default function Quiz() {
  const router = Taro.useRouter()
  const { grade, semester, type } = router.params
  const gradeNum = Number(grade)
  const sem = (semester === 'lower' ? 'lower' : 'upper') as 'upper' | 'lower'
  const dataType: DataType = type === 'sentences' ? 'sentences' : 'words'
  const { list, loading } = useData(gradeNum, dataType, sem)

  const questions = useMemo(() => buildQuestions(list, QUIZ_COUNT), [list])
  const [qIndex, setQIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [answerState, setAnswerState] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const handleAnswer = useCallback((option: string) => {
    if (answerState !== 'idle') return
    setSelected(option)
    if (option === questions[qIndex].zh) {
      setAnswerState('correct')
      setScore(s => s + 1)
      playCorrect()
    } else {
      setAnswerState('wrong')
      playWrong()
    }
  }, [answerState, questions, qIndex])

  const next = useCallback(() => {
    if (qIndex < questions.length - 1) {
      setQIndex(i => i + 1)
      setSelected(null)
      setAnswerState('idle')
    } else {
      setFinished(true)
      playComplete()
    }
  }, [qIndex, questions.length])

  if (loading || !questions.length) {
    return (
      <View className='page'>
        <View className='loading-state'><View className='loading-spinner' /><Text>加载中...</Text></View>
      </View>
    )
  }

  const current = questions[qIndex]
  const progress = ((qIndex + 1) / questions.length) * 100
  const result = finished ? getResultMsg(score, questions.length) : null

  if (finished && result) {
    return (
      <View className='page'>
        <View className='overlay'>
          {score / questions.length >= 0.8 && <Confetti count={50} duration={3500} />}
          <View className='results-card'>
            <View className='result-icon'>{result.emoji}</View>
            <Text style='font-size:1.3rem;font-weight:700;display:block;'>{result.title}</Text>
            <View className='score'>{score} / {questions.length}</View>
            <Text className='result-message'>{result.msg}</Text>
            <View className='results-actions'>
              <Button className='btn-retry' onClick={() => Taro.redirectTo({ url: `/pages/quiz/index?grade=${grade}&semester=${semester}&type=${type}` })}>🔄 再来一次</Button>
              <Button className='btn-home' onClick={() => Taro.navigateBack()}>🏠 返回</Button>
            </View>
          </View>
        </View>
      </View>
    )
  }

  return (
    <View className='page'>
      <View className='polkadot-bg' />
      <View className='game-container'>
        <View className='game-header'>
          <Button className='back-btn' onClick={() => Taro.navigateBack()}>← 返回</Button>
          <Text className='progress-text'>{qIndex + 1} / {questions.length}</Text>
        </View>
        <View className='progress-bar-wrap'>
          <View className='progress-bar-fill' style={{ width: `${progress}%` }} />
        </View>
        <View className='game-card'>
          <View className='quiz-en-row'>
            <Text className='quiz-en'>{current.en}</Text>
            <SpeakerButton text={current.en} size={28} />
          </View>
        </View>
        <View className='quiz-options'>
          {current.options.map((opt, i) => {
            let cls = 'quiz-option'
            if (answerState !== 'idle') {
              if (opt === current.zh) cls += ' option-correct'
              else if (opt === selected) cls += ' option-wrong'
              else cls += ' option-dimmed'
            }
            return (
              <View key={i} className={cls} onClick={() => handleAnswer(opt)}>
                <Text>{opt}</Text>
              </View>
            )
          })}
        </View>
        {answerState !== 'idle' && (
          <Button className='btn-next-quiz' onClick={next}>
            {qIndex < questions.length - 1 ? '下一题 →' : '查看结果 →'}
          </Button>
        )}
      </View>
    </View>
  )
}
