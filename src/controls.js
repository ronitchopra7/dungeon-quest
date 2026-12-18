const controlNames = {
  w: 'Move up', a: 'Move left', s: 'Move down', d: 'Move right',
  j: 'Attack', k: 'Whirl', ' ': 'Dash', q: 'Void Pulse', e: 'Chrono-Shatter',
  z: 'Trait ability', x: 'Learned art', r: 'Potion', f: 'Interact', tab: 'Arsenal',
};
const defaultKeys = Object.fromEntries(Object.keys(controlNames).map(key => [key, key]));
const bindings = { ...defaultKeys };
const controlsKey = 'abyssal_controls_v1';
const allowedKey = key => typeof key === 'string' && (/^[a-z0-9 ,.;/='-]$/.test(key) || key === 'tab');
try {
  const stored = JSON.parse(localStorage.getItem(controlsKey));
  // Keep custom layouts from before the two new actions were added.
  for(const key of ['z','x']) if(!stored[key]) {
    stored[key]=[key,...'zxcvbnmluiop1234567890'].find(k=>!Object.values(stored).includes(k));
  }
  const values = Object.keys(bindings).map(k => stored[k]);
  if (values.every(allowedKey) && new Set(values).size === values.length) {
    for (const key of Object.keys(bindings)) bindings[key] = stored[key];
  }
} catch { /* Controls also work without browser storage. */ }

export function actionFor(key) {
  return Object.keys(bindings).find(action => bindings[action] === key)
    || (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift', 'escape', 'enter'].includes(key) ? key : '');
}
export function keyLabel(key) {
  return bindings[key] === ' ' ? 'SPACE' : bindings[key].toUpperCase();
}
export function controlText(text) {
  return text.replace(/\{(w|a|s|d|j|k|dash|q|e|z|x|r|f|tab)\}/g, (_, key) => keyLabel(key === 'dash' ? ' ' : key));
}

export function setupControls(game) {
  const grid = document.getElementById('bindings');
  const hint = document.getElementById('bindingHint');
  let listening = null;
  function refresh(message = 'Select an action, then press a key. Duplicate keys swap actions.') {
    listening = null;
    hint.textContent = message;
    for (const button of grid.children) {
      button.querySelector('kbd').textContent = keyLabel(button.value);
      button.classList.remove('listening');
    }
    for (const el of document.querySelectorAll('[data-keys]')) el.textContent = controlText(el.dataset.keys);
    document.getElementById('btnWeaponSwitch').title = controlText('Switch weapon ({tab})');
    game.keys.clear();
  }
  function save() {
    try { localStorage.setItem(controlsKey, JSON.stringify(bindings)); refresh('Controls saved on this device.'); }
    catch { refresh('Controls changed for this session. Browser storage unavailable.'); }
  }
  for (const [key, label] of Object.entries(controlNames)) {
    const button = document.createElement('button');
    button.className = 'trait-btn';
    button.value = key;
    button.textContent = label;
    button.appendChild(document.createElement('kbd'));
    button.onclick = () => {
      refresh('Press a letter, number, Space, Tab or punctuation. Esc cancels.');
      listening = key;
      button.classList.add('listening');
      button.querySelector('kbd').textContent = '…';
    };
    grid.appendChild(button);
  }
  document.getElementById('resetKeys').onclick = () => { Object.assign(bindings, defaultKeys); save(); };
  window.addEventListener('keydown', event => {
    if (!listening || !document.getElementById('pauseModal').classList.contains('active')) return;
    event.stopImmediatePropagation();
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'escape') return refresh();
    if (!allowedKey(key)) {
      hint.textContent = 'Reserved key. Try a letter, number, Space or Tab. Esc cancels.';
      return;
    }
    const other = actionFor(key);
    if (other) bindings[other] = bindings[listening];
    bindings[listening] = key;
    save();
  }, true);
  document.addEventListener('pointerdown', event => {
    if (listening && !grid.contains(event.target)) refresh();
  });
  refresh();
}
