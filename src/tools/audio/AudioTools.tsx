import { useEffect, useState, type ReactNode } from "react";
import { FileDrop } from "../../components/FileDrop";
import { JobPanel } from "../../components/JobPanel";
import { MultiFileList, moveItem, type ListedFile } from "../../components/MultiFileList";
import { Chips, FieldError, RangeField, RunButton, Segmented, SettingsHead } from "../../components/Controls";
import { AudioOutputFields, outputName, useAudioOutput, type AudioOutputState } from "../../components/audio/AudioOutput";
import { WaveformRange } from "../../components/audio/WaveformRange";
import { useDuration } from "../../components/audio/useDuration";
import { useMediaJob, type MediaJob } from "../../hooks/useMediaJob";
import { formatBytes, formatDuration } from "../../lib/format";
import { isAudioFile, isVideoFile, readVideoMeta } from "../../lib/media";
import {
  audioFormatInfo,
  buildAudioConvertArgs,
  buildAudioCutArgs,
  buildAudioJoinArgs,
  buildAudioReverseArgs,
  buildAudioSpeedArgs,
  buildPitchArgs,
  buildPauseScanArgs,
  buildSilenceRemoveArgs,
  isAllSilence,
  parsePauses,
  buildVolumeArgs,
  estimateBytes,
  type AudioOutFormat,
} from "../../lib/audio-args";

const ACCEPT = "audio/*,video/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.flac,.opus,.wma";
const HINT = "MP3, WAV, M4A, FLAC, OGG, or a video. Its sound is used; the picture is left out.";

/** File picker on the left, settings under it, the result panel on the right: the same frame every tool uses. */
function AudioShell({ job, idleHint, children }: { job: MediaJob; idleHint: string; children: ReactNode }) {
  return (
    <div className="tool-workbench">
      <section className="tool-input">
        <FileDrop
          file={job.file}
          meta={job.meta}
          onFile={job.selectFile}
          onClear={job.clear}
          accept={ACCEPT}
          hint={HINT}
          kind="audio"
          disabled={job.phase === "working"}
        />
        {job.file && <div className="settings-card">{children}</div>}
      </section>
      <JobPanel job={job} idleHint={idleHint} />
    </div>
  );
}

function Footnote({ state, extra }: { state: AudioOutputState; extra?: string }) {
  const info = audioFormatInfo(state.format);
  return (
    <p className="settings-footnote">
      Output: {info.label}
      {info.lossy ? ` · ${state.kbps} kbps` : " · lossless"}
      {extra ? ` · ${extra}` : ""}
    </p>
  );
}

// ── MP3 cutter ────────────────────────────────────────────────────────────────

const FADES = [0, 1, 2, 3, 5];

export function AudioCutterTool() {
  const job = useMediaJob();
  const out = useAudioOutput(job.file);
  const [range, setRange] = useState<[number, number]>([0, 0]);
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(0);
  const length = useDuration(job);
  const total = length.seconds;
  const working = job.phase === "working";

  useEffect(() => setRange([0, total]), [job.file, total]);

  const [start, end] = range;
  const valid = end > start && total > 0;
  const name = outputName(job.file, "-cut", out.format);

  const run = () => {
    if (!valid) return;
    job.run(name, (input) => buildAudioCutArgs({ input, output: name, format: out.format, kbps: out.kbps, start, end, fadeIn, fadeOut }));
  };

  return (
    <AudioShell job={job} idleHint="Choose a song or recording. Drag the handles to the part you want, play it, and save just that part.">
      <SettingsHead label="01 · Part to keep" hint={total > 0 ? `Source ${formatDuration(total)}` : undefined} />
      {job.file && total > 0 ? (
        <WaveformRange file={job.file} duration={total} start={start} end={end} disabled={working} onChange={(a, b) => setRange([a, b])} />
      ) : (
        <p className="settings-note" role="status">
          {length.failed ? "The length of this file could not be read. Convert it to MP3 with the Audio converter first." : "Reading the length of the file…"}
        </p>
      )}
      <SettingsHead label="02 · Fade" hint={fadeIn || fadeOut ? `In ${fadeIn}s · out ${fadeOut}s` : "None"} />
      <Chips label="Fade in" value={fadeIn} disabled={working} onChange={setFadeIn} options={FADES.map((value) => ({ value, label: value ? `In ${value}s` : "No fade in" }))} />
      <Chips label="Fade out" value={fadeOut} disabled={working} onChange={setFadeOut} options={FADES.map((value) => ({ value, label: value ? `Out ${value}s` : "No fade out" }))} />
      <p className="settings-note">A short fade out makes a ringtone or clip end softly instead of stopping mid-sound.</p>
      <AudioOutputFields state={out} step="03" disabled={working} />
      {!valid && total > 0 && <FieldError>The end must be after the start.</FieldError>}
      <RunButton working={working} idleLabel={valid ? `Cut ${formatDuration(end - start)} of audio` : "Cut audio"} workingLabel="Cutting…" disabled={!valid} onClick={run} />
      <Footnote state={out} extra="cut to the tenth of a second" />
    </AudioShell>
  );
}

