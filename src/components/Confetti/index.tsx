import { View } from '@tarojs/components'

interface Props {
  count?: number
  duration?: number
}

export default function Confetti({ count = 30 }: Props) {
  const particles = Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.5,
    color: ['#FF6B6B', '#4ECDC4', '#FFE66D', '#A855F7', '#FF8E53'][Math.floor(Math.random() * 5)],
    size: 6 + Math.random() * 8,
    rotation: Math.random() * 360,
  }))

  return (
    <View style='position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden;'>
      {particles.map(p => (
        <View
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.left}%`,
            top: '-10px',
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            animation: `confetti-fall ${1 + Math.random()}s ${p.delay}s ease-out forwards`,
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
    </View>
  )
}
