const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function randomCode(len = 6) {
  let s = '';
  for (let i = 0; i < len; i += 1) {
    s += BASE62[Math.floor(Math.random() * BASE62.length)];
  }
  return s;
}

export function generateUniqueShortcode(existingSet, initialLen = 6) {
  let len = initialLen;
  let tries = 0;
  let code;
  do {
    code = randomCode(len);
    tries++;
    if (tries > 8) {
      len += 1; // increase length if too many collisions
      tries = 0;
    }
  } while (existingSet.has(code));
  return code;
}
