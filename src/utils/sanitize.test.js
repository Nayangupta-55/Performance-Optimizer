import { sanitizeText } from './sanitize.js';
import { validateTask } from './validate.js';

describe('sanitizeText', () => {
  it('removes script blocks and tags', () => {
    expect(sanitizeText('<script>alert(1)</script>Hello')).toBe('Hello');
    expect(sanitizeText('<img src=x onerror=alert(1)>Photo')).toBe('Photo');
  });
  it('removes javascript: URLs and inline handlers', () => {
    expect(sanitizeText('javascript:alert(1)')).toBe('alert(1)');
    expect(sanitizeText('x onclick=steal()')).toBe('x steal()');
  });
  it('collapses whitespace and handles non-strings', () => {
    expect(sanitizeText('  a   b  ')).toBe('a b');
    expect(sanitizeText(null)).toBe('');
  });
  it('can keep edge spaces for live search typing', () => {
    expect(sanitizeText('a ', { keepEdges: true })).toBe('a ');
  });
});

describe('validateTask', () => {
  const ok = { title: 'Fix images', category: 'Images', currentMs: '2000', targetMs: '1000' };
  it('accepts valid data', () => expect(validateTask(ok)).toEqual({}));
  it('flags missing and malformed fields', () => {
    const errors = validateTask({ title: '', category: '', currentMs: 'abc', targetMs: '-5' });
    expect(Object.keys(errors).sort()).toEqual(['category', 'currentMs', 'targetMs', 'title']);
  });
});
