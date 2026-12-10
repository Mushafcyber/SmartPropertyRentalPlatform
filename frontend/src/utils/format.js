export function formatRent(value) {
  return `PKR ${Number(value || 0).toLocaleString('en-PK')}`;
}

export function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function titleCase(value) {
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function truncate(value, length = 150) {
  if (!value) return '';
  return value.length > length ? `${value.slice(0, length).trim()}...` : value;
}

export function roleHome(role) {
  if (role === 'admin') return '/admin';
  if (role === 'owner') return '/owner';
  return '/recommendations';
}

const COMPARE_KEY = 'compareIds';
const COMPARE_LIMIT = 3;

export function getCompareIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(COMPARE_KEY));
    return Array.isArray(parsed) ? parsed.filter((id) => Number.isInteger(id)) : [];
  } catch {
    return [];
  }
}

export function toggleCompare(id) {
  const current = getCompareIds();
  if (current.includes(id)) {
    const next = current.filter((item) => item !== id);
    localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    return { ids: next, added: false, limitReached: false };
  }
  if (current.length >= COMPARE_LIMIT) {
    return { ids: current, added: false, limitReached: true };
  }
  const next = [...current, id];
  localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
  return { ids: next, added: true, limitReached: false };
}

export function removeCompare(id) {
  const next = getCompareIds().filter((item) => item !== id);
  localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
  return next;
}

export function clearCompare() {
  localStorage.removeItem(COMPARE_KEY);
}
