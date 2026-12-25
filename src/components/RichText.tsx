import { splitLinks } from "../lib/rich-text";
import { Link } from "./Link";

/** Article text with its links: pages of this site, files to download from it, and official sources elsewhere. */
export function RichText({ text }: { text: string }) {
  return splitLinks(text).map((part, index) =>
    typeof part === "string" ? (
      part
    ) : part.href.startsWith("/samples/") ? (
      <a key={index} href={part.href} download>
        {part.label}
      </a>
    ) : part.href.startsWith("/") ? (
      <Link key={index} to={part.href}>
        {part.label}
      </Link>
    ) : (
      <a key={index} href={part.href} target="_blank" rel="noopener noreferrer">
        {part.label}
      </a>
    ),
  );
}