// ── Converter ────────────────────────────────────────────────────────────────

export function AudioConverterTool() {
  const job = useMediaJob();
  const out = useAudioOutput(job.file);
  const working = job.phase === "working";
  const name = outputName(job.file, "", out.format);
  const same = job.file ? job.file.name.toLowerCase() === name.toLowerCase() : false;
  const finalName = same ? outputName(job.file, "-converted", out.format) : name;
  const estimate = estimateBytes(out.format, out.kbps, useDuration(job).seconds);

  const run = () => job.run(finalName, (input) => buildAudioConvertArgs({ input, output: finalName, format: out.format, kbps: out.kbps }));

  return (
    <AudioShell job={job} idleHint="Choose any sound file, or a video to pull the sound out of. Pick a format and Cutmoor converts it on your device.">
      <AudioOutputFields state={out} step="01" disabled={working} />
      {estimate && <p className="settings-note">Expected size: about {formatBytes(estimate)}.</p>}
      <p className="settings-note">
        Converting a lossy file (MP3, M4A, OGG) to WAV or FLAC makes it bigger but not better: the detail it lost earlier does not come back.
      </p>
      <RunButton working={working} idleLabel={`Convert to ${audioFormatInfo(out.format).label}`} workingLabel="Converting…" onClick={run} />
      <Footnote state={out} />
    </AudioShell>
  );
}

// ── Compress ─────────────────────────────────────────────────────────────────

const SMALL_RATES = [32, 48, 64, 96, 128, 160];
const SMALL_FORMATS: AudioOutFormat[] = ["mp3", "m4a", "ogg"];

export function CompressAudioTool() {
  const job = useMediaJob();
  const out = useAudioOutput(job.file, 96);
  const [mono, setMono] = useState(false);
  const working = job.phase === "working";
  const format = SMALL_FORMATS.includes(out.format) ? out.format : "mp3";
  const seconds = useDuration(job).seconds;
  const estimate = estimateBytes(format, out.kbps, seconds, mono);
  const name = outputName(job.file, "-compressed", format);
  const bigger = estimate !== null && job.file !== null && estimate >= job.file.size;

  useEffect(() => {
    if (!SMALL_FORMATS.includes(out.format)) out.setFormat("mp3");
  }, [out.format, out.setFormat]);

  const run = () => job.run(name, (input) => buildAudioConvertArgs({ input, output: name, format, kbps: out.kbps, mono }));

  return (
    <AudioShell job={job} idleHint="Choose a sound file. Pick how small it should be and Cutmoor re-encodes it on your device.">
      <AudioOutputFields state={{ ...out, format }} step="01" disabled={working} formats={SMALL_FORMATS} bitrates={SMALL_RATES} showNote={false} />
      <label className="check-row">
        <input type="checkbox" checked={mono} disabled={working} onChange={(event) => setMono(event.target.checked)} /> Mono (one channel). Fine
        for speech and podcasts; music loses its left and right.
      </label>
      <p className="settings-note">
        64 kbps mono is plenty for a voice note or lecture. For music, 128 kbps or more keeps it pleasant.
      </p>
      {estimate !== null && job.file && (
        <div className="range-preview">
          <span>
            {formatBytes(job.file.size)} → about <strong>{formatBytes(estimate)}</strong>
          </span>
        </div>
      )}
      {bigger && <p className="settings-note">This setting would not make the file smaller. Choose a lower bitrate.</p>}
      <RunButton working={working} idleLabel="Compress audio" workingLabel="Compressing…" onClick={run} />
      <Footnote state={{ ...out, format }} extra={mono ? "mono" : "stereo"} />
    </AudioShell>
  );
}

// ── Volume ───────────────────────────────────────────────────────────────────

const TARGETS = [
  { value: -14, label: "−14 LUFS · Spotify, YouTube" },
  { value: -16, label: "−16 LUFS · podcasts" },
  { value: -23, label: "−23 LUFS · TV and radio" },
];

