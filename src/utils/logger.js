// logger wrapper: uses window.preTestLogger.log if available, otherwise store logs in localStorage.
const LOG_KEY = '__app_logs__';

function pushLocalLog(obj) {
  try {
    const existing = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
    existing.push(obj);
    localStorage.setItem(LOG_KEY, JSON.stringify(existing));
  } catch (e) {
    // ignore
  }
}

const logger = {
  log: (event, payload = {}) => {
    const entry = { event, payload, ts: new Date().toISOString() };
    try {
      if (window.preTestLogger && typeof window.preTestLogger.log === 'function') {
        window.preTestLogger.log(event, payload);
      } else {
        pushLocalLog(entry);
      }
    } catch (e) {
      pushLocalLog(entry);
    }
  },
  // helper to inspect local logs in the browser console if needed
  _readLocal: () => JSON.parse(localStorage.getItem(LOG_KEY) || '[]'),
};

export default logger;

