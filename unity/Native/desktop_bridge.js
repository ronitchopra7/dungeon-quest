(() => {
  const mac = window.webkit?.messageHandlers?.oakhaven;
  const windows = window.chrome?.webview;
  const channel = mac || windows;
  if (!channel) return;

  const send = (message) => channel.postMessage(message);
  let initial = {};
  try {
    const bytes = Uint8Array.from(atob(window.oakhavenSave || ''), ch => ch.charCodeAt(0));
    initial = JSON.parse(new TextDecoder().decode(bytes));
  } catch { /* A new player starts with an empty profile. */ }
  delete window.oakhavenSave;

  const state = Object.assign(Object.create(null), initial);
  const save = () => send('save:' + JSON.stringify(state));
  Object.defineProperty(window, 'localStorage', { value: Object.freeze({
    getItem(key) { return state[key] ?? null; },
    setItem(key, value) {
      value = String(value);
      if (state[key] === value) return;
      state[key] = value;
      save();
    },
    removeItem(key) {
      if (!Object.hasOwn(state, key)) return;
      delete state[key];
      save();
    },
  }) });

  window.addEventListener('DOMContentLoaded', () => {
    const quit = document.getElementById('desktopQuit');
    quit.hidden = false;
    quit.addEventListener('click', () => send('quit'));
    send('ready');
  });
})();
