/** Tracks how many API requests are waiting, so the UI can show a "server is starting" screen. */
type Listener = (pending: number) => void;

let pending = 0;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((listener) => listener(pending));
}

export const apiActivity = {
  start() {
    pending += 1;
    emit();
  },
  end() {
    pending = Math.max(0, pending - 1);
    emit();
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    listener(pending);
    return () => {
      listeners.delete(listener);
    };
  },
};