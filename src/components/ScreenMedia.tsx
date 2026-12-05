import { Music } from "lucide-react";

export type ScreenKind = "video" | "audio" | "image";

/**
 * Shows one piece of media inside a fixed-size screen (the homepage demo and
 * every tool's output panel). It always fills its container, whatever the media
 * is, so swapping source for result never changes the layout.
 */
export function ScreenMedia({
  kind,
  url,
  label,
  controls = false,
  onError,
}: {
  kind: ScreenKind;
  url: string | null;
  label: string;
  controls?: boolean;
  /** Called when the browser cannot show this media (e.g. an output format it cannot play). */
  onError?: () => void;
}) {
  if (!url) return <div className="demo-media demo-blank" />;
  if (kind === "image") return <img className="demo-media" src={url} alt={label} onError={onError} />;
  if (kind === "audio") {
    return (
      <div className="demo-audio">
        <Music size={28} aria-hidden="true" />
        <audio src={url} controls preload="metadata" aria-label={label} onError={onError} />
      </div>
    );
  }
  return (
    <video
      key={url}
      className="demo-media"
      src={url}
      muted
      playsInline
      preload="metadata"
      controls={controls}
      aria-label={label}
      onError={onError}
    />
  );
}
