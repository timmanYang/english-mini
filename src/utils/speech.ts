// WeChat Mini Program TTS: stream from backend API directly
import Taro from '@tarojs/taro'

const TTS_BASE = 'http://121.199.162.179:8082'

export async function speak(text: string): Promise<void> {
  try {
    const url = `${TTS_BASE}/api/tts?text=${encodeURIComponent(text)}`
    const audio = Taro.createInnerAudioContext()
    audio.obeyMuteSwitch = false
    return new Promise(resolve => {
      audio.onEnded(() => { audio.destroy(); resolve() })
      audio.onError(() => { audio.destroy(); resolve() })
      audio.src = url
      audio.play()
    })
  } catch {
    return Promise.resolve()
  }
}
