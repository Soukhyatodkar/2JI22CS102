const KEY = 'url_shortener_links_v1';

export function loadLinks() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch (e) {
    return [];
  }
}

export function saveLinks(links) {
  try {
    localStorage.setItem(KEY, JSON.stringify(links));
  } catch (e) {
    // ignore storage errors
    console.error('storage save failed', e);
  }
}
