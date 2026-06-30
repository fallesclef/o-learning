"use client";

import { useEffect, useRef, useState, useCallback, useId } from "react";
import { Play, Pause, Crosshair } from "lucide-react";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    YT: typeof YT;
    onYouTubeIframeAPIReady: () => void;
  }
}

declare namespace YT {
  class Player {
    constructor(
      elementId: string | HTMLElement,
      options: {
        videoId: string;
        playerVars?: Record<string, number | string>;
        events?: {
          onReady?: (event: { target: Player }) => void;
          onStateChange?: (event: { data: number; target: Player }) => void;
        };
      }
    );
    playVideo(): void;
    pauseVideo(): void;
    seekTo(seconds: number, allowSeekAhead: boolean): void;
    getCurrentTime(): number;
    getDuration(): number;
    destroy(): void;
  }
  const PlayerState: {
    PLAYING: number;
    PAUSED: number;
    ENDED: number;
  };
}

export interface AdminYouTubePreviewHandle {
  seekTo: (seconds: number) => void;
  pause: () => void;
  getCurrentTime: () => number;
}

interface AdminYouTubePreviewProps {
  videoId: string;
  seekToSecond?: number;
  markerSeconds?: number[];
  onPickSecond?: (seconds: number) => void;
  onReady?: (handle: AdminYouTubePreviewHandle) => void;
  compact?: boolean;
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function AdminYouTubePreview({
  videoId,
  seekToSecond,
  markerSeconds = [],
  onPickSecond,
  onReady,
  compact = false,
}: AdminYouTubePreviewProps) {
  const instanceId = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [apiReady, setApiReady] = useState(false);
  const lastSeekRef = useRef<number | undefined>(undefined);

  const onReadyRef = useRef(onReady);
  const onPickSecondRef = useRef(onPickSecond);
  onReadyRef.current = onReady;
  onPickSecondRef.current = onPickSecond;

  const createHandle = useCallback((): AdminYouTubePreviewHandle => ({
    seekTo: (seconds: number) => playerRef.current?.seekTo(seconds, true),
    pause: () => playerRef.current?.pauseVideo(),
    getCurrentTime: () => Math.floor(playerRef.current?.getCurrentTime() ?? 0),
  }), []);

  useEffect(() => {
    if (window.YT?.Player) {
      setApiReady(true);
      return;
    }

    const existing = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }

    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      setApiReady(true);
    };
  }, []);

  useEffect(() => {
    if (!apiReady || !containerRef.current) return;

    playerRef.current?.destroy();

    const playerId = `yt-admin-${instanceId}`;
    containerRef.current.innerHTML = `<div id="${playerId}"></div>`;

    playerRef.current = new window.YT.Player(playerId, {
      videoId,
      playerVars: {
        controls: 1,
        rel: 0,
        playsinline: 1,
        modestbranding: 1,
        fs: 1,
      },
      events: {
        onReady: (event) => {
          setDuration(event.target.getDuration());
          onReadyRef.current?.(createHandle());
          if (seekToSecond !== undefined && seekToSecond > 0) {
            event.target.seekTo(seekToSecond, true);
            setCurrentTime(seekToSecond);
          }
        },
        onStateChange: (event) => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            setIsPlaying(true);
          } else if (
            event.data === window.YT.PlayerState.PAUSED ||
            event.data === window.YT.PlayerState.ENDED
          ) {
            setIsPlaying(false);
          }
        },
      },
    });

    intervalRef.current = setInterval(() => {
      if (playerRef.current?.getCurrentTime) {
        setCurrentTime(playerRef.current.getCurrentTime());
      }
    }, 250);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [apiReady, videoId, instanceId, createHandle]);

  useEffect(() => {
    if (
      seekToSecond === undefined ||
      seekToSecond === lastSeekRef.current ||
      !playerRef.current?.seekTo
    ) {
      return;
    }
    lastSeekRef.current = seekToSecond;
    playerRef.current.seekTo(seekToSecond, true);
    setCurrentTime(seekToSecond);
  }, [seekToSecond]);

  const togglePlay = () => {
    if (isPlaying) {
      playerRef.current?.pauseVideo();
    } else {
      playerRef.current?.playVideo();
    }
  };

  const handlePickSecond = () => {
    const seconds = Math.floor(playerRef.current?.getCurrentTime() ?? 0);
    playerRef.current?.pauseVideo();
    onPickSecondRef.current?.(seconds);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const currentSecond = Math.floor(currentTime);

  return (
    <div className="overflow-hidden rounded-xl border bg-black shadow-sm">
      <div className={`relative w-full ${compact ? "aspect-video" : "aspect-video"}`}>
        <div ref={containerRef} className="h-full w-full" />
      </div>
      <div className="bg-slate-900 px-4 py-3 space-y-3">
        <div className="relative mb-1 h-2 w-full overflow-hidden rounded-full bg-slate-700">
          <div
            className="absolute h-full rounded-full bg-blue-500 transition-all"
            style={{ width: `${progress}%` }}
          />
          {duration > 0 &&
            markerSeconds.map((sec) => (
              <div
                key={sec}
                className="absolute top-0 h-full w-1 -translate-x-1/2 bg-amber-400"
                style={{ left: `${(sec / duration) * 100}%` }}
                title={`第 ${sec} 秒已有題目`}
              />
            ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="text-white hover:bg-slate-800 hover:text-white"
              onClick={togglePlay}
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5" />
              )}
            </Button>
            <div>
              <p className="text-sm font-mono text-white">
                {formatTime(currentTime)} / {formatTime(duration)}
              </p>
              <p className="text-xs text-slate-400">
                目前第 <span className="font-bold text-amber-300">{currentSecond}</span> 秒
              </p>
            </div>
          </div>
          {onPickSecond && (
            <Button
              type="button"
              size="sm"
              className="bg-amber-500 text-slate-900 hover:bg-amber-400"
              onClick={handlePickSecond}
            >
              <Crosshair className="mr-2 h-4 w-4" />
              設為出題秒數（第 {currentSecond} 秒）
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
