// Trusted implementation detail. Never expose a supplied entropy reader via a request.
export const UINT32_RANGE = 0x100000000;
export function readWebCrypto() {
  const source = globalThis.crypto;
  if (!source || typeof source.getRandomValues !== 'function') {
    throw new Error('Web Crypto unavailable; refusing random outcome');
  }
  const buffer = new Uint32Array(1);
  source.getRandomValues(buffer);
  return buffer[0];
}
export function sampleBelow(range, read = readWebCrypto) {
  if (!Number.isSafeInteger(range) || range < 1 || range > UINT32_RANGE) {
    throw new RangeError('range must be an integer from 1 to 2^32');
  }
  if (typeof read !== 'function') throw new TypeError('invalid entropy reader');
  const limit = UINT32_RANGE - (UINT32_RANGE % range);
  // Even at worst-case range, 128 consecutive rejections are extraordinarily unlikely.
  // Fail closed rather than hang if the entropy provider malfunctions.
  for (let i = 0; i < 128; i++) {
    const value = read();
    if (!Number.isInteger(value) || value < 0 || value >= UINT32_RANGE) {
      throw new TypeError('random source must return an unsigned 32-bit integer');
    }
    if (value < limit) return value % range;
  }
  throw new Error('entropy rejection limit exceeded');
}
export function denseArray(items) {
  if (!Array.isArray(items)) throw new TypeError('expected array');
  for (let i = 0; i < items.length; i++) {
    if (!Object.hasOwn(items, i)) throw new TypeError('sparse array');
  }
  return items;
}
// Snapshot integer weights in caller-supplied order. Values are returned by reference.
export function compileWeighted(entries) {
  denseArray(entries);
  if (!entries.length) throw new RangeError('empty weights');
  let total = 0;
  const table = entries.map(entry => {
    if (!entry || !Object.hasOwn(entry, 'value') || !Object.hasOwn(entry, 'weight')) {
      throw new TypeError('expected value and weight');
    }
    const {value, weight} = entry;
    if (!Number.isSafeInteger(weight) || weight < 0 || weight > UINT32_RANGE - total) {
      throw new RangeError('invalid weight or sum exceeds 2^32');
    }
    total += weight;
    return Object.freeze({value, end: total});
  });
  if (total === 0) throw new RangeError('all weights zero');
  return (read = readWebCrypto) => {
    const draw = sampleBelow(total, read);
    // Find first cumulative boundary strictly greater than draw.
    let lo = 0, hi = table.length - 1;
    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      if (draw < table[mid].end) hi = mid;
      else lo = mid + 1;
    }
    return table[lo].value;
  };
}
