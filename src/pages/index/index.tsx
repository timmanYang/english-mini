import { useState, useEffect } from 'react'
import { View, Text, Button, Navigator } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useData } from '../../services/dataLoader'
import { playClick } from '../../utils/sound'
import type { Semester } from '../../types'
import './index.css'

const gradeList = [
  { num: 3, label: '三年级', icon: '🐸', color: 'g3' },
  { num: 4, label: '四年级', icon: '🐱', color: 'g4' },
  { num: 5, label: '五年级', icon: '🐶', color: 'g5' },
  { num: 6, label: '六年级', icon: '🐰', color: 'g6' },
]

function loadSemester(): 'upper' | 'lower' {
  try { const v = Taro.getStorageSync('semester'); return v === 'lower' ? 'lower' : 'upper' } catch { return 'upper' }
}

export default function Index() {
  const [selectedGrade, setSelectedGrade] = useState(3)
  const [semester, setSemester] = useState<Semester>(loadSemester)
  const { list: words } = useData(selectedGrade, 'words', semester)
  const { list: sentences } = useData(selectedGrade, 'sentences', semester)

  return (
    <View className='page'>
      <View className='polkadot-bg' />
      <View className='home-hero'>
        🐸
      </View>
      <Text className='home-title'>英语单词欢乐练</Text>
      <Text className='home-subtitle'>广州小学英语 3~6 年级</Text>

      <View className='grade-tabs'>
        {gradeList.map(g => (
          <View
            key={g.num}
            className={`grade-tab ${g.color}${selectedGrade === g.num ? ' active' : ''}`}
            onClick={() => { setSelectedGrade(g.num); playClick() }}
          >
            <Text className='tab-icon'>{g.icon}</Text>
            <Text className='tab-label'>{g.label}</Text>
          </View>
        ))}
      </View>

      <View className='semester-toggle'>
        <View
          className={`semester-btn${semester === 'upper' ? ' active' : ''}`}
          onClick={() => { setSemester('upper'); Taro.setStorageSync('semester', 'upper'); playClick() }}
        >
          <Text>上册</Text>
        </View>
        <View
          className={`semester-btn${semester === 'lower' ? ' active' : ''}`}
          onClick={() => { setSemester('lower'); Taro.setStorageSync('semester', 'lower'); playClick() }}
        >
          <Text>下册</Text>
        </View>
      </View>

      <Text className='word-count-hint'>
        {gradeList.find(g => g.num === selectedGrade)?.icon} {gradeList.find(g => g.num === selectedGrade)?.label} {semester === 'upper' ? '上册' : '下册'} · {words.length} 个单词 · {sentences.length} 个句式
      </Text>

      <View className='section-label'>📝 单词练习</View>
      <View className='game-mode-grid'>
        {[
          { id: 'flashcard', icon: '🃏', label: '单词闪卡', desc: '翻转卡片，记忆单词', color: 'm-flashcard' },
          { id: 'matching', icon: '🔗', label: '单词配对', desc: '将英文和中文配成一对', color: 'm-matching' },
          { id: 'quiz', icon: '💡', label: '单词选择', desc: '四选一，选出正确的中文翻译', color: 'm-quiz' },
          { id: 'spelling', icon: '🔤', label: '单词拼写', desc: '听发音，拼写出正确的单词', color: 'm-spelling' },
        ].map(g => (
          <Navigator
            key={g.id}
            className={`game-mode-card ${g.color}`}
            url={`/pages/${g.id}/index?grade=${selectedGrade}&semester=${semester}&type=words`}
            openType='navigate'
          >
            <Text className='mode-icon'>{g.icon}</Text>
            <Text className='mode-label'>{g.label}</Text>
            <Text className='mode-desc'>{g.desc}</Text>
          </Navigator>
        ))}
      </View>

      <View className='section-label'>💬 句式练习</View>
      <View className='game-mode-grid'>
        {[
          { id: 'flashcard', icon: '📖', label: '句式闪卡', desc: '翻转卡片，记忆句式', color: 'm-sentence-flashcard' },
          { id: 'matching', icon: '🔤', label: '句式配对', desc: '将英文句式和中文配成一对', color: 'm-sentence-matching' },
          { id: 'quiz', icon: '💬', label: '句式选择', desc: '四选一，选出正确的中文翻译', color: 'm-sentence-quiz' },
          { id: 'units', icon: '📋', label: '单元朗读', desc: '按单元浏览单词和句子', color: 'm-reading' },
        ].map(g => (
          <Navigator
            key={g.id}
            className={`game-mode-card ${g.color}`}
            url={`/pages/${g.id}/index?grade=${selectedGrade}&semester=${semester}&type=sentences`}
            openType='navigate'
          >
            <Text className='mode-icon'>{g.icon}</Text>
            <Text className='mode-label'>{g.label}</Text>
            <Text className='mode-desc'>{g.desc}</Text>
          </Navigator>
        ))}
      </View>
    </View>
  )
}
