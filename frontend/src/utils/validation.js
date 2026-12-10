export const PASSWORD_MIN_LENGTH = 6;
export const PASSWORD_MAX_LENGTH = 72;

const NAME_PATTERN = /^(?=.*\p{L})[\p{L}\p{M} .'-]+$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

export const REAL_NAME_ERROR =
  'Enter your real name. Placeholder names like "Anonymous" are not allowed.';

export function normalizeName(value) {
  return value.trim().replace(/\s+/g, ' ');
}

export function isPlaceholderName(value) {
  const name = normalizeName(value);
  const words = name
    .toLowerCase()
    .replace(/[.'-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length > 0 && words.every((word) => PLACEHOLDER_NAME_WORDS.has(word))) {
    return true;
  }
  const letters = name.toLowerCase().match(/\p{L}/gu) || [];
  if (new Set(letters).size < 2) return true;

  // Catch keyboard mash such as "dnb fdv" while still allowing short
  // transliterated surnames like "Ng" and non-Latin scripts.
  const latinOnly = /^[\p{Script=Latin}\p{M} .'-]+$/u.test(name);
  const latinLetters = name.replace(/[^\p{L}]/gu, '');
  if (latinOnly && latinLetters.length >= 4 && !/[aeiouy]/i.test(latinLetters)) {
    return true;
  }
  return false;
}

export function validateName(value) {
  const name = normalizeName(value);
  if (!name) return 'Full name is required.';
  if (name.length < 2) return 'Full name must be at least 2 characters long.';
  if (name.length > 100) return 'Full name must be at most 100 characters long.';
  if (!NAME_PATTERN.test(name)) {
    return 'Enter a real name using letters, spaces, apostrophes, hyphens or periods.';
  }
  if (isPlaceholderName(name)) {
    return REAL_NAME_ERROR;
  }
  return '';
}

export function validateEmail(value) {
  const email = value.trim();
  if (!email) return 'Email address is required.';
  if (email.length > 150) return 'Email address must be at most 150 characters long.';
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address.';
  return '';
}

export function validatePassword(value, label = 'Password') {
  if (!value) return `${label} is required.`;
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `${label} must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  }
  if (value.length > PASSWORD_MAX_LENGTH) {
    return `${label} must be at most ${PASSWORD_MAX_LENGTH} characters long.`;
  }
  return '';
}