export function VolumeTool() {
  const job = useMediaJob();
  const out = useAudioOutput(job.file);
  const [mode, setMode] = useState<"gain" | "normalize">("gain");
  const [db, setDb] = useState(6);
  const [lufs, setLufs] = useState(-14);
  const working = job.phase === "working";
  const name = outputName(job.file, mode === "gain" ? `-${db > 0 ? "louder" : "quieter"}` : "-normalized", out.format);

  const run = () =>
    job.run(name, (input) =>
      buildVolumeArgs({ input, output: name, format: out.format, kbps: out.kbps, mode: mode === "gain" ? { kind: "gain", db } : { kind: "normalize", lufs } }),
    );

  return (
    <AudioShell job={job} idleHint="Choose a sound file. Make it louder or quieter by a set amount, or even out its loudness to a standard level.">
      <SettingsHead label="01 · How" />
      <Segmented
        label="Volume mode"
        value={mode}
        disabled={working}
        onChange={setMode}
        options={[
          { value: "gain", label: "Louder or quieter" },
          { value: "normalize", label: "Even out (normalize)" },
        ]}
      />
      {mode === "gain" ? (
        <>
          <RangeField label="Volume change in decibels" value={db} min={-20} max={20} step={1} display={`${db > 0 ? "+" : ""}${db} dB`} disabled={working} onChange={setDb} />
          <p className="settings-note">
            +6 dB sounds about twice as loud. When you boost, a limiter keeps the loudest moments from crackling.
          </p>
        </>
      ) : (
        <>
          <Chips label="Loudness target" value={lufs} disabled={working} onChange={setLufs} options={TARGETS} />
          <p className="settings-note">
            Normalizing measures how loud the file feels and moves it toward the target, so quiet recordings come up and loud ones come down. Speech with sharp peaks can finish a little under the target.
          </p>
        </>
      )}
      <AudioOutputFields state={out} step="02" disabled={working} />
      <RunButton working={working} idleLabel={mode === "gain" ? "Change volume" : "Normalize loudness"} workingLabel="Working…" onClick={run} />
      <Footnote state={out} />
    </AudioShell>
  );
}

// ── Speed ────────────────────────────────────────────────────────────────────

const SPEEDS = [0.5, 0.75, 0.9, 1.1, 1.25, 1.5, 2];

export function AudioSpeedTool() {
  const job = useMediaJob();
  const out = useAudioOutput(job.file);
  const [speed, setSpeed] = useState(1.25);
  const [keepPitch, setKeepPitch] = useState(true);
  const working = job.phase === "working";
  const name = outputName(job.file, `-${speed}x`, out.format);
  const seconds = useDuration(job).seconds;

  const run = () => job.run(name, (input) => buildAudioSpeedArgs({ input, output: name, format: out.format, kbps: out.kbps, speed, keepPitch }));

  return (
    <AudioShell job={job} idleHint="Choose a song, podcast or voice note. Speed it up or slow it down, with the voice kept natural if you like.">
      <SettingsHead label="01 · Speed" hint={seconds > 0 ? `${formatDuration(seconds)} → ${formatDuration(seconds / speed)}` : `${speed}×`} />
      <Chips label="Speed" value={speed} disabled={working} onChange={setSpeed} options={SPEEDS.map((value) => ({ value, label: `${value}×` }))} />
      <RangeField label="Exact speed" value={speed} min={0.25} max={4} step={0.05} display={`${speed}×`} disabled={working} onChange={(value) => setSpeed(Math.round(value * 100) / 100)} />
      <label className="check-row">
        <input type="checkbox" checked={keepPitch} disabled={working} onChange={(event) => setKeepPitch(event.target.checked)} /> Keep the pitch
        (voices sound normal)
      </label>
      <p className="settings-note">
        {keepPitch
          ? "Only the pace changes. Good for listening to a lecture faster or slowing a song to learn it."
          : "Pitch moves with speed, like a tape or record: faster sounds higher (nightcore), slower sounds deeper."}
      </p>
      <AudioOutputFields state={out} step="02" disabled={working} />
      <RunButton working={working} idleLabel={`Make it ${speed}× speed`} workingLabel="Changing speed…" disabled={speed === 1} onClick={run} />
      <Footnote state={out} />
    </AudioShell>
  );
}

// ── Pitch ────────────────────────────────────────────────────────────────────

