import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'

interface Props {
  show: boolean
  title?: string
  confirmText?: string
  cancelText?: string
  onConfirm?: () => void
  onCancel?: () => void
}

export default function ConfirmLeave({ show, title = '确定退出吗？', confirmText = '退出', cancelText = '继续', onConfirm, onCancel }: Props) {
  if (!show) return null

  const handleConfirm = () => {
    if (onConfirm) onConfirm()
    else Taro.navigateBack()
  }

  const handleCancel = () => {
    if (onCancel) onCancel()
  }

  return (
    <View className='overlay' onClick={handleCancel}>
      <View className='dialog' onClick={e => e.stopPropagation()}>
        <Text className='dialog-title'>{title}</Text>
        <View className='dialog-actions'>
          <Button className='dialog-btn dialog-btn-cancel' onClick={handleCancel}>{cancelText}</Button>
          <Button className='dialog-btn dialog-btn-confirm' onClick={handleConfirm}>{confirmText}</Button>
        </View>
      </View>
    </View>
  )
}
