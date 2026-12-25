import { useCallback, useEffect, useRef, useState } from "react";
import { FieldError, Segmented, SettingsHead } from "../../components/Controls";
import { formatBytes } from "../../lib/format";

/**
 * Screen, webcam, and voice recording with the browser's own recorder. The recording is kept in the tab's memory
 * until it is saved. These pages carry no ads and a security policy that only allows our own site (public/_headers).
 */

const VIDEO_TYPES = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
const AUDIO_TYPES = ["audio/mp4;codecs=mp4a.40.2", "audio/webm;codecs=opus", "audio/webm", "audio/mp4"];

/** The first type this browser can record. A video without sound must not name a sound codec: Firefox would wait for the sound, save nothing, and never stop. */
export function recorderType(kind: "video" | "audio", hasSound: boolean, supported: (type: string) => boolean): string | undefined {
  const types = kind === "audio" ? AUDIO_TYPES : hasSound ? VIDEO_TYPES : VIDEO_TYPES.map((type) => type.split(",")[0]);
  return types.find(supported);
}

interface Capture {
  stream: MediaStream;
  /** Frees every device that was opened, including ones mixed into the stream. */
  close: () => void;
}

type Settings = Record<string, string | boolean>;

interface RecorderSpec {
  kind: "video" | "audio";
  prefix: string;
  button: string;
  toggles: { key: string; label: string; value: boolean }[];
  choice?: { key: string; label: string; value: string; options: { value: string; label: string }[] };
  unsupported: () => boolean;
  open: (settings: Settings) => Promise<Capture>;
}

const stopAll = (...streams: (MediaStream | undefined)[]) => streams.forEach((stream) => stream?.getTracks().forEach((track) => track.stop()));

function describe(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  if (name === "NotAllowedError") return "Permission was not given. Allow it when the browser asks (or from the address bar), then try again.";
  if (name === "NotFoundError") return "No camera or microphone was found. Connect one and try again.";
  if (name === "NotReadableError") return "The device is busy. Close other apps that use the camera or microphone, then try again.";
  return error instanceof Error && error.message ? error.message : "Recording could not start.";
}

let encoder: Promise<void> | undefined;

/**
 * In Chrome and Edge the first video recording stands still for up to a second, because the encoder only starts with the
 * first picture. So it is started early, with a blank canvas, while the visitor answers the permission question. Phones
 * and other browsers are left alone: they were not measured, and a phone may have only one encoder to give.
 */
function wakeEncoder(): Promise<void> {
  if ((navigator as { userAgentData?: { mobile: boolean } }).userAgentData?.mobile !== false) return Promise.resolve();
  encoder ??= new Promise<void>((resolve) => {
    const canvas = document.createElement("canvas");
    // Smaller pictures would go to another encoder.
    canvas.width = 1280;
    canvas.height = 720;
    const context = canvas.getContext("2d")!;
    const stream = canvas.captureStream(30);
    const first = new MediaRecorder(stream, { mimeType: recorderType("video", false, (type) => MediaRecorder.isTypeSupported(type)) });
    let turn = 0;
    const paint = window.setInterval(() => {
      context.fillStyle = (turn += 1) % 2 ? "#000" : "#111";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }, 33);
    const done = () => {
      window.clearInterval(paint);
      window.clearTimeout(limit);
      if (first.state !== "inactive") first.stop();
      stopAll(stream);
      resolve();
    };
    const limit = window.setTimeout(done, 2500);
    first.ondataavailable = (event) => event.data.size > 0 && done();
    first.start(100);
  }).catch(() => undefined);
  return encoder;
}

const loadFixer = () => import("../../lib/recording-fix").catch(() => null);

