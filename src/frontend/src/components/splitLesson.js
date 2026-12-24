// The API sends the lesson as Markdown with three kinds of markers in it:
//   <!-- practice:2 -->            the 2nd practice question goes here
//   <!-- illustration: alt text --> a picture goes here
//   <!-- reveal: Label\nExplanation --> optional, ungraded reveal
// This cuts the text at each marker so the page can drop the real pieces in.
const MARKER = /<!-- (?:practice:(\d+)|illustration: ([\s\S]*?)|reveal: ([^\n]+)\n([\s\S]*?))\s?-->/g;

export function splitLesson(bodyMd) {
  // The page shows the title itself, so the Markdown's own top heading is dropped.
  const body = bodyMd.replace(/^# [^\n]*\n+/, "");
  const parts = [];
  let last = 0;
  for (const match of body.matchAll(MARKER)) {
    const text = body.slice(last, match.index);
    if (text.trim()) parts.push({ kind: "text", text });
    if (match[1]) parts.push({ kind: "practice", number: Number(match[1]) });
    else if (match[2]) parts.push({ kind: "illustration", alt: match[2].trim() });
    else parts.push({ kind: "reveal", label: match[3].trim(), text: match[4].trim() });
    last = match.index + match[0].length;
  }
  const rest = body.slice(last);
  if (rest.trim()) parts.push({ kind: "text", text: rest });
  return parts;
}
