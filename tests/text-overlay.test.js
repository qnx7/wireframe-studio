import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

eval(readFileSync('js/text-overlay.js', 'utf-8'));
const TextOverlay = globalThis.TextOverlay;

describe('TextOverlay', () => {
  describe('splitWords', () => {
    it('splits text into words', () => {
      const words = TextOverlay.splitWords('Hello world test');
      assert.deepEqual(words, ['Hello', 'world', 'test']);
    });

    it('handles extra whitespace', () => {
      const words = TextOverlay.splitWords('  Hello   world  ');
      assert.deepEqual(words, ['Hello', 'world']);
    });

    it('returns empty array for empty string', () => {
      const words = TextOverlay.splitWords('');
      assert.deepEqual(words, []);
    });
  });

  describe('calculateTimings', () => {
    it('assigns correct duration per word', () => {
      const timings = TextOverlay.calculateTimings(['Hello', 'world'], 0.5);
      assert.equal(timings[0].duration, 0.5);
      assert.equal(timings[1].duration, 0.5);
    });

    it('gives punctuation words 1.5x duration', () => {
      const timings = TextOverlay.calculateTimings(['Hello.', 'world'], 0.5);
      assert.equal(timings[0].duration, 0.75);
      assert.equal(timings[1].duration, 0.5);
    });

    it('sets correct start times', () => {
      const timings = TextOverlay.calculateTimings(['A', 'B', 'C'], 1.0);
      assert.equal(timings[0].start, 0);
      assert.equal(timings[1].start, 1.0);
      assert.equal(timings[2].start, 2.0);
    });

    it('handles punctuation in start time accumulation', () => {
      const timings = TextOverlay.calculateTimings(['Hey!', 'world'], 0.5);
      assert.equal(timings[0].start, 0);
      assert.equal(timings[0].duration, 0.75);
      assert.equal(timings[1].start, 0.75);
    });
  });

  describe('getWordAtTime', () => {
    it('returns correct word for given time', () => {
      const timings = TextOverlay.calculateTimings(['A', 'B', 'C'], 1.0);
      assert.equal(TextOverlay.getWordAtTime(timings, 0.5).word, 'A');
      assert.equal(TextOverlay.getWordAtTime(timings, 1.5).word, 'B');
      assert.equal(TextOverlay.getWordAtTime(timings, 2.5).word, 'C');
    });

    it('returns null after all words are done', () => {
      const timings = TextOverlay.calculateTimings(['A'], 1.0);
      const result = TextOverlay.getWordAtTime(timings, 2.0);
      assert.equal(result, null);
    });

    it('returns progress within word duration', () => {
      const timings = TextOverlay.calculateTimings(['Hello'], 1.0);
      const result = TextOverlay.getWordAtTime(timings, 0.5);
      assert.ok(result.progress >= 0.4 && result.progress <= 0.6);
    });
  });
});
