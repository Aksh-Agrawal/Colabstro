/**
 * Debounce a function — delays invocation until after `delay` ms have elapsed
 * since the last time it was called.
 */
export function debounce(fn, delay = 500) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Throttle a function — ensures it's called at most once per `limit` ms.
 */
export function throttle(fn, limit = 1000) {
  let lastCall = 0;
  return (...args) => {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      return fn(...args);
    }
  };
}
