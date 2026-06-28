import { useState, useMemo, useCallback, useRef } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useData } from '../../services/dataLoader'
import { playWrong, playMatch, playComplete } from '../../utils/sound'
import { getGreatMsg, getGoodMsg, getFailureMsg } from '../../utils/messages'
import { pickItems } from '../../utils/shuffle'
import Confetti from '../../components/Confetti'
import type { DataType, MatchCard } from '../../types'
import './index.css'

const PAIR_COUNT = 6

export default function Matching() {
  const router = Taro.useRouter()
  const { grade, semester, type } = router.params
  const gradeNum = Number(grade)
  const sem = (semester === 'lower' ? 'lower' : 'upper') as 'upper' | 'lower'
  const dataType: DataType = type === 'sentences' ? 'sentences' : 'words'
  const { list, loading } = useData(gradeNum, dataType, sem)

  const pairs = useMemo(() => {
    const selected = pickItems(list, PAIR_COUNT, `matching_${grade}_${dataType === 'sentences' ? 'sentence' : 'word'}`)
    const cards: MatchCard[] = selected.flatMap((w, i) => [
      { id: `en-${i}`, text: w.en, pairId: i, type: 'en' },
      { id: `zh-${i}`, text: w.zh, pairId: i, type: 'zh' },
    ])
    return cards.sort(() => Math.random() - 0.5)
  }, [list, grade, dataType])

  const [selected, setSelected] = useState<MatchCard | null>(null)
  const [matched, setMatched] = useState<Set<number>>(new Set())
  const [wrongIds, setWrongIds] = useState<string[] | null>(null)
  const [finished, setFinished] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const congratsMsg = useRef(getGreatMsg())
  const animPairId = useRef<number | null>(null)

  const handleSelect = useCallback((card: MatchCard) => {
    if (matched.has(card.pairId) || wrongIds) return
    if (!selected) { setSelected(card); return }
    if (selected.id === card.id) { setSelected(null); return }
    setAttempts(a => a + 1)

    if (selected.pairId === card.pairId && selected.type !== card.type) {
      playMatch()
      animPairId.current = card.pairId
      const newMatched = new Set(matched)
      newMatched.add(card.pairId)
      setTimeout(() => {
        setMatched(newMatched)
        setSelected(null)
        animPairId.current = null
        if (newMatched.size === PAIR_COUNT) {
          setTimeout(() => { setFinished(true); playComplete() }, 300)
        }
      }, 200)
    } else {
      playWrong()
      setWrongIds([selected.id, card.id])
      setTimeout(() => { setWrongIds(null); setSelected(null) }, 500)
    }
  }, [selected, matched, wrongIds])

  const isMatching = (pairId: number) => animPairId.current === pairId

  const getResultMsg = () => {
    if (attempts <= PAIR_COUNT + 1) return { emoji: '🏆', title: '太厉害了！', msg: congratsMsg.current }
    if (attempts <= PAIR_COUNT * 2) return { emoji: '🌟', title: '做得不错！', msg: getGoodMsg() }
    return { emoji: '💪', title: '完成了！', msg: getFailureMsg() }
  }
  const result = finished ? getResultMsg() : null

  if (loading) {
    return (
      <View className='page'>
        <View className='loading-state'><View className='loading-spinner' /><Text>加载中...</Text></View>
      </View>
    )
  }

  return (
    <View className='page'>
      <View className='polkadot-bg' />
      <View className='game-container'>
        <View className='game-header'>
          <Button className='back-btn' onClick={() => Taro.navigateBack()}>← 返回</Button>
          <Text className='progress-text'>{matched.size} / {PAIR_COUNT} 对</Text>
        </View>
        <View className='progress-bar-wrap'>
          <View className='progress-bar-fill' style={{ width: `${(matched.size / PAIR_COUNT) * 100}%` }} />
        </View>
        <View className='game-card'>
          <Text style='font-weight:700;font-size:1rem;margin-bottom:4px;'>🔗 点击配对</Text>
          <Text style='font-size:0.8rem;color:var(--text-light);margin-bottom:12px;display:block;'>
            {dataType === 'sentences' ? '将英文句式和中文翻译连起来' : '将英文单词和中文翻译连起来'}
          </Text>
          <View className='matching-grid'>
            {pairs.map(card => {
              const isSelected = selected?.id === card.id
              const isMatched = matched.has(card.pairId)
              const isWrong = wrongIds?.includes(card.id)
              const animClass = isMatching(card.pairId) ? ' matching-anim' : ''
              let cls = 'matching-card'
              if (isSelected) cls += ' selected'
              if (isMatched) cls += ' matched'
              if (isWrong) cls += ' wrong'
              cls += animClass
              return (
                <View key={card.id} className={cls} onClick={() => !isMatched && handleSelect(card)}>
                  <Text>{card.text}</Text>
                </View>
              )
            })}
          </View>
        </View>
        <Text style='text-align:center;font-size:0.85rem;color:var(--text-light);margin-top:8px;'>
          尝试次数: {attempts}
        </Text>
      </View>

      {finished && result && (
        <View className='overlay'>
          {attempts <= PAIR_COUNT * 1.5 && <Confetti count={50} duration={3500} />}
          <View className='results-card'>
            <View className='result-icon'>{result.emoji}</View>
            <Text style='font-size:1.3rem;font-weight:700;display:block;'>{result.title}</Text>
            <View className='score'>{PAIR_COUNT} / {PAIR_COUNT}</View>
            <Text className='result-message'>{result.msg}</Text>
            <View className='results-actions'>
              <Button className='btn-retry' onClick={() => Taro.redirectTo({ url: `/pages/matching/index?grade=${grade}&semester=${semester}&type=${type}` })}>🔄 再来一次</Button>
              <Button className='btn-home' onClick={() => Taro.navigateBack()}>🏠 返回</Button>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}
