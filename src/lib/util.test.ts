import test from 'ava';

import {
  generateRandomInt,
  reverseObject,
  secureRandomIndex,
  seededRandomIndex,
} from './util';

test('generateRandomInt', (t) => {
  const randomInt = generateRandomInt(2);
  t.true(randomInt >= 0 && randomInt < 2);
});

test('reverseObject', (t) => {
  const obj = {
    a: 'b',
    c: 'd',
  };
  const reversed = reverseObject(obj);
  t.deepEqual(reversed, { b: 'a', d: 'c' });
});

test('secureRandomIndex', (t) => {
  t.is(secureRandomIndex(1), 0);
  const seen = new Set<number>();
  for (let i = 0; i < 200; ++i) {
    const n = secureRandomIndex(5);
    t.true(Number.isInteger(n) && n >= 0 && n < 5);
    seen.add(n);
  }
  t.is(seen.size, 5);
  t.throws(() => secureRandomIndex(0), { instanceOf: RangeError });
  t.throws(() => secureRandomIndex(1.5), { instanceOf: RangeError });
});

test('seededRandomIndex', (t) => {
  const a = seededRandomIndex(7);
  const b = seededRandomIndex(7);
  for (let i = 0; i < 20; ++i) {
    const n = a(10);
    t.is(n, b(10));
    t.true(n >= 0 && n < 10);
  }
});
