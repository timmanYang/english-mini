import { useState, useCallback } from 'react'
import { View, Text, Button } from '@tarojs/components'
import { speak } from '../../utils/speech'

interface Props {
  text: string
  size?: number
  className?: string
  style?: Record<string, string | number>
}

export default function SpeakerButton({ text, size = 28, className = '', style = {} }: Props) {
  const [playing, setPlaying] = useState(false)

  const handleSpeak = useCallback(async () => {
    if (playing) return
    setPlaying(true)
    await speak(text)
    setPlaying(false)
  }, [text, playing])

  return (
    <View
      className={`speaker-btn ${className}`}
      style={{
        width: size + 4,
        height: size + 4,
        fontSize: size * 0.65,
        background: playing ? 'rgba(78,205,196,0.2)' : 'rgba(0,0,0,0.04)',
        ...style,
      }}
      onClick={handleSpeak}
    >
      <Text>{playing ? '🔊' : '🔈'}</Text>
    </View>
  )
}
