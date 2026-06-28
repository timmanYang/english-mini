import { useState, useCallback } from 'react'
import { View, Text, Button, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useUnits } from '../../services/dataLoader'
import SpeakerButton from '../../components/SpeakerButton'
import './index.css'

export default function Units() {
  const router = Taro.useRouter()
  const { grade, semester } = router.params
  const gradeNum = Number(grade)
  const sem = (semester === 'lower' ? 'lower' : 'upper') as 'upper' | 'lower'
  const { units, loading } = useUnits(gradeNum, sem)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const toggleUnit = useCallback((label: string) => {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(label)) next.delete(label)
      else next.add(label)
      return next
    })
  }, [])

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
          <Text className='progress-text'>单元朗读</Text>
        </View>
        <ScrollView className='unit-list-scroll' scrollY>
          {units.map((unit, i) => {
            const isOpen = expanded.has(unit.label)
            return (
              <View className='unit-card' key={unit.label}>
                <View className='unit-header' onClick={() => toggleUnit(unit.label)}>
                  <Text className='unit-label'>{unit.label}</Text>
                  <Text className='unit-title'>{unit.title}</Text>
                  <Text className={`unit-arrow${isOpen ? '' : ' collapsed'}`}>▾</Text>
                </View>
                {isOpen && (
                  <View className='unit-body'>
                    <View className='unit-items'>
                      {unit.items.map((item, j) => (
                        <View className='unit-item-row' key={j}>
                          <Text className='unit-item-en'>{item.en}</Text>
                          <Text className='unit-item-zh'>{item.zh}</Text>
                          <SpeakerButton text={item.en} size={20} />
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            )
          })}
        </ScrollView>
      </View>
    </View>
  )
}
