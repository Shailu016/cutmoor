import { useEffect, useState } from "react";
import { Chips, Segmented, SettingsHead } from "../Controls";
import { AUDIO_FORMATS, audioFormatInfo, BITRATES, type AudioOutFormat } from "../../lib/audio-args";
import { extensionOf } from "../../lib/format";

const SAME_AS: Record<string, AudioOutFormat> = { mp3: "mp3", m4a: "m4a", aac: "m4a", wav: "wav", flac: "flac", ogg: "ogg", oga: "ogg" };

/** The output format that changes the file least: the input's own format when we can write it, otherwise MP3. */
export function defaultFormatFor(name: string | undefined): AudioOutFormat {
  return SAME_AS[extensionOf(name ?? "").toLowerCase()] ?? "mp3";
}

export interface AudioOutputState {
  format: AudioOutFormat;
  kbps: number;
  setFormat: (format: AudioOutFormat) => void;
  setKbps: (kbps: number) => void;
}

/** Output format and bitrate, reset to sensible values whenever a new file is chosen. */
export function useAudioOutput(file: File | null, initialKbps = 192): AudioOutputState {
  const [format, setFormat] = useState<AudioOutFormat>("mp3");
  const [kbps, setKbps] = useState(initialKbps);
  useEffect(() => {
    if (file) setFormat(defaultFormatFor(file.name));
  }, [file]);
  return { format, kbps, setFormat, setKbps };
}

/** "01 · Save as" with format buttons and, for lossy formats, a bitrate row. */
export function AudioOutputFields({
  state,
  step,
  disabled,
  formats = AUDIO_FORMATS.map((item) => item.format),
  bitrates = [...BITRATES],
  showNote = true,
}: {
  state: AudioOutputState;
  step: string;
  disabled: boolean;
  formats?: AudioOutFormat[];
  bitrates?: number[];
  showNote?: boolean;
}) {
  const info = audioFormatInfo(state.format);
  return (
    <>
      <SettingsHead label={`${step} · Save as`} hint={info.lossy ? `${state.kbps} kbps` : "Lossless"} />
      <Segmented
        label="Output format"
        value={state.format}
        wrap
        disabled={disabled}
        onChange={state.setFormat}
        options={formats.map((format) => ({ value: format, label: audioFormatInfo(format).label }))}
      />
      {info.lossy && (
        <Chips
          label="Bitrate"
          value={state.kbps}
          disabled={disabled}
          onChange={state.setKbps}
          options={bitrates.map((value) => ({ value, label: `${value}k` }))}
        />
      )}
      {showNote && <p className="settings-note">{info.note}</p>}
    </>
  );
}

export function outputName(file: File | null, suffix: string, format: AudioOutFormat): string {
  const name = file?.name ?? "audio";
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name) || "audio";
  return `${base}${suffix}.${format}`;
}
