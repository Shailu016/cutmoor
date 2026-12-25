import type { GuideFaq, GuideSection } from "../content/types";
import { slugify } from "../lib/slug";
import { RichText } from "./RichText";

/** Shared article renderer for guide bodies and long-form tool pages. */
export function ContentSection({ section }: { section: GuideSection }) {
  return (
    <section className="article-section" id={slugify(section.heading)}>
      <h2>{section.heading}</h2>
      {section.paragraphs.map((paragraph, index) => (
        <p key={`${index}-${paragraph}`}>
          <RichText text={paragraph} />
        </p>
      ))}
      {section.bullets && section.bullets.length > 0 && (
        <ul className="article-list">
          {section.bullets.map((bullet, index) => (
            <li key={`${index}-${bullet}`}>
              <RichText text={bullet} />
            </li>
          ))}
        </ul>
      )}
      {section.table && (
        <div className="table-wrap" tabIndex={0} role="group" aria-label={`Table: ${section.heading}`}>
          <table>
            <thead>
              <tr>
                {section.table.headers.map((header, index) => (
                  <th key={`${index}-${header}`} scope="col">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, rowIndex) => (
                <tr key={`${rowIndex}-${row.join("|")}`}>
                  {row.map((cell, cellIndex) => (
                    <td key={`${cellIndex}-${cell}`}>
                      <RichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {section.table.caption && (
            <p className="table-caption">
              <RichText text={section.table.caption} />
            </p>
          )}
        </div>
      )}
      {section.callout && (
        <div className="callout">
          <RichText text={section.callout} />
        </div>
      )}
    </section>
  );
}

/** The same accessible FAQ list is used wherever visible questions are rendered. */
export function ContentFaqs({ faqs, heading = "Frequently asked" }: { faqs: GuideFaq[]; heading?: string }) {
  if (faqs.length === 0) return null;
  return (
    <section className="faq-section">
      <h2>{heading}</h2>
      <div className="faq-list">
        {faqs.map((faq, index) => (
          <details key={`${index}-${faq.question}`} className="faq">
            <summary>{faq.question}</summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
