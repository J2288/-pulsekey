import { useEffect, useRef } from 'react'
import { useStore } from '../state/store'

export function PlayerBar(): JSX.Element | null {
  const nowPlaying = useStore((s) => s.nowPlaying)
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    if (nowPlaying && audioRef.current) {
      audioRef.current.play().catch(() => {})
    }
  }, [nowPlaying])

  if (!nowPlaying) return null

  return (
    <div className="player-bar">
      <div className="player-info">
        <strong>{nowPlaying.title}</strong>
        <span>{nowPlaying.artist}</span>
      </div>
      <audio ref={audioRef} controls src={`file://${nowPlaying.filePath}`} />
    </div>
  )
}
