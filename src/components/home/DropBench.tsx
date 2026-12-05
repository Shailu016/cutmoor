import { useEffect, useRef, useState } from "react";
import { ArrowRight, RotateCcw, Upload } from "lucide-react";
import { fileKind, offerFile, TOOLS_FOR_KIND } from "../../lib/file-handoff";
import { formatBytes } from "../../lib/format";
import { toolBySlug, type ToolDef } from "../../lib/tools";
import { Link } from "../Link";
import { ToolIcon } from "../ToolIcon";

const FIRST_JOBS = ["compress", "trim", "compress-image", "heic-to-jpg", "convert-image", "audio", "resize", "auto-captions"];

const toolsFor = (slugs: string[]) => slugs.map(toolBySlug).filter((tool): tool is ToolDef => Boolean(tool));

function JobLink({ tool, onPick }: { tool: ToolDef; onPick?: () => void }) {
  return (
    <li>
      <Link className="lp-job" to={`/tools/${tool.slug}`} onClick={onPick}>
        <span className={`tool-card-icon icon-${tool.accent}`}>
          <ToolIcon icon={tool.icon} />
        </span>
        {tool.name}
      </Link>
    </li>
  );
}

/** The first thing on the home page: give it a file and it lists what can be done with that file. */
export function DropBench() {
  const [file, setFile] = useState<File | null>(null);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLParagraphElement>(null);

  // A file dropped anywhere on the page counts. Without this a near miss makes the browser open the file instead.
  useEffect(() => {
    const hasFiles = (event: DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes("Files");
    const onOver = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setOver(true);
    };
    const onLeave = (event: DragEvent) => {
      if (!event.relatedTarget) setOver(false);
    };
    const onDrop = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setOver(false);
      // The focus on the file name below also scrolls the box into view when the drop was further down the page.
      const next = event.dataTransfer?.files[0];
      if (next) setFile(next);
    };
    window.addEventListener("dragover", onOver);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, []);

  useEffect(() => {
    if (file) heading.current?.focus();
  }, [file]);

  const kind = file ? fileKind(file) : null;
  const matches = kind ? toolsFor(TOOLS_FOR_KIND[kind].slugs) : [];

  return (
    <div className={over ? "lp-bench is-over" : "lp-bench"}>
      <input
        ref={input}
        type="file"
        hidden
        accept="video/*,audio/*,image/*,.mkv,.heic,.heif,.srt,.vtt"
        onChange={(event) => {
          const next = event.target.files?.[0];
          if (next) setFile(next);
          event.target.value = "";
        }}
      />

      {!file ? (
        <>
          <button type="button" className="lp-drop" onClick={() => input.current?.click()}>
            <Upload size={28} aria-hidden="true" />
            <strong>{over ? "Let go to add the file" : "Drop a file, or click to choose"}</strong>
            <span>Video, photo, audio, GIF or subtitles</span>
          </button>
          <p className="lp-bench-label">Or start with a job</p>
          <ul className="lp-jobs">
            {toolsFor(FIRST_JOBS).map((tool) => (
              <JobLink key={tool.slug} tool={tool} />
            ))}
          </ul>
        </>
      ) : (
        <>
          <div className="lp-file">
            <p ref={heading} tabIndex={-1} aria-live="polite">
              <strong>{file.name}</strong>
              <span>
                {kind ? `${TOOLS_FOR_KIND[kind].label} · ` : ""}
                {formatBytes(file.size)}
              </span>
            </p>
            <button type="button" className="button button-ghost" onClick={() => setFile(null)}>
              <RotateCcw size={14} aria-hidden="true" /> Change file
            </button>
          </div>
          {kind ? (
            <>
              <p className="lp-bench-label">What do you want to do with it?</p>
              <ul className="lp-jobs">
                {matches.map((tool) => (
                  <JobLink key={tool.slug} tool={tool} onPick={() => offerFile(file, tool.slug)} />
                ))}
              </ul>
              {kind === "video" && (
                <p className="lp-bench-note">
                  <Link to="/tools/auto-captions">Add captions</Link> opens on its own page, where you choose the file again.
                </p>
              )}
            </>
          ) : (
            <p className="lp-bench-note">
              Cutmoor does not recognise this kind of file. <a href="#tools">Search all tools</a>.
            </p>
          )}
        </>
      )}
    </div>
  );
}
