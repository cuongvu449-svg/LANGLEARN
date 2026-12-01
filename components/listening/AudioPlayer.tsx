'use client';
// components/listening/AudioPlayer.tsx

import { useRef, useState, useEffect, useCallback } from 'react';
import { Play, Pause, Volume2, SkipBack, SkipForward } from 'lucide-react';
import { formatTime } from '@/lib/utils';

interface Subtitle {
  start: number;  // seconds
  end: number;
  ja: string;
  vi: string;
}

interface AudioPlayerProps {
  src: string;
  subtitles?: Subtitle[];
  onWordClick?: (word: string) => void;
}

export function AudioPlayer({ src, subtitles = [], onWordClick }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying,      setIsPlaying]      = useState(false);
  const [currentTime,    setCurrentTime]    = useState(0);
  const [duration,       setDuration]       = useState(0);
  const [volume,         setVolume]         = useState(1);
  const [activeSubtitle, setActiveSubtitle] = useState<Subtitle | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      const sub = subtitles.find(s => audio.currentTime >= s.start && audio.currentTime <= s.end);
      setActiveSubtitle(sub ?? null);
    };
    const onLoaded = () => setDuration(audio.duration);
    const onEnded  = () => setIsPlaying(false);

    audio.addEventListener('timeupdate',    onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('ended',          onEnded);
    return () => {
      audio.removeEventListener('timeupdate',    onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('ended',          onEnded);
    };
  }, [subtitles]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) { audio.pause(); } else { await audio.play(); }
    setIsPlaying(p => !p);
  }, [isPlaying]);

  const seek = (pct: number) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const t = pct * duration;
    audio.currentTime = t;
    setCurrentTime(t);
  };

  const skip = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(duration, audio.currentTime + seconds));
  };

  const changeVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    if (audioRef.current) audioRef.current.volume = v;
    setVolume(v);
  };

  const pct = duration ? currentTime / duration : 0;

  return (
    <div className="rounded-2xl border bg-card p-6 space-y-4">
      {/* preload="none" – không tải audio khi chưa play */}
      <audio ref={audioRef} src={src} preload="none" />

      {/* Subtitle */}
      {subtitles.length > 0 && (
        <div className="min-h-20 rounded-xl bg-muted/50 p-4 text-center space-y-2">
          {activeSubtitle ? (
            <>
              <p className="text-lg font-medium leading-relaxed">
                {activeSubtitle.ja.split(/\s+/).map((word, i) => (
                  <span
                    key={i}
                    className="cursor-pointer hover:bg-primary/20 hover:text-primary rounded px-0.5 mx-0.5 transition-colors"
                    onClick={() => onWordClick?.(word)}
                  >
                    {word}
                  </span>
                ))}
              </p>
              <p className="text-sm text-muted-foreground">{activeSubtitle.vi}</p>
            </>
          ) : (
            <p className="text-muted-foreground text-sm">▶ Phát audio để xem phụ đề song ngữ</p>
          )}
        </div>
      )}

      {/* Progress bar */}
      <div className="space-y-1">
        <div
          className="relative h-2 bg-muted rounded-full cursor-pointer"
          onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            seek((e.clientX - rect.left) / rect.width);
          }}
        >
          <div
            className="absolute h-full bg-primary rounded-full transition-all"
            style={{ width: `${pct * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Volume2 className="h-4 w-4 text-muted-foreground" />
          <input
            type="range" min={0} max={1} step={0.05}
            value={volume} onChange={changeVolume}
            className="w-20 accent-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => skip(-10)} className="icon-btn" title="-10s">
            <SkipBack className="h-5 w-5" />
          </button>
          <button
            onClick={togglePlay}
            className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors"
          >
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
          </button>
          <button onClick={() => skip(10)} className="icon-btn" title="+10s">
            <SkipForward className="h-5 w-5" />
          </button>
        </div>

        <div className="w-28" />
      </div>
    </div>
  );
}
