// Onset-strength + autocorrelation tempo estimator. No native/native-audio deps needed:
// works directly on decoded PCM from the Web Audio API.
const MIN_BPM = 70
const MAX_BPM = 190
const FRAME_SIZE = 1024
const HOP_SIZE = 512

function toMono(buffer: AudioBuffer): Float32Array {
  if (buffer.numberOfChannels === 1) return buffer.getChannelData(0)
  const left = buffer.getChannelData(0)
  const right = buffer.getChannelData(1)
  const mono = new Float32Array(left.length)
  for (let i = 0; i < left.length; i++) mono[i] = (left[i] + right[i]) / 2
  return mono
}

function onsetEnvelope(samples: Float32Array): Float32Array {
  const frameCount = Math.floor((samples.length - FRAME_SIZE) / HOP_SIZE)
  const energies = new Float32Array(Math.max(frameCount, 0))
  for (let i = 0; i < frameCount; i++) {
    const start = i * HOP_SIZE
    let sum = 0
    for (let j = 0; j < FRAME_SIZE; j++) {
      const s = samples[start + j]
      sum += s * s
    }
    energies[i] = Math.sqrt(sum / FRAME_SIZE)
  }
  const onsets = new Float32Array(energies.length)
  for (let i = 1; i < energies.length; i++) {
    onsets[i] = Math.max(0, energies[i] - energies[i - 1])
  }
  return onsets
}

function autocorrelate(signal: Float32Array, sampleRate: number): number | null {
  const hopRate = sampleRate / HOP_SIZE
  const minLag = Math.floor((60 / MAX_BPM) * hopRate)
  const maxLag = Math.ceil((60 / MIN_BPM) * hopRate)
  if (signal.length < maxLag * 2) return null

  let bestLag = -1
  let bestScore = -Infinity
  for (let lag = minLag; lag <= maxLag; lag++) {
    let score = 0
    for (let i = 0; i + lag < signal.length; i++) {
      score += signal[i] * signal[i + lag]
    }
    if (score > bestScore) {
      bestScore = score
      bestLag = lag
    }
  }
  if (bestLag <= 0) return null
  return (60 * hopRate) / bestLag
}

export function estimateBpm(buffer: AudioBuffer): number | null {
  const mono = toMono(buffer)
  const onsets = onsetEnvelope(mono)
  const bpm = autocorrelate(onsets, buffer.sampleRate)
  if (!bpm) return null
  // Fold into the conventional DJ range (70-190 BPM) by doubling/halving octave errors.
  let normalized = bpm
  while (normalized < MIN_BPM) normalized *= 2
  while (normalized > MAX_BPM) normalized /= 2
  return Math.round(normalized * 10) / 10
}
