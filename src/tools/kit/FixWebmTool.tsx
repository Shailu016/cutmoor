import { useEffect, useState } from "react";
import { FieldError, RunButton, SettingsHead } from "../../components/Controls";
import { FileDrop } from "../../components/FileDrop";
import { JobPanel } from "../../components/JobPanel";
import { useMediaJob } from "../../hooks/useMediaJob";
import { baseName, formatDuration } from "../../lib/format";
import type { RecordingInfo } from "../../lib/recording-fix";

const CODEC: Record<string, string> = { vp8: "VP8", vp9: "VP9", av1: "AV1", avc: "H.264", hevc: "HEVC", opus: "Opus", vorbis: "Vorbis", aac: "AAC", mp3: "MP3", flac: "FLAC" };
const codecName = (codec: string) => CODEC[codec] ?? codec.toUpperCase();
/** Whole seconds, cut off and not rounded, as video players show them. */
const time = (seconds: number) => (seconds < 1 ? "under a second" : formatDuration(Math.floor(seconds)));

export function FixWebmTool() {
  const job = useMediaJob();
  const { file } = job;
  const [info, setInfo] = useState<RecordingInfo | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const busy = job.phase === "working";

  useEffect(() => {
    setInfo(null);
    setProblem(null);
    if (!file) return;
    let current = true;
    import("../../lib/recording-fix")
      .then(({ inspectRecording }) => inspectRecording(file))
      .then(
        (found) => current && setInfo(found),
        (error: unknown) => current && setProblem(error instanceof Error ? error.message : "This file could not be read."),
      );
    return () => {
      current = false;
    };
  }, [file]);

  const run = () => {
    if (!file || !info) return;
    void job.runCustom(`${baseName(file.name)}-fixed.${info.extension}`, async ({ signal, setStatus, setProgress, setOutputBytes }) => {
      setStatus("Copying the picture and sound…");
      const { fixRecording } = await import("../../lib/recording-fix");
      const fixed = await fixRecording(file, {
        signal,
        onBytes: (written) => {
          setOutputBytes(written);
          setProgress(Math.min(0.99, written / file.size));
        },
      });
      const notes = [`The file now says it is ${time(fixed.seconds)} long${info.storedSeconds === null ? "; before, it had no length at all" : ""}. You can skip to any point.`, "The picture and sound were copied, not encoded again, so nothing about them changed."];
      if (fixed.cutShort) notes.push("The file stops in the middle, as after a crash. Everything up to that point was saved.");
      if (fixed.extension === "mkv") notes.push("It is saved as MKV because the WebM format does not allow the kind of video inside. Use Convert video if you need an MP4.");
      return { blob: fixed.blob, note: notes.join(" ") };
    });
  };

  return (
    <div className="tool-workbench">
      <section className="tool-input">
        <FileDrop
          file={file}
          meta={job.meta}
          onFile={job.selectFile}
          onClear={job.clear}
          accept=".webm,.mkv,video/webm,audio/webm,video/x-matroska"
          hint="A WebM or MKV recording with no length, or one you cannot skip through."
          disabled={busy}
        />
        {file && (
          <div className="settings-card">
            <SettingsHead label="01 · What is in the file" />
            {problem ? (
              <FieldError>{problem}</FieldError>
            ) : !info ? (
              <p className="settings-note" role="status">Reading the file…</p>
            ) : (
              <>
                <dl className="format-facts">
                  <div>
                    <dt>Length</dt>
                    <dd>{info.storedSeconds === null ? "Missing. This is what players trip over." : `${time(info.storedSeconds)}, already in the file`}</dd>
                  </div>
                  <div>
                    <dt>Picture</dt>
                    <dd>{info.video ? `${codecName(info.video.codec)}, ${info.video.width} × ${info.video.height}` : "None, sound only"}</dd>
                  </div>
                  <div>
                    <dt>Sound</dt>
                    <dd>{info.audio ? `${codecName(info.audio.codec)}, ${info.audio.sampleRate / 1000} kHz, ${info.audio.channels === 1 ? "mono" : info.audio.channels === 2 ? "stereo" : `${info.audio.channels} channels`}` : "None"}</dd>
                  </div>
                </dl>
                {info.storedSeconds !== null && <p className="settings-note">This file already has a length. If you still cannot skip through it, a new index will fix that.</p>}
              </>
            )}
            <RunButton working={busy} idleLabel="Repair the file" workingLabel="Repairing…" disabled={!info} onClick={run} />
            <p className="settings-footnote">Nothing is encoded again, so it takes seconds and the quality stays the same.</p>
          </div>
        )}
      </section>
      <JobPanel job={job} idleHint="Choose a WebM recording. Cutmoor writes in its length and an index on your device." noEncoder largerHint="That is the length and the index." />
    </div>
  );
}
