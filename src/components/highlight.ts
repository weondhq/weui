export type Language = 'tsx' | 'css' | 'bash' | 'json' | 'text';
export type TokenKind = 'comment' | 'string' | 'keyword' | 'tag' | 'name' | 'number' | 'plain';

const JS = /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$(?![\s\S])))|(?<string>'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*(?:`|$(?![\s\S])))|(?<tag><\/?[A-Za-z][\w.]*|<\/?>|(?<=[\w"'}/\s])\/?>(?=\s*(?:[<\n{]|$)))|(?<keyword>\b(?:import|export|from|type|default|const|let|function|return|if|else|new|async|await|for|of|in|true|false|null|undefined|interface|extends|as)\b)|(?<name>\b[a-z][\w-]*(?==["{'])|\b[a-z]\w*(?=\())|(?<number>\b\d[\d_.]*\b)/g;
const CSS = /(?<comment>\/\*[\s\S]*?(?:\*\/|$(?![\s\S])))|(?<string>'[^'\n]*'|"[^"\n]*")|(?<keyword>@[\w-]+)|(?<name>--[\w-]+|(?<![\w-])[\w-]+(?![\w-])(?=\s*:))|(?<number>#[\da-f]{3,8}\b|\b\d[\d.]*(?:px|rem|em|%|s|ms|deg)?)/gi;
const BASH = /(?<comment>(?<=^|\s)#[^\n]*)|(?<string>'[^'\n]*'|"[^"\n]*")|(?<keyword>^[ \t]*[\w./-]+)|(?<name>(?<=\s)--?[\w-]+)/gm;
const JSON_ = /(?<name>"(?:\\.|[^"\\\n])*"(?=\s*:))|(?<string>"(?:\\.|[^"\\\n])*")|(?<keyword>\b(?:true|false|null)\b)|(?<number>-?\b\d[\d.eE+-]*\b)/g;
const RULES: Partial<Record<Language, RegExp>> = { tsx: JS, css: CSS, bash: BASH, json: JSON_ };

/** Cuts code into parts for the colors. Joined together, the parts are the code again. */
export function tokenize(code: string, language: Language): { kind: TokenKind; text: string }[] {
  const rule = RULES[language];
  // Very long texts and lines stay plain, because the search for the parts would hold up the page.
  if (!rule || code.length > 50_000 || /[^\n]{5000}/.test(code)) return [{ kind: 'plain', text: code }];
  const tokens: { kind: TokenKind; text: string }[] = [];
  let end = 0;
  for (const match of code.matchAll(rule)) {
    if (!match[0]) continue;
    if (match.index > end) tokens.push({ kind: 'plain', text: code.slice(end, match.index) });
    const [kind] = Object.entries(match.groups!).find(([, text]) => text !== undefined)!;
    tokens.push({ kind: kind as TokenKind, text: match[0] });
    end = match.index + match[0].length;
  }
  if (end < code.length) tokens.push({ kind: 'plain', text: code.slice(end) });
  return tokens;
}

/** The same parts, one list per line. */
export function tokenLines(code: string, language: Language) {
  const lines: { kind: TokenKind; text: string }[][] = [[]];
  for (const { kind, text } of tokenize(code, language)) {
    text.split('\n').forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines.at(-1)!.push({ kind, text: part });
    });
  }
  return lines;
}
