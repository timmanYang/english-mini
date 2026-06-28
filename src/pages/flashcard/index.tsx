import { useState, useEffect, useCallback } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useData } from '../../services/dataLoader'
import { playFlip, playClick } from '../../utils/sound'
import { pickItems } from '../../utils/shuffle'
import SpeakerButton from '../../components/SpeakerButton'
import type { DataType } from '../../types'
import './index.css'

export default function Flashcard() {
  const router = Taro.useRouter()
  const { grade, semester, type } = router.params
  const gradeNum = Number(grade)
  const sem = (semester === 'lower' ? 'lower' : 'upper') as 'upper' | 'lower'
  const dataType: DataType = type === 'sentences' ? 'sentences' : 'words'
  const { list, loading } = useData(gradeNum, dataType, sem)

  const [localShuffled, setLocalShuffled] = useState<{ en: string; zh: string }[]>([])
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (list.length) {
      setLocalShuffled(pickItems(list, list.length, `flashcard_${grade}_${dataType}`))
      setIndex(0)
    }
  }, [list, grade, dataType])

  const [showZh, setShowZh] = useState(false)
  const displayWord = localShuffled[index] || { en: '', zh: '' }
  const progress = localShuffled.length > 0 ? ((index + 1) / localShuffled.length) * 100 : 0

  const handleFlip = useCallback(() => {
    setShowZh(v => !v)
    playFlip()
  }, [])

  const next = useCallback(() => {
    if (index < localShuffled.length - 1) {
      setIndex(i => i + 1)
      setShowZh(false)
      playClick()
    }
  }, [index, localShuffled.length])

  const prev = useCallback(() => {
    if (index > 0) {
      setIndex(i => i - 1)
      setShowZh(false)
      playClick()
    }
  }, [index])

  const reshuffle = useCallback(() => {
    const reshuffled = pickItems(list, list.length, `flashcard_${grade}_${dataType === 'sentences' ? 'sentence' : 'word'}`)
    setIndex(0)
    setShowZh(false)
    setLocalShuffled(reshuffled)
    playClick()
  }, [list, grade, dataType])

  if (loading || !localShuffled.length) {
    return (
      <View className='page'>
        <View className='loading-state'>
          <View className='loading-spinner' />
          <Text>加载中...</Text>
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
          <Text className='progress-text'>{index + 1} / {localShuffled.length}</Text>
        </View>
        <View className='progress-bar-wrap'>
          <View className='progress-bar-fill' style={{ width: `${progress}%` }} />
        </View>

        <View className='game-card flashcard-inner' onClick={handleFlip}>
          <View className='flashcard-face'>
            <Text className='hint'>{dataType === 'sentences' ? '🇬🇧 英文句式' : '🇬🇧 英文'}</Text>
            <View className='big-word-row'>
              <Text className='big-word'>{displayWord.en}</Text>
              <SpeakerButton text={displayWord.en} size={30} />
            </View>
            {!showZh && <Text className='tap-hint'>👆 点击翻转</Text>}
          </View>
          {showZh && (
            <View className='flashcard-back'>
              <Text className='hint'>🇨🇳 中文</Text>
              <Text className='big-word zh'>{displayWord.zh}</Text>
              <Text className='tap-hint'>👆 点击翻回</Text>
            </View>
          )}
        </View>

        <View className='flash-nav'>
          <Button className='btn-prev' disabled={index === 0} onClick={prev}>← 上一个</Button>
          <Button className='btn-shuffle' onClick={reshuffle}>🔀 随机</Button>
          <Button className='btn-next' disabled={index === localShuffled.length - 1} onClick={next}>下一个 →</Button>
        </View>
      </View>
    </View>
  )
}
