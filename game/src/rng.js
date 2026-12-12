export function seededRandom(seed = 1847) {
  let value = seed >>> 0;
  return function nextRandom() {
    value += 0x6d2b79f5;
    let mixed = Math.imul(value ^ value >>> 15, 1 | value);
    mixed ^= mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed);
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
  };
}
