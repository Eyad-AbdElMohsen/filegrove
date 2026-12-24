import { describe, expect, it } from 'vitest';
import { createLink } from './create-link.utility.js';

describe('createLink', () => {
  it('adds the token after the #', () => {
    expect(
      createLink('https://app.test/shared?theme=dark', { share: 'id.a-b_c' }),
    ).toBe('https://app.test/shared?theme=dark#share=id.a-b_c');
  });

  it('completes the address of a page in the same app', () => {
    expect(createLink('/shared', { node: 'plan' })).toBe(
      `${window.location.origin}/shared#node=plan`,
    );
  });
});