/** Writes in the length and index that a browser's recorder leaves out. If that fails, the recording is saved as it came. */
async function finish(raw: Blob, kind: RecorderSpec["kind"], fixer: ReturnType<typeof loadFixer>): Promise<{ blob: Blob; extension: string }> {
  const extension = raw.type.includes("mp4") ? (kind === "audio" ? "m4a" : "mp4") : raw.type.includes("matroska") ? "mkv" : "webm";
  try {
    const fixed = await (await fixer)!.fixRecording(raw);
    // The same packets in a new file weigh almost the same. Much less would mean that something was lost.
    if (fixed.blob.size > raw.size * 0.9) return { blob: fixed.blob, extension: fixed.extension === "mp4" ? extension : fixed.extension };
  } catch {
    // Keep the original.
  }
  return { blob: raw, extension };
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

function Recorder({ spec }: { spec: RecorderSpec }) {
  const [settings, setSettings] = useState<Settings>(() => ({
    ...Object.fromEntries(spec.toggles.map((item) => [item.key, item.value])),
    ...(spec.choice ? { [spec.choice.key]: spec.choice.value } : {}),
  }));
  const [phase, setPhase] = useState<"idle" | "starting" | "recording" | "paused" | "saving" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [bytes, setBytes] = useState(0);
  const [result, setResult] = useState<{ url: string; name: string; size: number } | null>(null);
  const [live, setLive] = useState<MediaStream | null>(null);
  const [supported, setSupported] = useState(true);
  const recorder = useRef<MediaRecorder | null>(null);
  const capture = useRef<Capture | null>(null);
  const resultUrl = useRef<string | null>(null);
  const alive = useRef(true);

  useEffect(() => setSupported(typeof MediaRecorder !== "undefined" && !spec.unsupported()), [spec]);

  const release = useCallback(() => {
    capture.current?.close();
    capture.current = null;
    setLive(null);
  }, []);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (recorder.current) recorder.current.onstop = null;
      if (recorder.current?.state !== "inactive") recorder.current?.stop();
      capture.current?.close();
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    };
  }, []);

  useEffect(() => {
    if (phase !== "recording") return;
    const timer = window.setInterval(() => setSeconds((value) => value + 0.25), 250);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Leaving would throw the recording away, so the browser asks first.
  useEffect(() => {
    if (phase !== "recording" && phase !== "paused" && phase !== "saving") return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [phase]);

  const discard = () => {
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = null;
    setResult(null);
  };

  const start = async () => {
    setError(null);
    discard();
    setPhase("starting");
    try {
      const opening = spec.open(settings);
      const awake = spec.kind === "video" ? wakeEncoder() : undefined;
      const opened = await opening;
      if (!alive.current) return opened.close();
      capture.current = opened;
      setLive(opened.stream);
      await awake;
      if (!alive.current) return;
      const type = recorderType(spec.kind, opened.stream.getAudioTracks().length > 0, (item) => MediaRecorder.isTypeSupported(item));
      const next = new MediaRecorder(opened.stream, type ? { mimeType: type } : undefined);
      const parts: Blob[] = [];
      // Fetched now, so that a connection lost while recording does not matter.
      const fixer = loadFixer();
      next.ondataavailable = (event) => {
        if (!event.data.size) return;
        parts.push(event.data);
        setBytes((value) => value + event.data.size);
      };
      next.onstop = async () => {
        const raw = new Blob(parts, { type: (next.mimeType || type || "").split(";")[0] });
        release();
        if (!raw.size) {
          setPhase("idle");
          setError("Nothing was recorded. Try again and record for a little longer.");
          return;
        }
        setPhase("saving");
        const { blob, extension } = await finish(raw, spec.kind, fixer);
        if (!alive.current) return;
        resultUrl.current = URL.createObjectURL(blob);
        setResult({ url: resultUrl.current, name: `${spec.prefix}.${extension}`, size: blob.size });
        setPhase("done");
      };
      // The browser's own "Stop sharing" bar ends the track, which ends the recording.
      opened.stream.getTracks().forEach((track) => track.addEventListener("ended", () => next.state !== "inactive" && next.stop()));
      recorder.current = next;
      setSeconds(0);
      setBytes(0);
      next.start(1000);
      setPhase("recording");
    } catch (reason) {
      release();
      setPhase("idle");
      setError(describe(reason));
    }
  };

  const stop = () => {
    recorder.current?.stop();
    setPhase("saving");
  };

  const pause = () => {
    const current = recorder.current;
    if (!current) return;
    if (current.state === "recording") {
      current.pause();
      setPhase("paused");
    } else if (current.state === "paused") {
      current.resume();
      setPhase("recording");
    }
  };

  const active = phase === "recording" || phase === "paused";
  const waiting = phase === "starting" || phase === "saving";
  const locked = active || waiting;
  const media = { display: "block", width: "100%", maxHeight: 420, background: "#000" };

  return (
    <div className="tool-workbench">
      <section className="tool-input">
        <div className="settings-card">
          <SettingsHead label="01 · Set up" />
          {spec.choice && (
            <Segmented label={spec.choice.label} value={String(settings[spec.choice.key])} options={spec.choice.options} wrap disabled={locked} onChange={(value) => setSettings((s) => ({ ...s, [spec.choice!.key]: value }))} />
          )}
          {spec.toggles.map((item) => (
            <label key={item.key} className="check-row">
              <input type="checkbox" checked={Boolean(settings[item.key])} disabled={locked} onChange={(event) => setSettings((s) => ({ ...s, [item.key]: event.target.checked }))} /> {item.label}
            </label>
          ))}
          <SettingsHead label="02 · Record" hint={active ? `${clock(seconds)}${bytes > 0 ? ` · ${formatBytes(bytes)}` : ""}` : undefined} />
          {!supported && <FieldError>This browser cannot do this kind of recording. Try a current desktop version of Chrome, Edge, or Firefox.</FieldError>}
          {error && <FieldError>{error}</FieldError>}
          {active ? (
            <>
              <button type="button" className="button button-primary button-block" onClick={stop}>
                Stop recording
              </button>
              <button type="button" className="button button-ghost button-block" onClick={pause}>
                {phase === "paused" ? "Resume" : "Pause"}
              </button>
            </>
          ) : (
            <button type="button" className="button button-primary button-block" disabled={!supported || waiting} onClick={() => void start()}>
              {phase === "starting" ? (live ? "Starting…" : "Waiting for permission…") : phase === "saving" ? "Saving…" : result ? "Record again" : spec.button}
            </button>
          )}
          <p className="settings-footnote">The recording stays in this tab until you save it. This page has no ads and never uploads your recording.</p>
        </div>
      </section>
      <div className="settings-card">
        <SettingsHead label={result ? "Your recording" : "Preview"} />
        <p className="settings-note" role="status">
          {phase === "recording" ? "● Recording" : phase === "paused" ? "Paused" : phase === "saving" ? "Saving your recording…" : result ? `Ready: ${result.name}, ${formatBytes(result.size)}` : "Nothing recorded yet."}
        </p>
        {live && spec.kind === "video" && (
          <video
            muted
            autoPlay
            playsInline
            aria-label="Live preview"
            style={media}
            ref={(element) => {
              if (element && element.srcObject !== live) element.srcObject = live;
            }}
          />
        )}
        {result &&
          (spec.kind === "video" ? (
            <video controls playsInline src={result.url} aria-label="Your recording" style={media} />
          ) : (
            <audio controls src={result.url} aria-label="Your recording" style={{ width: "100%" }} />
          ))}
        {result && (
          <a className="button button-primary button-block" href={result.url} download={result.name}>
            Download
          </a>
        )}
      </div>
    </div>
  );
}

const noCamera = () => !navigator.mediaDevices?.getUserMedia;

const screen: RecorderSpec = {
  kind: "video",
  prefix: "screen-recording",
  button: "Choose screen and record",
  toggles: [
    { key: "tab", label: "Include the sound of the tab or computer", value: true },
    { key: "mic", label: "Include my microphone", value: false },
  ],
  unsupported: () => !navigator.mediaDevices?.getDisplayMedia,
  open: async (settings) => {
    const display = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: Boolean(settings.tab) });
    let mic: MediaStream | undefined;
    try {
      if (settings.mic) mic = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      stopAll(display);
      throw error;
    }
    const sounds = [display, mic].filter((stream): stream is MediaStream => Boolean(stream?.getAudioTracks().length));
    let audio = sounds[0]?.getAudioTracks() ?? [];
    let mixer: AudioContext | undefined;
    if (sounds.length > 1) {
      mixer = new AudioContext();
      const out = mixer.createMediaStreamDestination();
      sounds.forEach((stream) => mixer!.createMediaStreamSource(stream).connect(out));
      audio = out.stream.getAudioTracks();
    }
    return {
      stream: new MediaStream([...display.getVideoTracks(), ...audio]),
      close: () => {
        stopAll(display, mic);
        void mixer?.close();
      },
    };
  },
};

