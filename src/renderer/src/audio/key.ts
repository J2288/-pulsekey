import FFT from 'fft.js'

const FFT_SIZE = 4096
const MIN_FREQ = 60
const MAX_FREQ = 5000
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

// Krumhansl-Kessler key profiles.
const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]

const MAJOR_CAMELOT = ['8B', '3B', '10B', '5B', '12B', '7B', '2B', '9B', '4B', '11B', '6B', '1B']
const MINOR_CAMELOT = ['5A', '12A', '7A', '2A', '9A', '4A', '11A', '6A', '1A', '8A', '3A', '10A']

export interface KeyResult {
  keyName: string
  camelot: string
}

function toMono(buffer: AudioBuffer): Float32Array {
  if (buffer.numberOfChannels === 1) return buffer.getChannelData(0)
  const left = buffer.getChannelData(0)
  const right = buffer.getChannelData(1)
  const mono = new Float32Array(left.length)
  for (let i = 0; i < left.length; i++) mono[i] = (left[i] + right[i]) / 2
  return mono
}

function computeChroma(samples: Float32Array, sampleRate: number): number[] {
  const fft = new FFT(FFT_SIZE)
  const chroma = new Array(12).fill(0)
  const hop = FFT_SIZE
  const windowed = new Float64Array(FFT_SIZE)
  const out = fft.createComplexArray()
  const complexInput = fft.createComplexArray()

  let frames = 0
  for (let start = 0; start + FFT_SIZE <= samples.length; start += hop) {
    for (let i = 0; i < FFT_SIZE; i++) {
      // Hann window to reduce spectral leakage.
      const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (FFT_SIZE - 1))
      windowed[i] = samples[start + i] * w
    }
    fft.toComplexArray(windowed, complexInput)
    fft.transform(out, complexInput)

    for (let k = 1; k < FFT_SIZE / 2; k++) {
      const re = out[2 * k]
      const im = out[2 * k + 1]
      const magnitude = Math.sqrt(re * re + im * im)
      const freq = (k * sampleRate) / FFT_SIZE
      if (freq < MIN_FREQ || freq > MAX_FREQ) continue
      const midi = 69 + 12 * Math.log2(freq / 440)
      const pitchClass = (((Math.round(midi) % 12) + 12) % 12)
      chroma[pitchClass] += magnitude
    }
    frames++
  }

  if (frames === 0) return chroma
  return chroma.map((v) => v / frames)
}

function correlate(a: number[], b: number[]): number {
  const meanA = a.reduce((s, v) => s + v, 0) / a.length
  const meanB = b.reduce((s, v) => s + v, 0) / b.length
  let num = 0
  let denomA = 0
  let denomB = 0
  for (let i = 0; i < a.length; i++) {
    const da = a[i] - meanA
    const db = b[i] - meanB
    num += da * db
    denomA += da * da
    denomB += db * db
  }
  const denom = Math.sqrt(denomA * denomB)
  return denom === 0 ? 0 : num / denom
}

function rotate(profile: number[], n: number): number[] {
  return profile.map((_, i) => profile[(i - n + 12) % 12])
}

export function estimateKey(buffer: AudioBuffer): KeyResult | null {
  const mono = toMono(buffer)
  const chroma = computeChroma(mono, buffer.sampleRate)
  if (chroma.every((v) => v === 0)) return null

  let bestScore = -Infinity
  let bestRoot = 0
  let bestIsMajor = true

  for (let root = 0; root < 12; root++) {
    const majorScore = correlate(chroma, rotate(MAJOR_PROFILE, root))
    const minorScore = correlate(chroma, rotate(MINOR_PROFILE, root))
    if (majorScore > bestScore) {
      bestScore = majorScore
      bestRoot = root
      bestIsMajor = true
    }
    if (minorScore > bestScore) {
      bestScore = minorScore
      bestRoot = root
      bestIsMajor = false
    }
  }

  const noteName = NOTE_NAMES[bestRoot]
  return {
    keyName: `${noteName} ${bestIsMajor ? 'major' : 'minor'}`,
    camelot: bestIsMajor ? MAJOR_CAMELOT[bestRoot] : MINOR_CAMELOT[bestRoot]
  }
}
