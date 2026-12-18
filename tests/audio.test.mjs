import test from 'node:test';
import assert from 'node:assert/strict';
import { sfx } from '../src/audio.js';

function mockPlayback({ autoplay, focused = true }) {
  let permitted = autoplay;
  const starts = [];
  const parameter = () => ({
    value:0, setTargetAtTime(){}, setValueAtTime(){}, linearRampToValueAtTime(){}, exponentialRampToValueAtTime(){},
  });
  globalThis.window = new EventTarget();
  globalThis.document = Object.assign(new EventTarget(), { hidden:false, hasFocus:()=>focused });
  window.AudioContext = class {
    state = 'suspended';
    currentTime = 1;
    destination = {};
    async resume() {
      if (permitted) this.state = 'running';
    }
    async suspend() { this.state = 'suspended'; }
    createPeriodicWave() { return {}; }
    createGain() { return { gain:parameter(), connect(){}, disconnect(){} }; }
    createDelay() { return { delayTime:parameter(), connect(){} }; }
    createOscillator() {
      return { frequency:parameter(), setPeriodicWave(){}, connect(){}, start(time){starts.push(time)}, stop(){} };
    }
  };
  const fire = (name, target=window) => target.dispatchEvent(new Event(name));
  return { starts, fire, permit: () => { permitted = true; } };
}

test('title music begins on load when allowed, before any frame or input', async () => {
  const { sfx: autoplaySound } = await import('../src/audio.js?startup-test');
  const { starts } = mockPlayback({ autoplay:true, focused:false });
  autoplaySound.bindPlayback({contains:()=>false}, ()=>{});
  await Promise.resolve();
  assert.equal(autoplaySound.music.scene,'title');
  assert.ok(starts.length > 0);
  assert.ok(Math.min(...starts) - autoplaySound.ctx.currentTime < 0.03);
});

test('music unlocks on ordinary input and stays silent outside the active window', async () => {
  const { starts, fire, permit } = mockPlayback({ autoplay:false });
  sfx.bindPlayback({contains:()=>false}, ()=>{});
  assert.equal(sfx.ctx.state,'suspended');
  assert.equal(starts.length,0);
  permit();
  fire('keydown');
  await Promise.resolve();
  assert.equal(sfx.ctx.state,'running');
  assert.ok(starts.length > 0);
  fire('blur');
  assert.equal(sfx.ctx.state,'suspended');
  assert.equal(sfx.ensure(),null);
  fire('focus');
  assert.equal(sfx.ctx.state,'running');
  document.hidden = true;
  fire('visibilitychange',document);
  fire('focus');
  assert.equal(sfx.ctx.state,'suspended');
  document.hidden = false;
  fire('visibilitychange',document);
  assert.equal(sfx.ctx.state,'running');
  sfx.music.setVolume(0);
  sfx.toggleMute();
  fire('pagehide');
  fire('pageshow');
  assert.equal(sfx.ctx.state,'suspended');
  assert.equal(sfx.music.volume,0);
  sfx.toggleMute();
  assert.equal(sfx.ctx.state,'running');
  assert.equal(sfx.music.volume,0);
});
