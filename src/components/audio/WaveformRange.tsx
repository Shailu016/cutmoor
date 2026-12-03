import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { readWaveform, type Waveform } from "../../lib/waveform";
import { formatDuration, parseTimecode } from "../../lib/format";
import { releaseBlobUrl } from "../../lib/blob-url";
import "./audio.css";

/** "1:05.3": minutes, seconds and tenths, which a cut needs and formatDuration rounds away. */
export function preciseTime(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const tenths = Math.round(safe * 10);
  const whole = Math.floor(tenths / 10);
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = `${String(whole % 60).padStart(2, "0")}.${tenths % 10}`;
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/**
 * The sound's outline with a start and end handle, time fields that stay in step with it, and a button that plays
 * only the chosen part. Without an outline (big or undecodable files) the time fields and player still work.
 */
export function WaveformRange({
  file,
  duration,
  start,
  end,
  onChange,
  disabled,
}: {
  file: File;
  duration: number;
  start: number;
  end: number;
  onChange: (start: number, end: number) => void;
  disabled: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [wave, setWave] = useState<Waveform | null>(null);
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [unplayable, setUnplayable] = useState(false);
  const [startText, setStartText] = useState(preciseTime(start));
  const [endText, setEndText] = useState(preciseTime(end));

  useEffect(() => {
    const controller = new AbortController();
    setWave(null);
    setLoading(true);
    setUnplayable(false);
    void readWaveform(file, 600, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setWave(result);
      setLoading(false);
    });
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => {
      controller.abort();
      releaseBlobUrl(next);
    };
  }, [file]);

  useEffect(() => setStartText(preciseTime(start)), [start]);
  useEffect(() => setEndText(preciseTime(end)), [end]);

  const total = wave?.duration || duration;

  // Draw the outline, dimming what is cut away.
  useEffect(() => {
    const element = canvas.current;
    if (!element || !wave) return;
    const draw = () => {
      const ratio = window.devicePixelRatio || 1;
      const width = element.clientWidth;
      const height = element.clientHeight;
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      const context = element.getContext("2d");
      if (!context) return;
      context.scale(ratio, ratio);
      const style = getComputedStyle(element);
      const strong = style.color;
      const faint = style.outlineColor;
      const bars = wave.peaks.length;
      const step = width / bars;
      for (let index = 0; index < bars; index += 1) {
        const time = ((index + 0.5) / bars) * total;
        const level = Math.max(0.02, wave.peaks[index]);
        const barHeight = level * (height - 4);
        context.fillStyle = time >= start && time <= end ? strong : faint;
        context.fillRect(index * step, (height - barHeight) / 2, Math.max(1, step - 0.5), barHeight);
      }
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    return () => observer.disconnect();
  }, [wave, start, end, total]);

  // Stop playback at the end of the chosen part.
  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    const tick = () => {
      if (element.currentTime >= end) {
        element.pause();
        setPlaying(false);
      }
    };
    const stop = () => setPlaying(false);
    element.addEventListener("timeupdate", tick);
    element.addEventListener("pause", stop);
    return () => {
      element.removeEventListener("timeupdate", tick);
      element.removeEventListener("pause", stop);
    };
  }, [end]);

  const toggle = () => {
    const element = audio.current;
    if (!element) return;
    if (playing) {
      element.pause();
      return;
    }
    element.currentTime = start;
    void element.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  // A tenth of a second is what the time fields show, so each arrow-key press makes a visible change.
  const step = total > 600 ? 1 : 0.1;
  const setStart = (value: number) => onChange(Math.min(Math.max(0, value), Math.max(0, end - 0.1)), end);
  const setEnd = (value: number) => onChange(start, Math.max(Math.min(total, value), start + 0.1));

  const commit = (text: string, which: "start" | "end") => {
    const value = parseTimecode(text);
    if (!Number.isFinite(value)) {
      setStartText(preciseTime(start));
      setEndText(preciseTime(end));
      return;
    }
    if (which === "start") setStart(value);
    else setEnd(value);
  };

  return (
    <div className="wave-range">
      {total > 0 && (
        <div className={wave ? "wave-box" : "wave-box wave-empty"}>
          {wave ? (
            <canvas ref={canvas} className="wave-canvas" aria-hidden="true" />
          ) : (
            <span className="wave-message">{loading ? "Reading the sound…" : "No picture for this file, but the times below still work."}</span>
          )}
          <input
            type="range"
            className="wave-handle"
            min={0}
            max={total}
            step={step}
            value={start}
            disabled={disabled}
            aria-label="Start of the part to keep"
            aria-valuetext={formatDuration(start)}
            onChange={(event) => setStart(Number(event.target.value))}
          />
          <input
            type="range"
            className="wave-handle"
            min={0}
            max={total}
            step={step}
            value={end}
            disabled={disabled}
            aria-label="End of the part to keep"
            aria-valuetext={formatDuration(end)}
            onChange={(event) => setEnd(Number(event.target.value))}
          />
        </div>
      )}
      <div className="inline-fields">
        <label>
          Start
          <input
            type="text"
            inputMode="decimal"
            value={startText}
            disabled={disabled}
            onChange={(event) => setStartText(event.target.value)}
            onBlur={() => commit(startText, "start")}
            onKeyDown={(event) => event.key === "Enter" && commit(startText, "start")}
          />
        </label>
        <label>
          End
          <input
            type="text"
            inputMode="decimal"
            value={endText}
            disabled={disabled}
            onChange={(event) => setEndText(event.target.value)}
            onBlur={() => commit(endText, "end")}
            onKeyDown={(event) => event.key === "Enter" && commit(endText, "end")}
          />
        </label>
      </div>
      <button className="button button-ghost wave-play" type="button" onClick={toggle} disabled={disabled || !url || unplayable}>
        {playing ? <Pause size={16} /> : <Play size={16} />}
        {unplayable ? "This browser cannot play this format" : playing ? "Stop" : `Play the ${formatDuration(Math.max(0, end - start))} you keep`}
      </button>
      {url && <audio ref={audio} src={url} preload="metadata" onError={() => setUnplayable(true)} />}
    </div>
  );
}
