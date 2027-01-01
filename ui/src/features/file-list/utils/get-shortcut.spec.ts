import { describe, expect, it } from 'vitest';
import { getShortcut } from './get-shortcut.js';

const NO_MODIFIERS = {
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  repeat: false,
  shiftKey: false,
};

describe('getShortcut', () => {
  it.each([
    ['Delete', {}, ['trash', 'delete']],
    ['Backspace', { metaKey: true }, ['trash', 'delete']],
    ['F2', {}, ['rename']],
    ['a', { ctrlKey: true }, 'selectAll'],
    ['A', { metaKey: true }, 'selectAll'],
    ['x', { ctrlKey: true }, ['cut']],
    ['v', { metaKey: true }, 'paste'],
  ])('knows %s with %j', (key, modifiers, expected) => {
    expect(getShortcut({ ...NO_MODIFIERS, ...modifiers, key })).toEqual(
      expected,
    );
  });

  it.each([
    ['a', {}],
    ['v', {}],
    ['Backspace', {}],
    ['Backspace', { ctrlKey: true }],
    ['Delete', { shiftKey: true }],
    ['Delete', { repeat: true }],
    ['F2', { altKey: true }],
  ])('leaves %s with %j alone', (key, modifiers) => {
    expect(getShortcut({ ...NO_MODIFIERS, ...modifiers, key })).toBeNull();
  });
});
