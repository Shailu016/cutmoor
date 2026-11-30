import { ArrowRight } from "lucide-react";
import { Link } from "../components/Link";
import { Seo } from "../components/Seo";
import { CHANGELOG } from "../content/changelog";

export function ChangelogPage() {
  return (
    <>
      <Seo path="/changelog" />
      <div className="shell page">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Changelog</span>
        </nav>

        <header className="page-hero">
          <span className="eyebrow eyebrow-lime">Maintained in the open</span>
          <h1>Changelog</h1>
          <p>
            User-facing changes to tools, limits, privacy behavior, and editorial guidance. These are selected verified
            milestones; older changes may not be listed.
          </p>
        </header>

        <div className="changelog-list">
          {CHANGELOG.map((entry) => (
            <article className="changelog-entry" key={`${entry.date}-${entry.title}`}>
              <div className="changelog-date">
                <time dateTime={entry.date}>{entry.date}</time>
              </div>
              <div className="changelog-body">
                <h2>{entry.title}</h2>
                <p>{entry.summary}</p>

                {entry.added.length > 0 && (
                  <section>
                    <h3>Added</h3>
                    <ul className="article-list">
                      {entry.added.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </section>
                )}
                {entry.changed.length > 0 && (
                  <section>
                    <h3>Changed</h3>
                    <ul className="article-list">
                      {entry.changed.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </section>
                )}
                {entry.fixed.length > 0 && (
                  <section>
                    <h3>Fixed</h3>
                    <ul className="article-list">
                      {entry.fixed.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </section>
                )}

                <div className="changelog-links">
                  {entry.links.map((link) => (
                    <Link key={link.to} className="text-link" to={link.to}>
                      {link.label} <ArrowRight size={14} />
                    </Link>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <section className="faq-section">
          <h2>How changes are reviewed</h2>
          <div className="faq-list">
            <details className="faq">
              <summary>What triggers a new entry?</summary>
              <p>A change to output behavior, supported formats, limits, privacy, advertising, or editorial guidance. Small typo fixes do not need an entry.</p>
            </details>
            <details className="faq">
              <summary>Where are test results documented?</summary>
              <p>
                The <Link to="/benchmarks">Benchmarks and methodology</Link> page explains the evidence, the tested
                setup, and what is not claimed.
              </p>
            </details>
            <details className="faq">
              <summary>How do I report a correction?</summary>
              <p>
                Use the <Link to="/contact">contact page</Link> and include the tool URL, the file type, and what you
                expected. Never attach private media unless the operator asks for it.
              </p>
            </details>
          </div>
        </section>
      </div>
    </>
  );
}
