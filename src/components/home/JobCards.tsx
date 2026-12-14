import { Link } from "../Link";

const art = `${import.meta.env.BASE_URL}scene/`;

/** The six most wanted jobs. Each card acts its job out on the same landscape, so you can tell them apart without reading. */
const JOBS = [
  { act: "compress", name: "Compress video", text: "Hit a size limit without wrecking the picture.", to: "/tools/compress" },
  { act: "crop", name: "Crop to 9:16", text: "Reels, Shorts and TikTok from a wide clip.", to: "/tools/resize" },
  { act: "captions", name: "Add captions", text: "Timed to each word, made on your device.", to: "/tools/auto-captions" },
  { act: "convert", name: "HEIC to JPG", text: "iPhone photos that open anywhere.", to: "/tools/heic-to-jpg" },
  { act: "audio", name: "Extract audio", text: "Pull the sound out as MP3, WAV or M4A.", to: "/tools/audio" },
  { act: "trim", name: "Trim video", text: "Cut the dead air at both ends.", to: "/tools/trim" },
];

const BARS = [34, 58, 82, 46, 70, 96, 64, 38, 76, 52, 88, 60, 42, 72, 30, 54, 84, 48, 66, 36];

function Act({ act }: { act: string }) {
  if (act === "compress") return <span className="act-size"><b>84 MB</b><b>16 MB</b></span>;
  if (act === "crop") return <span className="act-crop" />;
  if (act === "captions") return <span className="act-words"><b>Right</b> <b>on</b> <b>time</b></span>;
  if (act === "convert") return <span className="act-type"><b>HEIC</b><b>JPG</b></span>;
  if (act === "audio") return <span className="act-bars">{BARS.map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</span>;
  return <span className="act-trim" />;
}

export function JobCards() {
  return (
    <ul className="jobs">
      {JOBS.map((job) => (
        <li key={job.act} data-act={job.act}>
          <Link to={job.to}>
            <span className="job-scene" aria-hidden="true">
              <img src={`${art}card.webp`} width={960} height={600} alt="" loading="lazy" decoding="async" />
              <Act act={job.act} />
            </span>
            <strong>{job.name}</strong>
            <span className="job-text">{job.text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
