import { Rewind } from "lucide-react";
import { FileDrop } from "../../components/FileDrop";
import { JobPanel } from "../../components/JobPanel";
import { RunButton, SettingsHead } from "../../components/Controls";
import { useMediaJob } from "../../hooks/useMediaJob";
import { baseName, formatDuration } from "../../lib/format";
import { reverseVideo } from "../../lib/reverse-video";

export function ReverseTool() {
  const job = useMediaJob();
  const outputName = `${baseName(job.file?.name ?? "clip")}-reversed.mp4`;

  const run = () => {
    const file = job.file;
    if (!file) return;
    job.runCustom(outputName, ({ signal, setProgress, setStatus, setOutputBytes, log }) =>
      reverseVideo({ file, signal, onProgress: setProgress, onStatus: setStatus, onOutputBytes: setOutputBytes, onLog: log }),
    );
  };

  const long = job.meta && job.meta.duration > 5 * 60;

  return (
    <div className="tool-workbench">
      <section className="tool-input">
        <FileDrop
          file={job.file}
          meta={job.meta}
          onFile={job.selectFile}
          onClear={job.clear}
          accept="video/*"
          hint="MP4, MOV, WebM, MKV, or AVI."
          disabled={job.phase === "working"}
        />

        {job.file && (
          <div className="settings-card">
            <SettingsHead label="01 · What happens" hint={job.meta && job.meta.duration > 0 ? formatDuration(job.meta.duration) : undefined} />
            <div className="range-preview">
              <Rewind size={16} />
              <span>
                The clip plays <strong>from the last frame to the first</strong>, and the sound plays backwards with it.
              </span>
            </div>
            <p className="settings-note">The clip is reversed a few seconds at a time, so it does not have to fit in memory all at once.</p>
            {long && <p className="settings-note">This clip is over five minutes, so it will take a while. Keep this tab open and in front until it finishes.</p>}
            <RunButton working={job.phase === "working"} idleLabel="Reverse video" workingLabel="Reversing…" onClick={run} />
            <p className="settings-footnote">Output: MP4 · H.264 + AAC · reversed picture and sound</p>
          </div>
        )}
      </section>

      <JobPanel job={job} idleHint="Choose a video. Cutmoor plays it backwards on your device and gives you a new MP4." />
    </div>
  );
}
