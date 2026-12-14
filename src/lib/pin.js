/**
 * Pure PIN keypad reducer.
 * @returns {{ value: string, status: 'typing' | 'ok' | 'wrong' }}
 */
export function nextPinState(value, digit, expected) {
  if (!/^\d$/.test(digit)) return { value, status: 'typing' };
  const next = value + digit;
  if (next.length < expected.length) return { value: next, status: 'typing' };
  return next === expected ? { value: next, status: 'ok' } : { value: '', status: 'wrong' };
}