export function PitchTool() {
  const job = useMediaJob();
  const out = useAudioOutput(job.file);
  const [semitones, setSemitones] = useState(2);
  const working = job.phase === "working";
  const label = `${semitones > 0 ? "+" : ""}${semitones} semitone${Math.abs(semitones) === 1 ? "" : "s"}`;
  const name = outputName(job.file, `-pitch${semitones > 0 ? "+" : ""}${semitones}`, out.format);

  const run = () => job.run(name, (input) => buildPitchArgs({ input, output: name, format: out.format, kbps: out.kbps, semitones }));

  return (
    <AudioShell job={job} idleHint="Choose a song or recording. Move it up or down in key and keep the same length and tempo.">
      <SettingsHead label="01 · Key change" hint={label} />
      <RangeField label="Pitch change in semitones" value={semitones} min={-12} max={12} step={1} display={label} disabled={working} onChange={setSemitones} />
      <Chips
        label="Common changes"
        value={semitones}
        disabled={working}
        onChange={setSemitones}
        options={[-12, -5, -2, -1, 1, 2, 5, 12].map((value) => ({ value, label: `${value > 0 ? "+" : ""}${value}` }))}
      />
      <p className="settings-note">
        One semitone is one piano key. ±12 is a full octave. Small changes (1 to 3) suit singing along in a key that fits your voice; big ones
        sound more processed.
      </p>
      <AudioOutputFields state={out} step="02" disabled={working} />
      <RunButton working={working} idleLabel="Change pitch" workingLabel="Changing pitch…" disabled={semitones === 0} onClick={run} />
      <Footnote state={out} extra="same length" />
    </AudioShell>
  );
}

// ── Reverse ──────────────────────────────────────────────────────────────────

/** Reversing holds the whole sound in memory. 20 minutes is about 460 MB of samples, a safe ceiling for a tab. */
const REVERSE_LIMIT_SECONDS = 20 * 60;

export function ReverseAudioTool() {
  const job = useMediaJob();
  const out = useAudioOutput(job.file);
  const working = job.phase === "working";
  const length = useDuration(job);
  const seconds = length.seconds;
  const tooLong = seconds > REVERSE_LIMIT_SECONDS;
  const name = outputName(job.file, "-reversed", out.format);

  const run = () => {
    if (tooLong || length.reading) return;
    job.run(name, (input) => buildAudioReverseArgs({ input, output: name, format: out.format, kbps: out.kbps }));
  };

  return (
    <AudioShell job={job} idleHint="Choose a sound file. Cutmoor plays it from the end to the start and gives you the reversed file.">
      <SettingsHead label="01 · What happens" hint={seconds > 0 ? formatDuration(seconds) : undefined} />
      <p className="settings-note">The whole file plays backwards, from its last moment to its first. Handy for finding hidden messages or making effects.</p>
      {tooLong && (
        <FieldError>
          Reversing holds the whole sound in memory, so it is limited to {REVERSE_LIMIT_SECONDS / 60} minutes. Cut a shorter part first with the
          MP3 cutter.
        </FieldError>
      )}
      <AudioOutputFields state={out} step="02" disabled={working} />
      <RunButton working={working} idleLabel={length.reading ? "Reading the length…" : "Reverse audio"} workingLabel="Reversing…" disabled={tooLong || length.reading} onClick={run} />
      <Footnote state={out} />
    </AudioShell>
  );
}

// ── Remove silence ───────────────────────────────────────────────────────────

const THRESHOLDS = [
  { value: -50, label: "Quiet room" },
  { value: -40, label: "Normal" },
  { value: -30, label: "Noisy background" },
];

export function RemoveSilenceTool() {
  const job = useMediaJob();
  const out = useAudioOutput(job.file);
  const [threshold, setThreshold] = useState(-40);
  const [minSilence, setMinSilence] = useState(1);
  const [keep, setKeep] = useState(0.3);
  const [trimStart, setTrimStart] = useState(true);
  const working = job.phase === "working";
  const name = outputName(job.file, "-tight", out.format);

  const run = () => {
    if (!job.file) return;
    void job.runMulti(
      name,
      [job.file],
      ({ names, inspected }) => {
        const pauses = parsePauses(inspected);
        if (isAllSilence(pauses, job.meta?.duration)) throw new Error("Everything in this file counts as silence at this setting. Choose a quieter one, such as Quiet room.");
        return buildSilenceRemoveArgs({ input: names[0], output: name, format: out.format, kbps: out.kbps, thresholdDb: threshold, keep, trimStart, minSilence }, pauses);
      },
      { inspect: (input) => buildPauseScanArgs({ input, thresholdDb: threshold, minSilence }) },
    );
  };

  return (
    <AudioShell job={job} idleHint="Choose a podcast, lecture or voice recording. Long pauses are shortened so it gets to the point.">
      <SettingsHead label="01 · What counts as silence" hint={`${threshold} dB`} />
      <Segmented label="Background noise" value={threshold} wrap disabled={working} onChange={setThreshold} options={THRESHOLDS} />
      <p className="settings-note">If too little is removed, choose a noisier setting. If words get clipped, choose a quieter one.</p>
      <SettingsHead label="02 · Pauses" />
      <Chips
        label="Shorten pauses longer than"
        value={minSilence}
        disabled={working}
        onChange={setMinSilence}
        options={[0.5, 1, 2, 3].map((value) => ({ value, label: `Over ${value}s` }))}
      />
      <Chips
        label="Leave this much of each pause"
        value={keep}
        disabled={working}
        onChange={setKeep}
        options={[0, 0.3, 0.6].map((value) => ({ value, label: value ? `Keep ${value}s` : "Cut fully" }))}
      />
      <label className="check-row">
        <input type="checkbox" checked={trimStart} disabled={working} onChange={(event) => setTrimStart(event.target.checked)} /> Also cut silence
        at the very start
      </label>
      <AudioOutputFields state={out} step="03" disabled={working} />
      <RunButton working={working} idleLabel="Remove silence" workingLabel="Removing silence…" onClick={run} />
      <Footnote state={out} />
    </AudioShell>
  );
}

