import { estimateBpm } from './bpm'
import { estimateKey } from './key'

export interface AnalysisResult {
  bpm: number | null
  musicalKey: string | null
  camelot: string | null
}

let sharedContext: AudioContext | null = null

function getContext(): AudioContext {
  if (!sharedContext) sharedContext = new AudioContext()
  return sharedContext
}

export async function analyzeAudioFile(filePath: string): Promise<AnalysisResult> {
  const response = await fetch(`file://${filePath}`)
  const arrayBuffer = await response.arrayBuffer()
  const audioBuffer = await getContext().decodeAudioData(arrayBuffer)

  const bpm = estimateBpm(audioBuffer)
  const key = estimateKey(audioBuffer)

  return {
    bpm,
    musicalKey: key?.keyName ?? null,
    camelot: key?.camelot ?? null
  }
}
