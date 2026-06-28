import { useState, useMemo, useCallback } from 'react'
import { View, Text, Button, Input } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useData } from '../../services/dataLoader'
import { playCorrect, playWrong, playComplete } from '../../utils/sound'
import { getResultMsg } from '../../utils/messages'
import { pickItems } from '../../utils/shuffle'
import Confetti from '../../components/Confetti'
import SpeakerButton from '../../components/SpeakerButton'
import './index.css'

const SPELLING_COUNT = 10

export default function Spelling() {
  const router = Taro.useRouter()
  const { grade, semester } = router.params
  const gradeNum = Number(grade)
  const sem = (semester === 'lower' ? 'lower' : 'upper') as 'upper' | 'lower'
  const { list, loading } = useData(gradeNum, 'words', sem)

  const questionList = useMemo(() => pickItems(list, SPELLING_COUNT, `spelling_${grade}_word`), [list, grade])
  const [qIndex, setQIndex] = useState(0)
  const [inputVal, setInputVal] = useState('')
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const handleSubmit = useCallback(() => {
    if (result !== 'idle') return
    const isCorrect = inputVal.trim().toLowerCase() === questionList[qIndex].en.toLowerCase()
    if (isCorrect) { playCorrect(); setScore(s => s + 1) } else { playWrong() }
    setResult(isCorrect ? 'correct' : 'wrong')
  }, [inputVal, result, questionList, qIndex])

  const next = useCallback(() => {
    if (qIndex < questionList.length - 1) {
      setQIndex(i => i + 1)
      setInputVal('')
      setResult('idle')
    } else {
      setFinished(true)
      playComplete()
    }
  }, [qIndex, questionList.length])

  if (loading || !questionList.length) {
    return (
      <View className='page'>
        <View className='loading-state'><View className='loading-spinner' /><Text>加载中...</Text></View>
      </View>
    )
  }

  const current = questionList[qIndex]
  const progress = ((qIndex + 1) / questionList.length) * 100
  const finalResult = finished ? getResultMsg(score, questionList.length) : null

  if (finished && finalResult) {
    return (
      <View className='page'>
        <View className='overlay'>
          {score / questionList.length >= 0.8 && <Confetti count={50} duration={3500} />}
          <View className='results-card'>
            <View className='result-icon'>{finalResult.emoji}</View>
            <Text style='font-size:1.3rem;font-weight:700;display:block;'>{finalResult.title}</Text>
            <View className='score'>{score} / {questionList.length}</View>
            <Text className='result-message'>{finalResult.msg}</Text>
            <View className='results-actions'>
              <Button className='btn-retry' onClick={() => Taro.redirectTo({ url: `/pages/spelling/index?grade=${grade}&semester=${semester}` })}>🔄 再来一次</Button>
              <Button className='btn-home' onClick={() => Taro.navigateBack()}>🏠 返回</Button>
            </View>
          </View>
        </View>
      </View>
    )
  }

  return (
    <View className='page spelling-page'>
      <View className='polkadot-bg' />
      <View className='game-container'>
        <View className='game-header'>
          <Button className='back-btn' onClick={() => Taro.navigateBack()}>← 返回</Button>
          <Text className='progress-text'>{qIndex + 1} / {questionList.length}</Text>
        </View>
        <View className='progress-bar-wrap'>
          <View className='progress-bar-fill' style={{ width: `${progress}%` }} />
        </View>
        <View className='game-card'>
          <View className='zh-word'>{current.zh}</View>
          <SpeakerButton text={current.en} size={32} />
        </View>
        <Input
          className='spelling-input'
          placeholder='输入英文拼写'
          placeholderStyle='font-size:0.85rem'
          value={inputVal}
          onInput={e => setInputVal(e.detail.value)}
          disabled={result !== 'idle'}
          focus
        />
        {result !== 'idle' && (
          <View className='spelling-feedback'>
            {result === 'wrong' && <Text className='feedback-wrong'>✗ 正确答案: {current.en}</Text>}
            {result === 'correct' && <Text className='feedback-correct'>✓ 正确!</Text>}
          </View>
        )}
        <View className='spelling-actions'>
          {result === 'idle' ? (
            <Button className='btn-check' onClick={handleSubmit} disabled={!inputVal.trim()}>✓ 检查</Button>
          ) : (
            <Button className='btn-next-spelling' onClick={next}>
              {qIndex < questionList.length - 1 ? '下一题 →' : '查看结果 →'}
            </Button>
          )}
        </View>
        <Text style='text-align:center;font-size:0.78rem;color:var(--text-light);margin-top:8px;'>得分: {score}</Text>
      </View>
    </View>
  )
}
