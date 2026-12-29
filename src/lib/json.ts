export type JsonObject = Record<string, unknown>;

export function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * On failure, message is the JSON.parse error message (in the browser's language).
 * When code is 'not-object', the UI shows a translated message instead.
 */
export type ParseResult<T> =
  { ok: true; value: T } | { ok: false; message: string; code?: 'not-object' };

export function parseJson(text: string): ParseResult<unknown> {
  try {
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) };
  }
}

export function parseJsonObject(text: string): ParseResult<JsonObject> {
  const result = parseJson(text);
  if (!result.ok) return result;
  if (!isJsonObject(result.value)) {
    return { ok: false, message: 'not a JSON object', code: 'not-object' };
  }
  return { ok: true, value: result.value };
}

export function prettyJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export type JsonTokenType = 'key' | 'string' | 'number' | 'boolean' | 'null' | 'punctuation';
export interface JsonToken {
  type: JsonTokenType;
  text: string;
}

const TOKEN_PATTERN =
  /("(?:\\u[0-9a-fA-F]{4}|\\[^u]|[^\\"])*")(\s*:)?|\b(true|false)\b|\b(null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

/**
 * Splits a formatted JSON string into tokens for syntax highlighting.
 * Concatenating the tokens yields exactly the original string.
 */
export function tokenizeJson(text: string): JsonToken[] {
  const tokens: JsonToken[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN_PATTERN)) {
    const index = m.index;
    if (index > last) tokens.push({ type: 'punctuation', text: text.slice(last, index) });
    if (m[1] !== undefined) {
      if (m[2] !== undefined) {
        tokens.push({ type: 'key', text: m[1] });
        tokens.push({ type: 'punctuation', text: m[2] });
      } else {
        tokens.push({ type: 'string', text: m[1] });
      }
    } else if (m[3] !== undefined) {
      tokens.push({ type: 'boolean', text: m[3] });
    } else if (m[4] !== undefined) {
      tokens.push({ type: 'null', text: m[4] });
    } else if (m[5] !== undefined) {
      tokens.push({ type: 'number', text: m[5] });
    }
    last = index + m[0].length;
  }
  if (last < text.length) tokens.push({ type: 'punctuation', text: text.slice(last) });
  return tokens;
}
