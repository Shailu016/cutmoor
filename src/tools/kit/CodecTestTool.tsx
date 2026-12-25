import { useEffect, useState, type ReactNode } from "react";
import { Check, Clipboard, TriangleAlert, X } from "lucide-react";
import { SettingsHead } from "../../components/Controls";
import { PICTURE_FORMATS, reportText, SOUND_CODECS, testBrowser, VIDEO_CODECS, type Answer, type CodecReport } from "../../lib/codec-test";

const LOOK = {
  yes: { icon: Check, word: "Yes", style: "supported" },
  maybe: { icon: TriangleAlert, word: "Maybe", style: "limited" },
  no: { icon: X, word: "No", style: "unsupported" },
} as const;

/** An icon and a word, so the answer never depends on colour alone. */
function Badge({ answer }: { answer: Answer | undefined }) {
  if (!answer) return <span className="format-status">…</span>;
  const { icon: Icon, word, style } = LOOK[answer];
  return (
    <span className={`format-status format-status-${style}`}>
      <Icon size={12} aria-hidden="true" style={{ flexShrink: 0 }} />
      {word}
    </span>
  );
}

/** Narrow enough for all four columns to fit on a phone. */
const cell = { padding: "12px clamp(6px, 1.2vw, 14px)", whiteSpace: "normal" } as const;

/** The widths are fixed, so nothing moves when the answers arrive. Columns without one share the rest. */
function Results({ title, columns, widths, rows }: { title: string; columns: string[]; widths: string[]; rows: { name: string; where: string; cells: ReactNode[] }[] }) {
  return (
    <>
      <SettingsHead label={title} />
      <div className="table-wrap" tabIndex={0} role="group" aria-label={`Table: ${title}`}>
        <table style={{ minWidth: 276, tableLayout: "fixed" }}>
          <thead>
            <tr>
              {["Format", ...columns].map((column, index) => (
                <th key={column} scope="col" style={{ ...cell, width: widths[index] }}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name}>
                <th scope="row" style={cell}>
                  {row.name}
                  <br />
                  <small>{row.where}</small>
                </th>
                {row.cells.map((content, index) => (
                  <td key={columns[index]} style={cell}>{content}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function CodecTestTool() {
  const [report, setReport] = useState<CodecReport | null>(null);
  const [copied, setCopied] = useState<boolean | null>(null);

  useEffect(() => {
    let current = true;
    void testBrowser().then((result) => current && setReport(result));
    return () => {
      current = false;
    };
  }, []);

  const copy = () => {
    if (!report) return;
    navigator.clipboard.writeText(reportText(report, navigator.userAgent)).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  };

  return (
    <section className="settings-card" aria-label="What this browser can do" aria-busy={!report}>
      <p className="settings-note" role="status">
        {report ? "Tested just now, in this browser, on this device." : "Testing this browser…"}
      </p>
      <Results
        title="Video"
        columns={["Plays", "Makes", "Records"]}
        widths={["28%", "28%"]}
        rows={VIDEO_CODECS.map((item, index) => {
          const result = report?.video[index];
          const plays = (
            <>
              <Badge answer={result?.plays} />
              <br />
              <small style={{ whiteSpace: "nowrap" }}>{result?.hardware && result.plays !== "no" ? "graphics chip" : "\u00a0"}</small>
            </>
          );
          return { ...item, cells: [plays, <Badge key="m" answer={result?.makes} />, <Badge key="r" answer={result?.records} />] };
        })}
      />
      <Results
        title="Sound"
        columns={["Plays", "Makes", "Records"]}
        widths={["34%"]}
        rows={SOUND_CODECS.map((item, index) => {
          const result = report?.sound[index];
          return { ...item, cells: [<Badge key="p" answer={result?.plays} />, <Badge key="m" answer={result?.makes} />, <Badge key="r" answer={result?.records} />] };
        })}
      />
      <Results
        title="Pictures"
        columns={["Opens", "Saves"]}
        widths={["40%"]}
        rows={PICTURE_FORMATS.map((item, index) => {
          const result = report?.pictures[index];
          return { ...item, cells: [<Badge key="o" answer={result?.opens} />, <Badge key="s" answer={result?.saves} />] };
        })}
      />
      <button className="button button-primary" type="button" disabled={!report} onClick={copy}>
        <Clipboard size={16} /> Copy the results
      </button>
      <p className="settings-footnote" role="status">
        {copied === true ? "Copied. Paste it into your message or bug report." : copied === false ? "The browser did not allow copying. Select the tables and copy them by hand." : "The copied text includes your browser's name and version. Nothing is sent from this page."}
      </p>
    </section>
  );
}
