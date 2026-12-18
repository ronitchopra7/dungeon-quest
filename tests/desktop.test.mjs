import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const bridge = readFileSync(new URL('../unity/Native/desktop_bridge.js', import.meta.url), 'utf8');

for (const platform of ['macOS', 'Windows']) {
  test('desktop save sync and quit work through the ' + platform + ' message channel', () => {
    const events = new Map();
    const messages = [];
    const quit = {
      hidden: true,
      addEventListener(event, handler) { events.set('quit:' + event, handler); },
    };
    const host = {
      oakhavenSave: Buffer.from(JSON.stringify({ abyssal_ascent_save_v1: '{"name":"Éli"}' })).toString('base64'),
      addEventListener(event, handler) { events.set(event, handler); },
    };
    const channel = { postMessage(message) { messages.push(message); } };
    if (platform === 'macOS') host.webkit = { messageHandlers: { oakhaven: channel } };
    else host.chrome = { webview: channel };
    runInNewContext(bridge, {
      window: host, atob, TextDecoder,
      document: { getElementById(id) { assert.equal(id, 'desktopQuit'); return quit; } },
    });
    const storage = host.localStorage;
    assert.equal(storage.getItem('abyssal_ascent_save_v1'), '{"name":"Éli"}');
    storage.setItem('oakhaven_music', 0.62);
    storage.setItem('oakhaven_music', 0.62);
    assert.equal(storage.getItem('oakhaven_music'), '0.62');
    assert.deepEqual(messages.map(message => JSON.parse(message.slice(5))), [
      { abyssal_ascent_save_v1: '{"name":"Éli"}', oakhaven_music: '0.62' },
    ]);
    events.get('DOMContentLoaded')();
    assert.equal(quit.hidden, false);
    events.get('quit:click')();
    assert.deepEqual(messages.slice(1), ['ready', 'quit']);
    storage.removeItem('abyssal_ascent_save_v1');
    assert.equal(storage.getItem('abyssal_ascent_save_v1'), null);
    assert.deepEqual(JSON.parse(messages.at(-1).slice(5)), { oakhaven_music: '0.62' });
  });
}

test('desktop script leaves ordinary browser storage alone', () => {
  const storage = { getItem() { return 'existing'; } };
  const window = { localStorage: storage };
  runInNewContext(bridge, { window });
  assert.equal(window.localStorage, storage);
});