const webcam: RecorderSpec = {
  kind: "video",
  prefix: "webcam-recording",
  button: "Start camera and record",
  choice: { key: "facing", label: "Camera", value: "user", options: [{ value: "user", label: "Front" }, { value: "environment", label: "Back" }] },
  toggles: [{ key: "mic", label: "Record sound", value: true }],
  unsupported: noCamera,
  open: async (settings) => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: String(settings.facing), width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: Boolean(settings.mic),
    });
    return { stream, close: () => stopAll(stream) };
  },
};

const voice: RecorderSpec = {
  kind: "audio",
  prefix: "voice-recording",
  button: "Start recording",
  toggles: [
    { key: "noise", label: "Reduce background noise", value: true },
    { key: "echo", label: "Cancel echo", value: true },
    { key: "gain", label: "Even out loudness", value: true },
  ],
  unsupported: noCamera,
  open: async (settings) => {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { noiseSuppression: Boolean(settings.noise), echoCancellation: Boolean(settings.echo), autoGainControl: Boolean(settings.gain) },
    });
    return { stream, close: () => stopAll(stream) };
  },
};

export const ScreenRecorderTool = () => <Recorder spec={screen} />;
export const WebcamRecorderTool = () => <Recorder spec={webcam} />;
export const VoiceRecorderTool = () => <Recorder spec={voice} />;
