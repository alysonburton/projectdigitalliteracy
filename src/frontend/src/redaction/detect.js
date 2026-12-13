// Suggests which words in a screenshot to cover. It looks for personal details
// (a name after a greeting, an email address, a phone number, a one-time code)
// and leaves the scam clues alone: who it claims to be from, what it wants you
// to do, and the link. Those are what a helper needs to see.
//
// It works on words that already have a position on the image. In this
// prototype the positions come from the made-up practice screenshots. If a
// screenshot can't be read clearly, it says so instead of guessing, because a
// wrong "all clear" is worse than no answer.

const EMAIL = /^[\w.+-]+@[\w-]+(\.[\w-]+)+[.,;:!?]?$/;
const LINK = /^(https?:\/\/|www\.)/i;
const GREETING = /^(hi|hello|hey|dear)$/i;
const CODE_WORD = /^(code|passcode|pin)\b/i;
const DIGITS = /^\d{4,8}[.,;:!?]?$/;

// Splits each line of text into words and works out where each word sits,
// using a fixed width per character (the practice screenshots use a
// monospace font, so this is exact).
export function layoutWords(lines, { left, top, charWidth, lineHeight }) {
  const words = [];
  lines.forEach((line, lineIndex) => {
    const re = /\S+/g;
    let m;
    while ((m = re.exec(line.text))) {
      words.push({
        text: m[0],
        line: lineIndex,
        x: Math.round(left + m.index * charWidth),
        y: Math.round(top + lineIndex * lineHeight),
        w: Math.round(m[0].length * charWidth),
        h: Math.round(lineHeight),
        unreadable: Boolean(line.unreadable),
      });
    }
  });
  return words;
}

// Phone numbers are split across words, like "(555) 010-4477", so this checks
// a run of words that is only digits, spaces, dashes, dots and brackets.
function phoneRuns(words) {
  const runs = [];
  for (let i = 0; i < words.length; i++) {
    for (let j = Math.min(words.length, i + 4); j > i; j--) {
      const slice = words.slice(i, j);
      if (slice.some((w) => w.line !== slice[0].line)) continue;
      const joined = slice.map((w) => w.text).join(" ").replace(/[.,;:!?]$/, "");
      const digits = joined.replace(/\D/g, "");
      if (/^[\d\s().+-]+$/.test(joined) && (digits.length === 10 || digits.length === 11)) {
        runs.push(slice);
        i = j - 1;
        break;
      }
    }
  }
  return runs;
}

export function detect(words) {
  if (!words.length) return { ok: false, reason: "no-text" };
  if (words.some((w) => w.unreadable)) return { ok: false, reason: "unreadable" };

  const hits = [];
  const mark = (slice, kind) => hits.push({ kind, words: slice });

  words.forEach((word, i) => {
    if (LINK.test(word.text)) return; // the link is a clue, keep it
    if (EMAIL.test(word.text)) mark([word], "email");
    if (DIGITS.test(word.text) && words.slice(Math.max(0, i - 3), i).some((w) => CODE_WORD.test(w.text))) {
      mark([word], "code");
    }
    if (GREETING.test(word.text)) {
      // The name is the capitalized words after the greeting, up to the comma.
      const name = [];
      for (let k = i + 1; k < words.length && words[k].line === word.line; k++) {
        if (!/^[A-Z][a-z'-]+[,]?$/.test(words[k].text)) break;
        name.push(words[k]);
        if (words[k].text.endsWith(",")) break;
      }
      if (name.length) mark(name, "name");
    }
  });
  phoneRuns(words).forEach((run) => mark(run, "phone"));

  // One box per hit, from the first word to the last on that line.
  const regions = hits.map(({ kind, words: ws }) => {
    const x = Math.min(...ws.map((w) => w.x));
    const y = Math.min(...ws.map((w) => w.y));
    const right = Math.max(...ws.map((w) => w.x + w.w));
    const bottom = Math.max(...ws.map((w) => w.y + w.h));
    return { kind, x, y, w: right - x, h: bottom - y, text: ws.map((w) => w.text).join(" ") };
  });
  return { ok: true, regions };
}
