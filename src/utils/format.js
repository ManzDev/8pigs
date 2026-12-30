export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const pad2 = (value) => String(value).padStart(2, '0');

export function formatTime(seconds) {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const minutes = Math.floor(safe / 60);
  const rest = safe - minutes * 60;
  return `${pad2(minutes)}:${rest.toFixed(2).padStart(5, '0')}`;
}

export function debounce(fn, delay = 100) {
  let timer = 0;
  const wrapped = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
  wrapped.cancel = () => clearTimeout(timer);
  wrapped.flush = (...args) => {
    clearTimeout(timer);
    fn(...args);
  };
  return wrapped;
}
