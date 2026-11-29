const NS = "tiho:";

export const storage = {
  available() {
    try {
      localStorage.setItem(NS + "__t", "1");
      localStorage.removeItem(NS + "__t");
      return true;
    } catch {
      return false;
    }
  },
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(NS + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(NS + key, JSON.stringify(value));
      return true;
    } catch {
      window.dispatchEvent(new CustomEvent("storage-full"));
      return false;
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(NS + key);
    } catch {
      /* noop */
    }
  }
};
