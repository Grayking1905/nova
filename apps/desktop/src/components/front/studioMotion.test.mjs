import { test } from 'node:test';
import assert from 'node:assert/strict';
import { studioMotion, sceneDuration } from './studioMotion.ts';

const frames = Array.from({ length: sceneDuration * 60 }, (_, i) => studioMotion(i / 60));
const people = ['editor', 'designer', 'friend'];

test('the studio loop returns to rest and each coworker blinks and speaks', () => {
  assert.deepEqual(studioMotion(0), studioMotion(sceneDuration));
  assert.deepEqual(frames.at(-1), frames[0]);
  for (const person of people) {
    assert.ok(frames.some(f => f[person].eyes > .99));
    assert.ok(frames.some(f => f[person].mouth.open > .8));
    assert.ok(frames.some(f => f[person].gaze === 1));
  }
});

test('speakers take turns and the editor hits keys only after reaching the laptop', () => {
  for (const frame of frames) {
    assert.ok(people.filter(person => frame[person].mouth.open > 0).length <= 1);
    if (frame.keys > 0) assert.ok(frame.typing > .98);
  }
  for (const gesture of ['wave', 'toast', 'keys']) {
    assert.ok(frames.some(f => f[gesture] > .99));
    assert.ok(frames.some(f => f[gesture] === 0));
  }
});

test('the grip eases in and out, with no jump at either end of the loop', () => {
  for (let i = 0; i < frames.length; i++) {
    const prev = frames[(i + frames.length - 1) % frames.length];
    const frame = frames[i];
    assert.ok(Math.abs(frame.toast - prev.toast) * 9.5 < .3);
    assert.ok(Math.abs(frame.typing - prev.typing) * 164 < 7);
    assert.ok(frame.fingers.filter(press => press > .5).length <= 1);
    assert.ok(frame.fingers.every(press => press >= 0 && press <= 1));
  }
  for (const i of [0, 1, 2]) {
    assert.ok(frames.some(frame => frame.fingers[i] > .99));
  }
});
