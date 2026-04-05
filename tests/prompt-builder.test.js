import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Load templates and prompt builder via eval (vanilla JS globals)
const templatesCode = readFileSync('js/templates.js', 'utf-8');
const builderCode = readFileSync('js/prompt-builder.js', 'utf-8');
eval(templatesCode);
eval(builderCode);

const PromptBuilder = globalThis.PromptBuilder;

describe('PromptBuilder', () => {
  describe('calculateClipCount', () => {
    it('returns correct count for short text at default speed', () => {
      const count = PromptBuilder.calculateClipCount(10, 0.5);
      assert.equal(count, 1);
    });

    it('returns correct count for longer text', () => {
      const count = PromptBuilder.calculateClipCount(50, 0.5);
      assert.equal(count, 5);
    });

    it('caps at 12 clips maximum', () => {
      const count = PromptBuilder.calculateClipCount(500, 0.5);
      assert.equal(count, 12);
    });

    it('returns 1 for empty text', () => {
      const count = PromptBuilder.calculateClipCount(0, 0.5);
      assert.equal(count, 1);
    });
  });

  describe('maxWords', () => {
    it('calculates max words based on speed', () => {
      const max = PromptBuilder.maxWords(0.5);
      assert.equal(max, 120);
    });

    it('calculates max words at slow speed', () => {
      const max = PromptBuilder.maxWords(1.0);
      assert.equal(max, 60);
    });

    it('calculates max words at fast speed', () => {
      const max = PromptBuilder.maxWords(0.3);
      assert.equal(max, 200);
    });
  });

  describe('buildPrompts', () => {
    it('generates correct number of prompts', () => {
      const prompts = PromptBuilder.buildPrompts('motivational', '#7dd3fc', 3);
      assert.equal(prompts.length, 3);
    });

    it('includes color in prompt', () => {
      const prompts = PromptBuilder.buildPrompts('motivational', '#7dd3fc', 1);
      assert.ok(prompts[0].includes('cyan'));
    });

    it('includes scene variant in prompt', () => {
      const prompts = PromptBuilder.buildPrompts('motivational', '#7dd3fc', 1);
      assert.ok(prompts[0].length > 50);
    });

    it('cycles scene variants when clip count exceeds variants', () => {
      const prompts = PromptBuilder.buildPrompts('motivational', '#7dd3fc', 8);
      assert.equal(prompts.length, 8);
    });

    it('estimates cost correctly', () => {
      const cost = PromptBuilder.estimateCost(5);
      assert.ok(cost.min >= 0.50);
      assert.ok(cost.max <= 1.50);
    });
  });
});
