import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";

export const speeds = [0.5, 1, 2, 5, Infinity];
export function usePlayback(total: number, speed: number, interval = 1150) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [moving, setMoving] = useState(false);
  const duration = interval / speed;
  const seek = (n: number) => {
    setPlaying(false);
    setMoving(false);
    setIndex(Math.max(0, Math.min(n, total)));
  };
  function start(count = total) {
    setIndex(speed === Infinity ? count : 0);
    setMoving(false);
    setPlaying(count > 0 && speed !== Infinity);
  }
  function toggle() {
    if (index === total || speed === Infinity) start();
    else setPlaying(!playing);
  }
  useEffect(() => {
    if (!playing) return;
    if (speed === Infinity || index >= total) {
      setIndex(total);
      setMoving(false);
      setPlaying(false);
      return;
    }
    const timer = setTimeout(
      () => {
        if (!moving) setMoving(true);
        else {
          setIndex(index + 1);
          setMoving(false);
          if (index + 1 === total) setPlaying(false);
        }
      },
      duration * (moving ? 0.4 : 0.6),
    );
    return () => clearTimeout(timer);
  }, [index, playing, moving, total, duration, speed]);
  return {
    index,
    total,
    playing,
    moving,
    seek,
    start,
    toggle,
    animationMs: Math.min(duration * 0.35, 480),
  };
}
export type Playback = ReturnType<typeof usePlayback>;

export function useKeys(
  player: Playback,
  presentation: (view: number) => void,
  view = 0,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled) return;
    function handle(event: KeyboardEvent) {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.defaultPrevented
      )
        return;
      const el = event.target as HTMLElement;
      if (el.matches("input,textarea,select,[contenteditable=true]")) return;
      const key = event.key.toLowerCase();
      if (key === "p") presentation(view ? 0 : 1);
      else if (view && key === "escape") presentation(0);
      else if (view && /^[1-4]$/.test(key)) presentation(Number(key));
      else if (key === " " && !el.closest("button:focus-visible"))
        player.toggle();
      else if (key === "arrowleft") player.seek(player.index - 1);
      else if (key === "arrowright") player.seek(player.index + 1);
      else if (key === "r") player.seek(0);
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [player, presentation, view, enabled]);
}

export function Controls({
  player: p,
  speed,
  setSpeed,
}: {
  player: Playback;
  speed: number;
  setSpeed: (n: number) => void;
}) {
  return (
    <div className="playback">
      <div className="track">
        <span
          style={{ transform: `scaleX(${p.total ? p.index / p.total : 0})` }}
        />
        <input
          type="range"
          aria-label="Turn"
          min={0}
          max={p.total}
          value={p.index}
          disabled={!p.total}
          onChange={(e) => p.seek(e.target.valueAsNumber)}
        />
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex gap-2 items-center">
          <button
            className="icon -ml-2"
            aria-label="Restart"
            disabled={!p.total}
            onClick={() => p.seek(0)}
          >
            <RotateCcw size={18} />
          </button>
          {p.total > 0 && (
            <span className="counter font-mono">
              {p.index} / {p.total}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            className="icon"
            aria-label="Previous turn"
            disabled={!p.index}
            onClick={() => p.seek(p.index - 1)}
          >
            <ChevronLeft size={22} />
          </button>
          <button
            className="play"
            aria-label={p.playing ? "Pause" : "Play"}
            disabled={!p.total}
            onClick={p.toggle}
          >
            {p.playing ? (
              <Pause size={17} fill="currentColor" />
            ) : (
              <Play className="ml-0.5" size={17} fill="currentColor" />
            )}
          </button>
          <button
            className="icon"
            aria-label="Next turn"
            disabled={p.index === p.total}
            onClick={() => p.seek(p.index + 1)}
          >
            <ChevronRight size={22} />
          </button>
        </div>
        <label className="relative justify-self-end flex items-center">
          <select
            aria-label="Playback speed"
            value={speed}
            onChange={(e) => {
              setSpeed(Number(e.target.value));
              e.target.blur();
            }}
            className="speed"
          >
            {speeds.map((n) => (
              <option key={n} value={n}>
                {n === Infinity ? "Instant" : n + "×"}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="absolute right-0 pointer-events-none"
          />
        </label>
      </div>
    </div>
  );
}
