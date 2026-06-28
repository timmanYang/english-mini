// WeChat Mini Program sound effects using InnerAudioContext
// Sound files must be placed in assets/sounds/ and imported as required
import Taro from '@tarojs/taro'

// In development, we use base64 encoded short tones or pre-downloaded mp3 files.
// For production, bundle these files into the project.
const SOUND_BASE = 'assets/sounds'

function playSound(file: string) {
  try {
    const audio = Taro.createInnerAudioContext()
    audio.src = `${SOUND_BASE}/${file}`
    audio.play()
  } catch { /* ignore */ }
}

export function playCorrect() { playSound('correct.wav') }
export function playWrong() { playSound('wrong.wav') }
export function playFlip() { playSound('flip.wav') }
export function playClick() { playSound('click.wav') }
export function playMatch() { playSound('match.wav') }
export function playComplete() { playSound('complete.wav') }

export async function initAudio() {
  // Audio context auto-initialization not needed in WeChat
}
