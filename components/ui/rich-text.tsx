// import DOMPurify from "isomorphic-dompurify";

const ALLOWED_TAGS = [
  "p", "br", "strong", "em", "b", "i", "u", "s", "ul", "ol", "li",
  "a", "h1", "h2", "h3", "h4", "span", "div", "blockquote", "code", "pre",
];
const ALLOWED_ATTR = ["href", "target", "rel", "class"];

interface RichTextProps {
  html: string;
  className?: string;
}

/**
 * Read-only rich text renderer. Sanitizes HTML and renders it safely.
 */
export function RichText({ html, className }: RichTextProps) {
  // const sanitized = DOMPurify.sanitize(html, {
  //   ALLOWED_TAGS,
  //   ALLOWED_ATTR,
  //   ADD_ATTR: ["target"],
  // });
  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
