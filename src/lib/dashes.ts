const DASH = "(?:—|&#8212;|&#x2014;|&mdash;)";
/** An em dash with any spacing, or an en dash used as one. */
const BREAK = new RegExp(`\\s*${DASH}\\s*|\\s+(?:–|&#8211;|&ndash;)\\s+`, "gi");
const CODE = /(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>)/gi;
const HEADING = /<h[1-6][\s\S]*?<\/h[1-6]>/gi;
/** A dash opening a block, as before the name under a quote. */
const LEADING = new RegExp(
  `(<(?:p|li|blockquote|figcaption|br)[^>]*>)\\s*${DASH}\\s*`,
  "gi"
);

function replaceBreaks(text: string, mark: string) {
  return text.replace(BREAK, (match, offset: number) => {
    const isPunctuated = /[,.;:!?]$/.test(text.slice(0, offset));
    return offset === 0 ? "" : isPunctuated ? " " : mark;
  });
}

/** For titles: "Agents — Chapter 1" becomes "Agents: Chapter 1". */
export function withoutDashesInTitle(title: string) {
  return replaceBreaks(title, title.includes(":") ? ", " : ": ");
}

/** For text or HTML from outside the site. Code gets a plain hyphen. */
export function withoutDashes(html: string) {
  return html
    .split(CODE)
    .map((part, i) =>
      i % 2
        ? part.replace(new RegExp(DASH, "gi"), "-")
        : replaceBreaks(
            part.replace(HEADING, withoutDashesInTitle).replace(LEADING, "$1"),
            ", "
          )
    )
    .join("");
}