// ── Join ─────────────────────────────────────────────────────────────────────

const MAX_FILES = 20;

export function JoinAudioTool() {
  const job = useMediaJob();
  const [items, setItems] = useState<ListedFile[]>([]);
  const [crossfade, setCrossfade] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const first = items[0]?.file ?? null;
  const out = useAudioOutput(first);
  const working = job.phase === "working";

  const { selectFile, clear } = job;
  useEffect(() => {
    if (first) void selectFile(first);
    else clear();
  }, [first, selectFile, clear]);

  const add = async (files: File[]) => {
    const sounds = files.filter((file) => isAudioFile(file) || isVideoFile(file));
    const room = Math.max(0, MAX_FILES - items.length);
    setNote(
      sounds.length < files.length
        ? "Some files were skipped because they are not sound or video files."
        : sounds.length > room
          ? `Only ${MAX_FILES} files fit in one join, so the rest were left out.`
          : null,
    );
    const added = await Promise.all(
      sounds.slice(0, room).map(async (file) => {
        const meta = await readVideoMeta(file);
        return { file, detail: meta.duration > 0 ? formatDuration(meta.duration) : formatBytes(file.size) };
      }),
    );
    setItems((current) => [...current, ...added].slice(0, MAX_FILES));
  };

  const name = `joined.${out.format}`;
  const run = () => {
    if (items.length < 2) return;
    job.runMulti(
      name,
      items.map((item) => item.file),
      ({ names }) => buildAudioJoinArgs({ inputs: names, output: name, format: out.format, kbps: out.kbps, crossfade }),
    );
  };

  return (
    <div className="tool-workbench">
      <section className="tool-input">
        {items.length === 0 ? (
          <FileDrop
            file={null}
            onFile={(file) => void add([file])}
            onFiles={(files) => void add(files)}
            onClear={() => undefined}
            accept={ACCEPT}
            kind="audio"
            hint={`Choose two or more sound files (up to ${MAX_FILES}). You can put them in order next.`}
          />
        ) : (
          <MultiFileList
            items={items}
            accept={ACCEPT}
            max={MAX_FILES}
            disabled={working}
            addLabel="Add more files"
            onAdd={(files) => void add(files)}
            onRemove={(index) => setItems((current) => current.filter((_, i) => i !== index))}
            onMove={(index, direction) => setItems((current) => moveItem(current, index, direction))}
          />
        )}
        {note && (
          <p className="settings-note" role="status">
            {note}
          </p>
        )}
        {items.length > 0 && (
          <div className="settings-card">
            <SettingsHead label="01 · Joins" hint={crossfade ? `${crossfade}s crossfade` : "Back to back"} />
            <Chips
              label="Crossfade"
              value={crossfade}
              disabled={working}
              onChange={setCrossfade}
              options={[0, 1, 2, 3, 5].map((value) => ({ value, label: value ? `${value}s crossfade` : "No crossfade" }))}
            />
            <p className="settings-note">
              A crossfade blends the end of each file into the start of the next, like a DJ mix. Files of any format and quality can be mixed.
            </p>
            <AudioOutputFields state={out} step="02" disabled={working} />
            {items.length < 2 && <FieldError>Add at least one more file to join.</FieldError>}
            <RunButton working={working} idleLabel={`Join ${items.length} files`} workingLabel="Joining…" disabled={items.length < 2} onClick={run} />
            <Footnote state={out} extra="in the order shown" />
          </div>
        )}
      </section>
      <JobPanel job={job} idleHint="Choose two or more sound files, put them in order, and Cutmoor joins them into one file on your device." />
    </div>
  );
}
