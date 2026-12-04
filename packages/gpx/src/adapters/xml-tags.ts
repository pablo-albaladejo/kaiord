/** One element tag of an XML text: its name as written, and what it does. */
export type XmlTag = { raw: string; kind: "open" | "close" | "empty" };

// What a "<" can begin. A comment, character data or a processing
// instruction can quote a tag that is not one, so each is skipped whole.
const TOKEN = "<!--|<!\\[CDATA\\[|<\\?|<!|<(/?)([^\\s/>!?]+)";
const CLOSER = { "<!--": "-->", "<![CDATA[": "]]>", "<?": "?>" } as const;
const QUOTES = `"'`;

const isOpener = (text: string): text is keyof typeof CLOSER => text in CLOSER;

const after = (xml: string, closer: string, from: number): number => {
  const end = xml.indexOf(closer, from);
  return end < 0 ? -1 : end + closer.length;
};

/** A place that was not found is the end of the text: a scan stops there. */
const orEnd = (xml: string, index: number): number =>
  index < 0 ? xml.length : index;

/** The index of the quote that closes the one at `at`. */
const closingQuote = (xml: string, at: number): number =>
  orEnd(xml, xml.indexOf(xml[at] ?? "", at + 1));

/** Just past the ">" that ends a tag: one inside a quoted value is not it. */
const endOfTag = (xml: string, from: number): number => {
  for (let i = from; i < xml.length; i++) {
    const char = xml[i] ?? "";
    if (char === ">") return i + 1;
    if (QUOTES.includes(char)) i = closingQuote(xml, i);
  }
  return -1;
};

/**
 * Just past a declaration such as DOCTYPE. Its body nests "<" and ">", and
 * may quote either inside a comment or a quoted value.
 */
const endOfDeclaration = (xml: string, from: number): number => {
  let depth = 1;
  for (let i = from; i < xml.length; i++) {
    const char = xml[i] ?? "";
    if (xml.startsWith("<!--", i)) i = orEnd(xml, after(xml, "-->", i)) - 1;
    else if (QUOTES.includes(char)) i = closingQuote(xml, i);
    else if (char === "<") depth++;
    else if (char === ">" && --depth === 0) return i + 1;
  }
  return -1;
};

const endOfMarkup = (xml: string, text: string, from: number): number =>
  isOpener(text) ? after(xml, CLOSER[text], from) : endOfDeclaration(xml, from);

/**
 * The element tags of an XML text, in order, read without building
 * anything from them. The scan is linear in the length of the text. It
 * stops at markup that never ends, so the tags before it are still given.
 */
export function* xmlTags(xml: string): Generator<XmlTag> {
  const token = new RegExp(TOKEN, "g");
  for (let found = token.exec(xml); found; found = token.exec(xml)) {
    const [text, slash, raw] = found;
    const end =
      raw === undefined
        ? endOfMarkup(xml, text, token.lastIndex)
        : endOfTag(xml, token.lastIndex);
    if (end < 0) return;
    token.lastIndex = end;
    if (raw === undefined) continue;
    const empty = xml.endsWith("/>", end);
    yield { raw, kind: slash ? "close" : empty ? "empty" : "open" };
  }
}
