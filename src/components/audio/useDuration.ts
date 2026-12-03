import { useEffect, useState } from "react";
import type { MediaJob } from "../../hooks/useMediaJob";
import { probeMedia } from "../../lib/ffmpeg";

export interface Duration {
  /** Length in seconds, or 0 while it is unknown. */
  seconds: number;
  reading: boolean;
  /** Neither the browser nor the encoder could tell the length. */
  failed: boolean;
}

/**
 * The length of the chosen file. The browser knows it for the formats it can play; for the others (WMA, AIFF and
 * some more) the encoder is asked, so tools that need the length still work with them.
 */
export function useDuration(job: MediaJob): Duration {
  const { file, meta } = job;
  const [probed, setProbed] = useState<{ file: File; seconds: number } | null>(null);
  const needsProbe = Boolean(file && meta && !(meta.duration > 0));

  useEffect(() => {
    if (!file || !needsProbe) return;
    const controller = new AbortController();
    probeMedia(file, controller.signal).then(
      (info) => !controller.signal.aborted && setProbed({ file, seconds: info.duration }),
      () => !controller.signal.aborted && setProbed({ file, seconds: 0 }),
    );
    return () => controller.abort();
  }, [file, needsProbe]);

  if (meta && meta.duration > 0) return { seconds: meta.duration, reading: false, failed: false };
  const answer = probed && probed.file === file ? probed.seconds : null;
  return { seconds: answer ?? 0, reading: Boolean(file) && answer === null, failed: answer === 0 };
}
