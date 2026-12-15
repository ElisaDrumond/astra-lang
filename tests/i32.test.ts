import { describe, expect, it } from 'vitest';
import { addI32, compareI32, multiplyI32, negateI32, subtractI32 } from '../src/core/i32';

describe('signed i32 arithmetic', () => {
  it.each([
    [0, 0, 0],
    [2147483647, 1, -2147483648],
    [-2147483648, -1, 2147483647],
    [-2147483648, -2147483648, 0],
  ])('adds %i and %i with wrapping', (left, right, expected) => {
    expect(addI32(left, right)).toBe(expected);
  });
  it.each([
    [0, 1, -1],
    [-2147483648, 1, 2147483647],
    [2147483647, -1, -2147483648],
  ])('subtracts %i minus %i with wrapping', (left, right, expected) => {
    expect(subtractI32(left, right)).toBe(expected);
  });
  it.each([
    [65536, 65536, 0],
    [2147483647, 2147483647, 1],
    [2147483647, 3, 2147483645],
    [-2147483648, -1, -2147483648],
    [-3, 7, -21],
  ])('multiplies %i and %i without losing low bits', (left, right, expected) => {
    expect(multiplyI32(left, right)).toBe(expected);
  });
  it.each([
    [0, 0],
    [1, -1],
    [-1, 1],
    [-2147483648, -2147483648],
  ])('negates %i', (value, expected) => {
    expect(negateI32(value)).toBe(expected);
  });
  it.each([
    ['>', -1, 0, false],
    ['<', -2147483648, 2147483647, true],
    ['==', -2147483648, -2147483648, true],
    ['==', 1, -1, false],
    ['>', 1, 1, false],
  ] as const)('compares signed operands with %s', (operator, left, right, expected) => {
    expect(compareI32(operator, left, right)).toBe(expected);
  });
});
