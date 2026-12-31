// Suggests which words in a screenshot to cover. It looks for personal details
// (names, email addresses, phone numbers, sign-in codes, account numbers, street
// addresses and birthdays) and leaves the scam clues alone: who it claims to be
// from, what it wants you to do, and the link. Those are what a helper needs to see.
//
// It works on words that already have a position on the image. On the practice
// page those positions are known ahead of time. In Porter's chat they come from
// readPicture.js, which reads a real picture and can misread it. That's why the
// learner always checks the covered copy before it goes anywhere.

const LINK = /^[("'<[]*(https?:\/\/|www\.)/i;
const HAS_EMAIL = /[\w.+-]@[\w-]/;
const EMAIL_PIECE = /\w[@©]|[@©]\w/; // reading a picture can split an address or turn @ into ©
const SENDER = /^from:?$/i;
const RECIPIENT = /^(to|cc|bcc):?$/i;
const GREETING = /^[^\w]*(hi|hello|hey|dear|attn|mr|mrs|ms|miss|dr)[.:]?$/i;
const NAME_LABEL = /^(name|recipient|to|holder):$/i;
const NAME = /^[A-Z][A-Za-z'’-]*[.,:;!?]*$/;
// "Dear Customer" is a clue, not a name. So is "Hi Mom" from a stranger.
const NOT_A_NAME = /^(valued|customer|client|member|user|sir|madam|friend|there|all|everyone|team|account|holder|resident|homeowner|taxpayer|mom|mum|dad|grandma|grandpa|your|you|we|this|the|it|it's|its|i|i'm|my|please|a|an|our|is|are|us)$/i;
const CODE_WORD = /^[^\w]*(code|passcode|pin|otp)\b/i;
const CODE = /^[^\w]*([A-Z]{1,2}-)?\d{4,8}[^\w]*$/;
const HALF_CODE = /^\d{3}[^\w]*$/;
const NUMBER_LABEL = /^[^\w]*(account|acct|card|member|policy|case|claim|order|tracking|invoice|reference|ref|ssn|routing|id|ending)\b/i;
const MASKED = /^[*•·xX#.…]{2,}-?\d{2,6}[^\w]*$/;
const PHONE = /^\W*(1\D)?\d{3}[-.]\d{3}[-.]\d{4}\W*$/; // the number rules below pick these up
const BIRTH_WORD = /^[^\w]*(born|birth|birthday|birthdate|dob)\b/i;
const DATE = /^\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}[^\w]*$/;
const STREET = /^(st|street|ave|avenue|rd|road|dr|drive|ln|lane|blvd|boulevard|ct|court|way|pl|place|ter|terrace|cir|circle|hwy|highway|pkwy|parkway)[.,]*$/i;

const bare = (text) => text.replace(/^[^\w]+|[^\w]+$/g, "");
const digitsIn = (text) => text.replace(/\D/g, "").length;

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

// Phone, card and ID numbers can be split across words, like "(555) 010-4477", or
// across two lines. This checks runs of words that hold only digits and the marks
// that go between them.
function numberRuns(words) {
  const runs = [];
  for (let i = 0; i < words.length; i++) {
    for (let j = Math.min(words.length, i + 6); j > i; j--) {
      const slice = words.slice(i, j);
      const joined = slice.map((w) => w.text).join(" ").replace(/[.,;:!?]+$/, "");
      if (!/^[\d\s().+-]+$/.test(joined) || !/\d/.test(slice[0].text)) continue;
      // A number that wraps onto the next line has a real piece on each one. A stray "1" isn't part of it.
      const lines = [...new Set(slice.map((w) => w.line))];
      if (lines.length > 2 || slice.slice(1).some((w) => w.text.startsWith("+"))) continue;
      if (lines.length === 2 && lines.some((l) => digitsIn(slice.filter((w) => w.line === l).map((w) => w.text).join("")) < 3)) continue;
      const digits = digitsIn(joined);
      const phone = digits === 10 || digits === 11 || (joined.startsWith("+") && digits >= 8 && digits <= 15);
      const idNumber = /^\d{3}[ -]\d{2}[ -]\d{4}$/.test(joined);
      if (phone || idNumber || (digits >= 12 && digits <= 19)) {
        runs.push([slice, phone ? "phone" : "number"]);
        i = j - 1;
        break;
      }
    }
  }
  return runs;
}

// Every personal detail it can spot, as boxes on the image.
export function findPersonalDetails(words) {
  const hits = [];
  const taken = new Set();
  const mark = (slice, kind) => {
    const fresh = slice.filter((w) => !taken.has(w));
    fresh.forEach((w) => taken.add(w));
    if (fresh.length) hits.push({ kind, words: fresh });
  };
  const near = (i, before, after, test) =>
    words.slice(Math.max(0, i - before), i).some((w) => test.test(w.text)) ||
    words.slice(i + 1, i + 1 + after).some((w) => test.test(w.text));

  words.forEach((word, i) => {
    const { text } = word;
    if (LINK.test(text)) {
      if (HAS_EMAIL.test(text)) mark([word], "email"); // some links carry the person's own address
      return; // any other link is a clue, keep it
    }
    if (EMAIL_PIECE.test(text)) {
      // For whoever sent it, only the part before the @ gets covered. The rest says
      // which company it really came from, and that's one of the best clues there is.
      const row = words.filter((w) => w.line === word.line && w.x < word.x);
      const sender = (text.startsWith("<") || row.some((w) => SENDER.test(w.text))) && !row.some((w) => RECIPIENT.test(w.text));
      if (sender && word.at > word.x) {
        taken.add(word);
        hits.push({ kind: "email", words: [{ ...word, w: Math.floor(word.at) - word.x, text: text.split("@")[0] }] });
      } else mark([word], "email");
    }
    else if (CODE.test(text) && near(i, 5, 6, CODE_WORD)) mark([word], "code");
    else if (HALF_CODE.test(text) && HALF_CODE.test(words[i + 1]?.text ?? "") && near(i, 5, 7, CODE_WORD)) mark([word, words[i + 1]], "code");
    else if (DATE.test(text) && near(i, 4, 0, BIRTH_WORD)) mark([word], "birthday");
    else if (!/[$€£]/.test(text) && (MASKED.test(text) || (digitsIn(text) >= 9 && !PHONE.test(text)) || (digitsIn(text) >= 4 && !DATE.test(text) && near(i, 3, 0, NUMBER_LABEL)))) {
      mark([word], "number");
    }

    const afterNameIs = /^(is|is:)$/i.test(text) && /^name$/i.test(words[i - 1]?.text ?? "");
    if (GREETING.test(text) || NAME_LABEL.test(text) || afterNameIs) {
      // The name is the capitalized words after the greeting, up to the comma. After
      // "my name is", the last name can be on the next line.
      const name = [];
      const lastLine = word.line + (afterNameIs ? 1 : 0);
      for (let k = i + 1; k < words.length && words[k].line >= word.line && words[k].line <= lastLine && name.length < 3; k++) {
        const candidate = words[k].text;
        if (GREETING.test(candidate)) continue; // "Dear Mrs. Lopez"
        const lowercaseName = name.length === 0 && /^[a-z'’-]+,$/.test(candidate); // "hi maria,"
        if ((!NAME.test(candidate) && !lowercaseName) || NOT_A_NAME.test(bare(candidate))) break;
        name.push(words[k]);
        if (/[.,:;!?]$/.test(candidate)) break;
      }
      if (name.length) mark(name, "name");
    }

    if (/^\d{1,6}$/.test(text)) {
      // "12 Oak Street", or "48 N. Maple Ave."
      for (let k = i + 1; k < Math.min(words.length, i + 6) && /^[A-Z0-9]/.test(words[k].text); k++) {
        if (k > i + 1 && STREET.test(words[k].text)) {
          mark(words.slice(i, k + 1), "address");
          break;
        }
      }
    }
    if (/^\d{5}(-\d{4})?[.,]?$/.test(text) && /^[A-Z]{2}[.,]?$/.test(words[i - 1]?.text ?? "")) {
      // The ZIP code, the state, and the city in front of it: "Dayton, OH 45402"
      let start = i - 1;
      while (start > 0 && i - start < 4 && words[start - 1].line === word.line && !taken.has(words[start - 1]) && /^[A-Z][A-Za-z.'’-]*,?$/.test(words[start - 1].text)) start--;
      mark(words.slice(start, i + 1), "address");
    }
  });
  numberRuns(words).forEach(([run, kind]) => mark(run, kind));

  // Once it knows a name, it covers that name everywhere else it shows up.
  const names = new Set(
    hits.filter((h) => h.kind === "name").flatMap((h) => h.words.map((w) => bare(w.text).toLowerCase())).filter((n) => n.length > 2),
  );
  words.forEach((w) => {
    if (names.has(bare(w.text).toLowerCase().replace(/['’]s$/, ""))) mark([w], "name");
  });

  // One box per hit on each line, from its first word to its last.
  return hits.flatMap(({ kind, words: found }) =>
    [...new Set(found.map((w) => w.line))].map((line) => {
      const ws = found.filter((w) => w.line === line);
      const x = Math.min(...ws.map((w) => w.x));
      const y = Math.min(...ws.map((w) => w.y));
      const right = Math.max(...ws.map((w) => w.x + w.w));
      const bottom = Math.max(...ws.map((w) => w.y + w.h));
      return { kind, x, y, w: right - x, h: bottom - y, text: ws.map((w) => w.text).join(" ") };
    }),
  );
}

// For the practice page: if any part can't be read, stop instead of guessing.
export function detect(words) {
  if (!words.length) return { ok: false, reason: "no-text" };
  if (words.some((w) => w.unreadable)) return { ok: false, reason: "unreadable" };
  return { ok: true, regions: findPersonalDetails(words) };
}

// Part of a link, a price, a date or a time. Even when it's blurry, it isn't personal.
const HARMLESS = /https?|www\.|:\/\/|\.(com|net|org)\b|[$€£%]|^\W*\d{1,2}[/:.]\d{1,2}([/:.]\d{2,4})?\W*$/i;
export const maybePersonal = (text) => EMAIL_PIECE.test(text) || (digitsIn(text) >= 4 && !HARMLESS.test(text));

// For a real picture. Blurry words, icons and lines turn up in every screenshot, and
// covering them all hid the message without protecting anyone. So an unclear word only
// starts out covered if it could be an email address or a long number, and a spot with
// no words only if it's a photo or it looks like one of those up close. The others are "optional": one tap covers them.
// If too much of it is unclear, it stops, because a wrong "all clear" is worse than no answer.
export function detectInPicture(words, unread = []) {
  const real = words.filter((w) => /[A-Za-z0-9]{2}/.test(w.text));
  const clear = real.filter((w) => !w.unreadable);
  if (clear.length < 3) return { ok: false, reason: "no-text" };
  if (clear.length < real.length * 0.7) return { ok: false, reason: "unreadable" };
  const regions = findPersonalDetails(words);
  const covered = (w) => regions.some((r) => w.x >= r.x && w.y >= r.y && w.x + w.w <= r.x + r.w && w.y + w.h <= r.y + r.h);
  const unclear = words
    .filter((w) => w.unreadable && !/^[-–—·•.,:+|~'’]+$/.test(w.text) && !covered(w))
    .map(({ x, y, w, h, text }) => ({ kind: "unclear", x, y, w, h, text, optional: !maybePersonal(text) }));
  const spots = unread.map(({ x, y, w, h, photo, personal }) => ({ kind: photo ? "photo" : "unread", x, y, w, h, text: "", optional: !photo && !personal }));
  return { ok: true, regions: [...regions, ...unclear, ...spots] };
}
