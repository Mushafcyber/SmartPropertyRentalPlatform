/**
 * Shared human-name rule.
 *
 * A name must contain at least one letter and may only contain letters
 * (including accented/Unicode letters), spaces, apostrophes, hyphens and
 * periods. Leading/trailing whitespace is trimmed and repeated spaces are
 * collapsed before validation.
 */
export const NAME_PATTERN = /^(?=.*\p{L})[\p{L}\p{M} .'-]+$/u;

export const NAME_MESSAGE =
  'name must contain letters and may only include letters, spaces, apostrophes, hyphens and periods';

export const REAL_NAME_MESSAGE =
  'name must be your real name; placeholder names such as "Anonymous" are not allowed';

/**
 * Words that are commonly typed into a name box as a placeholder instead of
 * a real person's name. A name is rejected only when EVERY word in it is one
 * of these placeholders, so a genuine name such as "Anonymous Khan" is still
 * allowed.
 */
const PLACEHOLDER_NAME_WORDS = new Set([
  'anonymous',
  'anon',
  'unknown',
  'guest',
  'user',
  'username',
  'test',
  'testing',
  'testuser',
  'tester',
  'admin',
  'administrator',
  'demo',
  'sample',
  'placeholder',
  'name',
  'none',
  'null',
  'na',
  'nobody',
  'someone',
  'somebody',
  'person',
  'account',
  'firstname',
  'lastname',
]);

export function isPlaceholderName(value: string): boolean {
  const normalized = normalizeName(value);
  if (typeof normalized !== 'string') return false;
  const words = normalized
    .toLowerCase()
    .replace(/[.'-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return false;
  if (words.every((word) => PLACEHOLDER_NAME_WORDS.has(word))) return true;

  const letters = normalized.toLowerCase().match(/\p{L}/gu) || [];
  if (new Set(letters).size < 2) return true;

  // Catch keyboard mash such as "dnb fdv" while still allowing short
  // transliterated surnames like "Ng" and non-Latin scripts.
  const latinOnly = /^[\p{Script=Latin}\p{M} .'-]+$/u.test(normalized);
  const latinLetters = normalized.replace(/[^\p{L}]/gu, '');
  if (latinOnly && latinLetters.length >= 4 && !/[aeiouy]/i.test(latinLetters)) {
    return true;
  }
  return false;
}

export function normalizeName(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }
  return value.trim().replace(/\s+/g, ' ');
}

