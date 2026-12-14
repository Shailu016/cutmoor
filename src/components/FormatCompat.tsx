import { Check, TriangleAlert, X } from "lucide-react";
import { Link } from "./Link";
import {
  compatForTool,
  STATUS_LABEL,
  TESTED_SETUP,
  type FormatEntry,
  type FormatStatus,
} from "../lib/formats";
import { isSharedFact } from "../lib/shared-facts";

/** Status is never shown by colour alone: every badge has an icon and a word. */
export function StatusBadge({ status }: { status: FormatStatus }) {
  const Icon = status === "supported" ? Check : status === "limited" ? TriangleAlert : X;
  return (
    <span className={`format-status format-status-${status}`}>
      <Icon size={12} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function FormatList({ title, entries, level = 3 }: { title: string; entries: FormatEntry[]; level?: 3 | 4 }) {
  const Heading = level === 4 ? "h4" : "h3";
  return (
    <div className="format-list">
      <Heading>{title}</Heading>
      <ul>
        {entries.map((entry) => (
          <li key={entry.label}>
            <div className="format-row">
              <strong>{entry.label}</strong>
              <StatusBadge status={entry.status} />
            </div>
            {entry.note && <p>{entry.note}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TestedNote() {
  return (
    <p className="format-tested">
      Verified on {TESTED_SETUP.date} with real files in {TESTED_SETUP.browser}. {TESTED_SETUP.scope}{" "}
      <Link to="/benchmarks/#methodology">How we test</Link>
    </p>
  );
}

/** What one tool accepts, produces and cannot do. Facts that hold for every tool are on the "How we test" page instead. */
export function FormatCompat({ slug, toolName }: { slug: string; toolName: string }) {
  const compat = compatForTool(slug);
  if (!compat) return null;

  const facts = [
    { label: "Size", value: compat.resolutions },
    { label: "Encoding", value: compat.codecs },
    { label: "Sound", value: compat.audio },
    { label: "Transparency", value: compat.transparency },
    { label: "Hidden data", value: compat.metadata },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value) && !isSharedFact(fact.value as string));
  const limits = compat.limitations.filter((item) => !isSharedFact(item));

  return (
    <section className="format-compat" aria-labelledby="format-compat-heading">
      <h2 id="format-compat-heading">{toolName}: formats and limits</h2>
      <div className="format-lists">
        <FormatList title="Accepts" entries={compat.inputs} />
        <FormatList title="Produces" entries={compat.outputs} />
      </div>
      {facts.length > 0 && (
        <dl className="format-facts">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {limits.length > 0 && (
        <div className="format-limits">
          <h3>Good to know</h3>
          <ul>
            {limits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="format-tested">
        <Link className="text-link" to="/benchmarks/#shared-limits">Tested browsers and shared limits</Link>
      </p>
    </section>
  );
}
