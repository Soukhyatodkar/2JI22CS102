export function isValidUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    // allow http(s) only
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch (e) {
    return false;
  }
}

export const shortcodeRegex = /^[A-Za-z0-9]{4,12}$/;
